// The side buttons of the shared pad from the runner's point of view
// (v0.16.3), a channel like taskProgress.ts: a runner whose two categories
// change during the run (the IAT: Blumen / Insekten, then Angenehm /
// Unangenehm, then the combined pairs) reports the labels of the current
// section, and the task page and /try show them on the two rails instead of
// the task's fixed response buttons. null returns to the fixed buttons.
// Optional by design: a runner that never reports keeps the catalog's
// buttons (or the ones of its assignment, responseButtonsFor).
export const TASK_RAIL_LABELS_EVENT = "cogclass:task-rail-labels"

export interface TaskRailLabelsDetail {
    // left and right; null: the task's own buttons again
    labels: readonly [string, string] | null
    // the language of the labels when it is not the page's (task material
    // in German on an English page): hyphenation follows it
    lang?: string
}

export function reportRailLabels(labels: readonly [string, string] | null, lang?: string) {
    if (typeof window === "undefined") return
    window.dispatchEvent(new CustomEvent<TaskRailLabelsDetail>(TASK_RAIL_LABELS_EVENT, {
        detail: { labels: labels ? [labels[0], labels[1]] : null, ...(lang ? { lang } : {}) }
    }))
}

export function isRailLabelsDetail(value: unknown): value is TaskRailLabelsDetail {
    if (!value || typeof value !== "object") return false
    const { labels } = value as { labels?: unknown }
    return labels === null || (Array.isArray(labels) && labels.length === 2 && labels.every((label) => typeof label === "string" && label.length > 0))
}
