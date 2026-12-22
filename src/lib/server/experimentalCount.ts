import { hasDirectionRule } from "../tasks/expectedDirection"
import { getTaskDefinition, taskVersionForConfig } from "../tasks/taskMetadata"
import { isSuccessfulSession, EXPERIMENTAL_THRESHOLDS } from "../experimentalStatus"

// The count behind the status "in Erprobung", from the anonymous usage rows
// (one per session): per task and task version the successful sessions, the
// different days they ran on and how often the class result went the
// expected way. Pure functions over rows the digest fetched; the nightly
// digest names the tasks that reached the threshold (experimentalStatus.ts) and the
// sessions whose result went the opposite way. Nothing here lifts a status:
// that stays a change in taskMetadata.ts on the operator's word.

export type ExperimentalUsageRow = {
    taskName: string
    // null: a row written before the column existed
    taskVersion: string | null
    experimental: boolean | null
    direction: string | null
    startedCount: number
    finishedCount: number
    // when the session ran: its start, else its creation
    at: Date
}

// what the count needs to know about a task that is experimental today
export type ExperimentalTaskInfo = {
    // the version of the task's default settings
    defaultVersion: string | null
    // experimental only with some settings (digit span's protocol)
    conditional: boolean
    hasRule: boolean
}

export function experimentalTaskInfo(taskName: string): ExperimentalTaskInfo | null {
    const definition = getTaskDefinition(taskName)
    if (!definition?.experimental) return null
    return {
        defaultVersion: taskVersionForConfig(definition, definition.defaultConfig) ?? null,
        conditional: Boolean(definition.experimentalWhen),
        hasRule: hasDirectionRule(taskName)
    }
}

export type ExperimentalTaskCount = {
    taskName: string
    taskVersion: string | null
    // different civil days with a successful session
    days: number
    sessions: number
    // of them, sessions from before the columns existed: no version, no direction
    earlier: number
    expected: number
    unclear: number
    opposite: number
    hasRule: boolean
}

// Every experimental task version with at least one successful session,
// the most days first. A row counts when its session ran as experimental. A
// row from before the columns existed says neither that nor its version: it
// counts for a task that is experimental with every setting, under the
// version of the default settings, and is reported apart (earlier).
export function countExperimentalTasks(
    rows: readonly ExperimentalUsageRow[],
    dayKey: (at: Date) => string,
    infoOf: (taskName: string) => ExperimentalTaskInfo | null = experimentalTaskInfo
): ExperimentalTaskCount[] {
    const groups = new Map<string, ExperimentalTaskCount & { dayKeys: Set<string> }>()
    for (const row of rows) {
        if (!isSuccessfulSession(row)) continue
        const info = infoOf(row.taskName)
        if (!info) continue
        const earlier = row.experimental === null
        if (earlier ? info.conditional : row.experimental !== true) continue
        const taskVersion = (earlier ? null : row.taskVersion) ?? info.defaultVersion
        const key = `${row.taskName}\u0000${taskVersion ?? ""}`
        let group = groups.get(key)
        if (!group) {
            group = { taskName: row.taskName, taskVersion, days: 0, sessions: 0, earlier: 0, expected: 0, unclear: 0, opposite: 0, hasRule: info.hasRule, dayKeys: new Set() }
            groups.set(key, group)
        }
        group.sessions += 1
        group.dayKeys.add(dayKey(row.at))
        if (earlier) group.earlier += 1
        else if (row.direction === "expected") group.expected += 1
        else if (row.direction === "unclear") group.unclear += 1
        else if (row.direction === "opposite") group.opposite += 1
    }
    return Array.from(groups.values())
        .map(({ dayKeys, ...group }) => ({ ...group, days: dayKeys.size }))
        .sort((a, b) => b.days - a.days || b.sessions - a.sessions || a.taskName.localeCompare(b.taskName))
}

export function experimentalTasksReached(counts: readonly ExperimentalTaskCount[]): ExperimentalTaskCount[] {
    return counts.filter((count) => count.days >= EXPERIMENTAL_THRESHOLDS.minDays)
}

export type ExperimentalOppositeSession = { taskName: string; taskVersion: string | null; finishedCount: number }

// The successful experimental sessions since `since` whose class result
// went the opposite way: the only outcome the digest reports on its own.
export function oppositeExperimentalSessions(rows: readonly ExperimentalUsageRow[], since: Date): ExperimentalOppositeSession[] {
    return rows
        .filter((row) => row.experimental === true && row.direction === "opposite" && isSuccessfulSession(row) && row.at.getTime() >= since.getTime())
        .sort((a, b) => a.at.getTime() - b.at.getTime())
        .map((row) => ({ taskName: row.taskName, taskVersion: row.taskVersion, finishedCount: row.finishedCount }))
}
