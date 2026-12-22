import { NextRequest, NextResponse, after } from "next/server"

import { getDb } from "@/lib/server/db"
import {
    insertFeedback,
    notifyFeedbackViaNtfy,
    purgeExpiredFeedback,
    rateLimitKeyFromHeaders,
    releaseSubmission,
    reserveSubmission,
    validateFeedbackInput
} from "@/lib/server/feedback"
import { readBodyBounded } from "@/lib/server/requestBody"

export const dynamic = "force-dynamic"

const NO_STORE = { "cache-control": "no-store" }
// 2000-char message + metadata fits comfortably; anything larger is not a form
const MAX_BODY_BYTES = 16 * 1024

// Public feedback endpoint (FeedbackDialog). Anonymous by design: no session
// code, no IP address and no query string ever reach the database — see the
// privacy contract in src/lib/server/feedback.ts.
export async function POST(req: NextRequest) {
    const bodyText = await readBodyBounded(req, MAX_BODY_BYTES)
    if (bodyText === null) {
        return NextResponse.json({ ok: false, code: "invalid" }, { status: 413, headers: NO_STORE })
    }
    let body: unknown = null
    try {
        body = bodyText ? JSON.parse(bodyText) : null
    } catch {
        body = null
    }

    // honeypot: bots fill the hidden "website" field (any non-empty value);
    // answer success without storing so they do not learn they were caught
    const website = body && typeof body === "object" ? (body as Record<string, unknown>).website : undefined
    if (website !== undefined && website !== null && website !== "") {
        return NextResponse.json({ ok: true }, { headers: NO_STORE })
    }

    const input = validateFeedbackInput(body)
    if (!input) {
        return NextResponse.json({ ok: false, code: "invalid" }, { status: 400, headers: NO_STORE })
    }

    if (!getDb()) {
        return NextResponse.json({ ok: false, code: "database_unavailable" }, { status: 503, headers: NO_STORE })
    }

    // slot reserved synchronously (hashed key, memory only); given back if the insert fails
    const rateKey = rateLimitKeyFromHeaders(req.headers)
    const reservation = reserveSubmission(rateKey)
    if (reservation === null) {
        return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429, headers: NO_STORE })
    }

    const inserted = await insertFeedback(input, req.headers.get("user-agent") ?? "")
    if (!inserted) {
        releaseSubmission(rateKey, reservation)
        return NextResponse.json({ ok: false, code: "database_unavailable" }, { status: 503, headers: NO_STORE })
    }

    // after the response is sent: the sender never waits on ntfy or the purge
    after(async () => {
        notifyFeedbackViaNtfy(input.type)
        await purgeExpiredFeedback()
    })

    return NextResponse.json({ ok: true, id: inserted.id }, { headers: NO_STORE })
}
