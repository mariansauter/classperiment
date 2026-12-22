import { ACK_REASON_SHARING_ENDED, ACK_SUMMARY_OUTDATED_APP } from "../apiContract"

// The rules by which the result page sends the student's summary: when a
// result counts as delivered, what an answer of the server means, and how
// long to wait before the next attempt.

// Server answers that can never succeed on retry: the page stops at once.
export const TERMINAL_ACK_CODES = new Set([
    "submission_rejected_by_session_state",
    "payload_too_large",
    "summary_invalid_shape",
    "session_full"
])

// The answer for a session that no longer takes summaries (ended more than
// ten minutes ago, deleted, or a run before a reset)
const SESSION_REFUSED_CODE = "submission_rejected_by_session_state"

// The server accepted a summary of the stored run from this device (kept in
// the store across reloads). A repeat run in the same session has its own
// summaryId and is not delivered by the acceptance of the run before it. An
// acceptance stored before the id was kept with it (v0.23 and earlier)
// belongs to the stored run, since summaryAccepted is cleared with the run.
export function isStoredRunDelivered({
    summaryAccepted,
    acceptedSummaryId,
    resultSummaryId
}: {
    summaryAccepted: boolean
    acceptedSummaryId: string | null | undefined
    resultSummaryId: string | null | undefined
}): boolean {
    if (!summaryAccepted) return false
    if (!acceptedSummaryId) return true
    return acceptedSummaryId === resultSummaryId
}

export type SummaryAckOutcome = "accepted" | "outdated" | "sharingEnded" | "closedDelivered" | "terminal" | "transient"

// What the page does with an answer: "closedDelivered" is a refusal of a
// result that this device already delivered (the session has closed since),
// which the page reports calmly instead of as a failure; a refusal of a
// result that was never delivered stays terminal. "sharingEnded" (v0.36.0)
// is the refusal of a summary this device took back (another tab of it, or
// a copy that was still on its way): no failure either, sharing is off.
export function classifySummaryAck(
    ack: { ok: boolean; code?: string; reason?: string },
    { deliveredEarlier }: { deliveredEarlier: boolean }
): SummaryAckOutcome {
    if (ack.ok) return "accepted"
    if (ack.code === ACK_SUMMARY_OUTDATED_APP) return "outdated"
    if (ack.code === SESSION_REFUSED_CODE && ack.reason === ACK_REASON_SHARING_ENDED) return "sharingEnded"
    if (ack.code === SESSION_REFUSED_CODE && deliveredEarlier) return "closedDelivered"
    if (typeof ack.code === "string" && TERMINAL_ACK_CODES.has(ack.code)) return "terminal"
    return "transient"
}

// Transient failures (network, 5xx, 429) are retried for as long as the
// result page is open: 2 s, 4 s, 8 s, 16 s, then every 30 s at most. Each
// delay is shortened by up to 30 % at random, so that the phones of a lecture
// hall whose Wi-Fi dropped at once do not all come back in the same second.
export const SUMMARY_RETRY_BASE_MS = 2000
export const SUMMARY_RETRY_MAX_MS = 30000
const SUMMARY_RETRY_JITTER = 0.3
// after this many silent attempts the page asks for attention (with the
// manual button) and goes on trying in the background
export const SUMMARY_RETRY_QUIET_ATTEMPTS = 5

export function summaryRetryDelayMs(attempt: number, random: () => number = Math.random): number {
    const exponent = Math.min(Math.max(0, Math.floor(attempt) - 1), 10)
    const base = Math.min(SUMMARY_RETRY_MAX_MS, SUMMARY_RETRY_BASE_MS * 2 ** exponent)
    return Math.round(base * (1 - SUMMARY_RETRY_JITTER * random()))
}

// When the browser reports that it is online again, every phone in the hall
// hears it at about the same moment: the next attempt waits up to 3 s.
const ONLINE_RETRY_SPREAD_MS = 3000

export function onlineRetryDelayMs(random: () => number = Math.random): number {
    return Math.round(ONLINE_RETRY_SPREAD_MS * random())
}
