import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    DIGEST_PUBLICATION_LIMIT,
    DIGEST_TEXT_BUDGET,
    autoHeldLine,
    civilDateKey,
    composeDigest,
    digestWindow,
    localMidnightUtc,
    runDailyDigest,
    taskLabel,
    type DigestCounts,
    type DigestPublication,
    type DigestStore
} from "../src/lib/server/dailyDigest"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

const counts: DigestCounts = {
    sessions: { today: 3, week: 12, total: 1234 },
    students: { joinedToday: 87, finishedToday: 71, finishedTotal: 31802 },
    tasksToday: [
        { taskName: "stroop_short", sessions: 2 },
        { taskName: "drm_false_recognition", sessions: 1 }
    ],
    publications: { today: 0, total: 233, coilWaiting: 1 },
    newPublications: { entries: [], total: 0 },
    feedback: { newToday: 1, open: 2 },
    visitors: { visitors: 412, pageviews: 1593, topCountry: "DE", topCountryShare: 0.704 },
    health: { version: "0.21.4", db: "ok" }
}

// 20:00 in Berlin on Sunday 8 November 2026 (CET, UTC+1)
const berlinEvening = new Date("2026-11-08T19:00:00Z")

test("digest window: today, tomorrow and the ISO week start at Berlin midnight", () => {
    const window = digestWindow(berlinEvening)
    assert.equal(window.dateKey, "2026-11-08")
    assert.equal(window.todayStart.toISOString(), "2026-11-07T23:00:00.000Z")
    assert.equal(window.tomorrowStart.toISOString(), "2026-11-08T23:00:00.000Z")
    // Sunday belongs to the week that began on Monday 2 November
    assert.equal(window.weekStart.toISOString(), "2026-11-01T23:00:00.000Z")
    assert.equal(civilDateKey(berlinEvening), "2026-11-08")
    // just after midnight UTC it is already the next civil day in Berlin
    assert.equal(civilDateKey(new Date("2026-11-08T23:30:00Z")), "2026-11-09")
})

test("digest window across the DST changes of 2026", () => {
    // 29 March 2026: clocks go forward at 01:00 UTC; the day has 23 hours
    const spring = digestWindow(new Date("2026-03-29T18:00:00Z"))
    assert.equal(spring.todayStart.toISOString(), "2026-03-28T23:00:00.000Z")
    assert.equal(spring.tomorrowStart.toISOString(), "2026-03-29T22:00:00.000Z")
    // 25 October 2026: clocks go back; the day has 25 hours
    const autumn = digestWindow(new Date("2026-10-25T19:00:00Z"))
    assert.equal(autumn.todayStart.toISOString(), "2026-10-24T22:00:00.000Z")
    assert.equal(autumn.tomorrowStart.toISOString(), "2026-10-25T23:00:00.000Z")
    assert.equal(localMidnightUtc(2026, 7, 1).toISOString(), "2026-06-30T22:00:00.000Z")
    assert.equal(localMidnightUtc(2026, 1, 1).toISOString(), "2025-12-31T23:00:00.000Z")
    // a Monday evening: the week starts on the same day
    assert.equal(digestWindow(new Date("2026-11-09T19:00:00Z")).weekStart.toISOString(), "2026-11-08T23:00:00.000Z")
})

test("compose: header with the Berlin weekday and date, Papertrek's line grammar, plain text", () => {
    const text = composeDigest(counts, berlinEvening)
    const lines = text.split("\n")
    assert.equal(lines[0], "Classperiment — Sunday 8 November")
    assert.equal(lines[1], "Sessions: 3 today, 12 this week, 1234 in total")
    assert.equal(lines[2], "Students: 87 joined today, 71 finished (31802 finished in total)")
    assert.equal(lines[3], `Tasks today: ${taskLabel("stroop_short")} 2, ${taskLabel("drm_false_recognition")} 1`)
    assert.equal(lines[4], "Publications: 0 today, 233 in total; COIL links waiting: 1")
    assert.equal(lines[5], "Feedback: 1 new today, 2 open")
    assert.equal(lines[6], "Visitors: 412 today, 1593 page views (top DE 70 %)")
    assert.equal(lines[7], "Health: v0.21.4, db ok")
    assert.equal(lines.length, 8)
    assert.ok(!/[*_`\[]/.test(text), "no Markdown punctuation in a plain-text message")
    assert.ok(text.length < 4096)
})

test("compose: a quiet day drops the lines that would only say zero, keeps the proof-of-life lines", () => {
    const quiet: DigestCounts = {
        ...counts,
        sessions: { today: 0, week: 0, total: 1234 },
        students: { joinedToday: 0, finishedToday: 0, finishedTotal: 31802 },
        tasksToday: [],
        publications: { today: 0, total: 233, coilWaiting: 0 },
        feedback: { newToday: 0, open: 0 },
        visitors: null
    }
    const lines = composeDigest(quiet, berlinEvening).split("\n")
    assert.deepEqual(lines, [
        "Classperiment — Sunday 8 November",
        "Sessions: 0 today, 0 this week, 1234 in total",
        "Students: 0 joined today, 0 finished (31802 finished in total)",
        "Publications: 0 today, 233 in total",
        "Feedback: 0 new today, 0 open",
        "Health: v0.21.4, db ok"
    ])
})

test("compose: a failed Umami query becomes one honest line, a missing top country drops the bracket", () => {
    const failed = composeDigest({ ...counts, visitors: "unavailable" }, berlinEvening).split("\n")
    assert.ok(failed.includes("Visitors: unavailable (Umami query failed)"))
    const noCountry = composeDigest({ ...counts, visitors: { visitors: 5, pageviews: 9, topCountry: null, topCountryShare: null } }, berlinEvening)
    assert.ok(noCountry.includes("Visitors: 5 today, 9 page views\n"))
})

// v0.25 (SEC-2, first step; decision 9): the digest lists the ranking entries
// published since the previous digest, so the operator knows the same evening
// that there is something to read on the rankings page and can take a
// made-up entry down with the admin moderation route. Since the audit of the
// legal texts (2026-11): task, number of participants and id only, nothing
// an instructor typed
function publication(overrides: Partial<DigestPublication> = {}): DigestPublication {
    return {
        id: "0b6f3c2e-8d4a-4f1e-9c7b-2a5d6e8f1a3b",
        taskName: "stroop_short",
        participantCount: 34,
        ...overrides
    }
}

const TAKE_DOWN = "Read them on /rankings. Take one down: DELETE /api/rankings with its id and the admin token (docs/DEPLOY-SPRINT1.md, Part 14)"

test("compose: new publications are listed with task, n and id, and with nothing an instructor typed", () => {
    const text = composeDigest({
        ...counts,
        publications: { today: 2, total: 235, coilWaiting: 0 },
        newPublications: {
            entries: [
                publication(),
                publication({ id: "9a8b7c6d-0000-4000-8000-000000000001", taskName: "drm_false_recognition", participantCount: 12 })
            ],
            total: 2
        }
    }, berlinEvening)
    const lines = text.split("\n")
    const start = lines.indexOf("New publications since the last digest: 2")
    assert.ok(start > 0, text)
    // v0.25.0 review (R25-X5): the block comes after the feedback, visitors
    // and health lines (it used to sit between publications and feedback)
    assert.equal(lines[start - 4], "Publications: 2 today, 235 in total")
    assert.equal(lines[start - 3], "Feedback: 1 new today, 2 open")
    assert.equal(lines[start - 1], "Health: v0.21.4, db ok")
    assert.equal(lines[start + 1], `- ${taskLabel("stroop_short")}: n = 34, id 0b6f3c2e-8d4a-4f1e-9c7b-2a5d6e8f1a3b`)
    assert.equal(lines[start + 2], `- ${taskLabel("drm_false_recognition")}: n = 12, id 9a8b7c6d-0000-4000-8000-000000000001`)
    // where the operator reads them and takes one down, without any token or secret
    assert.equal(lines[start + 3], TAKE_DOWN)
    assert.equal(lines.length, start + 4)
    assert.ok(!/ADMIN_TOKEN=|Bearer [0-9a-f]|manage/i.test(text))
})

test("compose: an entry that carries more than the digest's three fields still shows only those", () => {
    // a row as the database holds it: the message must not pick up its free text
    const row = { ...publication(), institution: "University of Somewhere", sessionLabel: "Lecture 3", country: "DE", headlineMetric: 61.25, headlineLabel: "Stroop effect (ms)" }
    const text = composeDigest({ ...counts, newPublications: { entries: [row], total: 1 } }, berlinEvening)
    for (const leaked of ["Somewhere", "Lecture 3", "(DE)", "61.25", "Stroop effect (ms)"]) assert.ok(!text.includes(leaked), leaked)
    // and the query does not read these columns for the list in the first place
    const source = fs.readFileSync(path.join(process.cwd(), "src/lib/server/dailyDigest.ts"), "utf8")
    const query = source.slice(source.indexOf("const newPublicationRows"), source.indexOf("const [newPublicationCount]"))
    assert.ok(query.includes("participantCount: publishedSessions.participantCount"))
    for (const column of ["institution", "sessionLabel", "country", "headlineMetric", "headlineLabel"]) assert.ok(!query.includes(column), column)
})

test("compose: a long list is cut with the number left out, and the whole list fits the budget", () => {
    const entries = Array.from({ length: DIGEST_PUBLICATION_LIMIT }, (_, index) => publication({ id: `0b6f3c2e-8d4a-4f1e-9c7b-2a5d6e8f${String(index).padStart(4, "0")}` }))
    const text = composeDigest({ ...counts, newPublications: { entries, total: DIGEST_PUBLICATION_LIMIT + 7 } }, berlinEvening)
    const lines = text.split("\n")
    assert.ok(lines.includes(`New publications since the last digest: ${DIGEST_PUBLICATION_LIMIT + 7}`))
    assert.equal(lines.filter((line) => line.startsWith("- ")).length, DIGEST_PUBLICATION_LIMIT)
    assert.ok(lines.includes("... and 7 more"))
    assert.ok(lines.includes("Health: v0.21.4, db ok"))
    assert.equal(lines[lines.length - 1], TAKE_DOWN)
    assert.ok(text.length <= DIGEST_TEXT_BUDGET, `${text.length} characters`)
    assert.ok(text.length < 4096)
})

test("compose: no new publication, no list (the quiet day stays as it was)", () => {
    const text = composeDigest(counts, berlinEvening)
    assert.ok(!text.includes("New publications"))
    assert.ok(!text.includes("Take one down"))
})

test("task labels come from the task definitions and fall back to the id", () => {
    const stroop = taskDefinitions.stroop_short
    assert.ok(stroop)
    assert.equal(taskLabel("stroop_short"), stroop.instructorName ?? stroop.displayName)
    assert.equal(taskLabel("no_such_task"), "no_such_task")
})

// v0.26 (REL-7): the digest reports the process's uptime, whether it was
// restarted since the previous sent digest (the boot id is kept in that
// ledger row's detail), and whether the restart snapshot is being written
test("compose: the server line follows the health line: uptime, boot time in Berlin, restart, snapshot", () => {
    const server = { uptimeSeconds: 2 * 86400 + 5 * 3600 + 17 * 60, startedAtIso: "2026-11-06T13:43:00.000Z", restarted: false, snapshotOk: true }
    const lines = composeDigest({ ...counts, server }, berlinEvening).split("\n")
    assert.equal(lines[7], "Health: v0.21.4, db ok")
    assert.equal(lines[8], "Server: up 2 d 5 h (since 6 Nov 14:43), no restart since the last digest, snapshot ok")
    assert.equal(lines.length, 9)

    const restarted = composeDigest({ ...counts, server: { uptimeSeconds: 3 * 3600 + 12 * 60 + 30, startedAtIso: "2026-11-08T15:47:30.000Z", restarted: true, snapshotOk: false } }, berlinEvening)
    assert.ok(restarted.includes("\nServer: up 3 h 12 min (since 8 Nov 16:47), restarted since the last digest, snapshot failing (see /api/health)"), restarted)

    const unknown = composeDigest({ ...counts, server: { uptimeSeconds: 59, startedAtIso: "2026-11-08T18:59:01.000Z", restarted: null, snapshotOk: true } }, berlinEvening)
    assert.ok(unknown.includes("\nServer: up 0 min (since 8 Nov 19:59), no earlier boot on record to compare, snapshot ok"), unknown)
    // summer time: the boot time is given in CEST
    const summer = composeDigest({ ...counts, server: { uptimeSeconds: 7200, startedAtIso: "2026-07-01T08:05:00.000Z", restarted: false, snapshotOk: true } }, new Date("2026-07-01T10:05:00Z"))
    assert.ok(summer.includes("\nServer: up 2 h 0 min (since 1 Jul 10:05),"), summer)
})

test("compose: the server line sits before the list of new publications and carries no boot id", () => {
    const server = { uptimeSeconds: 600, startedAtIso: "2026-11-08T18:50:00.000Z", restarted: true, snapshotOk: true }
    const text = composeDigest({ ...counts, server, newPublications: { entries: [publication()], total: 1 } }, berlinEvening)
    const lines = text.split("\n")
    const start = lines.indexOf("New publications since the last digest: 1")
    assert.equal(lines[start - 2], "Health: v0.21.4, db ok")
    assert.ok(lines[start - 1].startsWith("Server: up 10 min"), lines[start - 1])
    assert.ok(!/boot-/.test(text))
})

const PROCESS_INFO = { bootId: "boot-b", startedAtIso: "2026-11-08T17:00:00.000Z", uptimeSeconds: 7200, snapshotOk: true }

test("run: the sent row keeps the boot id; a different boot id in the previous sent row means a restart", async () => {
    const { store, records } = fakeStore(false, "boot-a")
    const sent: string[] = []
    const result = await runDailyDigest({ now: berlinEvening, store, collect, configured: () => true, server: PROCESS_INFO, send: async (text) => { sent.push(text); return { sent: true } } })
    assert.equal(result.outcome, "sent")
    assert.ok(sent[0].includes("\nServer: up 2 h 0 min (since 8 Nov 18:00), restarted since the last digest, snapshot ok"), sent[0])
    assert.deepEqual(records.map((r) => [r.outcome, r.detail]), [["sent", "boot boot-b"]])

    const same = fakeStore(false, "boot-b")
    const sameResult = await runDailyDigest({ now: berlinEvening, store: same.store, collect, configured: () => true, server: PROCESS_INFO, send: async () => ({ sent: true }) })
    assert.ok(sameResult.text?.includes("no restart since the last digest"), sameResult.text)

    // the first digest with this check, or a ledger that cannot be read: unknown, still sent
    const none = fakeStore(false, null)
    const noneResult = await runDailyDigest({ now: berlinEvening, store: none.store, collect, configured: () => true, server: PROCESS_INFO, send: async () => ({ sent: true }) })
    assert.ok(noneResult.text?.includes("no earlier boot on record to compare"), noneResult.text)
    const broken = fakeStore(false, new Error("connection reset"))
    const brokenResult = await runDailyDigest({ now: berlinEvening, store: broken.store, collect, configured: () => true, server: PROCESS_INFO, send: async () => ({ sent: true }) })
    assert.equal(brokenResult.outcome, "sent")
    assert.ok(brokenResult.text?.includes("no earlier boot on record to compare"), brokenResult.text)
})

test("run: the dry run shows the server line too and records nothing", async () => {
    const { store, records } = fakeStore(true, "boot-a")
    const result = await runDailyDigest({ now: berlinEvening, dry: true, store, collect, configured: () => true, server: PROCESS_INFO, send: async () => ({ sent: true }) })
    assert.equal(result.outcome, "dry")
    assert.ok(result.text?.includes("\nServer: up 2 h 0 min (since 8 Nov 18:00), restarted since the last digest, snapshot ok"), result.text)
    assert.equal(records.length, 0)
})

test("run: without process information the digest has no server line and the sent row no detail, as before", async () => {
    const { store, records } = fakeStore(false, "boot-a")
    const result = await runDailyDigest({ now: berlinEvening, store, collect, configured: () => true, send: async () => ({ sent: true }) })
    assert.ok(!result.text?.includes("Server:"))
    assert.deepEqual(records.map((r) => [r.outcome, r.detail]), [["sent", undefined]])
})

test("the cron route hands the process's boot id, boot time, uptime and snapshot state to the digest", () => {
    const route = fs.readFileSync(path.join(process.cwd(), "src", "app", "api", "cron", "[job]", "route.ts"), "utf8")
    assert.match(route, /serverStore\.getBootInfo\(\)/)
    assert.match(route, /getSnapshotHealth\(\)\.ok/)
    assert.match(route, /process\.uptime\(\)/)
    assert.match(route, /runDailyDigest\(\{ dry, server/)
})

function fakeStore(sentToday = false, lastBoot: string | null | Error = null) {
    const records: Array<{ dateKey: string; outcome: string; detail?: string }> = []
    const store: DigestStore = {
        async hasSentToday() {
            return sentToday
        },
        async record(entry) {
            records.push({ dateKey: entry.dateKey, outcome: entry.outcome, detail: entry.detail })
        },
        async lastSentBootId() {
            if (lastBoot instanceof Error) throw lastBoot
            return lastBoot
        }
    }
    return { store, records }
}

const collect = async () => counts

test("run: composes, sends once and records the sent run", async () => {
    const { store, records } = fakeStore()
    const sent: string[] = []
    const result = await runDailyDigest({
        now: berlinEvening,
        store,
        collect,
        configured: () => true,
        send: async (text) => {
            sent.push(text)
            return { sent: true }
        }
    })
    assert.equal(result.outcome, "sent")
    assert.equal(result.ok, true)
    assert.equal(result.dateKey, "2026-11-08")
    assert.equal(sent.length, 1)
    assert.ok(sent[0].startsWith("Classperiment — Sunday 8 November\n"))
    assert.deepEqual(records.map((r) => r.outcome), ["sent"])
})

test("run: a second call on the same civil day is skipped without sending", async () => {
    const { store, records } = fakeStore(true)
    let sends = 0
    const result = await runDailyDigest({ now: berlinEvening, store, collect, configured: () => true, send: async () => { sends++; return { sent: true } } })
    assert.equal(result.outcome, "skipped")
    assert.equal(result.reason, "already_sent_today")
    assert.equal(sends, 0)
    assert.deepEqual(records.map((r) => r.outcome), ["skipped"])
})

test("run: a dry run returns the text and touches neither Telegram nor the ledger", async () => {
    const { store, records } = fakeStore(true)
    let sends = 0
    const result = await runDailyDigest({ now: berlinEvening, dry: true, store, collect, configured: () => true, send: async () => { sends++; return { sent: true } } })
    assert.equal(result.outcome, "dry")
    assert.ok(result.text?.includes("Sessions: 3 today"))
    assert.equal(sends, 0)
    assert.equal(records.length, 0)
})

test("run: a refused send and a failing collector are recorded as failed, never thrown", async () => {
    const refused = fakeStore()
    const refusedResult = await runDailyDigest({ now: berlinEvening, store: refused.store, collect, configured: () => true, send: async () => ({ sent: false, reason: "http_400" }) })
    assert.equal(refusedResult.outcome, "failed")
    assert.equal(refusedResult.ok, false)
    assert.equal(refusedResult.reason, "http_400")
    assert.deepEqual(refused.records.map((r) => [r.outcome, r.detail]), [["failed", "http_400"]])

    const broken = fakeStore()
    const brokenResult = await runDailyDigest({ now: berlinEvening, store: broken.store, configured: () => true, collect: async () => { throw new Error("connection refused") }, send: async () => ({ sent: true }) })
    assert.equal(brokenResult.outcome, "failed")
    assert.equal(brokenResult.reason, "connection refused")
    assert.deepEqual(broken.records.map((r) => r.outcome), ["failed"])

    const unconfigured = fakeStore()
    const unconfiguredResult = await runDailyDigest({ now: berlinEvening, store: unconfigured.store, collect, configured: () => false, send: async () => ({ sent: true }) })
    assert.equal(unconfiguredResult.outcome, "not_configured")
    assert.equal(unconfiguredResult.ok, false)
    assert.deepEqual(unconfigured.records.map((r) => r.outcome), ["failed"])
})

// v0.34.0: the automatic, anonymous entries in the evening report
test("compose: an automatic entry is marked as such, a lecturer's entry reads as before", () => {
    const own = publication({ id: "0b6f3c2e-8d4a-4f1e-9c7b-2a5d6e8f0001" })
    const automatic = publication({ id: "0b6f3c2e-8d4a-4f1e-9c7b-2a5d6e8f0002", auto: true, participantCount: 12 })
    const lines = composeDigest({ ...counts, newPublications: { entries: [own, automatic], total: 2 } }, berlinEvening).split("\n")
    assert.ok(lines.includes(`- ${taskLabel("stroop_short")}: n = 34, id ${own.id}`))
    assert.ok(lines.includes(`- ${taskLabel("stroop_short")} (automatic): n = 12, id ${automatic.id}`))
})

test("compose: held-back automatic entries get one line, on such days only", () => {
    assert.equal(autoHeldLine(undefined), null)
    assert.equal(autoHeldLine({ exclusions: 0, serial: 0 }), null)
    assert.equal(autoHeldLine({ exclusions: 0, serial: 1 }), "Auto-publication held back: 1 session (serial submissions)")
    assert.equal(autoHeldLine({ exclusions: 2, serial: 0 }), "Auto-publication held back: 2 sessions (many excluded runs)")
    assert.equal(autoHeldLine({ exclusions: 1, serial: 1 }), "Auto-publication held back: 2 sessions (1 many excluded runs, 1 serial submissions)")
    assert.ok(!composeDigest(counts, berlinEvening).includes("Auto-publication"))
    assert.ok(!composeDigest({ ...counts, autoHeld: { exclusions: 0, serial: 0 } }, berlinEvening).includes("Auto-publication"))
    const text = composeDigest({ ...counts, autoHeld: { exclusions: 1, serial: 0 } }, berlinEvening)
    assert.ok(text.split("\n").includes("Auto-publication held back: 1 session (many excluded runs)"))
    assert.ok(text.length <= DIGEST_TEXT_BUDGET)
})

test("run: the held-back entries are counted from the previous digest to now, time and rule only", async () => {
    const since = "2026-11-07T19:00:05.000Z"
    const holds = [
        { atIso: "2026-11-07T18:59:00.000Z", rule: "serial" as const },
        { atIso: "2026-11-08T09:15:00.000Z", rule: "serial" as const },
        { atIso: "2026-11-08T11:40:00.000Z", rule: "exclusions" as const },
        { atIso: berlinEvening.toISOString(), rule: "exclusions" as const },
        { atIso: "2026-11-08T19:30:00.000Z", rule: "serial" as const }
    ]
    const result = await runDailyDigest({ now: berlinEvening, dry: true, store: fakeStore().store, collect: async () => ({ ...counts, newSinceIso: since }), configured: () => true, autoHolds: holds, send: async () => ({ sent: true }) })
    assert.ok(result.text?.split("\n").includes("Auto-publication held back: 3 sessions (2 many excluded runs, 1 serial submissions)"), result.text)

    // no previous digest on record: from the day's midnight
    const today = await runDailyDigest({ now: berlinEvening, dry: true, store: fakeStore().store, collect, configured: () => true, autoHolds: holds, send: async () => ({ sent: true }) })
    assert.ok(today.text?.split("\n").includes("Auto-publication held back: 3 sessions (2 many excluded runs, 1 serial submissions)"), today.text)
    const quiet = await runDailyDigest({ now: berlinEvening, dry: true, store: fakeStore().store, collect, configured: () => true, autoHolds: [], send: async () => ({ sent: true }) })
    assert.ok(!quiet.text?.includes("Auto-publication"))

    // the route hands the running process's list on, and the list holds nothing of a session
    const route = fs.readFileSync(path.join(process.cwd(), "src", "app", "api", "cron", "[job]", "route.ts"), "utf8")
    assert.match(route, /runDailyDigest\(\{ dry, server, autoHolds: serverStore\.getAutoPublishHolds\(\) \}\)/)
    const source = fs.readFileSync(path.join(process.cwd(), "src", "lib", "server", "dailyDigest.ts"), "utf8")
    // an automatic entry stores the month as its public time: "new" is read from when it was written
    assert.match(source, /const writtenAt = sql`coalesce\(\$\{publishedSessions\.recordedAt\}, \$\{publishedSessions\.publishedAt\}\)`/)
})
