// Mock for later backend aggregation
// Strictly payload definitions for the API route

import type { StudentDemographics } from "./demographics"
import type { DeviceClass } from "./deviceClass"

export const API_VERSION = "1.0"

// v0.5 server-hardening ack codes (additive; values are wire-stable)
// session creation refused: global concurrent-session cap reached (HTTP 503)
export const ACK_SERVER_FULL = "server_full"
// session creation refused: the requesting network (one address, or one IPv6
// /64) already holds the most never-started sessions it may hold (HTTP 429)
export const ACK_TOO_MANY_OPEN_SESSIONS = "too_many_open_sessions"
// class-results request while the instructor has not revealed yet (HTTP 403)
export const ACK_RESULTS_HIDDEN = "results_hidden"
// summary POST body exceeds the ingest byte limit (HTTP 400, terminal)
export const ACK_PAYLOAD_TOO_LARGE = "payload_too_large"
// summary object breaks the flat-shape limits (HTTP 400, terminal)
export const ACK_SUMMARY_INVALID_SHAPE = "summary_invalid_shape"
// summary computed by a page loaded before the task's current version: it
// carries another version than the session, which runs the current one, or
// (a page of v0.12.3 or earlier) it lacks keys its version label requires
// (requiredSummaryKeys). A reload, which computes it again from the stored
// trials, can succeed (HTTP 400, terminal for the payload that was sent)
export const ACK_SUMMARY_OUTDATED_APP = "summary_rejected_outdated_app"
// create payload carried a feedbackUrl that failed validation (HTTP 400)
export const ACK_INVALID_FEEDBACK_URL = "invalid_feedback_url"
// create payload carried a completionUrl that failed validation (HTTP 400)
export const ACK_INVALID_COMPLETION_URL = "invalid_completion_url"

// POST /api/summary/withdraw: the device's summary was deleted, or the
// session holds none of this device (also: the session no longer exists).
// Both are a success for the device: nothing of it is stored afterwards
export const ACK_SUMMARY_WITHDRAWN = "summary_withdrawn"
export const ACK_NOTHING_STORED = "nothing_stored"
// POST /api/summary (v0.36.0): ServerAck.reason beside the refusal code
// "submission_rejected_by_session_state" when this device took the very
// summary back before. The code stays the one every page stops on; a page
// of v0.36.0 reads the reason and says that sharing is off.
export const ACK_REASON_SHARING_ENDED = "sharing_ended"

// Carries the instructor token on the dashboard's read request. Without a
// valid token the read returns session state and counters only. The
// rehearsal test run on the instructor's own device sends it with its
// summary as well: only then does the test lane get the completion link.
export const INSTRUCTOR_TOKEN_HEADER = "x-instructor-token"

export interface BasePayload {
    version: string
    sessionCode: string
    clientId: string
    taskName: string
    taskVersion: string
}

export interface SummaryEvent extends BasePayload {
    summaryId: string // ID for dropping duplicates
    // using 'any' to allow different task summaries
    summary: any
    quality: {
        // all rates are 0-1 proportions
        suspectRate: number
        timeoutRate: number
        completedTrials: number
        focusLostRate: number // focus detection
        isLowPrecision: boolean
    }
    meta: {
        userAgent: string
        viewportWidth: number
        viewportHeight: number
        // the device class the page detected at the start of the
        // participation (v0.15.0); the store prefers the class the device
        // reported with its first ping of the run (see deviceClass below)
        deviceClass?: DeviceClass
    }
    // voluntary, only sent when the session was created with collectDemographics;
    // server-side it is sanitized and only ever leaves the session as bucket counts
    demographics?: StudentDemographics
    // rehearsal test lane: the instructor's own dry run (student preview with
    // ?test=1). Stored separately server-side — never in aggregates, counters,
    // k-floors, or the CSV. Self-exclusion only, so no auth needed.
    isTest?: boolean
    // the run of the session this result belongs to (ServerConfig.runId at
    // join/sync time); a summary from before a reset carries the old id and
    // is rejected. Optional: bundles cached before this field existed omit it.
    runId?: string
    // the versions the server assigned this device for the session
    // (TaskAssignmentDesign, v0.14.0), stamped at ingest from the session's
    // assignment state; a value sent by a client is dropped when the event
    // is parsed. Absent for a task where everyone works on the same
    // conditions and for a device the server never assigned
    assignment?: Record<string, string>
    // the device class of this participation (v0.15.0), stamped at ingest:
    // the class the device reported with its first ping of the run, else
    // the one in meta, else unknown. A value sent by a client is dropped
    // when the event is parsed
    deviceClass?: DeviceClass
    // the summary reached the server after the session's first reveal, in a
    // task whose reveal closes the data collection (TaskDefinition
    // closesAtReveal, v0.16.0), stamped at ingest; such a row stays stored
    // and in the CSV but outside every class result. A value sent by a
    // client is dropped when the event is parsed
    afterReveal?: true
    sentAtIso: string
}

export interface ServerAck {
    version: string
    ok: boolean
    receivedAtIso: string
    code?: string
    // v0.36.0, POST /api/summary only: why a summary was refused, where the
    // page has more to say than the code (ACK_REASON_SHARING_ENDED)
    reason?: string
    message: string
    serverConfig?: ServerConfig
    classResults?: ClassResultsSnapshot
    // POST /api/summary only, on the acknowledgement of an accepted summary
    // for a session with an online-sample completion link: the link itself.
    // Devices without the instructor token receive it nowhere else. A test
    // lane summary gets it only with the session's instructor token
    // (INSTRUCTOR_TOKEN_HEADER)
    completionUrl?: string
    // POST /api/session intent "assign" (v0.14.0): the versions of this
    // device for the session's current run, null for a task where everyone
    // works on the same conditions, and the run they belong to
    assignment?: Record<string, string> | null
    assignmentRunId?: string
}

// "You vs the class" payload for the student result page. Deliberately
// binned server-side: individual classmates' headline values never travel
// to student devices, only bin counts — and only after the instructor
// reveals (enforced in the API route, not just in the client).
export interface ClassHistogramBin {
    start: number
    end: number
    count: number
}

// A between-subjects session after the reveal (v0.14.0): per outcome one
// value per version of the task. A version under the participant floor
// shows no value.
export interface ClassResultsGroupOutcome {
    id: string
    label: string
    labelKey?: string
    format: "percent" | "number"
    statistic: "proportion" | "mean" | "median"
    unit?: string
    unitKey?: string
    // by version: the class value (a share in percent, a mean or a median), null under the floor
    values: Record<string, { value: number | null; count: number }>
    // v0.17.0 (Lane G1), only for outcomes that ask for them: the fixed
    // decimals of a number value (euro cents: 2; without it at most one
    // decimal; v0.17.11: also a percentage of a subgroup set, its means and
    // difference, without it whole), and the outcome's scope line (a full
    // message key) under its values
    decimals?: number
    scopeKey?: string
    // v0.17.0 (Lane G2), only for descriptive subgroup sets (one outcome per
    // item): the share of one group among the persons with a group, in
    // percent, and the persons it rests on (null under the participant
    // floor); the difference of the two group means (null unless both are
    // shown) with the unit of the difference; the item's line while one of
    // these values is held back by the floor (a full message key)
    reference?: { value: number | null; count: number; label: string; labelKey?: string }
    difference?: { value: number | null; label: string; labelKey?: string; unit?: string; unitKey?: string }
    waitingKey?: string
}

export interface ClassResultsSnapshot {
    // summaries included in the histogram (quality-excluded rows are not)
    scoredCount: number
    // total summaries received, matching the dashboard's participant count
    participantCount: number
    // median and bins stay null below the class-results participant floor
    median: number | null
    bins: ClassHistogramBin[] | null
    // v0.16.3: a task whose class value is the mean (the IAT's D): the card
    // is centred on the class mean instead of the median (null below the floor)
    centre?: "mean"
    mean?: number | null
    // a between-subjects session: the outcomes per version; median and bins
    // stay null, a histogram would pool the versions
    groups?: {
        levels: Array<{ id: string; label: string; labelKey?: string }>
        outcomes: ClassResultsGroupOutcome[]
        // v0.16.9: descriptive groups the students formed themselves (the
        // learning criterion of transitive inference), not versions assigned
        // at random: the card words them as such
        descriptive?: true
    }
}

export interface ServerConfig {
    version: string
    sessionCode: string
    taskName: string
    taskVersion: string
    config: any // The task-specific config object
    createdAtIso: string
    // identifies the current run of the session; a new random value after
    // every instructor reset. Session state, not device state. Optional on
    // the type because configs stored on phones before this field lack it.
    runId?: string
    status: "created" | "running" | "ended" | "locked"
    revealStage: "hidden" | "aggregate"
    // when true, the consent page shows the optional demographic questions
    collectDemographics?: boolean
    // the task was "experimental" when the session was created (badge and
    // note on the result page)
    experimental?: boolean
    // optional instructor-provided link students see after finishing (non-sensitive)
    feedbackUrl?: string
    // v0.25 (decision 5): the material language every run of the session
    // uses ("de", "en", "fr", "es", "it", "pt", "el", "pl", "tr", "zh", "ja", "ar", "fa", "he", "hu"; material/sessionLanguage.ts),
    // whatever the language of the student's page. Absent: each device's own
    // language (the choice, and every session created before v0.25)
    materialLanguage?: string
    // the session has a completion link for paid online samples (e.g.
    // Prolific). The link itself is not part of this config, so the session
    // code alone does not reveal it: the server returns it with the
    // acknowledgement of this device's accepted summary (ServerAck.completionUrl)
    hasCompletionLink?: boolean
    // follow-up session code set via the instructor linkSuccessor action
    successorCode?: string
}
