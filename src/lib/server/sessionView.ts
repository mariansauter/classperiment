import type { ServerAck, ServerConfig } from "../apiContract"
import type { SessionMeta } from "../serverStore"

// What a device without the instructor token learns about a session. Every
// student has the session code, so the online-sample completion link (e.g.
// Prolific) must stay out of these views: anyone could collect it without
// doing the task. They learn only that a link exists; the link itself comes
// with the acknowledgement of an accepted summary (buildSummaryAcceptedAck).
// Token-authenticated instructor reads keep the full SessionMeta.

// The session configuration that GET /api/session sends on join and sync
export function toPublicServerConfig(session: SessionMeta): ServerConfig {
    return {
        version: "1.0",
        sessionCode: session.sessionCode,
        taskName: session.taskName,
        taskVersion: session.taskVersion,
        config: session.config,
        createdAtIso: session.createdAtIso,
        // changes on every reset: lets a phone notice that its results
        // belong to an earlier run (join and sync alike)
        runId: session.runId,
        status: session.status,
        revealStage: session.revealStage,
        collectDemographics: session.collectDemographics === true,
        // sessions from before v0.13.0 have no flag: the pages then go by the task's settings
        ...(typeof session.experimental === "boolean" ? { experimental: session.experimental } : {}),
        // additive, non-sensitive: the post-task feedback link and the
        // instructor's "go here next" pointer (undefined keys drop in JSON)
        feedbackUrl: session.feedbackUrl,
        // v0.25: the material language every run of the session uses (absent: each device's own)
        materialLanguage: session.materialLanguage,
        hasCompletionLink: Boolean(session.completionUrl),
        successorCode: session.successorCode
    }
}

// The session meta of a dashboard read or push without the instructor token
export function toPublicSessionMeta(meta: SessionMeta): Omit<SessionMeta, "completionUrl"> & { hasCompletionLink: boolean } {
    const { completionUrl, ...publicMeta } = meta
    return { ...publicMeta, hasCompletionLink: Boolean(completionUrl) }
}

// Which completion link the acknowledgement of an accepted summary carries.
// A normal summary gets the session's link. The test lane is open to anyone
// with the session code (?test=1 on the join link), so a test run would
// otherwise hand out the link without a counted summary: it gets the link
// only when the request carries the session's instructor token, which the
// rehearsal run on the instructor's own device sends from the dashboard's
// local storage (INSTRUCTOR_TOKEN_HEADER, never in a URL). The token is
// checked against the summary's own session and only for the test lane.
export function completionUrlForAcceptedSummary(
    completionUrl: string | undefined,
    summary: { sessionCode: string; isTest?: boolean },
    instructorToken: string | null,
    verifyInstructorToken: (sessionCode: string, token: unknown) => boolean
): string | undefined {
    if (!completionUrl) return undefined
    if (summary.isTest !== true) return completionUrl
    return verifyInstructorToken(summary.sessionCode, instructorToken) ? completionUrl : undefined
}

// Acknowledgement of an accepted summary; completionUrl is what
// completionUrlForAcceptedSummary released. A rejected summary gets an error
// ack and never the link.
export function buildSummaryAcceptedAck(completionUrl: string | undefined, receivedAtIso = new Date().toISOString()): ServerAck {
    const ack: ServerAck = {
        version: "1.0",
        ok: true,
        receivedAtIso,
        code: "summary_aggregated",
        message: "Summary aggregated successfully"
    }
    if (completionUrl) ack.completionUrl = completionUrl
    return ack
}
