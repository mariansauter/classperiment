import { NextRequest, NextResponse } from "next/server"

import { bearerMatches } from "@/lib/server/bearerAuth"
import { DIGEST_JOB, runDailyDigest } from "@/lib/server/dailyDigest"
import { getSnapshotHealth } from "@/lib/server/statePersistence"
import { serverStore } from "@/lib/serverStore"

export const dynamic = "force-dynamic"

// Scheduled jobs, kicked by the VM's cron through an authenticated POST
// (Authorization: Bearer <CRON_SECRET>). The app does the work and reports
// {ok, outcome}; a failed run answers 500 so `curl -f` in the cron line logs
// it. GET is allowed for a dry run only (?dry=1): it returns the composed
// text and sends nothing.

const NO_STORE = { "cache-control": "no-store" }

type Context = { params: Promise<{ job: string }> }

async function handle(req: NextRequest, context: Context, method: "GET" | "POST") {
    if (!bearerMatches(req.headers.get("authorization"), process.env.CRON_SECRET)) {
        return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401, headers: NO_STORE })
    }
    const { job } = await context.params
    if (job !== DIGEST_JOB) {
        return NextResponse.json({ ok: false, code: "unknown_job" }, { status: 404, headers: NO_STORE })
    }
    const dry = new URL(req.url).searchParams.get("dry") === "1"
    if (method === "GET" && !dry) {
        return NextResponse.json({ ok: false, code: "method_not_allowed", message: "GET runs a dry run only (?dry=1); cron uses POST." }, { status: 405, headers: NO_STORE })
    }
    // the process behind the digest (REL-7): uptime, restart since the last
    // sent digest (by boot id, the same one /api/health shows) and the
    // restart snapshot's state; a dry run shows the same line
    const { bootId, startedAtIso } = serverStore.getBootInfo()
    const server = { bootId, startedAtIso, uptimeSeconds: Math.round(process.uptime()), snapshotOk: getSnapshotHealth().ok }
    const result = await runDailyDigest({ dry, server, autoHolds: serverStore.getAutoPublishHolds() })
    const status = result.ok ? 200 : result.outcome === "not_configured" ? 503 : 500
    return NextResponse.json({ job, ...result }, { status, headers: NO_STORE })
}

export async function POST(req: NextRequest, context: Context) {
    return handle(req, context, "POST")
}

export async function GET(req: NextRequest, context: Context) {
    return handle(req, context, "GET")
}
