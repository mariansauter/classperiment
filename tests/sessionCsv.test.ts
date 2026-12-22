import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSessionCsv, CSV_EXCLUDED_SUMMARY_KEYS, isVersionSummaryKey, SESSION_CSV_APP_VERSION, sessionSettingValues, type SessionCsvSession } from "../src/lib/server/sessionCsv"
import { storedSessionConfig } from "../src/lib/tasks/storedSessionConfig"
import { getTaskDefinition } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, module E; DECISIONS-B7 §20, module B2's hand-over H2):
// the summary language fields and the currency never became CSV columns.
// v0.25.0 (owner decision 1): the two language fields are exported under the
// fixed columns ui_locale and material_language; they still never become
// summary columns, and the currency stays out of the file. This test pinned
// the old rule ("the same file with and without the fields") and was
// changed on purpose.

const input = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "tests/fixtures/server-golden/sessionCsv.input.json"), "utf8")) as {
    scenarios: Array<{ id: string; session: SessionCsvSession; summaries: SummaryEvent[]; repeats: SummaryEvent[] }>
}

function withKeys(events: SummaryEvent[], extra: Record<string, unknown>): SummaryEvent[] {
    return events.map((event) => ({ ...event, summary: { ...event.summary, ...extra } }))
}

// a minimal RFC 4180 reader for the files of these tests
function parseCsv(csv: string, delimiter: string): string[][] {
    const rows: string[][] = []
    let row: string[] = []
    let cell = ""
    let quoted = false
    for (let index = 0; index < csv.length; index++) {
        const char = csv[index]
        if (quoted) {
            if (char === "\"") {
                if (csv[index + 1] === "\"") {
                    cell += "\""
                    index++
                } else quoted = false
            } else cell += char
        } else if (char === "\"") quoted = true
        else if (char === delimiter) {
            row.push(cell)
            cell = ""
        } else if (char === "\r" && csv[index + 1] === "\n") {
            row.push(cell)
            rows.push(row)
            row = []
            cell = ""
            index++
        } else cell += char
    }
    return rows
}

function column(csv: string, name: string, delimiter = ","): string[] {
    const [header, ...rows] = parseCsv(csv, delimiter)
    const index = header.indexOf(name)
    assert.ok(index >= 0, `column ${name}`)
    return rows.map((row) => row[index])
}

test("session CSV: the excluded list is exactly uiLocale, materialLanguage, currency", () => {
    assert.deepEqual([...CSV_EXCLUDED_SUMMARY_KEYS], ["uiLocale", "materialLanguage", "currency"])
})

test("session CSV: the recorded language fields fill ui_locale and material_language; they never become summary columns, the currency never appears", () => {
    for (const scenario of input.scenarios) {
        for (const flavour of ["comma", "semicolon"] as const) {
            const delimiter = flavour === "comma" ? "," : ";"
            const plain = buildSessionCsv(scenario.session, scenario.summaries, scenario.repeats, flavour)
            const extra = { uiLocale: "pt-BR", materialLanguage: "en", currency: "EUR" }
            const carrying = buildSessionCsv(scenario.session, withKeys(scenario.summaries, extra), withKeys(scenario.repeats, extra), flavour)
            const header = carrying.split("\r\n")[0].split(delimiter)
            for (const key of CSV_EXCLUDED_SUMMARY_KEYS) assert.ok(!header.includes(key), key)
            assert.ok(!carrying.includes("EUR"), "no currency")
            assert.deepEqual(header, plain.split("\r\n")[0].split(delimiter), `${scenario.id} ${flavour}: the same columns`)
            assert.ok(column(plain, "ui_locale", delimiter).every((value) => value === ""), "empty without a recorded language")
            assert.ok(column(carrying, "ui_locale", delimiter).every((value) => value === "pt-BR"))
            assert.ok(column(carrying, "material_language", delimiter).every((value) => value === "en"))
            // every other cell is the same
            const strip = (csv: string) => parseCsv(csv, delimiter).map((row) => row.filter((_, index) => header[index] !== "ui_locale" && header[index] !== "material_language"))
            assert.deepEqual(strip(carrying), strip(plain), `${scenario.id} ${flavour}`)
        }
    }
})

test("session CSV: a run that recorded only one language field, or none, leaves the other cell empty", () => {
    const scenario = input.scenarios[1]
    const summaries = scenario.summaries.map((event, index) => ({ ...event, summary: { ...event.summary, ...(index === 0 ? { uiLocale: "de", materialLanguage: "zxx" } : index === 1 ? { uiLocale: "fr" } : {}) } }))
    const csv = buildSessionCsv(scenario.session, summaries, [], "comma")
    assert.deepEqual(column(csv, "ui_locale"), ["de", "fr", ""])
    assert.deepEqual(column(csv, "material_language"), ["zxx", "", ""])
})

test("session CSV: other new summary keys still become columns (the list is explicit, not a pattern)", () => {
    const scenario = input.scenarios[1]
    const csv = buildSessionCsv(scenario.session, withKeys(scenario.summaries, { uiLanguage: "de", language: "en" }), [], "comma")
    const header = csv.split("\r\n")[0].split(",")
    assert.ok(header.includes("uiLanguage"))
    assert.ok(header.includes("language"))
})

test("session CSV: no summaries gives the header row only, in both flavours", () => {
    const session: SessionCsvSession = { sessionCode: "EMPTY1", taskName: "stroop_short", config: {} }
    assert.equal(buildSessionCsv(session, [], [], "comma"), "task,task_version,app_version,participant,submittedAtIso,device_class,in_class_result,ui_locale,material_language,quality_suspectRate,quality_timeoutRate,quality_completedTrials,quality_focusLostRate,quality_isLowPrecision,setting_trialsCount,setting_timeoutMs,setting_practiceTrials\r\n")
    assert.ok(buildSessionCsv(session, [], [], "semicolon").startsWith("task;task_version;app_version;participant;submittedAtIso;device_class;"))
})

test("session CSV: the leading columns name the task, the version each row was scored under and this server's app version", () => {
    const scenario = input.scenarios[0]
    const summaries = scenario.summaries.map((event, index) => (index === 1 ? { ...event, taskVersion: "0.9" } : event))
    const csv = buildSessionCsv(scenario.session, summaries, scenario.repeats, "semicolon")
    assert.ok(column(csv, "task", ";").every((value) => value === "affective_priming"))
    assert.ok(column(csv, "task_version", ";").includes("0.9"), "the row's own version, not the session's")
    assert.ok(column(csv, "task_version", ";").every((value) => /^\d+\.\d+$/.test(value)), "a label, no decimal comma")
    assert.ok(column(csv, "app_version", ";").every((value) => value === SESSION_CSV_APP_VERSION))
    assert.match(SESSION_CSV_APP_VERSION, /^\d+\.\d+\.\d+/)
})

// v0.25.0 review (the export engineer): paired_associate_interference,
// retrieval_induced_forgetting and habituation_sensitisation send their
// version as the summary key taskVersion ("1.0"), which the semicolon file
// wrote as "1,0"
test("session CSV: summary keys that name a version are text in both flavours; other numbers keep the decimal comma", () => {
    for (const taskName of ["paired_associate_interference", "retrieval_induced_forgetting", "habituation_sensitisation"]) {
        const session: SessionCsvSession = { sessionCode: "VER001", taskName, config: {} }
        const event = {
            clientId: "c1",
            sessionCode: "VER001",
            taskName,
            taskVersion: "1.0",
            sentAtIso: "2026-11-20T10:00:00.000Z",
            summary: { taskVersion: "1.0", materialVersion: "2.5", generatorVersion: "hs-gen-1", meanRt: 512.5, version: 2 }
        } as unknown as SummaryEvent
        for (const flavour of ["comma", "semicolon"] as const) {
            const delimiter = flavour === "comma" ? "," : ";"
            const csv = buildSessionCsv(session, [event], [], flavour)
            assert.deepEqual(column(csv, "taskVersion", delimiter), ["1.0"], `${taskName} ${flavour}`)
            assert.deepEqual(column(csv, "materialVersion", delimiter), ["2.5"])
            assert.deepEqual(column(csv, "generatorVersion", delimiter), ["hs-gen-1"])
            assert.deepEqual(column(csv, "meanRt", delimiter), [flavour === "comma" ? "512.5" : "512,5"])
            assert.deepEqual(column(csv, "version", delimiter), ["2"])
        }
    }
})

test("session CSV: the version-like summary keys", () => {
    for (const key of ["taskVersion", "materialVersion", "generatorVersion", "geometryVersion", "listVersion", "poolVersion", "scheduleVersion"]) {
        assert.equal(isVersionSummaryKey(key), true, key)
    }
    for (const key of ["version", "Version", "versionCount", "meanRt", "conversion", "task_version"]) {
        assert.equal(isVersionSummaryKey(key), false, key)
    }
})

test("session CSV: one setting_ column per config field, in their order, with the session's validated value on every row", () => {
    const session: SessionCsvSession = { sessionCode: "SET001", taskName: "stroop_short", config: { trialsCount: 100000, timeoutMs: "x" } }
    const scenario = input.scenarios[1]
    const csv = buildSessionCsv(session, scenario.summaries, [], "comma")
    const header = csv.split("\r\n")[0].split(",")
    const fields = getTaskDefinition("stroop_short")!.configFields.map((field) => `setting_${field.key}`)
    assert.deepEqual(header.slice(header.length - fields.length), fields)
    // the stored config as the runner reads it: it has no practiceTrials,
    // so that column is 0, not the task's default (v0.25.0 review, R1)
    const validated = sessionSettingValues(getTaskDefinition("stroop_short"), storedSessionConfig("stroop_short", session.config))!
    assert.equal(validated.practiceTrials, 0)
    for (const field of getTaskDefinition("stroop_short")!.configFields) {
        assert.ok(column(csv, `setting_${field.key}`).every((value) => value === String(validated[field.key])), field.key)
        assert.ok(Number(validated[field.key]) >= field.min && Number(validated[field.key]) <= field.max, `${field.key} within its bounds`)
    }
    // a summary key named like a settings column does not overwrite it
    const forged = buildSessionCsv(session, withKeys(scenario.summaries, { setting_trialsCount: 7, in_class_result: "forged", task: "other" }), [], "comma")
    assert.deepEqual(forged.split("\r\n")[0], csv.split("\r\n")[0])
    assert.ok(!forged.includes("forged") && !forged.includes(",other,"))
})

test("session CSV: the validated settings of a session are its stored ones (validateConfig and the clamp are idempotent)", () => {
    for (const taskName of ["stroop_short", "digit_span", "serial_position", "cancellation_task", "posner_cueing"]) {
        const definition = getTaskDefinition(taskName)!
        const stored = sessionSettingValues(definition, definition.defaultConfig)!
        assert.deepEqual(sessionSettingValues(definition, stored), stored, taskName)
    }
})
