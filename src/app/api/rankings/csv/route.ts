import { NextRequest, NextResponse } from "next/server"
import { listPublishedSessions } from "@/lib/server/publish"
import { csvResponse, exportCsvFlavour } from "@/lib/server/csv"
import { toRankingCsv } from "@/lib/server/rankingCsv"
import { onlyStandardSettings, rankingsListingLimit, readStandardOnlyParam, STANDARD_SETTINGS_PARAM } from "@/lib/publicationSettings"

export const dynamic = "force-dynamic"

// CSV download of the public rankings listing (same filters and rows as the
// JSON API and the rankings page: each task in its current version only;
// published aggregates only, so no auth needed).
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

    // v0.25.0: the page's "Only standard settings" checkbox (?standard=1)
    // holds for its download too; the ranks count the rows the file holds
    const rows = standardOnly ? onlyStandardSettings(listed) : listed

    const date = new Date().toISOString().slice(0, 10)
    // German Excel needs semicolon/comma-decimal CSV (QA round-2 finding):
    // the flavour of the explicit ?locale= (the rankings page passes its own);
    // missing or unknown gives the comma flavour
    const csv = toRankingCsv(rows, { flavour: exportCsvFlavour(url.searchParams.get("locale")) })
    return csvResponse(csv, `classperiment_rankings_${date}.csv`)
}
