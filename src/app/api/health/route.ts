import { NextResponse } from "next/server"
import { pingDb } from "@/lib/server/db"
import { serverStore } from "@/lib/serverStore"
import { getSnapshotHealth } from "@/lib/server/statePersistence"

import packageJson from "../../../../package.json"

export const dynamic = "force-dynamic"

export async function GET() {
    const db = await pingDb()
    // bootId changes exactly once per process boot (never rehydrated from the
    // state snapshot): external monitors alert on it to catch silent restarts
    const { bootId, startedAtIso } = serverStore.getBootInfo()
    const { activeSessions, totalSessions, createdSessions, outdatedSessions } = serverStore.getHealthStats()
    // the restart safety net (REL-5): a failed snapshot write shows here
    // until the next good one. Flat fields so a shell script can grep them;
    // "ok" and the HTTP status keep their meaning (database reachable), so
    // deploy.sh's guard and existing monitors behave as before
    const snapshot = getSnapshotHealth()

    return NextResponse.json({
        ok: db !== "error",
        version: packageJson.version,
        uptimeSeconds: Math.round(process.uptime()),
        db,
        bootId,
        startedAtIso,
        activeSessions,
        totalSessions,
        createdSessions,
        outdatedSessions,
        snapshotOk: snapshot.ok,
        snapshotLastOkAtIso: snapshot.lastOkAtIso,
        snapshotLastErrorAtIso: snapshot.lastErrorAtIso,
        snapshotError: snapshot.error,
        snapshotFailures: snapshot.consecutiveFailures,
        snapshotChars: snapshot.chars,
        snapshotPending: snapshot.pending
    }, { status: db === "error" ? 503 : 200 })
}
