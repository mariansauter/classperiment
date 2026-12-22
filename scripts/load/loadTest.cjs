/* Classperiment load test harness (UGo! milestone M6).
 *
 * Simulates a ramping cohort of students against a live deployment:
 *   - join:    GET /api/session?code=X            (once per virtual student)
 *   - sync:    GET /api/session?code=X&intent=sync (every ~3s, jittered, like the real client)
 *   - summary: POST /api/summary                   (once per student, spread across the stage)
 * plus two WebSocket dashboard clients on /api/ws counting live aggregate pushes.
 *
 * Dependency-free (Node >= 20: global fetch + WebSocket). Run from any machine:
 *   BASE_URL=https://classperiment.com STAGES=25:30,100:60,200:120,400:60 node scripts/load/loadTest.cjs
 *
 * The harness creates its own session (instructor token) and purges it afterwards.
 */
const { randomUUID } = require("crypto")

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000"
const STAGES = (process.env.STAGES || "25:30,100:60,200:120,400:60")
    .split(",")
    .map((part) => {
        const [vus, seconds] = part.split(":").map(Number)
        return { vus, seconds }
    })
const TASK = process.env.TASK || "stroop_short"
const REQUEST_TIMEOUT_MS = 10000

const metrics = {
    join: { latencies: [], errors: 0 },
    sync: { latencies: [], errors: 0 },
    summary: { latencies: [], errors: 0 },
    wsPushes: 0,
    wsErrors: 0
}

async function timedFetch(kind, url, options) {
    const start = performance.now()
    try {
        const res = await fetch(url, { ...options, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
        const elapsed = performance.now() - start
        if (!res.ok && res.status !== 403) {
            metrics[kind].errors++
        } else {
            metrics[kind].latencies.push(elapsed)
        }
        // drain the body so keep-alive connections are reusable
        await res.arrayBuffer().catch(() => null)
        return res
    } catch {
        metrics[kind].errors++
        return null
    }
}

function randomInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)) }

// Task summaries as the current runners send them: { trials, summary }.
// Ingest refuses a summary whose shape does not fit its task version: the
// rebuilt tasks have a shape guard (src/lib/tasks/summaryShapeGuards.ts:
// card sorting and letter match 2.0), and a task may require keys for its
// version (requiredSummaryKeys in taskMetadata.ts: visual search 2.0). Each
// such task needs a builder here with its real field names; every other task
// accepts the Stroop-shaped default. main() sends one probe summary first and
// aborts if the server rejects the shape.
const SUMMARY_BUILDERS = {
    // v2 marker: trialsAdministered (cardSortingLogic.ts)
    card_sorting: () => {
        const errorsPerCategory = Array.from({ length: 6 }, () => randomInt(0, 4))
        const totalErrors = errorsPerCategory.reduce((sum, value) => sum + value, 0)
        const perseverativeErrors = Math.round(totalErrors * 0.6)
        return {
            trials: 36 + totalErrors,
            summary: {
                categoriesCompleted: 6, totalErrors, perseverativeErrors,
                nonPerseverativeErrors: totalErrors - perseverativeErrors,
                trialsAdministered: 36 + totalErrors, trialsToFirstCategory: 6 + errorsPerCategory[0],
                failuresToMaintainSet: 0,
                errorsCategory1: errorsPerCategory[0], errorsCategory2: errorsPerCategory[1], errorsCategory3: errorsPerCategory[2],
                errorsCategory4: errorsPerCategory[3], errorsCategory5: errorsPerCategory[4], errorsCategory6: errorsPerCategory[5],
                timeouts: 0, timeoutRate: 0, medianRt: randomInt(900, 1400), suspectCount: 0,
                timeoutWarning: false, suspectWarning: false
            }
        }
    },
    // v2 marker: the accName key (posnerLetterMatchLogic.ts)
    posner_letter_match: () => {
        const physicalRt = randomInt(480, 560)
        const nameCost = randomInt(40, 120)
        return {
            trials: 48,
            summary: {
                physicalRt, nameRt: physicalRt + nameCost, nameCost, differentRt: physicalRt + randomInt(60, 100),
                accPhysical: randomInt(92, 100), accName: randomInt(85, 100), accDifferent: randomInt(90, 100),
                suspectCount: 0, suspectWarning: false, timeoutRate: 0, timeoutWarning: false
            }
        }
    },
    // 2.0 requires the median RT per number of items on the screen
    // (VISUAL_SEARCH_RT_KEYS in taskMetadata.ts); slopes in ms per item on the screen
    visual_search_2afc: () => {
        const featureSlope = randomInt(0, 3)
        const conjunctionSlope = randomInt(8, 16)
        const featureBase = randomInt(520, 600)
        const conjunctionBase = randomInt(620, 720)
        const rts = {}
        for (const items of [8, 16, 24, 32]) {
            rts[`featureRt${items}`] = featureBase + featureSlope * items
            rts[`conjunctionRt${items}`] = conjunctionBase + conjunctionSlope * items
        }
        return {
            trials: 48,
            summary: {
                featureSlope, conjunctionSlope,
                medFeatureRt: featureBase + featureSlope * 20, medConjunctionRt: conjunctionBase + conjunctionSlope * 20,
                ...rts,
                errFeature: "2.0", errConjunction: "4.0",
                suspectCount: 0, suspectWarning: false, timeoutRate: 0, timeoutWarning: false
            }
        }
    }
}

function stroopSummary() {
    const effect = 30 + Math.floor(Math.random() * 60)
    return {
        trials: 24,
        summary: {
            trials: 24, medCongruent: 500, medIncongruent: 500 + effect, stroopEffect: effect,
            errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        }
    }
}

// taskVersion and runId come from the session (GET /api/session): the server
// rejects a summary whose version differs from the session's, and not every
// task is at version 1.0 (runId is undefined on servers older than v0.12.3)
function makeSummary(sessionCode, clientId, session) {
    const { trials, summary } = (SUMMARY_BUILDERS[TASK] || stroopSummary)()
    return {
        version: "1.0", sessionCode, clientId, summaryId: randomUUID(),
        taskName: TASK, taskVersion: session.taskVersion, runId: session.runId,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: trials, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "loadtest", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: new Date().toISOString()
    }
}

async function purgeSession(sessionCode, instructorToken) {
    const purged = await fetch(`${BASE}/api/instructor/session`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "purge", sessionCode, instructorToken })
    }).then((r) => r.json()).catch(() => null)
    console.log(purged?.ok ? `session ${sessionCode} purged` : `WARNING: purge failed — purge ${sessionCode} manually`)
}

function percentile(sortedValues, p) {
    if (sortedValues.length === 0) return null
    const index = Math.min(sortedValues.length - 1, Math.ceil((p / 100) * sortedValues.length) - 1)
    return Math.round(sortedValues[Math.max(0, index)])
}

function summarize(kind) {
    const sorted = [...metrics[kind].latencies].sort((a, b) => a - b)
    return {
        count: sorted.length,
        errors: metrics[kind].errors,
        p50: percentile(sorted, 50),
        p90: percentile(sorted, 90),
        p95: percentile(sorted, 95),
        p99: percentile(sorted, 99),
        max: sorted.length ? Math.round(sorted[sorted.length - 1]) : null
    }
}

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)) }

// One virtual student: join once, then poll until told to stop; submit one summary
// at a randomized point of their first active stage.
function startVirtualUser(sessionCode, session, stopSignal, stageSeconds) {
    const clientId = randomUUID()
    let submitted = false

    return (async () => {
        await sleep(Math.random() * 3000) // desynchronize poll phases
        await timedFetch("join", `${BASE}/api/session?code=${sessionCode}`)

        const submitAtMs = (0.2 + Math.random() * 0.7) * stageSeconds * 1000
        const startedAt = performance.now()

        while (!stopSignal.stopped) {
            await timedFetch("sync", `${BASE}/api/session?code=${sessionCode}&intent=sync`)

            if (!submitted && performance.now() - startedAt >= submitAtMs) {
                submitted = true
                await timedFetch("summary", `${BASE}/api/summary`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(makeSummary(sessionCode, clientId, session))
                })
            }

            await sleep(2700 + Math.random() * 600) // ~3s like the real client
        }
    })()
}

function startDashboardSocket(sessionCode, instructorToken) {
    try {
        const wsBase = BASE.replace(/^http/, "ws")
        const ws = new WebSocket(`${wsBase}/api/ws`)
        // with the token the server pushes full aggregates, as to a real instructor dashboard
        ws.onopen = () => ws.send(JSON.stringify({ type: "subscribe", sessionCode, instructorToken, clientId: `loadtest-dash-${randomUUID().slice(0, 8)}` }))
        ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data)
                if (msg.type === "aggregateUpdate") metrics.wsPushes++
            } catch { /* ignore */ }
        }
        ws.onerror = () => { metrics.wsErrors++ }
        return ws
    } catch {
        metrics.wsErrors++
        return null
    }
}

async function main() {
    console.log(`target: ${BASE}`)
    console.log(`stages: ${STAGES.map((s) => `${s.vus}vu/${s.seconds}s`).join(" -> ")}`)

    const health = await fetch(`${BASE}/api/health`).then((r) => r.json()).catch(() => null)
    if (!health?.ok) { console.error("ABORT: health check failed", health); process.exit(1) }
    console.log(`health ok (version ${health.version}, db ${health.db})`)

    const created = await fetch(`${BASE}/api/instructor/session`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", taskName: TASK, config: { trialsCount: 24, timeoutMs: 2000 } })
    }).then((r) => r.json())
    const { sessionCode, instructorToken } = created
    if (!sessionCode) { console.error("ABORT: session create failed", created); process.exit(1) }

    await fetch(`${BASE}/api/instructor/session`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", sessionCode, instructorToken })
    })
    console.log(`session ${sessionCode} created + started`)

    // what a joining phone learns: the task version and run the summaries must carry
    const joined = await fetch(`${BASE}/api/session?code=${sessionCode}`).then((r) => r.json()).catch(() => null)
    const session = joined?.serverConfig
    if (!session?.taskVersion) { console.error("ABORT: session config unavailable", joined); process.exit(1) }
    console.log(`task ${session.taskName} version ${session.taskVersion}`)

    // Probe: one summary before the ramp. If the server rejects its shape
    // (a task with a shape guard or required keys but no builder in
    // SUMMARY_BUILDERS), every summary of the run would fail and the summary
    // latencies would measure rejections.
    const probe = await fetch(`${BASE}/api/summary`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(makeSummary(sessionCode, `loadtest-probe-${randomUUID().slice(0, 8)}`, session))
    }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) })).catch((err) => ({ status: 0, body: String(err) }))
    if (probe.status < 200 || probe.status >= 300 || probe.body?.ok === false) {
        console.error(`ABORT: the server rejected the load-test summary for TASK=${TASK} version ${session.taskVersion}`, probe)
        console.error("A task with an ingest shape guard (src/lib/tasks/summaryShapeGuards.ts) or required summary keys (requiredSummaryKeys in src/lib/tasks/taskMetadata.ts) needs a builder with its real summary fields in SUMMARY_BUILDERS (scripts/load/loadTest.cjs).")
        await purgeSession(sessionCode, instructorToken)
        process.exit(1)
    }

    // one-time fetch installs the raw upgrade handler (same as the dashboard client)
    await fetch(`${BASE}/api/socket`).catch(() => null)
    const sockets = [startDashboardSocket(sessionCode, instructorToken), startDashboardSocket(sessionCode, instructorToken)]

    const stopSignal = { stopped: false }
    const vuPromises = []
    let activeVus = 0
    const overallStart = performance.now()

    for (const stage of STAGES) {
        while (activeVus < stage.vus) {
            vuPromises.push(startVirtualUser(sessionCode, session, stopSignal, stage.seconds))
            activeVus++
        }
        console.log(`[${Math.round((performance.now() - overallStart) / 1000)}s] stage: ${activeVus} virtual students for ${stage.seconds}s`)
        await sleep(stage.seconds * 1000)
        const snap = summarize("sync")
        console.log(`  sync so far: n=${snap.count} err=${snap.errors} p95=${snap.p95}ms | summaries: n=${summarize("summary").count} | ws pushes: ${metrics.wsPushes}`)
    }

    stopSignal.stopped = true
    await Promise.allSettled(vuPromises)
    sockets.forEach((ws) => { try { ws?.close() } catch { /* ignore */ } })

    const totalSeconds = Math.round((performance.now() - overallStart) / 1000)
    const report = {
        target: BASE,
        stages: STAGES,
        totalSeconds,
        join: summarize("join"),
        sync: summarize("sync"),
        summary: summarize("summary"),
        wsPushes: metrics.wsPushes,
        wsErrors: metrics.wsErrors
    }
    console.log("\nRESULT " + JSON.stringify(report, null, 2))

    // cleanup: remove the load-test session entirely
    await purgeSession(sessionCode, instructorToken)

    const totalErrors = report.join.errors + report.sync.errors + report.summary.errors
    const totalRequests = report.join.count + report.sync.count + report.summary.count + totalErrors
    console.log(`\nerror rate: ${(100 * totalErrors / Math.max(1, totalRequests)).toFixed(2)}% over ${totalRequests} requests`)

    // lingering sockets/keep-alive agents hold the event loop open; we are done
    process.exit(totalErrors / Math.max(1, totalRequests) > 0.01 ? 1 : 0)
}

main().catch((err) => { console.error("FATAL", err); process.exit(1) })
