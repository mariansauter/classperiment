import { NextRequest, NextResponse } from "next/server"

import { getDb } from "@/lib/server/db"
import { completeAutoPublication, managedPublications } from "@/lib/server/publish"
import { readBodyBounded } from "@/lib/server/requestBody"

export const dynamic = "force-dynamic"

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// a browser holds a handful of tokens; more is not a real request
const MAX_TOKENS = 30
const MAX_BODY_BYTES = 8 * 1024

function json(body: unknown, status: number) {
    return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } })
}

// v0.34.0: a lecturer manages the automatic entry of a session with its
// manage token alone, also after the session is gone (privacy policy
// section 8: retract the entry or add the institution "through the link the
// dashboard shows for this"). Auth as in the retract route: the token, which
// only the creating browser and that link hold. POST keeps it out of URLs
// and server logs.
//   { action: "status", manageTokens: [...] } -> the live entries behind them
//   { action: "complete", manageToken, country, institution, sessionLabel? }
// Retracting stays with /api/rankings/retract.
export async function POST(req: NextRequest) {
    const bodyText = await readBodyBounded(req, MAX_BODY_BYTES)
    if (bodyText === null) return json({ ok: false, code: "payload_too_large" }, 413)
    let body: unknown
    try {
        body = JSON.parse(bodyText)
    } catch {
        body = null
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ ok: false, code: "invalid_request" }, 400)
    const { action, manageToken, manageTokens } = body as Record<string, unknown>

    // without persistent storage there is nothing to manage
    if (!getDb()) return json({ ok: false, code: "publishing_unavailable" }, 503)

    if (action === "status") {
        if (!Array.isArray(manageTokens) || manageTokens.length > MAX_TOKENS) return json({ ok: false, code: "invalid_request" }, 400)
        // an ill-formed token can never match a row
        const tokens = Array.from(new Set(manageTokens.filter((token): token is string => typeof token === "string" && UUID_PATTERN.test(token))))
        const entries = await managedPublications(tokens)
        if (entries === null) return json({ ok: false, code: "db_error" }, 500)
        return json({ ok: true, entries: entries.map((entry) => ({ ...entry, publishedAt: entry.publishedAt.toISOString() })) }, 200)
    }

    if (action === "complete") {
        if (typeof manageToken !== "string" || !UUID_PATTERN.test(manageToken)) return json({ ok: false, code: "unknown_publication" }, 404)
        const fields = body as Record<string, unknown>
        const outcome = await completeAutoPublication(manageToken, { country: fields.country, institution: fields.institution, sessionLabel: fields.sessionLabel })
        if (outcome === "completed") {
            console.log("[PUBLICATION_COMPLETED] institution added by manage token")
            return json({ ok: true, code: "completed" }, 200)
        }
        if (outcome === "invalid_country" || outcome === "invalid_institution") return json({ ok: false, code: outcome }, 400)
        if (outcome === "unknown") return json({ ok: false, code: "unknown_publication" }, 404)
        if (outcome === "unavailable") return json({ ok: false, code: "publishing_unavailable" }, 503)
        return json({ ok: false, code: "db_error" }, 500)
    }

    return json({ ok: false, code: "invalid_action" }, 400)
}
