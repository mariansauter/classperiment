import { NextRequest, NextResponse } from "next/server"

import { getDb } from "@/lib/server/db"
import { retractPublication } from "@/lib/server/publish"

export const dynamic = "force-dynamic"

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function json(body: unknown, status: number) {
    return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } })
}

// v0.24.0 (LEC-3): a lecturer retracts a published class entry with the
// publication's manage token alone, also after the live session is gone
// (the privacy policy promises retraction by the publishing instructor,
// without a time limit). Auth as in the COIL route: the manage token, which
// only the publishing browser holds; the rankings page lists those records
// ("Your publications"). The dashboard keeps its own unpublish action.
export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== "object") return json({ ok: false, code: "invalid_request" }, 400)

    // without persistent storage there is nothing to retract
    if (!getDb()) return json({ ok: false, code: "publishing_unavailable" }, 503)

    const { manageToken } = body as Record<string, unknown>
    // an ill-formed token can never match a row
    if (typeof manageToken !== "string" || !UUID_PATTERN.test(manageToken)) {
        return json({ ok: false, code: "unknown_publication" }, 404)
    }

    const outcome = await retractPublication(manageToken)
    if (outcome === "retracted") {
        console.log("[PUBLICATION_RETRACTED] by manage token")
        return json({ ok: true, code: "unpublished" }, 200)
    }
    if (outcome === "unknown") return json({ ok: false, code: "unknown_publication" }, 404)
    if (outcome === "unavailable") return json({ ok: false, code: "publishing_unavailable" }, 503)
    return json({ ok: false, code: "db_error" }, 500)
}
