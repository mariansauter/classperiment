import type { ServerConfig } from "./apiContract"
import { designFactors, drawAssignment, type Assignment } from "./assignment"
import { clearFcProgress, fcProgressKey } from "./tasks/falseConsensusLogic"
import { clearFdlProgress, fdlProgressKey, type FdlProgressStore } from "./tasks/fourDeckLearningLogic"
import type { TaskRunContext } from "./tasks/runContext"
import { createRng } from "./tasks/taskMath"
import type { TaskAssignmentDesign } from "./tasks/taskMetadata"
import { storedSessionConfig } from "./tasks/storedSessionConfig"
import { acceptedTaskVersions } from "./taskVersionCompat"

// The participant preview of a session (v0.20.9, a lecturer's wish): the lecturer
// opens /try/<task>?session=<CODE> from the dashboard and runs the task with
// that session's settings. The page reads the session state the way the
// student pages do (GET /api/session?intent=sync, no new endpoint) and sends
// nothing back: no join, no start, no summary, so the preview never counts.
// This module is the pure part: the code in the URL, the state read and the
// rule which settings the run uses (shared with the tests).

// the query parameter of the try page
export const PREVIEW_SESSION_PARAM = "session"
// how much of a malformed value the page passes on and names in its notice
export const PREVIEW_SESSION_PARAM_MAX = 12

// a session code is six letters or digits (sessionLifecycle.ts); older codes
// may still hold letters outside today's alphabet, so any A-Z and 0-9 pass
const SESSION_CODE_PATTERN = /^[A-Z0-9]{6}$/

// The code from the URL in the form the server stores it, or null for a
// missing or malformed one
export function normalizePreviewCode(raw: string | null | undefined): string | null {
    if (typeof raw !== "string") return null
    const code = raw.trim().toUpperCase()
    return SESSION_CODE_PATTERN.test(code) ? code : null
}

// The dashboard's link to the preview of its session (opened in a new tab)
export function participantPreviewPath(locale: string, taskName: string, sessionCode: string): string {
    return `/${locale}/try/${encodeURIComponent(taskName)}?${PREVIEW_SESSION_PARAM}=${encodeURIComponent(sessionCode)}`
}

// What the state read returned: the session's public configuration, no
// session with this code (404, or a malformed code that is never sent), or
// no usable answer (network, rate limit, server error)
export type PreviewSessionState =
    | { code: string; status: "found"; serverConfig: Pick<ServerConfig, "taskName" | "taskVersion" | "config"> & Partial<Pick<ServerConfig, "experimental" | "materialLanguage">> }
    | { code: string; status: "notFound" }
    | { code: string; status: "unavailable" }

// Why the preview runs the default settings after all
export type PreviewFallbackReason = "notFound" | "otherTask" | "outdated" | "unavailable"

export type TryConfigResolution =
    // a plain /try run (no session in the URL): the task's defaults
    | { source: "default" }
    // the session's settings (v0.25: and its material language, absent for
    // each device's own language, which is then the page's)
    | { source: "session"; sessionCode: string; config: unknown; experimental?: boolean; materialLanguage?: string }
    // a session was named but cannot be previewed here: the defaults, with
    // a notice saying why (otherTask names the session's own task)
    | { source: "fallback"; sessionCode: string; reason: PreviewFallbackReason; sessionTaskName?: string }

// Which settings the try page runs. No state (no code in the URL): the
// defaults. A session of this task in a version the app still runs: its
// settings. Anything else falls back to the defaults with a reason: an
// unknown code, a session of another task, a session created before the
// task got a new version (students cannot continue it either), or no answer.
export function resolveTryConfig(sessionState: PreviewSessionState | null, taskName: string): TryConfigResolution {
    if (!sessionState) return { source: "default" }
    const sessionCode = sessionState.code
    if (sessionState.status !== "found") return { source: "fallback", sessionCode, reason: sessionState.status }
    const { serverConfig } = sessionState
    if (serverConfig.taskName !== taskName) {
        return { source: "fallback", sessionCode, reason: "otherTask", sessionTaskName: serverConfig.taskName }
    }
    if (!acceptedTaskVersions(taskName).includes(serverConfig.taskVersion)) {
        return { source: "fallback", sessionCode, reason: "outdated" }
    }
    return {
        source: "session",
        sessionCode,
        // as the students' runner reads it: a session stored before its task
        // had practice trials runs without them (storedSessionConfig)
        config: storedSessionConfig(taskName, serverConfig.config),
        ...(typeof serverConfig.experimental === "boolean" ? { experimental: serverConfig.experimental } : {}),
        ...(typeof serverConfig.materialLanguage === "string" ? { materialLanguage: serverConfig.materialLanguage } : {})
    }
}

type FetchLike = (input: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>

// One state read, as the student pages poll it (sessionSync.ts), mapped to
// a PreviewSessionState. Read-only: GET with intent=sync changes nothing on
// the server.
export async function readPreviewSessionState(code: string, fetchImpl: FetchLike, signal?: AbortSignal): Promise<PreviewSessionState> {
    try {
        const response = await fetchImpl(`/api/session?code=${encodeURIComponent(code)}&intent=sync`, { signal })
        if (response.status === 404) return { code, status: "notFound" }
        if (!response.ok) return { code, status: "unavailable" }
        const payload = await response.json() as { ok?: unknown; serverConfig?: unknown } | null
        const serverConfig = payload?.serverConfig as { taskName?: unknown; taskVersion?: unknown; config?: unknown; experimental?: unknown; materialLanguage?: unknown } | undefined
        if (payload?.ok !== true || !serverConfig || typeof serverConfig.taskName !== "string" || typeof serverConfig.taskVersion !== "string") {
            return { code, status: "unavailable" }
        }
        return {
            code,
            status: "found",
            serverConfig: {
                taskName: serverConfig.taskName,
                taskVersion: serverConfig.taskVersion,
                config: serverConfig.config,
                ...(typeof serverConfig.experimental === "boolean" ? { experimental: serverConfig.experimental } : {}),
                ...(typeof serverConfig.materialLanguage === "string" ? { materialLanguage: serverConfig.materialLanguage } : {})
            }
        }
    } catch (error) {
        if ((error as Error | null)?.name === "AbortError") throw error
        return { code, status: "unavailable" }
    }
}

// --- the versions of a preview -----------------------------------------------

const DESIGN_MESSAGES = "pages.instructorSession.design"

// a message by its key, or undefined where there is none
export type MessageLookup = (key: string) => string | undefined

// a factor the preview names and lets the lecturer switch, with its levels
export interface PreviewVersionFactor {
    key: string
    isCondition: boolean
    label: string
    levels: Array<{ value: string; name: string }>
}

// The factors the preview names: the condition (the versions the dashboard
// compares, called "Version"), and a balanced factor only where the
// dashboard has a name for it and for every one of its levels. The others
// (orders, offsets, key sides without names) are not shown and are drawn
// afresh for every run, as /try does: their internal keys never reach the
// page. A factor with a level without a name is left out as well (the tests
// check that every condition has its names).
export function previewVersionFactors(design: TaskAssignmentDesign, taskName: string, lookup: MessageLookup, conditionLabel: string): PreviewVersionFactor[] {
    const shown: PreviewVersionFactor[] = []
    for (const factor of designFactors(design)) {
        const isCondition = factor === design.condition
        const names = factor.levels.map((level) => lookup(`${DESIGN_MESSAGES}.${taskName}.levels.${level}.name`))
        if (names.some((name) => !name)) continue
        const label = isCondition
            ? conditionLabel
            : lookup(`${DESIGN_MESSAGES}.${taskName}.factorNames.${factor.key}`) ?? lookup(`${DESIGN_MESSAGES}.factorNames.${factor.key}`)
        if (!label) continue
        shown.push({ key: factor.key, isCondition, label, levels: factor.levels.map((value, index) => ({ value, name: names[index] as string })) })
    }
    return shown
}

// the version shown, for the note: the condition by its name alone, a
// balanced factor as "name: level"
export function describePreviewVersion(factors: readonly PreviewVersionFactor[], assignment: Assignment): string {
    return factors
        .map((factor) => {
            const level = factor.levels.find((entry) => entry.value === assignment[factor.key])?.name ?? ""
            return factor.isCondition ? level : `${factor.label}: ${level}`
        })
        .join("; ")
}

// The assignment of a preview run: the shown factors keep the version drawn
// when the settings arrived (seed) or the one the lecturer picked; the
// factors not shown come from the run's own draw (runSeed, new per start)
export function drawPreviewAssignment(design: TaskAssignmentDesign, shownKeys: readonly string[], seed: number, runSeed: number, chosen: Assignment): Assignment {
    const kept = drawAssignment(design, createRng(seed))
    const perRun = drawAssignment(design, createRng(runSeed))
    const assignment: Assignment = {}
    for (const factor of designFactors(design)) {
        const pick = chosen[factor.key]
        assignment[factor.key] = !shownKeys.includes(factor.key)
            ? perRun[factor.key]
            : pick && factor.levels.includes(pick) ? pick : kept[factor.key]
    }
    return assignment
}

// whether the lecturer switched a shown factor away from the drawn version
export function previewVersionPicked(design: TaskAssignmentDesign, shownKeys: readonly string[], seed: number, chosen: Assignment): boolean {
    const kept = drawAssignment(design, createRng(seed))
    return designFactors(design).some((factor) => {
        const pick = chosen[factor.key]
        return shownKeys.includes(factor.key) && Boolean(pick) && factor.levels.includes(pick) && pick !== kept[factor.key]
    })
}

// --- the progress a runner keeps in the tab ----------------------------------

const TRY_CONTEXT: TaskRunContext = { kind: "try" }

// Two runners resume an interrupted /try run of this tab from its stored
// progress (false consensus by the page's path, four decks by the path and
// query) and then ignore the assignment they are given. A preview start
// drops that progress first, so the run shows the version the page names,
// not an earlier preview's or a plain /try run's. The runners stay as they
// are; their own key and clear functions are used.
export function clearTryProgress(taskName: string, location: { pathname: string; search: string }, storage: FdlProgressStore | null): void {
    if (taskName === "false_consensus") clearFcProgress(fcProgressKey(TRY_CONTEXT, location.pathname), storage as Storage | null)
    if (taskName === "four_deck_learning") clearFdlProgress(storage, fdlProgressKey(TRY_CONTEXT, `${location.pathname}${location.search}`))
}
