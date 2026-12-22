// Practice channel from task runners to the page frame (task-page.tsx,
// try-task-page.tsx), next to the progress channel in taskProgress.ts.
// Runners keep rendering `{isPractice && <PracticeBadge />}`; the badge draws
// nothing itself and reports here, and the frame shows the "Practice" label
// in a reserved slot under the progress bar, where it can never cover a
// stimulus (QA round 3, item D). Import-free on purpose: the unit tests use
// the tracker directly.
export const TASK_PRACTICE_EVENT = "cogclass:task-practice"

// Runners unmount the badge between trials (fixation, ITI, feedback). The
// label stays on through such gaps and only goes off when no badge has come
// back within this time. The practice-complete screen ends it at once.
export const PRACTICE_BADGE_GRACE_MS = 1800

export interface TaskPracticeDetail {
    active: boolean
}

export interface PracticeScheduler {
    setTimeout: (callback: () => void, delayMs: number) => unknown
    clearTimeout: (handle: unknown) => void
}

export interface PracticeTracker {
    isActive: () => boolean
    badgeMounted: () => void
    badgeUnmounted: () => void
    practiceEnded: () => void
    reset: () => void
}

// State machine behind the channel. onChange fires only on real changes.
// reset() (host: runner remounted, stage changed) drops a pending grace timer
// and a stale "on"; a badge that is mounted right now keeps the label on, so
// the order of the host's and the runner's effects does not matter.
export function createPracticeTracker(
    onChange: (active: boolean) => void,
    scheduler: PracticeScheduler,
    graceMs = PRACTICE_BADGE_GRACE_MS
): PracticeTracker {
    let mountedBadges = 0
    let active = false
    // set by the practice-complete screen; a badge that is still mounted
    // then must not switch the label back on through reset()
    let endedSinceMount = false
    let pendingOff: unknown = null

    const cancelPendingOff = () => {
        if (pendingOff === null) return
        scheduler.clearTimeout(pendingOff)
        pendingOff = null
    }

    const setActive = (next: boolean) => {
        if (next === active) return
        active = next
        onChange(next)
    }

    return {
        isActive: () => active,
        badgeMounted: () => {
            mountedBadges += 1
            endedSinceMount = false
            cancelPendingOff()
            setActive(true)
        },
        badgeUnmounted: () => {
            mountedBadges = Math.max(0, mountedBadges - 1)
            if (mountedBadges > 0 || !active) return
            cancelPendingOff()
            pendingOff = scheduler.setTimeout(() => {
                pendingOff = null
                if (mountedBadges === 0) setActive(false)
            }, graceMs)
        },
        practiceEnded: () => {
            endedSinceMount = true
            cancelPendingOff()
            setActive(false)
        },
        reset: () => {
            cancelPendingOff()
            setActive(mountedBadges > 0 && !endedSinceMount)
        }
    }
}

// Trials actually scored: practice-tagged trials excluded (same rule as
// filterMainTrials in practice.tsx; untagged legacy trials count).
export function countMainTrials(trials: ReadonlyArray<{ isPractice?: unknown }>): number {
    return trials.filter((trial) => trial?.isPractice !== true).length
}

// Whether a validated task config schedules practice trials. The frame then
// reserves the label slot for the whole run, so nothing moves when practice
// ends and the main trials begin.
export function configHasPractice(config: unknown): boolean {
    if (!config || typeof config !== "object") return false
    const practiceTrials = Number((config as { practiceTrials?: unknown }).practiceTrials)
    return Number.isFinite(practiceTrials) && practiceTrials > 0
}

// One tracker per page (browser only); hosts subscribe through the window
// event, like TASK_PROGRESS_EVENT.
let browserTracker: PracticeTracker | null = null

function getBrowserTracker(): PracticeTracker | null {
    if (typeof window === "undefined") return null
    if (!browserTracker) {
        browserTracker = createPracticeTracker(
            (active) => {
                window.dispatchEvent(new CustomEvent<TaskPracticeDetail>(TASK_PRACTICE_EVENT, { detail: { active } }))
            },
            {
                setTimeout: (callback, delayMs) => window.setTimeout(callback, delayMs),
                clearTimeout: (handle) => window.clearTimeout(handle as number)
            }
        )
    }
    return browserTracker
}

// runner side (practice.tsx)
export function reportPracticeBadgeMounted() {
    getBrowserTracker()?.badgeMounted()
}

export function reportPracticeBadgeUnmounted() {
    getBrowserTracker()?.badgeUnmounted()
}

export function reportPracticeEnded() {
    getBrowserTracker()?.practiceEnded()
}

// host side (page frame)
export function resetTaskPractice() {
    getBrowserTracker()?.reset()
}

export function isTaskPracticeActive(): boolean {
    return browserTracker?.isActive() ?? false
}

export function subscribeTaskPractice(listener: () => void): () => void {
    if (typeof window === "undefined") return () => {}
    window.addEventListener(TASK_PRACTICE_EVENT, listener)
    return () => window.removeEventListener(TASK_PRACTICE_EVENT, listener)
}
