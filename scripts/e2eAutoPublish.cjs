/* End-to-end check of the automatic, anonymous entry (v0.34.0) against a real
 * database: written at the lecturer's End, listed as "Anonymous class" with
 * the month only, managed through the link's token (status, add institution,
 * retract), "Do not publish", held back, too few results, no option, and an
 * entry the lecturer took back stays back after a second run.
 *
 * Usage:  BASE_URL=http://127.0.0.1:3000 node scripts/e2eAutoPublish.cjs
 * Needs a server with DATABASE_URL and all migrations applied. Meant for a
 * local server with a throwaway Postgres (docs/DEPLOY-SPRINT1.md, Part 8):
 * every entry it writes is retracted again, but the retracted rows stay in
 * the table. Every step prints one line. Exits 0 on PASS, 1 on FAIL.
 */
const BASE = process.env.BASE_URL || "http://127.0.0.1:3000"
const { randomUUID } = require("crypto")
const TOKEN_HEADER = "x-instructor-token"

async function api(path, options) {
    const res = await fetch(BASE + path, options)
    const text = await res.text()
    let body = null
    try { body = JSON.parse(text) } catch { body = text }
    return { status: res.status, body }
}
const post = (path, payload) => api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })

let step = 0
function ok(condition, label, detail) {
    step++
    if (!condition) {
        console.error(`FAIL ${step}: ${label} ${detail === undefined ? "" : JSON.stringify(detail).slice(0, 900)}`)
        process.exit(1)
    }
    console.log(`ok ${step}: ${label}`)
}

function makeSummary(sessionCode, stroopEffect, excluded) {
    return {
        version: "1.0", sessionCode, clientId: randomUUID(), summaryId: randomUUID(),
        taskName: "stroop_short", taskVersion: "1.0",
        summary: {
            trials: 24, medCongruent: 520, medIncongruent: 520 + stroopEffect, stroopEffect,
            errCongruent: "2.0", errIncongruent: "4.0", suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false
        },
        quality: { suspectRate: excluded ? 0.9 : 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "e2e-auto-script", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: new Date().toISOString()
    }
}

async function create(autoPublish) {
    const created = await post("/api/instructor/session", { action: "create", taskName: "stroop_short", config: { trialsCount: 24, timeoutMs: 2000 }, autoPublish })
    if (created.status !== 201 || !created.body?.instructorToken) { console.error("create failed", created); process.exit(1) }
    const { sessionCode, instructorToken } = created.body
    const act = (action, extra) => post("/api/instructor/session", { action, sessionCode, instructorToken, ...extra })
    const live = async () => (await api(`/api/instructor/session?code=${sessionCode}`, { headers: { [TOKEN_HEADER]: instructorToken } })).body
    const started = await act("start")
    if (!started.body?.ok) { console.error("start failed", started); process.exit(1) }
    return { sessionCode, instructorToken, act, live }
}

async function fill(session, count, excludedCount = 0) {
    for (let i = 0; i < count; i++) {
        const sent = await post("/api/summary", makeSummary(session.sessionCode, 40 + i, i < excludedCount))
        if (!sent.body?.ok) { console.error("summary failed", sent); process.exit(1) }
    }
}

const autoOf = (payload) => payload?.autoPublication ?? payload?.data?.autoPublication ?? payload?.aggregates?.autoPublication ?? null
const rankings = async () => (await api("/api/rankings?task=stroop_short")).body
const monthStart = () => { const now = new Date(); return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString() }

;(async () => {
    const health = await api("/api/health")
    ok(health.body?.db === "ok", "the server has its database", health.body)
    const before = await rankings()
    ok(before?.ok === true, "the rankings answer", before)
    const baseline = before.count

    // --- A: twelve results, ended by the lecturer
    const a = await create(true)
    const pending = autoOf(await a.live())
    ok(pending && pending.enabled === true && /^[0-9a-f-]{36}$/.test(pending.manageToken) && !pending.outcome, "A: the dashboard shows the planned entry and its token", pending)
    const student = (await api(`/api/session?code=${a.sessionCode}`)).body
    ok(!JSON.stringify(student).includes(pending.manageToken) && !JSON.stringify(student).includes("autoPublication"), "A: a student's page gets neither the token nor the option's state")
    await fill(a, 12)
    const ended = await a.act("end")
    ok(ended.body?.ok === true, "A: end", ended)
    const published = autoOf(await a.live())
    ok(published?.outcome === "published" && typeof published.publicationId === "string", "A: the entry is written at the end", published)
    let listed = await rankings()
    let row = listed.rows.find((item) => item.id === published.publicationId)
    ok(row && row.auto === true && row.institution === "" && row.sessionLabel === null && row.country === "ZZ" && row.participantCount === 12, "A: listed as an automatic entry without institution or label, International", row)
    ok(new Date(row.publishedAt).toISOString() === monthStart(), "A: the public time is the first of the month", row.publishedAt)
    ok(!("manageToken" in row) && !("recordedAt" in row) && row.hasDemographics !== true, "A: the listing carries no token, no exact time, no demographics", Object.keys(row))
    ok(listed.count === baseline + 1, "A: one more row in the rankings", listed.count)

    const csv = await api("/api/rankings/csv?task=stroop_short")
    const csvLines = String(csv.body).split(/\r?\n/).filter(Boolean)
    ok(csv.status === 200 && csvLines[0] === "rank,task,taskVersion,country,institution,sessionLabel,participants,headlineMetric,headlineLabel,publishedAt,settings,standard_settings", "A: the CSV keeps its twelve columns", csvLines[0])
    ok(csvLines.some((line) => line.includes(",ZZ,,") && line.includes(monthStart())), "A: the CSV row has ZZ, an empty institution and the month", csvLines.slice(1, 4))

    let status = await post("/api/rankings/manage", { action: "status", manageTokens: [pending.manageToken, randomUUID(), "not-a-token"] })
    ok(status.status === 200 && status.body.entries.length === 1 && status.body.entries[0].auto === true && status.body.entries[0].id === published.publicationId, "A: the link's panel finds the entry by its token", status.body)

    const badCountry = await post("/api/rankings/manage", { action: "complete", manageToken: pending.manageToken, country: "XX", institution: "Universität Teststadt" })
    ok(badCountry.status === 400 && badCountry.body.code === "invalid_country", "A: adding an institution needs a real country", badCountry)
    const badName = await post("/api/rankings/manage", { action: "complete", manageToken: pending.manageToken, country: "DE", institution: "x" })
    ok(badName.status === 400 && badName.body.code === "invalid_institution", "A: and a real name", badName)
    const completed = await post("/api/rankings/manage", { action: "complete", manageToken: pending.manageToken, country: "DE", institution: "Universität Teststadt", sessionLabel: "WS 26/27" })
    ok(completed.status === 200 && completed.body.code === "completed", "A: institution added through the link", completed)
    listed = await rankings()
    row = listed.rows.find((item) => item.id === published.publicationId)
    ok(row && row.institution === "Universität Teststadt" && row.country === "DE" && row.sessionLabel === "WS 26/27" && row.auto === false, "A: the entry now carries the institution and is a normal entry", row)
    // v0.34.1: the named entry shows the moment of this step, not the first of the month
    ok(Math.abs(Date.now() - new Date(row.publishedAt).getTime()) < 5 * 60 * 1000, "A: its public time is now the time of that step", row.publishedAt)
    const again = await post("/api/rankings/manage", { action: "complete", manageToken: pending.manageToken, country: "AT", institution: "Andere Universität" })
    ok(again.status === 404 && again.body?.code === "unknown_publication", "A: the institution can be added once", again)

    // a new run of the same session never overrules the lecturer's entry
    ok((await a.act("reset")).body?.ok, "A: reset")
    ok((await a.act("start")).body?.ok, "A: second start")
    await fill(a, 15)
    ok((await a.act("end")).body?.ok, "A: second end")
    listed = await rankings()
    row = listed.rows.find((item) => item.id === published.publicationId)
    ok(row && row.institution === "Universität Teststadt" && row.participantCount === 12 && listed.count === baseline + 1, "A: the second end leaves the lecturer's entry as it is", row)

    const retracted = await post("/api/rankings/retract", { manageToken: pending.manageToken })
    ok(retracted.status === 200, "A: retracted through the link", retracted)
    listed = await rankings()
    ok(listed.count === baseline && !listed.rows.some((item) => item.id === published.publicationId), "A: gone from the rankings", listed.count)
    status = await post("/api/rankings/manage", { action: "status", manageTokens: [pending.manageToken] })
    ok(status.status === 200 && status.body.entries.length === 0, "A: the link's panel finds nothing any more", status.body)

    // --- B: "Do not publish"
    const b = await create(true)
    await fill(b, 12)
    ok((await b.act("autoPublishOff")).body?.ok, "B: Do not publish")
    ok((await b.act("end")).body?.ok, "B: end")
    const off = autoOf(await b.live())
    ok(off && off.enabled === false && !off.publicationId, "B: no entry", off)
    ok((await rankings()).count === baseline, "B: nothing new in the rankings")

    // --- C: held back (4 of 16 runs excluded)
    const c = await create(true)
    await fill(c, 16, 4)
    ok((await c.act("end")).body?.ok, "C: end")
    const held = autoOf(await c.live())
    ok(held?.outcome === "held" && !held.publicationId, "C: held back", held)
    ok((await rankings()).count === baseline, "C: nothing new in the rankings")
    // the lecturer can still publish by hand
    const byHand = await c.act("publish", { country: "DE", institution: "Universität Handarbeit" })
    ok(byHand.body?.ok && byHand.body.publicationId, "C: published by hand afterwards", byHand)
    listed = await rankings()
    row = listed.rows.find((item) => item.id === byHand.body.publicationId)
    ok(row && row.auto === false && row.institution === "Universität Handarbeit" && row.participantCount === 12, "C: a normal entry with the day as its time", row)
    ok((await c.act("unpublish", { manageToken: byHand.body.manageToken })).body?.ok, "C: unpublished")

    // --- D: too few
    const d = await create(true)
    await fill(d, 6)
    ok((await d.act("end")).body?.ok, "D: end")
    const few = autoOf(await d.live())
    ok(few?.outcome === "too_few" && !few.publicationId, "D: too few results, no entry", few)

    // --- E: no option
    const e = await create(false)
    await fill(e, 12)
    ok((await e.act("end")).body?.ok, "E: end")
    ok(autoOf(await e.live()) === null && (await rankings()).count === baseline, "E: a session without the option gets no entry")

    // --- F: published at the end, then "Unpublish" in the dashboard, then a new run
    const f = await create(true)
    await fill(f, 11)
    ok((await f.act("end")).body?.ok, "F: end")
    const fState = autoOf(await f.live())
    ok(fState?.outcome === "published", "F: entry written", fState)
    ok((await f.act("unpublish", { manageToken: fState.manageToken })).body?.ok, "F: Unpublish in the dashboard")
    ok((await rankings()).count === baseline, "F: gone from the rankings")
    ok((await f.act("reset")).body?.ok && (await f.act("start")).body?.ok, "F: reset and second start")
    await fill(f, 12)
    ok((await f.act("end")).body?.ok, "F: second end")
    ok((await rankings()).count === baseline, "F: an entry the lecturer took back stays back")

    for (const session of [a, b, c, d, e, f]) await session.act("purge")
    console.log("PASS: the automatic entry works against a real database")
})().catch((error) => { console.error("FAIL (exception)", error); process.exit(1) })
