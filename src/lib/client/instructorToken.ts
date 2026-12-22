import { CREATED_MAX_AGE_MS, ENDED_RETENTION_MS, RUNNING_MAX_AGE_MS } from "../sessionLifetimes"
import { safeLocalStorage } from "./safeStorage"

// The instructor token (the "instructor key" of the dashboard) lives in the
// local storage of the browser that created the session, or that was
// unlocked with the backup code. The dashboard, the create page and the
// rehearsal test run read it under this one key.

const TOKEN_KEY_PREFIX = "cogclass_instructor_token_"

export function instructorTokenStorageKey(sessionCode: string): string {
    return `${TOKEN_KEY_PREFIX}${sessionCode}`
}

// v0.26 (LEC-6): the task and the creation time of a session whose key this
// browser stores, for the list under "Resume a session" on the create page.
// Written by the dashboard once the server accepted the key; only on this
// device, never sent anywhere.
export function instructorSessionStorageKey(sessionCode: string): string {
    return `cogclass_instructor_session_${sessionCode}`
}

// Keys this page could not store (site data blocked): kept in memory until
// the page is reloaded, so that a client-side navigation still finds them
const unsavedTokens = new Map<string, string>()

// The token for this session on this device, or null (none stored, or
// storage blocked). Codes are stored as the server returns them, upper case.
export function readStoredInstructorToken(sessionCode: string): string | null {
    const code = sessionCode.trim().toUpperCase()
    if (!code) return null
    const token = safeLocalStorage.getItem(instructorTokenStorageKey(code))
    if (token && token.length > 0) return token
    return unsavedTokens.get(code) ?? null
}

// Stores the token of a session this browser created. False when the browser
// cannot keep it (site data blocked or storage full): the token then lives in
// this page's memory only, and the create page shows it as the backup code.
export function rememberInstructorToken(sessionCode: string, token: string): boolean {
    const code = sessionCode.trim().toUpperCase()
    if (!code || !token) return false
    if (safeLocalStorage.setItem(instructorTokenStorageKey(code), token)) return true
    unsavedTokens.set(code, token)
    return false
}

// v0.26 (LEC-4): "Forget the key on this device", e.g. on a shared
// lecture-hall PC: the key, the session's entry in the list of the create
// page and a key kept in this page's memory are gone; the dashboard then
// needs the backup code again
export function forgetInstructorToken(sessionCode: string): void {
    const code = sessionCode.trim().toUpperCase()
    if (!code) return
    safeLocalStorage.removeItem(instructorTokenStorageKey(code))
    safeLocalStorage.removeItem(instructorSessionStorageKey(code))
    unsavedTokens.delete(code)
}

// v0.26 (LEC-4): a "storage" event that tells an open dashboard tab that
// another tab of this browser forgot the key of its session (or the site
// data was cleared, key null) and the key is no longer stored
export function instructorTokenRemovedByStorageEvent(event: { key: string | null; newValue: string | null }, sessionCode: string): boolean {
    const code = sessionCode.trim().toUpperCase()
    if (!code) return false
    const tokenKey = instructorTokenStorageKey(code)
    if (event.key !== null && (event.key !== tokenKey || event.newValue !== null)) return false
    return !safeLocalStorage.getItem(tokenKey)
}

export interface StoredInstructorSession {
    sessionCode: string
    // null where the dashboard of the session has not stored them yet
    taskName: string | null
    createdAtIso: string | null
}

function readSessionDetails(code: string): { taskName: string | null; createdAtIso: string | null } {
    try {
        const parsed = JSON.parse(safeLocalStorage.getItem(instructorSessionStorageKey(code)) ?? "null") as unknown
        if (parsed && typeof parsed === "object") {
            const record = parsed as Record<string, unknown>
            return {
                taskName: typeof record.taskName === "string" && record.taskName ? record.taskName : null,
                createdAtIso: typeof record.createdAtIso === "string" && Number.isFinite(Date.parse(record.createdAtIso)) ? record.createdAtIso : null
            }
        }
    } catch {
        // a damaged entry: the session is listed by its code alone
    }
    return { taskName: null, createdAtIso: null }
}

// The dashboard stores the task and creation time of a session it holds
// the key of (in storage, not only in memory); unchanged details are not
// written again
export function rememberInstructorSessionDetails(sessionCode: string, details: { taskName: string; createdAtIso: string }): void {
    const code = sessionCode.trim().toUpperCase()
    if (!code || !safeLocalStorage.getItem(instructorTokenStorageKey(code))) return
    const stored = readSessionDetails(code)
    if (stored.taskName === details.taskName && stored.createdAtIso === details.createdAtIso) return
    safeLocalStorage.setItem(instructorSessionStorageKey(code), JSON.stringify({ taskName: details.taskName, createdAtIso: details.createdAtIso }))
}

// The longest a session can exist on the server, counted from its creation
// (sessionLifetimes.ts): waiting up to CREATED_MAX_AGE_MS for Start, running
// up to RUNNING_MAX_AGE_MS, then kept ENDED_RETENTION_MS after End (72 h),
// plus a day for a device clock that is off
export const STORED_SESSION_KEY_MAX_AGE_MS = CREATED_MAX_AGE_MS + RUNNING_MAX_AGE_MS + ENDED_RETENTION_MS + 24 * 60 * 60 * 1000

// A session the server does not know (404) is only hidden on the create page:
// a server that started empty after a failed restore answers 404 for sessions
// that come back once the snapshot is restored. Its key and details are
// deleted only when the stored creation time lies beyond every lifetime on
// the server. A key without stored details (or with a time that does not
// parse) is kept.
export function isStoredSessionPastServerLifetime(session: StoredInstructorSession, nowMs: number): boolean {
    if (!session.createdAtIso) return false
    const createdAtMs = Date.parse(session.createdAtIso)
    return Number.isFinite(createdAtMs) && nowMs - createdAtMs > STORED_SESSION_KEY_MAX_AGE_MS
}

// v0.26 (LEC-6): the sessions whose key this browser stores, newest first
// (sessions without a stored time last, by code). Empty where storage is
// blocked: keys kept in memory only are not listed.
export function listStoredInstructorSessions(): StoredInstructorSession[] {
    const sessions = safeLocalStorage.keysWithPrefix(TOKEN_KEY_PREFIX)
        .map((key) => key.slice(TOKEN_KEY_PREFIX.length))
        .filter((code) => /^[A-Z0-9]{4,12}$/.test(code) && Boolean(safeLocalStorage.getItem(instructorTokenStorageKey(code))))
        .map((code) => ({ sessionCode: code, ...readSessionDetails(code) }))
    return sessions.sort((a, b) => {
        const timeA = a.createdAtIso ? Date.parse(a.createdAtIso) : Number.NEGATIVE_INFINITY
        const timeB = b.createdAtIso ? Date.parse(b.createdAtIso) : Number.NEGATIVE_INFINITY
        if (timeA !== timeB) return timeB - timeA
        return a.sessionCode.localeCompare(b.sessionCode)
    })
}
