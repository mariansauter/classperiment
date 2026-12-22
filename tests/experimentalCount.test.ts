import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { EXPERIMENTAL_THRESHOLDS, isDirectionOutcome, isSuccessfulSession } from "../src/lib/experimentalStatus"
import { civilDateKey, composeDigest, DIGEST_EXPERIMENTAL_LIMIT, experimentalLines, type DigestCounts } from "../src/lib/server/dailyDigest"
import { countExperimentalTasks, experimentalTaskInfo, experimentalTasksReached, oppositeExperimentalSessions, type ExperimentalTaskInfo, type ExperimentalUsageRow } from "../src/lib/server/experimentalCount"
import { usageRowsToCsvColumns, usageRowsToCsvRecords } from "../src/lib/server/usageQueries"
import { DIRECTION_MIN_PERSONS, STORED_RESULT_MIN_PERSONS } from "../src/lib/tasks/expectedDirection"

// The count behind the status "in Erprobung": which sessions count, how the
// usage rows add up per task and version, and what the nightly digest says.

const info = (overrides: Partial<ExperimentalTaskInfo> = {}): ExperimentalTaskInfo => ({ defaultVersion: "1.0", conditional: false, hasRule: true, ...overrides })
const TASKS: Record<string, ExperimentalTaskInfo> = {
    alpha: info(),
    beta: info({ hasRule: false }),
    // experimental only with some settings (digit span's protocol)
    gamma: info({ defaultVersion: "2.0", conditional: true })
}
const infoOf = (taskName: string) => TASKS[taskName] ?? null

// a session on day `day` of November 2026, at noon in Berlin
function row(taskName: string, day: number, overrides: Partial<ExperimentalUsageRow> = {}): ExperimentalUsageRow {
    return { taskName, taskVersion: "1.0", experimental: true, direction: null, startedCount: 20, finishedCount: 18, at: new Date(Date.UTC(2026, 10, day, 11, 0)), ...overrides }
}

const dayKey = (at: Date) => civilDateKey(at)

test("the owner's thresholds: 10 finished, 70 % of the starters, 5 different days", () => {
    assert.deepEqual({ ...EXPERIMENTAL_THRESHOLDS }, { minFinished: 10, minCompletion: 0.7, minDays: 5 })
    assert.equal(isSuccessfulSession({ startedCount: 12, finishedCount: 10 }), true)
    assert.equal(isSuccessfulSession({ startedCount: 12, finishedCount: 9 }), false)
    // 14 of 20 is exactly 70 %; 13 of 20 is below
    assert.equal(isSuccessfulSession({ startedCount: 20, finishedCount: 14 }), true)
    assert.equal(isSuccessfulSession({ startedCount: 20, finishedCount: 13 }), false)
    // more finished than started (a start the server never saw) still counts
    assert.equal(isSuccessfulSession({ startedCount: 0, finishedCount: 10 }), true)
    assert.equal(isDirectionOutcome("opposite"), true)
    assert.equal(isDirectionOutcome("positive"), false)
    assert.equal(isDirectionOutcome(null), false)
})

test("count: successful sessions per task and version, different days, the outcomes of the class result", () => {
    const counts = countExperimentalTasks([
        row("alpha", 2, { direction: "expected" }),
        // two sessions on one day are one day
        row("alpha", 2, { direction: "unclear" }),
        row("alpha", 3, { direction: "opposite" }),
        row("alpha", 4, { direction: "expected" }),
        // a session that ran just after midnight in Berlin belongs to the next day
        row("alpha", 5, { direction: "expected", at: new Date("2026-11-04T23:30:00Z") }),
        // too few finished, and too few of the starters: not counted
        row("alpha", 9, { finishedCount: 9, startedCount: 9 }),
        row("alpha", 10, { finishedCount: 12, startedCount: 30 }),
        // not experimental when it ran, and a task that is experimental no more
        row("alpha", 11, { experimental: false }),
        row("lifted", 12),
        row("beta", 6)
    ], dayKey, infoOf)
    assert.deepEqual(counts, [
        { taskName: "alpha", taskVersion: "1.0", days: 4, sessions: 5, earlier: 0, expected: 3, unclear: 1, opposite: 1, hasRule: true },
        { taskName: "beta", taskVersion: "1.0", days: 1, sessions: 1, earlier: 0, expected: 0, unclear: 0, opposite: 0, hasRule: false }
    ])
    assert.deepEqual(experimentalTasksReached(counts), [])
})

test("count: a settings variant counts apart; rows from before the columns existed count under the default version", () => {
    const earlier = { taskVersion: null, experimental: null, direction: null }
    const counts = countExperimentalTasks([
        row("alpha", 2, earlier),
        row("alpha", 3, earlier),
        row("alpha", 4, { direction: "expected" }),
        row("alpha", 5, { direction: "expected" }),
        row("alpha", 6, { direction: "unclear" }),
        // a variant with its own task version
        row("alpha", 7, { taskVersion: "1.0-variant", direction: "expected" }),
        // experimental only with some settings: an earlier row does not say which settings ran
        row("gamma", 2, earlier),
        row("gamma", 3, { taskVersion: "2.0" })
    ], dayKey, infoOf)
    assert.deepEqual(counts.map((count) => [count.taskName, count.taskVersion, count.days, count.sessions, count.earlier]), [
        ["alpha", "1.0", 5, 5, 2],
        ["alpha", "1.0-variant", 1, 1, 0],
        ["gamma", "2.0", 1, 1, 0]
    ])
    const reached = experimentalTasksReached(counts)
    assert.deepEqual(reached.map((count) => `${count.taskName} ${count.taskVersion}`), ["alpha 1.0"])
    assert.deepEqual([reached[0].expected, reached[0].unclear, reached[0].opposite], [2, 1, 0])
})

test("opposite sessions: only successful experimental sessions since the given time, the oldest first", () => {
    const since = new Date(Date.UTC(2026, 10, 10, 19, 0))
    const sessions = oppositeExperimentalSessions([
        row("alpha", 12, { direction: "opposite", finishedCount: 31, startedCount: 33 }),
        row("beta", 11, { direction: "opposite", finishedCount: 12, startedCount: 12 }),
        // before the time, another outcome, too small, not recorded as experimental
        row("alpha", 9, { direction: "opposite" }),
        row("alpha", 12, { direction: "unclear" }),
        row("alpha", 12, { direction: "opposite", finishedCount: 6, startedCount: 6 }),
        row("alpha", 12, { direction: "opposite", experimental: null })
    ], since)
    assert.deepEqual(sessions, [
        { taskName: "beta", taskVersion: "1.0", finishedCount: 12 },
        { taskName: "alpha", taskVersion: "1.0", finishedCount: 31 }
    ])
})

test("the tasks of the app: digit span is experimental only with the two-sequence protocol, Stroop and N-back not at all", () => {
    assert.equal(experimentalTaskInfo("stroop_short"), null)
    assert.equal(experimentalTaskInfo("n_back"), null)
    assert.equal(experimentalTaskInfo("__proto__"), null)
    const digitSpan = experimentalTaskInfo("digit_span")
    assert.ok(digitSpan)
    assert.equal(digitSpan.conditional, true)
    assert.equal(digitSpan.hasRule, false)
    const sperling = experimentalTaskInfo("sperling_partial_report")
    assert.ok(sperling)
    assert.equal(sperling.conditional, false)
    assert.equal(sperling.hasRule, true)
    assert.equal(typeof sperling.defaultVersion, "string")
    // v0.36.2: serial position left the status, so its sessions no longer count
    assert.equal(experimentalTaskInfo("serial_position"), null)
})

const counts: DigestCounts = {
    sessions: { today: 3, week: 12, total: 1234 },
    students: { joinedToday: 87, finishedToday: 71, finishedTotal: 31802 },
    tasksToday: [],
    publications: { today: 0, total: 233, coilWaiting: 0 },
    newPublications: { entries: [], total: 0 },
    feedback: { newToday: 0, open: 0 },
    visitors: null,
    health: { version: "0.29.0", db: "ok" }
}
const evening = new Date("2026-11-25T19:00:00Z")

test("digest: the tasks at the threshold with days, sessions and outcomes; the opposite sessions on one line", () => {
    const lines = experimentalLines({
        reached: [
            { taskName: "schema_scene_memory", taskVersion: "1.2", days: 6, sessions: 8, earlier: 3, expected: 4, unclear: 1, opposite: 0, hasRule: true },
            { taskName: "sperling_partial_report", taskVersion: "1.1", days: 5, sessions: 5, earlier: 5, expected: 0, unclear: 0, opposite: 0, hasRule: true },
            { taskName: "digit_span", taskVersion: "2.0", days: 5, sessions: 6, earlier: 0, expected: 0, unclear: 0, opposite: 0, hasRule: false }
        ],
        opposite: [{ taskName: "emotional_stroop", taskVersion: "1.0", finishedCount: 23 }]
    })
    assert.equal(lines.length, 5)
    assert.equal(lines[0], "In testing, threshold reached (5 days with a session of 10+ finished, 70 % completed):")
    assert.match(lines[1], /^- .+, version 1\.2: 6 days, 8 sessions \(3 before the direction was recorded\); direction: 4 expected, 1 unclear, 0 opposite$/)
    // every session from before the columns existed: no bracket, no outcomes yet
    assert.match(lines[2], /^- .+, version 1\.1: 5 days, 5 sessions; direction not recorded yet$/)
    assert.match(lines[3], /^- .+, version 2\.0: 5 days, 6 sessions; no direction defined$/)
    assert.match(lines[4], /^In testing, class result opposite to the expected direction: .+, version 1\.0 \(23 finished\)$/)
    // task names as the lecturers see them, never the ids
    assert.ok(!lines.join("\n").includes("schema_scene_memory"))
})

test("digest: the lines stand after the health line; without a count the digest is as before", () => {
    const before = composeDigest(counts, evening)
    assert.ok(!before.includes("In testing"))
    const experimental = { reached: [], opposite: [{ taskName: "framing", taskVersion: "1.0", finishedCount: 40 }] }
    const text = composeDigest({ ...counts, experimental }, evening)
    const lines = text.split("\n")
    assert.equal(lines.length, before.split("\n").length + 1)
    assert.ok(lines[lines.length - 1].startsWith("In testing, class result opposite"))
    assert.ok(lines[lines.length - 2].startsWith("Health:"))
    // a long list is cut
    const many = Array.from({ length: DIGEST_EXPERIMENTAL_LIMIT + 3 }, (_, index) => ({ taskName: `task_${index}`, taskVersion: "1.0", days: 5, sessions: 5, earlier: 0, expected: 5, unclear: 0, opposite: 0, hasRule: true }))
    const cut = experimentalLines({ reached: many, opposite: [] })
    assert.equal(cut.length, 1 + DIGEST_EXPERIMENTAL_LIMIT + 1)
    assert.equal(cut[cut.length - 1], "... and 3 more")
})

test("the operator's CSV carries the four columns, empty for earlier rows", () => {
    assert.deepEqual(usageRowsToCsvColumns().slice(-4), ["task_version", "experimental", "direction", "class_result"])
    const base = {
        id: "00000000-0000-4000-8000-000000000000", createdAt: new Date("2026-11-25T09:00:00Z"), startedAt: null, endedAt: null, taskName: "framing", appVersion: "0.30.0",
        locale: "de", instructorCountry: "DE", studentCountries: {}, joinedCount: 12, startedCount: 12, finishedCount: 11, excludedCount: 0, published: false, practiceTrials: null
    }
    const [earlier, recorded] = usageRowsToCsvRecords([
        { ...base, taskVersion: null, experimental: null, direction: null, classResult: null },
        { ...base, taskVersion: "1.0", experimental: true, direction: "expected", classResult: { parts: [{ id: "group:risky", value: 18.5, low: -2.1, high: 37.4, n: 11 }] } }
    ])
    assert.deepEqual([earlier.task_version, earlier.experimental, earlier.direction, earlier.class_result], ["", "", "", ""])
    assert.deepEqual([recorded.task_version, recorded.experimental, recorded.direction], ["1.0", "true", "expected"])
    assert.deepEqual(JSON.parse(String(recorded.class_result)), { parts: [{ id: "group:risky", value: 18.5, low: -2.1, high: 37.4, n: 11 }] })
})

test("the privacy policy names what the usage row holds, in both languages, and the migration adds nullable columns only", () => {
    const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")
    const german = read("src/content/privacy/de.ts")
    assert.ok(german.includes("die Aufgabe, ihre Version und die Zahl der Übungsdurchgänge; die App-Version; die Sprache der Lehrenden-Oberfläche;"))
    assert.ok(german.includes("ob das Klassenergebnis veröffentlicht wurde; ab 5 Personen mit auswertbarem Ergebnis die Klassenwerte der Sitzung: die Einstellungen der Aufgabe, das zentrale Ergebnis der ganzen Klasse mit Unsicherheitsbereich sowie Mittelwert, Streuung und Personenzahl je Bedingung, wobei Werte, hinter denen weniger als 5 Personen stehen, nicht aufgenommen werden; ab 10 Personen bei Aufgaben in Erprobung außerdem die Angabe, ob das zentrale Ergebnis in der erwarteten Richtung lag."))
    assert.ok(german.includes("Die Datensätze der Nutzungsstatistik (siehe Abschnitt 3) werden ebenfalls dauerhaft gespeichert; sie enthalten keine Daten auf Einzelpersonenebene."))
    const english = read("src/content/privacy/en.ts")
    assert.ok(english.includes("the task, its version and the number of practice trials; the app version; the language of the instructor interface;"))
    assert.ok(english.includes("whether the class result was published; from 5 persons with an evaluable result the class values of the session: the task settings, the central result of the whole class with its uncertainty range, and the mean, spread and number of persons per condition, where values that rest on fewer than 5 persons are not included; from 10 persons, for tasks in testing, also whether the central result lay in the expected direction."))
    assert.ok(english.includes("The records of the usage statistic (see section 3) are also stored permanently; they contain no individual-level data."))
    // the floors the policy names are the floors of the code (v0.34.0: five for the class values, ten for the outcome word)
    assert.equal(STORED_RESULT_MIN_PERSONS, 5)
    assert.equal(DIRECTION_MIN_PERSONS, 10)
    assert.ok(german.includes(`ab ${STORED_RESULT_MIN_PERSONS} Personen mit auswertbarem Ergebnis die Klassenwerte der Sitzung`) && english.includes(`from ${STORED_RESULT_MIN_PERSONS} persons with an evaluable result the class values of the session`))
    assert.ok(german.includes(`weniger als ${STORED_RESULT_MIN_PERSONS} Personen stehen, nicht aufgenommen werden; ab ${DIRECTION_MIN_PERSONS} Personen bei Aufgaben in Erprobung`) && english.includes(`fewer than ${STORED_RESULT_MIN_PERSONS} persons are not included; from ${DIRECTION_MIN_PERSONS} persons, for tasks in testing`))
    const statements = read("drizzle/0009_usage_class_result.sql").split(/\r?\n/).filter((line) => line.trim() && !line.startsWith("--"))
    assert.equal(statements.length, 4)
    for (const statement of statements) assert.match(statement, /^ALTER TABLE "session_usage" ADD COLUMN "(task_version" text|experimental" boolean|direction" varchar\(16\)|class_result" jsonb);/)
    // by its tag: later migrations follow it in the journal
    const journal = JSON.parse(read("drizzle/meta/_journal.json")) as { entries: Array<{ idx: number; tag: string; when: number }> }
    const at = journal.entries.findIndex((item) => item.tag === "0009_usage_class_result")
    assert.ok(at > 0)
    assert.equal(journal.entries[at].idx, 9)
    assert.ok(journal.entries[at].when > journal.entries[at - 1].when)
    // the snapshot follows 0008; the table gains the four columns and keeps every other one
    const previous = JSON.parse(read("drizzle/meta/0008_snapshot.json"))
    const snapshot = JSON.parse(read("drizzle/meta/0009_snapshot.json"))
    assert.equal(snapshot.prevId, previous.id)
    const { task_version: taskVersion, experimental, direction, class_result: classResult, ...others } = snapshot.tables["public.session_usage"].columns
    assert.deepEqual(classResult, { name: "class_result", type: "jsonb", primaryKey: false, notNull: false })
    assert.deepEqual(taskVersion, { name: "task_version", type: "text", primaryKey: false, notNull: false })
    assert.deepEqual(experimental, { name: "experimental", type: "boolean", primaryKey: false, notNull: false })
    assert.deepEqual(direction, { name: "direction", type: "varchar(16)", primaryKey: false, notNull: false })
    assert.deepEqual(others, previous.tables["public.session_usage"].columns)
    for (const table of Object.keys(previous.tables)) {
        if (table !== "public.session_usage") assert.deepEqual(snapshot.tables[table], previous.tables[table], table)
    }
})
