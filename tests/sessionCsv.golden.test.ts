import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { exportCsvFlavour } from "../src/lib/server/csv"
import { buildSessionCsv, sessionCsvFilename, type SessionCsvSession } from "../src/lib/server/sessionCsv"

// v0.22.0 (Batch 7, module E): the class CSV, byte for byte as the route
// wrote it on the seed 0f862e0. The fixture was captured by calling the
// exportCsv branch of src/app/api/instructor/session/route.ts (before the
// builder moved to src/lib/server/sessionCsv.ts) on the synthetic sessions
// of sessionCsv.input.json; the body carries the BOM of csvResponse.
// v0.25.0 (owner decisions 1 and 2): the en, de, missing and number bodies
// were regenerated on purpose with the new columns (task, task_version,
// app_version, in_class_result, ui_locale, material_language, setting_*);
// every old column kept its bytes. app_version is passed as a fixed value
// so that a release does not change the fixture.
const GOLDEN_APP_VERSION = "1.0.0-golden"

const DIR = path.resolve(process.cwd(), "tests/fixtures/server-golden")

interface Scenario {
    id: string
    session: SessionCsvSession
    summaries: SummaryEvent[]
    repeats: SummaryEvent[]
}

interface CapturedFile {
    status: number
    filename: string
    body: string
}

const input = JSON.parse(fs.readFileSync(path.join(DIR, "sessionCsv.input.json"), "utf8")) as { scenarios: Scenario[] }
const golden = JSON.parse(fs.readFileSync(path.join(DIR, "sessionCsv.golden.json"), "utf8")) as { scenarios: Record<string, Record<string, CapturedFile>> }

// what the route's body.locale gave; DE and de-AT changed with the explicit-parameter rule (see the fixture's comment);
// fr changed in v0.23: it is live, so it gets its registry flavour (semicolon), the German bytes
const LOCALE_VALUES: Array<[string, unknown, string]> = [
    ["en", "en", "en"],
    ["de", "de", "de"],
    ["missing", undefined, "missing"],
    ["fr", "fr", "de"],
    ["number", 42, "number"],
    ["DE", "DE", "de"],
    ["de-AT", "de-AT", "de"]
]

test("session CSV golden: every scenario and locale value byte-identical to the seed's route", () => {
    assert.equal(input.scenarios.length, 3)
    for (const scenario of input.scenarios) {
        const captured = golden.scenarios[scenario.id]
        assert.ok(captured, scenario.id)
        for (const [name, value, expectedFrom] of LOCALE_VALUES) {
            const csv = buildSessionCsv(scenario.session, scenario.summaries, scenario.repeats, exportCsvFlavour(value), { appVersion: GOLDEN_APP_VERSION })
            assert.equal(captured[name].status, 200)
            assert.equal("\ufeff" + csv, captured[expectedFrom].body, `${scenario.id} / ${name}`)
        }
        // en, de and missing are the frozen ones; the seed already gave the same bytes for missing, fr and 42 as for en
        assert.equal(captured.missing.body, captured.en.body)
        assert.notEqual(captured.de.body, captured.en.body)
    }
})

test("session CSV golden: the filename (without its date) as the route wrote it", () => {
    for (const scenario of input.scenarios) {
        const name = sessionCsvFilename(scenario.session, scenario.session.sessionCode, "<date>")
        assert.equal(`attachment; filename="${name}"`, golden.scenarios[scenario.id].en.filename, scenario.id)
    }
    assert.match(golden.scenarios.stroop_short_rehearsal_simulated.en.filename, /classperiment_TESTDATA_stroop_short_GOLDB2_/)
})

test("session CSV golden: what the fixture covers", () => {
    const de = golden.scenarios.affective_priming_assignment_reveal_repeats.de.body
    const en = golden.scenarios.affective_priming_assignment_reveal_repeats.en.body
    assert.ok(en.startsWith("\ufefftask,task_version,app_version,participant,submittedAtIso,assigned_keyMapping,assigned_legacyFactor,device_class,after_reveal,in_class_result,ui_locale,material_language,"), "BOM, the leading columns, the design factor, a stored factor beyond it, device class, after_reveal, the row state")
    assert.ok(en.includes("\r\n") && !en.replace(/\r\n/g, "").includes("\r\n"), "CRLF rows")
    assert.ok(de.includes(";\"-32,125\";"), "German: semicolon, decimal comma, a negative number quoted")
    assert.ok(en.includes(",'-cmd|' /C calc'!A0,"), "formula guard")
    assert.ok(de.includes(";positiveRight;b;phone;false;true;;;"), "text columns keep their values")
    assert.ok(de.includes("affective_priming;1.0;1.0.0-golden;P001;"), "the task version stays a label in the German flavour")
    assert.ok(en.includes("\naffective_priming,1.0,1.0.0-golden,P002,2026-11-08T10:09:00.000Z,positiveLeft,,laptop,false,false,,,470.75"), "the repeat row right after its device's row, same pseudonym, outside the class result")
    assert.ok(en.includes(",P004,2026-11-08T10:05:00.000Z,,,unknown,true,false,"), "a row after the reveal is outside the class result")
    assert.ok(!en.includes("SHOULD-NOT-OVERWRITE"), "a summary key named like a fixed column does not overwrite it")
    assert.ok(golden.scenarios.stroop_short_rehearsal_simulated.de.body.startsWith("\ufefftask;task_version;app_version;participant;submittedAtIso;simulated;"), "rehearsal: simulated column")
    assert.ok(golden.scenarios.stroop_short_rehearsal_simulated.en.body.split("\r\n")[0].endsWith(",quality_isLowPrecision,setting_trialsCount,setting_timeoutMs,setting_practiceTrials"), "the settings columns at the end")
    assert.ok(golden.scenarios.digit_span_assignment_no_rows_assigned.en.body.includes(",false,2,1,1,9,8,15000,0\r\n"), "the session's validated settings, defaults for fields the stored config lacks")
})
