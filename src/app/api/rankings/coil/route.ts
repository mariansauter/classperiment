import { NextRequest, NextResponse } from "next/server"

import { createCoilLink, LINK_CODE_PATTERN, redeemCoilLink, type CoilErrorCode } from "@/lib/server/coil"
import { getDb } from "@/lib/server/db"

export const dynamic = "force-dynamic"

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const ERROR_STATUS: Record<CoilErrorCode, number> = {
    publishing_unavailable: 503,
    unknown_publication: 404,
    invalid_manage_token: 403,
    already_linked: 409,
    self_link: 400,
    task_mismatch: 409,
    task_version_mismatch: 409,
    unknown_link_code: 404,
    already_redeemed: 409,
    db_error: 500
}

function json(body: unknown, status: number) {
    return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } })
}

function fail(code: CoilErrorCode | "invalid_request", status?: number) {
    return json({ ok: false, code }, status ?? ERROR_STATUS[code as CoilErrorCode] ?? 400)
}

// COIL link management: instructor A creates a link code for their published
// session, instructor B redeems it. Auth is the publication's manageToken
// (same credential as republish/unpublish).
export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== "object") return fail("invalid_request", 400)

    const { action, publicationId, manageToken, linkCode } = body as Record<string, unknown>

    // contract: without persistent storage EVERY request answers 503, even a
    // malformed one — checked before shape validation
    if (!getDb()) return fail("publishing_unavailable")

    // shape validation before any DB access; ill-formed ids can never match,
    // so they map onto the corresponding domain error codes
    if (typeof publicationId !== "string" || !UUID_PATTERN.test(publicationId)) return fail("unknown_publication")
    if (typeof manageToken !== "string" || !UUID_PATTERN.test(manageToken)) return fail("invalid_manage_token")

    if (action === "create") {
        const result = await createCoilLink(publicationId, manageToken)
        if (!result.ok) return fail(result.code)
        return json({ ok: true, linkCode: result.linkCode }, 200)
    }

    if (action === "redeem") {
        const rawCode = typeof linkCode === "string" ? linkCode.trim().toUpperCase() : ""
        if (!LINK_CODE_PATTERN.test(rawCode)) return fail("unknown_link_code")

        const result = await redeemCoilLink(rawCode, publicationId, manageToken)
        if (!result.ok) return fail(result.code)
        return json({ ok: true, compareA: result.compareA, compareB: result.compareB }, 200)
    }

    return fail("invalid_request", 400)
}
