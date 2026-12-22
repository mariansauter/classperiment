import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import {
    coverPauseAction,
    createTaskCoverChannel,
    isTaskCovered,
    reportTaskCovered,
    shouldRestartOnCoverChange,
    subscribeTaskCovered
} from "../src/lib/tasks/taskCover"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

test("cover channel: subscribers hear real changes only, the announcement goes out on every report", () => {
    const announced: boolean[] = []
    const channel = createTaskCoverChannel((covered) => announced.push(covered))
    let changes = 0
    const unsubscribe = channel.subscribe(() => { changes += 1 })
    assert.equal(channel.isCovered(), false)
    channel.report(false)
    assert.equal(changes, 0)
    channel.report(true)
    assert.equal(channel.isCovered(), true)
    channel.report(true)
    channel.report(false)
    assert.equal(changes, 2)
    assert.deepEqual(announced, [false, true, true, false])
    unsubscribe()
    channel.report(true)
    assert.equal(changes, 2)
    assert.equal(channel.isCovered(), true)
})

test("cover channel: outside the browser nothing is covered and reports do nothing", () => {
    reportTaskCovered(true)
    assert.equal(isTaskCovered(), false)
    const unsubscribe = subscribeTaskCovered(() => assert.fail("no listener outside the browser"))
    reportTaskCovered(false)
    unsubscribe()
})

type Phase = "GET_READY" | "FIXATION" | "STIMULUS" | "FEEDBACK" | "PRACTICE_TRANSITION" | "ITI" | "COMPLETE"
const RESTART_PHASES: readonly Phase[] = ["GET_READY", "FIXATION", "STIMULUS", "ITI"]

test("pause rule: trial phases restart, every other phase holds", () => {
    for (const phase of RESTART_PHASES) assert.equal(coverPauseAction(phase, RESTART_PHASES), "restart")
    for (const phase of ["FEEDBACK", "PRACTICE_TRANSITION", "COMPLETE"] as const) assert.equal(coverPauseAction(phase, RESTART_PHASES), "hold")
    // on cover and on uncover, never without a change (mount, a repeated report)
    assert.equal(shouldRestartOnCoverChange(false, true, "STIMULUS", RESTART_PHASES), true)
    assert.equal(shouldRestartOnCoverChange(true, false, "GET_READY", RESTART_PHASES), true)
    assert.equal(shouldRestartOnCoverChange(false, false, "STIMULUS", RESTART_PHASES), false)
    assert.equal(shouldRestartOnCoverChange(true, true, "STIMULUS", RESTART_PHASES), false)
    assert.equal(shouldRestartOnCoverChange(false, true, "FEEDBACK", RESTART_PHASES), false)
    assert.equal(shouldRestartOnCoverChange(true, false, "PRACTICE_TRANSITION", RESTART_PHASES), false)
})

// A model of the exemplar runners (flanker.tsx, simon.tsx) on a millisecond
// clock, with the pause applied the way useCoverPause applies it: on a
// change of the covered state the rule may restart (back to GET_READY); while
// covered no timer runs and nothing is answered; a timed phase starts again
// in full when the cover goes. Simon's order after a practice trial:
// FEEDBACK (index unchanged), then the index moves on.
const DURATIONS = { GET_READY: 2000, FIXATION: 300, ITI: 300, FEEDBACK: 600 }
const RT_MS = 450
const CLICK_AFTER_MS = 1000

interface ModelOptions {
    practice: number
    main: number
    covers?: Array<[number, number]>
    restartPhases?: readonly Phase[]
}

function runModel({ practice, main, covers = [], restartPhases = RESTART_PHASES }: ModelOptions) {
    const plan = Array.from({ length: practice + main }, (_, index) => ({ id: index, isPractice: index < practice }))
    // widened on purpose: enter() changes it from a closure
    let phase = "GET_READY" as Phase
    let index = 0
    let phaseStart = 0
    let covered = false
    const records: Array<{ id: number; at: number; rtMs: number }> = []
    const onsets: Array<{ id: number; at: number }> = []
    const progress: number[] = []
    const phasesSeen: Phase[] = []
    const enter = (next: Phase, at: number) => {
        phase = next
        phaseStart = at
        phasesSeen.push(next)
        if (next === "STIMULUS") onsets.push({ id: plan[index].id, at })
    }

    for (let now = 0; now < 200_000 && phase !== "COMPLETE"; now++) {
        const nextCovered = covers.some(([from, to]) => now >= from && now < to)
        if (nextCovered !== covered) {
            const previous = covered
            covered = nextCovered
            if (shouldRestartOnCoverChange(previous, covered, phase, restartPhases)) enter("GET_READY", now)
            // a timed phase starts again in full after the cover
            phaseStart = now
        }
        if (covered) continue

        const elapsed = now - phaseStart
        if (phase === "GET_READY" && elapsed >= DURATIONS.GET_READY) enter("FIXATION", now)
        else if (phase === "FIXATION" && elapsed >= DURATIONS.FIXATION) enter("STIMULUS", now)
        else if (phase === "ITI" && elapsed >= DURATIONS.ITI) enter("FIXATION", now)
        else if (phase === "PRACTICE_TRANSITION" && elapsed >= CLICK_AFTER_MS) enter("FIXATION", now)
        else if (phase === "FEEDBACK" && elapsed >= DURATIONS.FEEDBACK) {
            index += 1
            enter(plan[index].isPractice ? "ITI" : "PRACTICE_TRANSITION", now)
        } else if (phase === "STIMULUS" && elapsed >= RT_MS) {
            records.push({ id: plan[index].id, at: now, rtMs: elapsed })
            progress.push(records.length)
            if (index >= plan.length - 1) enter("COMPLETE", now)
            else if (plan[index].isPractice) enter("FEEDBACK", now)
            else {
                index += 1
                enter("ITI", now)
            }
        }
    }
    return { plan, records, onsets, progress, phasesSeen }
}

test("pause model: a run that is never covered is the same run", () => {
    const run = runModel({ practice: 4, main: 8 })
    assert.deepEqual(run.records.map((record) => record.id), run.plan.map((planned) => planned.id))
    assert.deepEqual(run.onsets.map((onset) => onset.id), run.plan.map((planned) => planned.id))
    assert.ok(run.records.every((record) => record.rtMs === RT_MS))
    assert.equal(run.phasesSeen.filter((phase) => phase === "PRACTICE_TRANSITION").length, 1)
})

test("pause model: a cover during a stimulus drops that trial and shows it again after the lead-in", () => {
    const reference = runModel({ practice: 4, main: 8 })
    // the 7th stimulus (a main trial), 200 ms after its onset
    const target = reference.onsets[6]
    const cover: [number, number] = [target.at + 200, target.at + 5200]
    const run = runModel({ practice: 4, main: 8, covers: [cover] })
    // same trials, same order, same count, same timing inside each trial
    assert.deepEqual(run.records.map((record) => record.id), reference.records.map((record) => record.id))
    assert.ok(run.records.every((record) => record.rtMs === RT_MS))
    // the dropped trial is shown twice, the second time after get-ready and fixation
    const shown = run.onsets.filter((onset) => onset.id === target.id)
    assert.equal(shown.length, 2)
    assert.equal(shown[1].at, cover[1] + DURATIONS.GET_READY + DURATIONS.FIXATION)
    // nothing recorded while covered, the progress never goes back
    assert.ok(run.records.every((record) => record.at < cover[0] || record.at >= cover[1]))
    assert.deepEqual(run.progress, [...run.progress].sort((left, right) => left - right))
})

test("pause model: a cover during a practice trial repeats that practice trial", () => {
    const reference = runModel({ practice: 4, main: 8 })
    const target = reference.onsets[1]
    const run = runModel({ practice: 4, main: 8, covers: [[target.at + 100, target.at + 3000]] })
    assert.deepEqual(run.records.map((record) => record.id), reference.records.map((record) => record.id))
    assert.equal(run.onsets.filter((onset) => onset.id === target.id).length, 2)
})

test("pause model: feedback, the practice-complete screen and the pause before a trial lose nothing", () => {
    const reference = runModel({ practice: 4, main: 8 })
    const lastPracticeRecord = reference.records[3]
    const cases: Array<[number, number]> = [
        // the feedback of the last practice trial
        [lastPracticeRecord.at + 100, lastPracticeRecord.at + 4000],
        // the practice-complete screen
        [lastPracticeRecord.at + DURATIONS.FEEDBACK + 200, lastPracticeRecord.at + DURATIONS.FEEDBACK + 6000],
        // the pause after a main trial
        [reference.records[6].at + 100, reference.records[6].at + 2500],
        // the first get-ready
        [500, 3000]
    ]
    for (const cover of cases) {
        const run = runModel({ practice: 4, main: 8, covers: [cover] })
        assert.deepEqual(run.records.map((record) => record.id), reference.records.map((record) => record.id), `cover ${cover}`)
        assert.deepEqual(run.onsets.map((onset) => onset.id), reference.onsets.map((onset) => onset.id), `cover ${cover}: no trial shown twice`)
        assert.equal(run.phasesSeen.filter((phase) => phase === "PRACTICE_TRANSITION").length, 1, `cover ${cover}`)
    }
})

test("pause model: why FEEDBACK must hold (a restart there would record a practice trial twice)", () => {
    const reference = runModel({ practice: 4, main: 8 })
    const feedbackStart = reference.records[1].at
    const wrong = runModel({ practice: 4, main: 8, covers: [[feedbackStart + 100, feedbackStart + 3000]], restartPhases: [...RESTART_PHASES, "FEEDBACK"] })
    assert.equal(wrong.records.length, reference.records.length + 1)
})

// The rollout guard: a task kept mounted under the rotate overlay must pause
// its runner there, or the hidden run would go on. The IAT and the
// cancellation task handle the cover themselves; every other such task uses
// useCoverPause, and only such tasks do.
test("every task kept mounted under the rotate overlay pauses through useCoverPause", () => {
    const tasksDir = path.join(process.cwd(), "src", "lib", "tasks")
    const runnerFiles = new Map<string, string>()
    for (const fileName of fs.readdirSync(tasksDir)) {
        if (!fileName.endsWith(".tsx")) continue
        const text = fs.readFileSync(path.join(tasksDir, fileName), "utf8")
        const match = /\btaskName: "([a-z0-9_]+)"/.exec(text)
        if (match) runnerFiles.set(match[1], text)
    }
    const handledByTheTask = new Set(["iat_flowers_insects", "cancellation_task"])
    const kept = Object.entries(taskDefinitions).filter(([, definition]) => definition.keepMountedWhenRotated).map(([taskName]) => taskName)
    assert.ok(kept.includes("flanker") && kept.includes("simon"))
    for (const taskName of kept) {
        if (handledByTheTask.has(taskName)) continue
        const runner = runnerFiles.get(taskName)
        assert.ok(runner, `${taskName}: runner file not found`)
        assert.match(runner, /useCoverPause\(/, `${taskName} is kept mounted but does not pause`)
        assert.match(runner, /isPaused\(\)/, `${taskName}: the recording callbacks must check isPaused()`)
    }
    for (const [taskName, runner] of runnerFiles) {
        if (!/useCoverPause\(/.test(runner)) continue
        assert.equal(taskDefinitions[taskName]?.keepMountedWhenRotated, true, `${taskName} pauses but is unmounted on rotation`)
    }
})
