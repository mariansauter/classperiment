import { getTaskDefinition, taskDefinitions } from "./tasks/taskMetadata"

// A new taskVersion marks a summary that keeps its field names but measures
// something else: a rebuilt paradigm (classic card sorting and Posner letter
// match become 2.0) or a new unit (visual search counts its slopes per item
// on the screen since 2.0). Results of two versions of a task are therefore not
// comparable, and every place that sets classes side by side (rankings,
// compare page, COIL links) checks the version as well as the task.

// The version new sessions of a task run; undefined for a task the app no
// longer has
export function currentTaskVersion(taskName: string): string | undefined {
    return getTaskDefinition(taskName)?.taskVersion
}

// Every version a session of the task can run now (several when the version
// follows the settings, TaskDefinition.versionFor); empty for a task the app
// no longer has
export function acceptedTaskVersions(taskName: string): readonly string[] {
    const definition = getTaskDefinition(taskName)
    if (!definition) return []
    return definition.versions ?? [definition.taskVersion]
}

// v0.24.0 (REL-M1): whether the running app can still fill a session of this
// task version. A session created before an update that gave its task a new
// version (and did not keep the old one in `versions`) refuses every summary
// of the updated app (ingestSummary); the dashboard warns and offers a clone,
// and Start refuses such a session.
export function isSessionTaskVersionAccepted(taskName: string, taskVersion: string): boolean {
    return acceptedTaskVersions(taskName).includes(taskVersion)
}

// The current version of every task the app has, by task name (the rankings
// listing without a task filter lists each task in this version only)
export function currentTaskVersions(): Record<string, string> {
    return Object.fromEntries(
        Object.entries(taskDefinitions).map(([taskName, definition]) => [taskName, definition.taskVersion])
    )
}

// A session keeps the version it was created with, also across a restart.
// One of an earlier version cannot be published: the task's ranking lists
// only the current version, so the row would never appear there. A task the
// app no longer has keeps listing its rows (publicationListing.ts), so its
// sessions count as current.
export function isCurrentTaskVersion(taskName: string, taskVersion: string): boolean {
    const current = currentTaskVersion(taskName)
    return current === undefined || current === taskVersion
}

export type PublicationTaskMatch = "comparable" | "differentTasks" | "differentVersions"

type TaskIdentity = { taskName: string; taskVersion: string }

// Two publications share a y-axis on the compare page, and may be linked as
// COIL partners, only when they ran the same task in the same version
export function matchPublicationTasks(a: TaskIdentity, b: TaskIdentity): PublicationTaskMatch {
    if (a.taskName !== b.taskName) return "differentTasks"
    if (a.taskVersion !== b.taskVersion) return "differentVersions"
    return "comparable"
}

// The keys that a summary labelled with this task and version lacks although
// the task requires them for that version (requiredSummaryKeys on the task
// definition; a null value counts as present). Non-empty means the summary
// was computed by a page loaded before the version came out: a page of
// v0.12.3 or earlier labels its summary with the session's version but
// computes the old way (later pages send their own version). A task or
// version without requirements never lacks anything.
export function missingRequiredSummaryKeys(taskName: string, taskVersion: string, summary: unknown): string[] {
    const requirements = getTaskDefinition(taskName)?.requiredSummaryKeys
    if (!requirements || !Object.prototype.hasOwnProperty.call(requirements, taskVersion)) return []

    const present = typeof summary === "object" && summary !== null ? summary as Record<string, unknown> : {}
    return requirements[taskVersion].filter((key) => !Object.prototype.hasOwnProperty.call(present, key) || present[key] === undefined)
}
