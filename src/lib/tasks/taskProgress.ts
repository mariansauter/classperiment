// Lightweight progress channel from task runners to the task-page chrome.
// Runners with a fixed trial count dispatch after each completed trial; the
// task page renders a thin, layout-stable progress bar from it. Optional by
// design: adaptive tasks without a known total simply never report, and no
// bar is shown.
export const TASK_PROGRESS_EVENT = "cogclass:task-progress"

export interface TaskProgressDetail {
    completed: number
    total: number
}

export function reportTaskProgress(completed: number, total: number) {
    if (typeof window === "undefined") return
    if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(completed)) return
    window.dispatchEvent(new CustomEvent<TaskProgressDetail>(TASK_PROGRESS_EVENT, {
        detail: { completed: Math.max(0, Math.min(completed, total)), total }
    }))
}
