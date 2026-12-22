// How long the server keeps a session, in one place for both sides: the
// server's expiry (serverStore.isSessionExpired, the sweep), the staleness
// cut of the restart snapshot (statePersistence) and the deadline the
// dashboard shows the lecturer (LEC-2). No server imports: the dashboard
// bundles this file.

const HOUR_MS = 60 * 60 * 1000

// Never-started sessions: 36 h after creation (v0.25; 12 h before), so a
// session prepared the evening before is still there the next afternoon. A
// reset session keeps its original createdAtIso and expires on that clock.
export const CREATED_MAX_AGE_HOURS = 36
// Nobody lectures for 24 h: a still-"running" session this old is abandoned
export const RUNNING_MAX_AGE_HOURS = 24
// Ended sessions stay 12 h so the lecturer can export the CSV after lunch
export const ENDED_RETENTION_HOURS = 12

export const CREATED_MAX_AGE_MS = CREATED_MAX_AGE_HOURS * HOUR_MS
export const RUNNING_MAX_AGE_MS = RUNNING_MAX_AGE_HOURS * HOUR_MS
export const ENDED_RETENTION_MS = ENDED_RETENTION_HOURS * HOUR_MS
// the longest a session can live without any change to it
export const LONGEST_SESSION_LIFETIME_MS = Math.max(CREATED_MAX_AGE_MS, RUNNING_MAX_AGE_MS, ENDED_RETENTION_MS)

export type SessionLifetimeFields = {
    status: string
    createdAtIso: string
    startedAtIso?: string
    endedAtIso?: string
}

// The instant (ms since the epoch) after which the server deletes the
// session as it stands now, or null when no clock applies (a "locked"
// status, a running session without a start time). NaN when the stored
// time does not parse: such a session never expires, as before.
export function sessionDeletionAtMs(session: SessionLifetimeFields): number | null {
    if (session.status === "ended" && session.endedAtIso) {
        return new Date(session.endedAtIso).getTime() + ENDED_RETENTION_MS
    }
    if (session.status === "created") {
        return new Date(session.createdAtIso).getTime() + CREATED_MAX_AGE_MS
    }
    if (session.status === "running" && session.startedAtIso) {
        return new Date(session.startedAtIso).getTime() + RUNNING_MAX_AGE_MS
    }
    return null
}

export function isSessionPastLifetime(session: SessionLifetimeFields, nowMs: number): boolean {
    const deletionAtMs = sessionDeletionAtMs(session)
    return deletionAtMs !== null && nowMs > deletionAtMs
}
