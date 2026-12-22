// v0.36.3 (interviews with lecturers, 2026-12): the way from the task
// catalogue to a session. Almost every lecturer opened the catalogue when
// they wanted to create a session, and it had no way on. The catalogue and
// each task's solo page now link to the Create page; from a task's page the
// link carries the task, which the Create page then has chosen.
//
// The link only names the task. Every setting keeps its default, as after a
// click on the task's row; a lesson link (?preset=) or a template
// (?template=) in the same address wins, since both carry a whole setup.

export const TASK_LINK_PARAM = "task"

// the Create page with the task chosen (a path for the locale-aware Link)
export function classLinkPath(taskName: string): string {
    return `/instructor?${TASK_LINK_PARAM}=${encodeURIComponent(taskName)}`
}

// the task a Create page address asks for, or null: no parameter, a setup
// link beside it, or a name that is no task (an address is typed by anyone)
export function readTaskLink(
    params: { task: string | null; preset: string | null; template: string | null },
    isTask: (taskName: string) => boolean
): string | null {
    const { task, preset, template } = params
    if (!task || preset || template) return null
    if (task.length > 64 || !/^[a-z0-9_]+$/.test(task)) return null
    return isTask(task) ? task : null
}
