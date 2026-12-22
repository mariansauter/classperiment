import type { ServerConfig } from "../apiContract"
import { safeLocalStorage } from "./safeStorage"

export interface StudentSessionResolutionInput {
    sessionCode: string
    consentAgreed: boolean
    resultsLength: number
    incomingCode?: string | null
    discardCompletedSession?: boolean
}

export interface StudentSessionResolution {
    savedSessionCode: string
    requestedCode: string
    hasSavedSession: boolean
    hasRequestedCode: boolean
    isCompleted: boolean
    hasUnfinishedSession: boolean
    sameRequestedCode: boolean
    shouldDiscardSavedState: boolean
    shouldAdoptRequestedCode: boolean
    shouldShowResumeBanner: boolean
    nextSessionCode: string
    resumeHref: string | null
}

type StorageAdapter = Pick<Storage, "removeItem">

export function normalizeSessionCode(code?: string | null) {
    return (code ?? "").trim().toUpperCase()
}

export function getSummaryQueueKey(sessionCode: string) {
    return `summary_queue_${normalizeSessionCode(sessionCode)}`
}

// set while the device has ended the sharing of its result and the server
// has not yet confirmed that the summary is deleted (the result page asks
// again on its next visit); removed with the confirmation
export function getSummaryWithdrawKey(sessionCode: string) {
    return `summary_withdraw_${normalizeSessionCode(sessionCode)}`
}

// Tasks with holdResultUntilReveal keep the student's own result back until
// the instructor reveals the class result or ends the session. A session that
// is gone (purged or expired before this browser saw either) lifts the hold
// too, or the result would stay hidden for good.
export function holdsOwnResult({
    holdResultUntilReveal,
    revealStage,
    status,
    isSessionGone
}: {
    holdResultUntilReveal: boolean | undefined
    revealStage: string | undefined
    status: string | undefined
    isSessionGone: boolean
}) {
    return holdResultUntilReveal === true && revealStage === "hidden" && status !== "ended" && !isSessionGone
}

export function getStudentResumeHref({
    sessionCode,
    consentAgreed,
    resultsLength
}: Pick<StudentSessionResolutionInput, "sessionCode" | "consentAgreed" | "resultsLength">) {
    const normalizedCode = normalizeSessionCode(sessionCode)

    if (!normalizedCode || resultsLength > 0) {
        return null
    }

    return consentAgreed
        ? `/instructions?code=${normalizedCode}`
        : `/consent?code=${normalizedCode}`
}

export function resolveStudentSession({
    sessionCode,
    consentAgreed,
    resultsLength,
    incomingCode,
    discardCompletedSession = true
}: StudentSessionResolutionInput): StudentSessionResolution {
    const savedSessionCode = normalizeSessionCode(sessionCode)
    const requestedCode = normalizeSessionCode(incomingCode)
    const hasSavedSession = savedSessionCode.length > 0
    const hasRequestedCode = requestedCode.length > 0
    const isCompleted = resultsLength > 0
    const hasUnfinishedSession = hasSavedSession && !isCompleted
    const sameRequestedCode = hasSavedSession && hasRequestedCode && savedSessionCode === requestedCode
    const shouldDiscardSavedState = hasSavedSession && (
        (discardCompletedSession && isCompleted) ||
        (hasRequestedCode && !sameRequestedCode)
    )
    const shouldAdoptRequestedCode = hasRequestedCode && (shouldDiscardSavedState || savedSessionCode !== requestedCode)

    return {
        savedSessionCode,
        requestedCode,
        hasSavedSession,
        hasRequestedCode,
        isCompleted,
        hasUnfinishedSession,
        sameRequestedCode,
        shouldDiscardSavedState,
        shouldAdoptRequestedCode,
        shouldShowResumeBanner: hasUnfinishedSession && !hasRequestedCode,
        nextSessionCode: hasRequestedCode ? requestedCode : savedSessionCode,
        resumeHref: getStudentResumeHref({
            sessionCode: savedSessionCode,
            consentAgreed,
            resultsLength
        })
    }
}

// Entry pages (join link / QR code): a finished phone that opens the link of
// the session it already holds would normally be discarded and join afresh.
// After an instructor reset that is wrong: the phone still belongs to the
// session and a fresh join is refused while joining is locked. So when the
// saved state is a completed run of the SAME session, with consent and a
// stored config, the entry first asks the server whether a new run began
// (one sync read, see applySyncedSessionState) and only discards if not.
export function shouldCheckRunBeforeDiscard(
    resolution: Pick<StudentSessionResolution, "sameRequestedCode" | "isCompleted">,
    { consentAgreed, hasActiveConfig }: { consentAgreed: boolean; hasActiveConfig: boolean }
): boolean {
    return resolution.sameRequestedCode && resolution.isCompleted && consentAgreed && hasActiveConfig
}

export function clearQueuedSummaryRetry(sessionCode: string, storage?: StorageAdapter) {
    const normalizedCode = normalizeSessionCode(sessionCode)
    if (!normalizedCode) return

    // the safe helper: a browser that blocks storage throws on the access itself
    const resolvedStorage = storage ?? safeLocalStorage
    resolvedStorage.removeItem(getSummaryQueueKey(normalizedCode))
    resolvedStorage.removeItem(getSummaryWithdrawKey(normalizedCode))
}

export function discardStudentSessionState({
    sessionCode,
    resetState,
    storage
}: {
    sessionCode: string
    resetState: () => void
    storage?: StorageAdapter
}) {
    clearQueuedSummaryRetry(sessionCode, storage)
    resetState()
}

// One-tap successor join ("Join next task"): behaves exactly like typing the
// code fresh on the landing page — discards the finished session's state and
// returns the consent href (consent is per-session and is asked again).
export function applyFreshJoin({
    requestedCode,
    sessionCode,
    consentAgreed,
    resultsLength,
    resetState,
    setSessionCode,
    storage
}: {
    requestedCode: string
    sessionCode: string
    consentAgreed: boolean
    resultsLength: number
    resetState: () => void
    setSessionCode: (code: string) => void
    storage?: StorageAdapter
}) {
    const resolution = resolveStudentSession({
        sessionCode,
        consentAgreed,
        resultsLength,
        incomingCode: requestedCode
    })

    applyStudentSessionResolution(resolution, {
        resetState,
        setSessionCode,
        storage
    })

    return `/consent?code=${resolution.nextSessionCode}`
}

export function applyStudentSessionResolution(
    resolution: StudentSessionResolution,
    {
        resetState,
        setSessionCode,
        storage,
        adoptRequestedCode = true
    }: {
        resetState: () => void
        setSessionCode: (code: string) => void
        storage?: StorageAdapter
        adoptRequestedCode?: boolean
    }
) {
    let didApply = false

    if (resolution.shouldDiscardSavedState) {
        discardStudentSessionState({
            sessionCode: resolution.savedSessionCode,
            resetState,
            storage
        })
        didApply = true
    }

    if (adoptRequestedCode && resolution.shouldAdoptRequestedCode) {
        setSessionCode(resolution.requestedCode)
        didApply = true
    }

    return didApply
}

// --- Run tracking (instructor "Reset Session") ------------------------------

export function getCelebrationKey(sessionCode: string) {
    return `celebration_shown_${normalizeSessionCode(sessionCode)}`
}

// What the phone knows vs. what the server reports. runId changes on every
// reset; createdAtIso is fixed for the lifetime of a session.
export interface RunIdentity {
    runId?: string
    createdAtIso?: string
}

export type RunComparison = "same" | "adopt" | "newRun" | "otherSession"

// "same":         nothing to do.
// "adopt":        the phone joined before run ids existed (or holds none):
//                 store the server's id, clear nothing.
//                 TODO(remove-compat-runid): once the server rejects summaries
//                 without a run id, treat a missing local id like "newRun"
//                 (return "newRun" instead of "adopt" in compareStudentRun).
// "newRun":       the instructor reset the session: this phone's results
//                 belong to the previous run.
// "otherSession": the code now belongs to a different session (created at
//                 another time): consent and config are not valid for it.
export function compareStudentRun(local: RunIdentity, server: RunIdentity): RunComparison {
    if (local.createdAtIso && server.createdAtIso && local.createdAtIso !== server.createdAtIso) {
        return "otherSession"
    }
    // a server without run ids has nothing to compare
    if (!server.runId) return "same"
    if (!local.runId) return "adopt"
    return local.runId === server.runId ? "same" : "newRun"
}

// The one place where the student screens (instructions, task, result, and
// the consent page for a finished phone that re-opens the join link) apply
// a sync response. Besides the live status it detects a reset:
// - "newRun" clears only the run — results (inside startNewRun), the queued
//   summary retry and the celebration flag — and keeps session code, consent,
//   sharing choice and test lane, so no new join is needed (joining may be
//   locked).
// - "otherSession" discards everything, as leaving the session does; the
//   caller sends the student to the landing page.
// Returns the comparison so the screen can react (redirect, remount runner).
export function applySyncedSessionState({
    sessionCode,
    localConfig,
    serverConfig,
    updateConfigState,
    startNewRun,
    resetState,
    storage
}: {
    sessionCode: string
    localConfig: RunIdentity | null
    serverConfig: ServerConfig
    updateConfigState: (updates: Partial<ServerConfig>) => void
    startNewRun: (updates: Partial<ServerConfig>) => void
    resetState: () => void
    storage?: StorageAdapter
}): RunComparison {
    const liveState: Partial<ServerConfig> = {
        status: serverConfig.status,
        revealStage: serverConfig.revealStage,
        feedbackUrl: serverConfig.feedbackUrl,
        // a flag only: the link itself comes with an accepted summary
        hasCompletionLink: serverConfig.hasCompletionLink,
        successorCode: serverConfig.successorCode
    }

    // no stored config: the screens redirect away on their own
    if (!localConfig) return "same"

    const comparison = compareStudentRun(localConfig, serverConfig)
    // the safe helper: on a phone that blocks storage the plain access threw
    // here, before the status update below, and the waiting room never
    // noticed the start
    const resolvedStorage = storage ?? safeLocalStorage

    if (comparison === "otherSession") {
        resolvedStorage.removeItem(getCelebrationKey(sessionCode))
        discardStudentSessionState({ sessionCode, resetState, storage: resolvedStorage })
        return comparison
    }

    if (comparison === "newRun") {
        clearQueuedSummaryRetry(sessionCode, resolvedStorage)
        resolvedStorage.removeItem(getCelebrationKey(sessionCode))
        startNewRun({ ...liveState, runId: serverConfig.runId })
        return comparison
    }

    updateConfigState(comparison === "adopt" ? { ...liveState, runId: serverConfig.runId } : liveState)
    return comparison
}

// The answer to a summary can arrive after the phone has moved on: a pending
// retry or an open request outlives the result page when the student taps
// Exit or "Join next task". It may mark the stored state as accepted (and
// store the completion link that came with it) only while that state still
// holds the session and run the summary was sent for; otherwise one
// session's link would show up in the next.
export function isSummaryOfStoredRun(
    stored: { sessionCode: string; activeConfig: RunIdentity | null },
    summary: { sessionCode: string; runId?: string }
): boolean {
    if (!stored.activeConfig) return false
    if (normalizeSessionCode(stored.sessionCode) !== normalizeSessionCode(summary.sessionCode)) return false
    // a summary without run id (bundle from before run ids) has no run to compare
    return summary.runId === undefined || summary.runId === stored.activeConfig.runId
}

// "joined" / "taskStarted" pings are sent once per device, session and run.
// The guard lives at module level so the instructions and the task page share
// it; keyed by run, the pings fire again after a reset and the dashboard
// counters (which the reset cleared) refill. In-memory only: a reload sends
// the ping again, which the server treats as a no-op.
const sentPingKeys = new Set<string>()

export function claimSessionPing(intent: "joined" | "taskStarted", sessionCode: string, runId?: string): boolean {
    const key = `${intent}:${normalizeSessionCode(sessionCode)}:${runId ?? ""}`
    if (sentPingKeys.has(key)) return false
    sentPingKeys.add(key)
    return true
}

// a ping that failed to send may be tried again on the next mount
export function releaseSessionPing(intent: "joined" | "taskStarted", sessionCode: string, runId?: string) {
    sentPingKeys.delete(`${intent}:${normalizeSessionCode(sessionCode)}:${runId ?? ""}`)
}
