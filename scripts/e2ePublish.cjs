/* End-to-end test for the publish pipeline (UGo! milestones M2 + M4):
 * create session (with demographics) -> submit synthetic summaries -> verify
 * demographic aggregation + CSV export -> publish -> verify via /api/rankings
 * (incl. hasDemographics + CSV download) -> publish a second session ->
 * verify the compare page -> unpublish both -> verify retraction -> purge.
 * Before the publish steps: lock + reset + second run (run id) on a session
 * of its own; that step needs no database.
 *
 * Usage:  BASE_URL=http://127.0.0.1:3000 node scripts/e2ePublish.cjs
 *         BASE_URL=http://127.0.0.1:3000 node scripts/e2ePublish.cjs --reset-only
 * The full run requires a server with DATABASE_URL configured (run on the VM,
 * or locally against a local Postgres). --reset-only runs just the lock +
 * reset + second-run step and works against a server without a database.
 * Exits 0 on PASS, 1 on FAIL.
 */
const BASE = process.env.BASE_URL || "http://127.0.0.1:3000"
const RESET_ONLY = process.argv.includes("--reset-only")
const { randomUUID } = require("crypto")

async function api(path, options) {
    const res = await fetch(BASE + path, options)
    let body = null
    try { body = await res.json() } catch { /* non-JSON */ }
    return { status: res.status, body }
}

function post(path, payload) {
    return api(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
}

function fail(step, detail) {
    console.error(`FAIL at ${step}: ${JSON.stringify(detail)}`)
    process.exit(1)
}

const AGE_BANDS = ["18-20", "21-25", "26-30", "31+"]

function makeSummary(sessionCode, stroopEffect, demographics) {
    return {
        version: "1.0",
        sessionCode,
        clientId: randomUUID(),
        summaryId: randomUUID(),
        taskName: "stroop_short",
        taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 520 + stroopEffect,
            stroopEffect, errCongruent: "2.0", errIncongruent: "4.0",
            suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "e2e-publish-script", viewportWidth: 1280, viewportHeight: 800 },
        demographics,
        sentAtIso: new Date().toISOString()
    }
}

async function createPublishedSession(institution, withDemographics) {
    const created = await post("/api/instructor/session", {
        action: "create", taskName: "stroop_short",
        config: { trialsCount: 24, timeoutMs: 2000 },
        collectDemographics: withDemographics
    })
    if (created.status !== 201 || !created.body?.instructorToken) fail("create " + institution, created)
    const { sessionCode, instructorToken } = created.body

    const started = await post("/api/instructor/session", { action: "start", sessionCode, instructorToken })
    if (!started.body?.ok) fail("start " + institution, started)

    for (let i = 0; i < 20; i++) {
        // 12 of 20 students answer the voluntary questions (>= the 10 floor)
        const demographics = withDemographics && i < 12
            ? { ageBand: AGE_BANDS[i % AGE_BANDS.length], languageMatch: i % 3 === 0 ? "no" : "yes" }
            : undefined
        const sent = await post("/api/summary", makeSummary(sessionCode, 40 + i, demographics))
        if (!sent.body?.ok) fail(`summary submit ${institution} #${i + 1}`, sent)
    }

    const published = await post("/api/instructor/session", {
        action: "publish", sessionCode, instructorToken,
        country: "DE", institution, sessionLabel: "automated check"
    })
    if (!published.body?.ok || !published.body.publicationId || !published.body.manageToken) fail("publish " + institution, published)
    return { sessionCode, instructorToken, publicationId: published.body.publicationId, manageToken: published.body.manageToken }
}

// Lock + reset + second run on a session of its own: every reset gives the
// session a new run id; a summary carrying the previous run's id is rejected
// terminally, the lock survives the reset, and already-joined clients (which
// only sync) can run again while new joins stay refused.
async function verifyLockResetRerun() {
    const created = await post("/api/instructor/session", {
        action: "create", taskName: "stroop_short",
        config: { trialsCount: 24, timeoutMs: 2000 }
    })
    if (created.status !== 201 || !created.body?.instructorToken) fail("reset: create", created)
    const { sessionCode, instructorToken } = created.body
    const action = (name) => post("/api/instructor/session", { action: name, sessionCode, instructorToken })

    const joined = await api(`/api/session?code=${sessionCode}`)
    const firstRunId = joined.body?.serverConfig?.runId
    if (typeof firstRunId !== "string" || !firstRunId) fail("reset: runId in join payload", joined.body)

    if (!(await action("start")).body?.ok) fail("reset: start", sessionCode)
    const firstRun = await post("/api/summary", { ...makeSummary(sessionCode, 40), runId: firstRunId })
    if (!firstRun.body?.ok) fail("reset: first-run summary", firstRun)

    if (!(await action("lock")).body?.ok) fail("reset: lock", sessionCode)
    if (!(await action("reset")).body?.ok) fail("reset: reset", sessionCode)

    // the sync read works under lock and reports the new run in the waiting room
    const synced = await api(`/api/session?code=${sessionCode}&intent=sync`)
    const secondRunId = synced.body?.serverConfig?.runId
    if (synced.body?.serverConfig?.status !== "created") fail("reset: status after reset", synced.body)
    if (typeof secondRunId !== "string" || !secondRunId || secondRunId === firstRunId) fail("reset: runId must change on reset", synced.body)
    if (synced.body.serverConfig.createdAtIso !== joined.body.serverConfig.createdAtIso) fail("reset: createdAtIso must survive a reset", synced.body)

    // a locked session stays locked: a device that never joined is refused
    const lockedJoin = await api(`/api/session?code=${sessionCode}`)
    if (lockedJoin.status !== 403 || lockedJoin.body?.code !== "session_locked") fail("reset: join must stay locked", lockedJoin)

    if (!(await action("start")).body?.ok) fail("reset: second start", sessionCode)

    // a result from before the reset must not enter the second run
    const stale = await post("/api/summary", { ...makeSummary(sessionCode, 41), runId: firstRunId })
    if (stale.status !== 400 || stale.body?.code !== "submission_rejected_by_session_state") fail("reset: pre-reset summary must be rejected", stale)

    const secondRun = await post("/api/summary", { ...makeSummary(sessionCode, 42), runId: secondRunId })
    if (!secondRun.body?.ok) fail("reset: second-run summary", secondRun)
    // compatibility: a client bundle from before the run id sends none
    // TODO(remove-compat-runid): once the server rejects summaries without a
    // run id, expect 400 submission_rejected_by_session_state here and
    // participantCount 1 below.
    const legacy = await post("/api/summary", makeSummary(sessionCode, 43))
    if (!legacy.body?.ok) fail("reset: summary without runId", legacy)

    const state = await api(`/api/instructor/session?code=${sessionCode}`)
    if (state.body?.data?.participantCount !== 2) fail("reset: second run must hold exactly its own two summaries", state.body)

    await action("purge")
    console.log("lock + reset + second run verified (new run id, pre-reset summary rejected, lock kept)")
}

async function main() {
    // 0. health
    const health = await api("/api/health")
    if (!health.body?.ok) fail("health", health)

    // 0a. reset behaviour (independent session, no database needed): runs
    // before the database check so it can be verified on any server
    await verifyLockResetRerun()
    if (RESET_ONLY) {
        console.log("PASS: lock + reset + second run verified (--reset-only, publish pipeline skipped)")
        return
    }

    if (health.body.db !== "ok") fail("health (DATABASE_URL not working)", health.body)

    // 1. create + start (with demographic collection enabled)
    const created = await post("/api/instructor/session", {
        action: "create", taskName: "stroop_short",
        config: { trialsCount: 24, timeoutMs: 2000 },
        collectDemographics: true
    })
    if (created.status !== 201 || !created.body?.instructorToken) fail("create", created)
    const { sessionCode, instructorToken } = created.body
    console.log(`session ${sessionCode} created`)

    // 1a. the student join payload must announce demographic collection
    const joined = await api(`/api/session?code=${sessionCode}`)
    if (joined.body?.serverConfig?.collectDemographics !== true) fail("collectDemographics in join payload", joined.body)

    // 1a'. students cannot begin before the session is started, so a summary
    // arriving now must be rejected
    const early = await post("/api/summary", makeSummary(sessionCode, 40))
    if (early.status !== 400 || early.body?.code !== "submission_rejected_by_session_state") fail("pre-start summary must be rejected", early)

    const started = await post("/api/instructor/session", { action: "start", sessionCode, instructorToken })
    if (!started.body?.ok) fail("start", started)

    // 1b. token enforcement: a mutating action WITHOUT the token must be rejected
    const noToken = await post("/api/instructor/session", { action: "end", sessionCode })
    if (noToken.status !== 403 || noToken.body?.code !== "invalid_instructor_token") fail("token enforcement", noToken)
    console.log("token enforcement OK (403 without token)")

    // 2. nine synthetic students -> publish must be rejected (min 10 rule)
    for (let i = 0; i < 9; i++) {
        // all students answer the voluntary questions (>= the 10-respondent floor once #10 arrives)
        const demographics = { ageBand: AGE_BANDS[i % AGE_BANDS.length], languageMatch: i % 3 === 0 ? "no" : "yes" }
        const sent = await post("/api/summary", makeSummary(sessionCode, 40 + i, demographics))
        if (!sent.body?.ok) fail("summary submit", sent)
    }
    const tooFew = await post("/api/instructor/session", {
        action: "publish", sessionCode, instructorToken,
        country: "DE", institution: "E2E Test University"
    })
    if (tooFew.status !== 400 || tooFew.body?.code !== "too_few_participants") fail("min-participants enforcement", tooFew)
    console.log("min-participants enforcement OK (rejected at 9)")

    // 3. the tenth student arrives -> publish succeeds
    const sent10 = await post("/api/summary", makeSummary(sessionCode, 49, { ageBand: AGE_BANDS[9 % AGE_BANDS.length], languageMatch: "yes" }))
    if (!sent10.body?.ok) fail("summary submit #10", sent10)

    // 3a. the dashboard read is token-gated: the session code alone yields
    // counters only — no class results, no per-student values, no demographics
    const restricted = (await api(`/api/instructor/session?code=${sessionCode}`)).body?.data
    if (!restricted?.restricted || restricted.participantCount !== 10 || restricted.distribution || restricted.paired || restricted.presenter || restricted.demographics) {
        fail("tokenless dashboard read must be restricted", restricted)
    }
    console.log("dashboard read without token is restricted to counters")

    const tokenHeaders = { headers: { "x-instructor-token": instructorToken } }
    const aggregates = await api(`/api/instructor/session?code=${sessionCode}`, tokenHeaders)
    if (aggregates.body?.data?.distribution?.values?.length !== 10) fail("token-gated dashboard read", aggregates.body)

    // 3a'. a malformed event (non-string clientId) is rejected and must leave
    // the session readable
    const malformed = await post("/api/summary", { ...makeSummary(sessionCode, 60), clientId: { toString: null, valueOf: null } })
    if (malformed.status !== 400) fail("malformed clientId must be rejected", malformed)
    const afterMalformed = await api(`/api/instructor/session?code=${sessionCode}`, tokenHeaders)
    if (afterMalformed.status !== 200 || afterMalformed.body?.data?.participantCount !== 10) fail("session unhealthy after a malformed event", afterMalformed)
    console.log("malformed summary rejected, session still healthy")

    // 3a''. demographic aggregation: 10 respondents in bucket counts
    const demo = aggregates.body?.data?.demographics
    if (!demo || demo.respondedCount !== 10) fail("demographics aggregation (expected 10 respondents)", demo)
    const ageTotal = Object.values(demo.ageBands).reduce((sum, n) => sum + n, 0)
    if (ageTotal !== 10) fail("demographics age bucket total", demo)
    console.log(`demographics aggregated (${demo.respondedCount} respondents)`)

    // 3b. instructor CSV export: token-gated, returns per-student rows WITHOUT demographics
    const csvRes = await fetch(BASE + "/api/instructor/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "exportCsv", sessionCode, instructorToken })
    })
    const csvType = csvRes.headers.get("content-type") || ""
    const csvText = await csvRes.text()
    if (csvRes.status !== 200 || !csvType.includes("text/csv")) fail("instructor CSV export", { status: csvRes.status, csvType })
    if (!csvText.includes("participant") || !csvText.includes("P001") || !csvText.includes("stroopEffect")) fail("instructor CSV content", csvText.slice(0, 200))
    if (csvText.includes("ageBand") || csvText.includes("languageMatch")) fail("instructor CSV must not contain demographics", null)
    console.log(`instructor CSV export OK (${csvText.split("\n").length - 2} data rows)`)

    const published = await post("/api/instructor/session", {
        action: "publish", sessionCode, instructorToken,
        country: "DE", institution: "E2E Test University", sessionLabel: "automated check"
    })
    if (!published.body?.ok || !published.body.publicationId || !published.body.manageToken) fail("publish", published)
    const { publicationId, manageToken } = published.body
    console.log(`published as ${publicationId}`)

    // 4. verify in rankings (effects 40..48 plus 49 -> median of 10 values = 44.5)
    const rankings = await api("/api/rankings?task=stroop_short")
    const row = rankings.body?.rows?.find((r) => r.id === publicationId)
    if (!row) fail("rankings lookup", rankings.body)
    if (row.participantCount !== 10) fail("participant count", row)
    if (row.headlineMetric !== 44.5) fail("headline metric (expected 44.5)", row)
    if (row.country !== "DE" || row.institution !== "E2E Test University") fail("metadata", row)
    if (row.hasDemographics !== true) fail("hasDemographics flag", row)
    if (row.hasPresenter !== true) fail("hasPresenter flag", row)
    console.log(`rankings row verified (n=${row.participantCount}, headline=${row.headlineMetric}, demographics+presenter stored)`)

    // 4a. public rankings CSV download
    const rankingsCsv = await fetch(`${BASE}/api/rankings/csv?task=stroop_short`)
    const rankingsCsvText = await rankingsCsv.text()
    if (rankingsCsv.status !== 200 || !(rankingsCsv.headers.get("content-type") || "").includes("text/csv")) fail("rankings CSV", rankingsCsv.status)
    if (!rankingsCsvText.includes("E2E Test University")) fail("rankings CSV content", rankingsCsvText.slice(0, 200))
    console.log("rankings CSV export OK")

    // 5. republish updates instead of duplicating
    const republished = await post("/api/instructor/session", {
        action: "publish", sessionCode, instructorToken,
        country: "DE", institution: "E2E Test University", manageToken
    })
    if (!republished.body?.ok || republished.body.publicationId !== publicationId || !republished.body.updated) fail("republish", republished)
    console.log("republish updated the existing row")

    // 6. comparison page: publish a second session, then fetch the SSR compare view
    const second = await createPublishedSession("E2E Comparison College", false)
    console.log(`second session published as ${second.publicationId}`)

    const compareRes = await fetch(`${BASE}/en/rankings/compare?a=${publicationId}&b=${second.publicationId}`)
    const compareHtml = await compareRes.text()
    if (compareRes.status !== 200) fail("compare page status", compareRes.status)
    if (!compareHtml.includes("E2E Test University") || !compareHtml.includes("E2E Comparison College")) fail("compare page institutions", null)
    if (!compareHtml.includes("<svg")) fail("compare page presenter plot", null)
    console.log("compare page verified (both institutions + presenter plot rendered)")

    // 7. unpublish both + verify gone
    const unpublished = await post("/api/instructor/session", { action: "unpublish", sessionCode, instructorToken, manageToken })
    if (!unpublished.body?.ok) fail("unpublish", unpublished)
    const unpublished2 = await post("/api/instructor/session", {
        action: "unpublish", sessionCode: second.sessionCode, instructorToken: second.instructorToken, manageToken: second.manageToken
    })
    if (!unpublished2.body?.ok) fail("unpublish second", unpublished2)

    const after = await api("/api/rankings?task=stroop_short")
    if (after.body?.rows?.some((r) => r.id === publicationId || r.id === second.publicationId)) fail("retraction visibility", after.body)
    console.log("retraction verified")

    // 8. cleanup
    await post("/api/instructor/session", { action: "purge", sessionCode, instructorToken })
    await post("/api/instructor/session", { action: "purge", sessionCode: second.sessionCode, instructorToken: second.instructorToken })
    console.log("PASS: end-to-end publish pipeline verified (incl. demographics, CSV, compare, reset)")
}

main().catch((err) => fail("unexpected error", String(err)))
