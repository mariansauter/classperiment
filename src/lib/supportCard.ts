// The support card on the dashboard of an ended session (v1.0.1). The
// operator pays the running costs privately from 2027, so the dashboard
// says so once a session has worked, to the lecturer only:
// - the card: from the second ended session this browser has seen, with a
//   link to the /support page and "Not now";
// - the line: in the first ended session, one sentence after the class file
//   was downloaded;
// - nothing for SUPPORT_CARD_QUIET_DAYS after "Not now".
// session-page.tsx decides where it may appear at all (ended, not under the
// projector overlay, not read-only, not a rehearsal, at least one result).
// What the browser keeps is one entry under SUPPORT_CARD_STORAGE_KEY: at
// most SUPPORT_CARD_SESSIONS_NEEDED session codes (enough to tell a second
// session from the first) and the time of the last "Not now". Nothing is
// sent anywhere and no analytics event is tied to the card.

export const SUPPORT_CARD_STORAGE_KEY = "classperiment.supportCard"
export const SUPPORT_CARD_SESSIONS_NEEDED = 2
export const SUPPORT_CARD_QUIET_DAYS = 90
// the sentence with the number of students is left out below this count
export const SUPPORT_CARD_COUNT_FROM = 5

const DAY_MS = 24 * 60 * 60 * 1000
// a session code as the dashboard's address carries it (upper case)
const SESSION_CODE = /^[A-Z0-9]{3,12}$/

export type SupportCardRecord = { sessions: string[]; dismissedAt: number | null }
export type SupportCardView = "card" | "line" | "none"

export const EMPTY_SUPPORT_CARD_RECORD: SupportCardRecord = { sessions: [], dismissedAt: null }

// tolerant: anything unreadable is an empty record (the card's rules start over)
export function parseSupportCardRecord(raw: string | null): SupportCardRecord {
    if (!raw) return EMPTY_SUPPORT_CARD_RECORD
    try {
        const value = JSON.parse(raw) as unknown
        if (!value || typeof value !== "object") return EMPTY_SUPPORT_CARD_RECORD
        const { sessions, dismissedAt } = value as { sessions?: unknown; dismissedAt?: unknown }
        const codes = Array.isArray(sessions)
            ? [...new Set(sessions.filter((code): code is string => typeof code === "string" && SESSION_CODE.test(code)))].slice(0, SUPPORT_CARD_SESSIONS_NEEDED)
            : []
        return {
            sessions: codes,
            dismissedAt: typeof dismissedAt === "number" && Number.isFinite(dismissedAt) && dismissedAt > 0 ? dismissedAt : null
        }
    } catch {
        return EMPTY_SUPPORT_CARD_RECORD
    }
}

export function serializeSupportCardRecord(record: SupportCardRecord): string {
    return JSON.stringify({ sessions: record.sessions, dismissedAt: record.dismissedAt })
}

// an ended session this browser has seen; the same record when nothing changes
export function withEndedSession(record: SupportCardRecord, sessionCode: string): SupportCardRecord {
    if (!SESSION_CODE.test(sessionCode) || record.sessions.includes(sessionCode) || record.sessions.length >= SUPPORT_CARD_SESSIONS_NEEDED) return record
    return { ...record, sessions: [...record.sessions, sessionCode] }
}

export function withDismissal(record: SupportCardRecord, nowMs: number): SupportCardRecord {
    return { ...record, dismissedAt: nowMs }
}

// quiet for SUPPORT_CARD_QUIET_DAYS after "Not now"; a time more than a day
// ahead of the clock (a wrong clock when it was stored) does not count
export function isSupportCardQuiet(record: SupportCardRecord, nowMs: number): boolean {
    if (record.dismissedAt === null) return false
    const age = nowMs - record.dismissedAt
    return age > -DAY_MS && age < SUPPORT_CARD_QUIET_DAYS * DAY_MS
}

export function supportCardView(record: SupportCardRecord, options: { sessionCode: string; nowMs: number; downloaded: boolean }): SupportCardView {
    if (isSupportCardQuiet(record, options.nowMs)) return "none"
    const seen = new Set([...record.sessions, options.sessionCode].filter(Boolean)).size
    if (seen >= SUPPORT_CARD_SESSIONS_NEEDED) return "card"
    return options.downloaded ? "line" : "none"
}
