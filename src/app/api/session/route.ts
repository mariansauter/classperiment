import { NextRequest, NextResponse } from "next/server"
import { serverStore } from "@/lib/serverStore"
import { readBodyBounded } from "@/lib/server/requestBody"
import { ACK_RESULTS_HIDDEN, ServerAck } from "@/lib/apiContract"
import { buildClassResultsSnapshot, buildGroupedClassResultsSnapshot, buildSubgroupClassResultsSnapshot, buildSubgroupSetsClassResultsSnapshot } from "@/lib/classResults"
import { getTaskDefinition } from "@/lib/tasks/taskMetadata"
import { DD_HISTOGRAM_OPTIONS } from "@/lib/tasks/delayDiscountingLogic"
import { stepHistogramOptions } from "@/lib/histogram"
import { countryFromRequestHeaders } from "@/lib/server/geoip"
import { isDeviceClass } from "@/lib/deviceClass"
import { toPublicServerConfig } from "@/lib/server/sessionView"

// Endpoint for Students joining the room to request what Task the session is configured for.
// GET /api/session?code=CODE
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")?.toUpperCase()
    const intent = searchParams.get("intent") ?? "join"

    if (!code) {
        return NextResponse.json({
            version: "1.0",
            ok: false,
            receivedAtIso: new Date().toISOString(),
            code: "missing_session_code",
            message: "Missing session code."
        } as ServerAck, { status: 400 })
    }

    const session = serverStore.getSession(code)

    if (!session) {
        return NextResponse.json({
            version: "1.0",
            ok: false,
            receivedAtIso: new Date().toISOString(),
            code: "session_not_found",
            message: "Session code not found."
        } as ServerAck, { status: 404 })
    }

    // State reads work on locked and ended sessions: "sync" drives the
    // student screens, "classResults" the post-reveal class comparison
    const isStateRead = intent === "sync" || intent === "classResults"

    // "You vs the class": binned class distribution for the student result
    // page, gated on the reveal server-side (not just hidden client-side).
    // This is the only class-results surface that works with the session
    // code alone; the dashboard read needs the instructor token.
    if (intent === "classResults") {
        if (session.revealStage !== "aggregate") {
            return NextResponse.json({
                version: "1.0",
                ok: false,
                receivedAtIso: new Date().toISOString(),
                code: ACK_RESULTS_HIDDEN,
                message: "The instructor has not revealed the class results yet."
            } as ServerAck, { status: 403 })
        }

        // getAggregates is cached on the summary set, so this poll stays cheap
        const aggregates = serverStore.getAggregates(session.sessionCode)
        const distributionOf = getTaskDefinition(session.taskName)?.distribution
        return NextResponse.json({
            version: "1.0",
            ok: true,
            receivedAtIso: new Date().toISOString(),
            code: "class_results",
            message: "Class results.",
            // a between-subjects session: the versions compared, no pooled histogram
            classResults: aggregates?.groups
                ? buildGroupedClassResultsSnapshot(aggregates.groups, aggregates.participantCount)
                // descriptive subgroups (v0.16.9): one mean per group
                : aggregates?.presenter?.subgroups
                ? buildSubgroupClassResultsSnapshot(aggregates.presenter.subgroups, aggregates.participantCount)
                // per-item descriptive subgroup sets (v0.17.0, Lane G2): one outcome per item
                : aggregates?.presenter?.subgroupSets && aggregates.presenter.subgroupSets.length > 0
                ? buildSubgroupSetsClassResultsSnapshot(aggregates.presenter.subgroupSets, aggregates.participantCount)
                : buildClassResultsSnapshot(
                    aggregates?.distribution?.values ?? [],
                    aggregates?.participantCount ?? 0,
                    aggregates?.distribution?.valueCount,
                    // delay discounting: rows of whole outcomes over the whole
                    // scale; v0.16.7 (DRM): one row per step of the headline;
                    // the IAT (v0.16.3): centred on the class mean
                    {
                        integerBins: distributionOf?.steps ? stepHistogramOptions(distributionOf.steps) : distributionOf?.valueFormat === "delayStage" ? DD_HISTOGRAM_OPTIONS : undefined,
                        centre: distributionOf?.classCentre
                    }
                )
        } as ServerAck)
    }

    if (!isStateRead && !session.allowJoin) {
        return NextResponse.json({
            version: "1.0",
            ok: false,
            receivedAtIso: new Date().toISOString(),
            code: "session_locked",
            message: "session_locked"
        } as ServerAck, { status: 403 })
    }

    if (!isStateRead && session.status === "ended") {
        return NextResponse.json({
            version: "1.0",
            ok: false,
            receivedAtIso: new Date().toISOString(),
            code: "session_ended",
            message: "session_ended"
        } as ServerAck, { status: 403 })
    }

    // Success: return ServerAck carrying the session configuration. Only a
    // flag says whether a completion link exists: the link itself comes with
    // the acknowledgement of an accepted summary (api/summary)
    const ack: ServerAck = {
        version: "1.0",
        ok: true,
        receivedAtIso: new Date().toISOString(),
        code: "session_located",
        message: "Session located.",
        serverConfig: toPublicServerConfig(session)
    }

    return NextResponse.json(ack)
}

// a ping is three short fields
const MAX_PING_BODY_BYTES = 2 * 1024

// Lightweight student pings: "joined" once consent is confirmed (sent from the
// instructions page), "taskStarted" once the task begins with sharing enabled. Idempotent per
// clientId; feeds the dashboard's joined/started/finished counts.
// "assign" (v0.14.0): the versions of this device for the session's current
// run, assigned by the server at the first task start and kept for the run.
// The joined and started pings may carry the device class the page detected
// (v0.15.0); the server keeps the first one it hears for the run.
export async function POST(request: NextRequest) {
    try {
        const bodyText = await readBodyBounded(request, MAX_PING_BODY_BYTES)
        const body = bodyText ? JSON.parse(bodyText) : null
        const intent = body?.intent
        if ((intent !== "taskStarted" && intent !== "joined" && intent !== "assign") || typeof body.sessionCode !== "string" || typeof body.clientId !== "string") {
            return NextResponse.json({ version: "1.0", ok: false, receivedAtIso: new Date().toISOString(), code: "invalid_request", message: "Invalid request" }, { status: 400 })
        }

        const sessionCode = body.sessionCode.toUpperCase()

        if (intent === "assign") {
            // the test lane draws at random and is not stored; a real device
            // gets its stored assignment, or a new one while the task runs
            if (body.isTest === true) {
                const session = serverStore.getSession(sessionCode)
                if (!session) {
                    return NextResponse.json({ version: "1.0", ok: false, receivedAtIso: new Date().toISOString(), code: "session_not_found", message: "Session code not found." } as ServerAck, { status: 404 })
                }
                return NextResponse.json({ version: "1.0", ok: true, receivedAtIso: new Date().toISOString(), code: "assigned", message: "Test run assigned at random.", assignment: serverStore.drawTestAssignment(sessionCode), assignmentRunId: session.runId } as ServerAck)
            }
            const result = serverStore.assignParticipant(sessionCode, body.clientId, typeof body.runId === "string" ? body.runId : undefined)
            if (!result.ok) {
                const message = result.code === "session_not_found" ? "Session code not found." : result.code === "session_full" ? "Session full." : result.code === "run_mismatch" ? "The session was reset; sync first." : "The task is not running."
                return NextResponse.json({ version: "1.0", ok: false, receivedAtIso: new Date().toISOString(), code: result.code, message } as ServerAck, { status: result.code === "session_not_found" ? 404 : 409 })
            }
            return NextResponse.json({ version: "1.0", ok: true, receivedAtIso: new Date().toISOString(), code: "assigned", message: "Assigned.", assignment: result.assignment, assignmentRunId: result.runId } as ServerAck)
        }

        // rehearsal test lane: the instructor's dry run must not move the
        // joined/started counters or the usage statistics
        if (body.isTest === true) {
            if (!serverStore.getSession(sessionCode)) {
                return NextResponse.json({ version: "1.0", ok: false, receivedAtIso: new Date().toISOString(), code: "session_not_found", message: "Session code not found." }, { status: 404 })
            }
            return NextResponse.json({ version: "1.0", ok: true, receivedAtIso: new Date().toISOString(), code: "test_ping_ignored", message: "Test run — not counted." })
        }

        // anonymous usage: resolve the join's country from the request address
        // (transient — the IP is discarded inside geoip.ts, never stored/logged)
        const studentCountry = intent === "joined" ? countryFromRequestHeaders(request.headers) : null
        const deviceClass = isDeviceClass(body.deviceClass) ? body.deviceClass : undefined
        const marked = intent === "joined"
            ? serverStore.markJoined(sessionCode, body.clientId, studentCountry, deviceClass)
            : serverStore.markStarted(sessionCode, body.clientId, deviceClass)
        if (!marked) {
            return NextResponse.json({ version: "1.0", ok: false, receivedAtIso: new Date().toISOString(), code: "session_not_found", message: "Session code not found." }, { status: 404 })
        }

        return NextResponse.json({ version: "1.0", ok: true, receivedAtIso: new Date().toISOString(), code: intent === "joined" ? "joined_recorded" : "started_recorded", message: "Recorded." })
    } catch {
        return NextResponse.json({ version: "1.0", ok: false, receivedAtIso: new Date().toISOString(), code: "invalid_request", message: "Invalid request" }, { status: 400 })
    }
}
