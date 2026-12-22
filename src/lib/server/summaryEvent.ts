// Pure validation for the summary ingest endpoint: no framework imports so
// it can be unit-tested (tests/summaryEvent.test.ts). The endpoint is
// unauthenticated — anyone who knows a session code can post to it — so an
// accepted event is rebuilt from checked fields only. A stored event with a
// non-string identifier or a nested value would break every later aggregate
// read of the whole session.

import { ACK_SUMMARY_INVALID_SHAPE, type SummaryEvent } from "../apiContract"
import { sanitizeDemographics } from "../demographics"
import { isDeviceClass } from "../deviceClass"
import { isSummaryLocaleFieldName, isSummaryLocaleFieldValue } from "../tasks/material/summaryFields"

// All registered tasks send FLAT summary objects (up to the 64-key cap; values
// are numbers, booleans, nulls or short strings such as "4.2" or a quadrant
// code like "TL") — anything nested or bigger is not a real task summary.
// v0.22.0 (owner decision 28): 60 -> 64, because Location Probability reaches
// exactly 60 keys with the locale fields (uiLocale, materialLanguage; see
// src/lib/tasks/material/summaryFields.ts, whose SUMMARY_KEY_LIMIT is this
// number); the reserve of 4 keeps those fields from being dropped when a task
// grows.
const MAX_SUMMARY_KEYS = 64
const MAX_SUMMARY_KEY_LENGTH = 80
const MAX_SUMMARY_STRING_LENGTH = 400
// identifiers are UUIDs (36 chars) and short codes; generous but bounded
const MAX_IDENTIFIER_LENGTH = 100
const MAX_USER_AGENT_LENGTH = 400

const QUALITY_NUMBER_KEYS = ["suspectRate", "timeoutRate", "completedTrials", "focusLostRate"] as const

export type SummaryEventParseResult =
    | { ok: true; event: SummaryEvent }
    // message keeps the wording of the pre-existing acks (their codes are
    // derived from it); code is set only for the wire-stable shape ack
    | { ok: false; message: string; code?: string }

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isIdentifier(value: unknown): value is string {
    return typeof value === "string" && value.length > 0 && value.length <= MAX_IDENTIFIER_LENGTH
}

function getSummaryShapeProblem(summary: Record<string, unknown>): string | null {
    const keys = Object.keys(summary)
    if (keys.length > MAX_SUMMARY_KEYS) {
        return "Summary has too many keys"
    }
    for (const key of keys) {
        if (key.length > MAX_SUMMARY_KEY_LENGTH || key === "__proto__") {
            return "Summary key not allowed"
        }
        const value = summary[key]
        if (typeof value === "string" && value.length > MAX_SUMMARY_STRING_LENGTH) {
            return "Summary string value too long"
        }
        if (typeof value === "object" && value !== null) {
            return "Summary values must be primitive"
        }
        // v0.22.0: the page locale, the material language and the currency
        // (summaryFields.ts) only in their own shape
        if (isSummaryLocaleFieldName(key) && !isSummaryLocaleFieldValue(key, value)) {
            return "Summary locale field not allowed"
        }
    }
    return null
}

// A rate computed as 0/0 in the browser arrives as null (JSON has no NaN), so
// null and absent are legitimate; any other non-number is not.
function readOptionalNumber(value: unknown): { ok: true; value: number | null } | { ok: false } {
    if (value === undefined || value === null) return { ok: true, value: null }
    if (typeof value === "number" && Number.isFinite(value)) return { ok: true, value }
    return { ok: false }
}

// Does a summary belong to the session's current run? Reset Session replaces
// the session's run id, so a result produced before the reset (a reloaded
// result page, a queued retry, a phone that was mid-task) carries the old id
// and must not enter the new run. A "no" is terminal for the client.
export function isSummaryRunAccepted(eventRunId: string | undefined, sessionRunId: string | undefined): boolean {
    // Compatibility (CHANGELOG, "Reset Session brings the phones back"): a
    // browser still running a bundle cached before that release, or a phone
    // that joined before the update and holds no run id yet, sends no runId
    // and is accepted.
    // TODO(remove-compat-runid): delete this early return so that a summary
    // without run id falls through to the comparison and is rejected.
    if (eventRunId === undefined) return true
    // a session without a run id cannot vouch for any
    if (sessionRunId === undefined) return false
    return eventRunId === sessionRunId
}

export function parseSummaryEvent(payload: unknown): SummaryEventParseResult {
    if (!isPlainObject(payload)) return { ok: false, message: "Invalid JSON" }

    if (!payload.version) return { ok: false, message: "Missing version" }
    if (!payload.sessionCode) return { ok: false, message: "Missing sessionCode" }
    if (!payload.clientId) return { ok: false, message: "Missing clientId" }
    if (!payload.taskName) return { ok: false, message: "Missing taskName" }
    if (!payload.summary) return { ok: false, message: "Missing summary object" }
    if (!payload.quality) return { ok: false, message: "Missing quality object" }
    if (!isPlainObject(payload.meta)) return { ok: false, message: "Missing meta object" }
    if (typeof payload.sentAtIso !== "string" || !payload.sentAtIso) return { ok: false, message: "Missing sentAtIso" }
    if (typeof payload.summaryId !== "string" || !payload.summaryId) return { ok: false, message: "Missing summaryId" }

    if (!isIdentifier(payload.version)) return { ok: false, message: "Invalid version" }
    if (!isIdentifier(payload.sessionCode)) return { ok: false, message: "Invalid sessionCode" }
    if (!isIdentifier(payload.clientId)) return { ok: false, message: "Invalid clientId" }
    if (!isIdentifier(payload.summaryId)) return { ok: false, message: "Invalid summaryId" }
    if (!isIdentifier(payload.taskName)) return { ok: false, message: "Invalid taskName" }
    if (!isIdentifier(payload.taskVersion)) return { ok: false, message: "Invalid taskVersion" }
    // optional: absent on bundles cached before the run id existed
    if (payload.runId !== undefined && payload.runId !== null && !isIdentifier(payload.runId)) {
        return { ok: false, message: "Invalid runId" }
    }
    if (payload.sentAtIso.length > MAX_IDENTIFIER_LENGTH || !Number.isFinite(Date.parse(payload.sentAtIso))) {
        return { ok: false, message: "Invalid sentAtIso" }
    }

    if (!isPlainObject(payload.summary)) {
        return { ok: false, message: "Summary must be an object", code: ACK_SUMMARY_INVALID_SHAPE }
    }
    const shapeProblem = getSummaryShapeProblem(payload.summary)
    if (shapeProblem) return { ok: false, message: shapeProblem, code: ACK_SUMMARY_INVALID_SHAPE }

    if (!isPlainObject(payload.quality)) return { ok: false, message: "Invalid quality object" }
    const quality: Record<string, number | boolean | null> = {}
    for (const key of QUALITY_NUMBER_KEYS) {
        const parsed = readOptionalNumber(payload.quality[key])
        if (!parsed.ok) return { ok: false, message: "Invalid quality object" }
        quality[key] = parsed.value
    }
    const isLowPrecision = payload.quality.isLowPrecision
    if (isLowPrecision !== undefined && isLowPrecision !== null && typeof isLowPrecision !== "boolean") {
        return { ok: false, message: "Invalid quality object" }
    }
    quality.isLowPrecision = isLowPrecision === true

    const userAgent = payload.meta.userAgent
    if (userAgent !== undefined && userAgent !== null && typeof userAgent !== "string") {
        return { ok: false, message: "Invalid meta object" }
    }
    const viewportWidth = readOptionalNumber(payload.meta.viewportWidth)
    const viewportHeight = readOptionalNumber(payload.meta.viewportHeight)
    if (!viewportWidth.ok || !viewportHeight.ok) return { ok: false, message: "Invalid meta object" }
    // the device class the page detected (v0.15.0): known values only; the
    // store prefers the class the device reported with its first ping
    const deviceClass = isDeviceClass(payload.meta.deviceClass) ? payload.meta.deviceClass : undefined

    return {
        ok: true,
        event: {
            version: payload.version,
            sessionCode: payload.sessionCode,
            clientId: payload.clientId,
            summaryId: payload.summaryId,
            taskName: payload.taskName,
            taskVersion: payload.taskVersion,
            sentAtIso: payload.sentAtIso,
            // shallow copy: every value was checked to be primitive above
            summary: { ...payload.summary },
            quality: quality as unknown as SummaryEvent["quality"],
            meta: {
                userAgent: typeof userAgent === "string" ? userAgent.slice(0, MAX_USER_AGENT_LENGTH) : "",
                viewportWidth: viewportWidth.value,
                viewportHeight: viewportHeight.value,
                ...(deviceClass ? { deviceClass } : {})
            } as unknown as SummaryEvent["meta"],
            // only recognized bucket values survive; the store additionally
            // drops them unless the session collects demographics
            demographics: sanitizeDemographics(payload.demographics),
            isTest: payload.isTest === true ? true : undefined,
            runId: typeof payload.runId === "string" ? payload.runId : undefined
        }
    }
}
