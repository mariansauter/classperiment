import { NextRequest, NextResponse } from "next/server"
import { ACK_NOTHING_STORED, ACK_SUMMARY_WITHDRAWN, type ServerAck } from "@/lib/apiContract"
import { serverStore } from "@/lib/serverStore"
import { readBodyBounded } from "@/lib/server/requestBody"

// A device ends the sharing of its result: the session's summary of this
// device is deleted (serverStore.withdrawSummary). Two short fields; the
// device's own clientId is the proof. Answered the same way whether a
// summary was stored or not, apart from the code, and never with an error
// for an unknown session: after it nothing of the device is stored.
// v0.36.0: the page also names the run it is in and the id of its summary
// (both optional, a page from before sends neither), so that a request of
// the run before a reset deletes nothing of the new run and a copy of the
// summary that arrives later is refused (serverStore.withdrawSummary).
const MAX_BODY_BYTES = 1024
const MAX_IDENTIFIER_LENGTH = 100

function isIdentifier(value: unknown): value is string {
    return typeof value === "string" && value.length > 0 && value.length <= MAX_IDENTIFIER_LENGTH
}

function ack(ok: boolean, code: string, message: string, status: number) {
    const body: ServerAck = { version: "1.0", ok, receivedAtIso: new Date().toISOString(), code, message }
    return NextResponse.json(body, { status })
}

export async function POST(req: NextRequest) {
    try {
        const bodyText = await readBodyBounded(req, MAX_BODY_BYTES)
        const body = bodyText ? JSON.parse(bodyText) as { sessionCode?: unknown; clientId?: unknown; runId?: unknown; summaryId?: unknown } | null : null
        if (!body || !isIdentifier(body.sessionCode) || !isIdentifier(body.clientId)) {
            return ack(false, "invalid_request", "Invalid request", 400)
        }
        const removed = serverStore.withdrawSummary(body.sessionCode.trim().toUpperCase(), body.clientId, { runId: body.runId, summaryId: body.summaryId })
        return removed
            ? ack(true, ACK_SUMMARY_WITHDRAWN, "Summary deleted.", 200)
            : ack(true, ACK_NOTHING_STORED, "No summary of this device is stored.", 200)
    } catch {
        return ack(false, "invalid_request", "Invalid request", 400)
    }
}
