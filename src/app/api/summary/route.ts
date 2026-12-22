import { NextRequest, NextResponse } from "next/server"
import { ServerAck, ACK_PAYLOAD_TOO_LARGE, ACK_REASON_SHARING_ENDED, ACK_SUMMARY_OUTDATED_APP, INSTRUCTOR_TOKEN_HEADER } from "@/lib/apiContract"
import { serverStore } from "@/lib/serverStore"
import { readBodyBounded } from "@/lib/server/requestBody"
import { isSummaryRunAccepted, parseSummaryEvent } from "@/lib/server/summaryEvent"
import { buildSummaryAcceptedAck, completionUrlForAcceptedSummary } from "@/lib/server/sessionView"

// Ingest limit; the shape limits live in summaryEvent.ts. These 400s are
// terminal ack codes for the client retry queue, not network errors.
const MAX_BODY_BYTES = 16 * 1024

export async function POST(req: NextRequest) {
    const startTime = Date.now()
    try {
        // content-length can lie (chunked/proxied): the bounded reader counts
        // the actual bytes and aborts past the cap
        const bodyText = await readBodyBounded(req, MAX_BODY_BYTES)
        if (bodyText === null) {
            return errorAck("Payload too large", startTime, ACK_PAYLOAD_TOO_LARGE)
        }
        if (!bodyText) {
            return errorAck("Empty request body", startTime)
        }

        let payload: unknown
        try {
            payload = JSON.parse(bodyText)
        } catch (e) {
            return errorAck("Invalid JSON", startTime)
        }

        // The whole event is validated and rebuilt from accepted fields
        // BEFORE the store is touched: a rejected event must never change
        // session state.
        const parsed = parseSummaryEvent(payload)
        if (!parsed.ok) {
            return errorAck(parsed.message, startTime, parsed.code)
        }

        // Students cannot begin a task before the instructor starts the
        // session, so a summary for a not-yet-started session is either a
        // leftover from before a reset or not from the student client at all.
        // The instructor's own rehearsal run (test lane) is the exception.
        const session = serverStore.getSession(parsed.event.sessionCode)
        if (session && session.status === "created" && parsed.event.isTest !== true) {
            return errorAck("Submission rejected by session state", startTime)
        }

        // Reset Session starts a new run: a result from the run before it is
        // rejected terminally (same ack, so the client does not retry). The
        // rehearsal test lane follows the same rule.
        if (session && !isSummaryRunAccepted(parsed.event.runId, session.runId)) {
            return errorAck("Submission rejected by session state", startTime)
        }

        // Save to Memory (ServerStore handles the duplicate checking and internal logging)
        const ingest = serverStore.ingestSummary(parsed.event)
        if (!ingest.ok) {
            // a page loaded before the task's current version: its own code,
            // so that the phone asks for a reload, which computes the summary
            // again from the stored trials
            if (ingest.reason === "outdatedApp") {
                return errorAck("Summary rejected: outdated app", startTime, ACK_SUMMARY_OUTDATED_APP)
            }
            // the device took this very summary back (v0.36.0): the code
            // every page stops on, and the reason for the page that reads it
            if (ingest.reason === "withdrawn") {
                return errorAck("Submission rejected by session state", startTime, undefined, ACK_REASON_SHARING_ENDED)
            }
            return errorAck("Submission rejected by session state", startTime)
        }

        // Return Success. The online-sample completion link is released
        // here and only here to a student device: with an accepted summary
        // (a duplicate of one is accepted too). In the test lane only with
        // the session's instructor token; the header is read for nothing else
        const successResult = buildSummaryAcceptedAck(completionUrlForAcceptedSummary(
            session?.completionUrl,
            parsed.event,
            req.headers.get(INSTRUCTOR_TOKEN_HEADER),
            (sessionCode, token) => serverStore.verifyInstructorToken(sessionCode, token)
        ))

        const duration = Date.now() - startTime
        console.log(`[API_SUMMARY_SUCCESS] Completed in ${duration}ms`)

        return NextResponse.json(successResult, { status: 200 })

    } catch (error) {
        console.error("[API_SUMMARY_ERROR] Internal server error:", error)
        return errorAck("Internal server error", startTime)
    }
}

function errorAck(msg: string, startTime: number, code?: string, reason?: string) {
    const duration = Date.now() - startTime
    console.warn(`[API_SUMMARY_REJECTED] Reason: ${msg} | Matrix: ${duration}ms`)

    const errBody: ServerAck = {
        version: "1.0",
        ok: false,
        receivedAtIso: new Date().toISOString(),
        code: code ?? msg.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""),
        ...(reason ? { reason } : {}),
        message: msg
    }
    return NextResponse.json(errBody, { status: 400 })
}
