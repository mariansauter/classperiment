import { NextRequest, NextResponse } from "next/server"
import { getCoilInfoByPublicationIds } from "@/lib/server/coil"
import { adminRetractPublication, listPublishedSessions } from "@/lib/server/publish"
import { bearerMatches } from "@/lib/server/bearerAuth"
import { onlyStandardSettings, rankingsListingLimit, readStandardOnlyParam, STANDARD_SETTINGS_PARAM } from "@/lib/publicationSettings"

export const dynamic = "force-dynamic"

// JSON read API for published sessions; the public rankings page renders
// the same data server-side. With or without a task filter it lists each
// task in its current version only, and every row carries its taskVersion.
// v0.25.0: every row also carries its stored settings (null before they were
// stored) and standardSettings (true, false or null); ?standard=1 keeps the
// rows with standard settings only, as the page's checkbox does.
export async function GET(req: NextRequest) {
    const url = new URL(req.url)
    const taskName = url.searchParams.get("task") ?? undefined
    const country = url.searchParams.get("country") ?? undefined
    const institution = url.searchParams.get("institution") ?? undefined

    const standardOnly = readStandardOnlyParam(url.searchParams.get(STANDARD_SETTINGS_PARAM))
    const listed = await listPublishedSessions({ taskName, country, institution, limit: rankingsListingLimit(standardOnly) })
    if (listed === null) {
        return NextResponse.json({ ok: false, code: "publishing_unavailable", message: "Persistent storage is not configured" }, { status: 503 })
    }
    const rows = standardOnly ? onlyStandardSettings(listed) : listed

    // COIL partnership state per row: { partnerId } for redeemed links with a
    // live partner, { partnerId: null } while waiting for a partner, null
    // otherwise (also the degradation path when the coil lookup fails)
    const coilInfo = await getCoilInfoByPublicationIds(rows.map((row) => row.id))
    const rowsWithCoil = rows.map((row) => ({ ...row, coil: coilInfo?.get(row.id) ?? null }))

    return NextResponse.json({ ok: true, count: rowsWithCoil.length, rows: rowsWithCoil })
}

// Operator moderation: retract any published row by id with the server's
// ADMIN_TOKEN. Used for abuse cleanup; not linked from the UI.
// curl -X DELETE .../api/rankings -H "Authorization: Bearer $ADMIN_TOKEN" -d '{"id":"<row-id>"}'
export async function DELETE(req: NextRequest) {
    // constant-time comparison like the other admin routes; an unset
    // ADMIN_TOKEN authorises nobody
    if (!bearerMatches(req.headers.get("authorization"), process.env.ADMIN_TOKEN)) {
        return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    if (typeof body?.id !== "string") {
        return NextResponse.json({ ok: false, code: "missing_id" }, { status: 400 })
    }

    const retracted = await adminRetractPublication(body.id)
    return NextResponse.json({ ok: retracted, code: retracted ? "retracted" : "unknown_publication" }, { status: retracted ? 200 : 404 })
}
