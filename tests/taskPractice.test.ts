import assert from "node:assert/strict"
import test from "node:test"
import {
    PRACTICE_BADGE_GRACE_MS,
    configHasPractice,
    countMainTrials,
    createPracticeTracker,
    type PracticeScheduler
} from "../src/lib/tasks/taskPractice"

// Manual clock: timers fire only when the test advances time.
function createFakeScheduler() {
    let now = 0
    let nextId = 1
    const timers = new Map<number, { at: number; callback: () => void }>()

    const scheduler: PracticeScheduler = {
        setTimeout: (callback, delayMs) => {
            const id = nextId++
            timers.set(id, { at: now + delayMs, callback })
            return id
        },
        clearTimeout: (handle) => {
            timers.delete(handle as number)
        }
    }

    const advance = (ms: number) => {
        now += ms
        for (const [id, timer] of [...timers.entries()].sort((left, right) => left[1].at - right[1].at)) {
            if (timer.at > now) continue
            timers.delete(id)
            timer.callback()
        }
    }

    return { scheduler, advance, pendingCount: () => timers.size }
}

function createHarness() {
    const clock = createFakeScheduler()
    const changes: boolean[] = []
    const tracker = createPracticeTracker((active) => changes.push(active), clock.scheduler)
    return { ...clock, changes, tracker }
}

test("a practice badge switches the frame label on at mount", () => {
    const { tracker, changes } = createHarness()
    assert.equal(tracker.isActive(), false)
    tracker.badgeMounted()
    assert.equal(tracker.isActive(), true)
    assert.deepEqual(changes, [true])
})

test("the label survives the gap between two practice trials", () => {
    const { tracker, changes, advance, pendingCount } = createHarness()
    tracker.badgeMounted()
    // fixation + ITI without a badge, well inside the grace time
    tracker.badgeUnmounted()
    advance(700)
    assert.equal(tracker.isActive(), true)
    tracker.badgeMounted()
    assert.equal(pendingCount(), 0, "the next badge cancels the pending switch-off")
    advance(PRACTICE_BADGE_GRACE_MS * 2)
    assert.equal(tracker.isActive(), true)
    assert.deepEqual(changes, [true], "no flicker: one change only")
})

test("the label goes off once no badge came back within the grace time", () => {
    const { tracker, changes, advance } = createHarness()
    tracker.badgeMounted()
    tracker.badgeUnmounted()
    advance(PRACTICE_BADGE_GRACE_MS - 1)
    assert.equal(tracker.isActive(), true)
    advance(1)
    assert.equal(tracker.isActive(), false)
    assert.deepEqual(changes, [true, false])
})

test("the practice-complete screen switches the label off at once", () => {
    const { tracker, changes, advance, pendingCount } = createHarness()
    tracker.badgeMounted()
    // React runs the badge's cleanup before the transition's mount effect
    tracker.badgeUnmounted()
    tracker.practiceEnded()
    assert.equal(tracker.isActive(), false)
    assert.equal(pendingCount(), 0)
    advance(PRACTICE_BADGE_GRACE_MS * 2)
    assert.deepEqual(changes, [true, false])
})

test("a second mounted badge keeps the label on when one unmounts", () => {
    const { tracker, advance } = createHarness()
    tracker.badgeMounted()
    tracker.badgeMounted()
    tracker.badgeUnmounted()
    advance(PRACTICE_BADGE_GRACE_MS * 2)
    assert.equal(tracker.isActive(), true)
    tracker.badgeUnmounted()
    advance(PRACTICE_BADGE_GRACE_MS)
    assert.equal(tracker.isActive(), false)
})

test("StrictMode double effects (mount, unmount, mount) leave the label on", () => {
    const { tracker, changes, advance } = createHarness()
    tracker.badgeMounted()
    tracker.badgeUnmounted()
    tracker.badgeMounted()
    advance(PRACTICE_BADGE_GRACE_MS * 2)
    assert.equal(tracker.isActive(), true)
    assert.deepEqual(changes, [true])
})

test("a host reset drops a stale label from an unmounted runner", () => {
    const { tracker, changes, advance, pendingCount } = createHarness()
    tracker.badgeMounted()
    // runner unmounted mid-practice (exit, try again, orientation gate)
    tracker.badgeUnmounted()
    tracker.reset()
    assert.equal(tracker.isActive(), false)
    assert.equal(pendingCount(), 0)
    advance(PRACTICE_BADGE_GRACE_MS * 2)
    assert.deepEqual(changes, [true, false])
})

test("a host reset keeps the label of a badge that is mounted right now", () => {
    const { tracker } = createHarness()
    // a child's mount effect can run before the host's reset effect
    tracker.badgeMounted()
    tracker.reset()
    assert.equal(tracker.isActive(), true)
})

test("a reset after the practice-complete screen does not bring the label back", () => {
    const { tracker } = createHarness()
    tracker.badgeMounted()
    tracker.practiceEnded()
    tracker.reset()
    assert.equal(tracker.isActive(), false)
    tracker.badgeUnmounted()
    tracker.badgeMounted()
    assert.equal(tracker.isActive(), true, "a new practice badge switches it on again")
})

test("unmatched unmounts never drive the badge count below zero", () => {
    const { tracker, advance } = createHarness()
    tracker.badgeUnmounted()
    tracker.badgeUnmounted()
    assert.equal(tracker.isActive(), false)
    tracker.badgeMounted()
    tracker.badgeUnmounted()
    advance(PRACTICE_BADGE_GRACE_MS)
    assert.equal(tracker.isActive(), false)
})

test("countMainTrials leaves out practice-tagged trials only", () => {
    assert.equal(countMainTrials([]), 0)
    assert.equal(countMainTrials([
        { isPractice: true },
        { isPractice: true },
        { isPractice: false },
        {},
        { isPractice: undefined }
    ]), 3)
})

test("configHasPractice reads the practiceTrials field", () => {
    assert.equal(configHasPractice({ practiceTrials: 4 }), true)
    assert.equal(configHasPractice({ practiceTrials: "6" }), true)
    assert.equal(configHasPractice({ practiceTrials: 0 }), false)
    assert.equal(configHasPractice({ trialsCount: 24 }), false)
    assert.equal(configHasPractice({ practiceTrials: "abc" }), false)
    assert.equal(configHasPractice(null), false)
    assert.equal(configHasPractice(undefined), false)
})
