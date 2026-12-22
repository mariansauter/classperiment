import { NextRequest, NextResponse } from "next/server"

import { bearerMatches } from "@/lib/server/bearerAuth"
import { toCsv, csvResponse } from "@/lib/server/csv"
import {
    computeUsageStats,
    fetchUsageRows,
    usageRowsToCsvColumns,
    usageRowsToCsvRecords
} from "@/lib/server/usageQueries"

export const dynamic = "force-dynamic"

// Operator-only anonymous usage statistics for the funder report. Gated on the
// server's ADMIN_TOKEN (env-only, never in the client bundle). The dashboard at
// /admin/stats consumes this. No session codes, client IDs or IP addresses are
// ever present in the data (see schema.ts / usageStats.ts privacy contract).

// the shared constant-time check; an unset ADMIN_TOKEN authorises nobody
function isAuthorized(req: NextRequest): boolean {
    return bearerMatches(req.headers.get("authorization"), process.env.ADMIN_TOKEN)
}

const NO_STORE = { "cache-control": "no-store" }

export async function GET(req: NextRequest) {
    if (!isAuthorized(req)) {
        return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401, headers: NO_STORE })
    }

    const rows = await fetchUsageRows()
    if (rows === null) {
        return NextResponse.json(
            { ok: false, code: "database_unavailable", message: "Persistent storage is not configured on this server." },
            { status: 503, headers: NO_STORE }
        )
    }

    const format = new URL(req.url).searchParams.get("format")
    if (format === "csv") {
        const csv = toCsv(usageRowsToCsvColumns(), usageRowsToCsvRecords(rows))
        const res = csvResponse(csv, "classperiment-usage.csv")
        res.headers.set("cache-control", "no-store")
        return res
    }

    return NextResponse.json({ ok: true, stats: computeUsageStats(rows) }, { headers: NO_STORE })
}
