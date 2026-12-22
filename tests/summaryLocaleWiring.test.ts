import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { ACK_SUMMARY_INVALID_SHAPE } from "../src/lib/apiContract"
import { CSV_EXCLUDED_SUMMARY_KEYS } from "../src/lib/server/sessionCsv"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import {
    SUMMARY_KEY_LIMIT,
    SUMMARY_LOCALE_FIELD_NAMES,
    isSummaryLocaleFieldValue,
    withSummaryLocaleFields
} from "../src/lib/tasks/material/summaryFields"
import { aggregateSummaryObjects } from "../src/lib/tasks/summaryAggregation"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.22.0 (Batch 7, W4; owner decision 20, B2's hand-overs H2/H3): the
// result page sends uiLocale, materialLanguage (and currency for the money
// tasks) with every summary. The ingest checks their shape; they are stored
// and never become a CSV column or an aggregate entry: both consumers read
// the one list SUMMARY_LOCALE_FIELD_NAMES.

function payload(taskName: string, summary: Record<string, unknown>) {
    return {
        version: "1.0",
        sessionCode: "ABC123",
        clientId: "client-1",
        summaryId: "summary-1",
        taskName,
        taskVersion: taskDefinitions[taskName]?.taskVersion ?? "1.0",
        sentAtIso: "2026-11-09T12:00:00.000Z",
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 10, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }
    }
}

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")

test("summary wiring: the field values the ingest accepts", () => {
    for (const value of ["en", "de", "fr", "es", "fr-XA", "pt-BR", "zh-Hans", "und"]) assert.equal(isSummaryLocaleFieldValue("uiLocale", value), true, value)
    for (const value of ["", "de_DE", "x", "toolong-tag-xx", "en-", 42, null, true]) assert.equal(isSummaryLocaleFieldValue("uiLocale", value), false, String(value))
    for (const value of ["en", "de", "zxx", "pt-BR"]) assert.equal(isSummaryLocaleFieldValue("materialLanguage", value), true, value)
    for (const value of ["und-and-more-x", "d e", 1, ""]) assert.equal(isSummaryLocaleFieldValue("materialLanguage", value), false, String(value))
    assert.equal(isSummaryLocaleFieldValue("materialLanguage", "und"), true, "a tag, though no runner writes it")
    for (const value of ["EUR", "USD"]) assert.equal(isSummaryLocaleFieldValue("currency", value), true, value)
    for (const value of ["eur", "EURO", "€", 978, ""]) assert.equal(isSummaryLocaleFieldValue("currency", value), false, String(value))
})

test("summary wiring: the ingest accepts the fields of every task and refuses malformed ones with the shape ack", () => {
    for (const taskName of Object.keys(taskDefinitions)) {
        for (const locale of ["en", "de", "fr", "fr-XA", "zz"]) {
            const summary = withSummaryLocaleFields(taskName, { accuracy: 0.9 }, locale)
            const parsed = parseSummaryEvent(payload(taskName, summary))
            assert.equal(parsed.ok, true, `${taskName}/${locale}`)
            if (parsed.ok) assert.deepEqual(parsed.event.summary, summary)
        }
    }
    const refused: Array<Record<string, unknown>> = [
        { uiLocale: "de_DE" },
        { uiLocale: "a-very-long-locale" },
        { uiLocale: 7 },
        { materialLanguage: "German" },
        { materialLanguage: false },
        { currency: "eur" },
        { currency: "EURO" }
    ]
    for (const extra of refused) {
        const parsed = parseSummaryEvent(payload("allais_choices", { accuracy: 0.5, ...extra }))
        assert.equal(parsed.ok, false, JSON.stringify(extra))
        if (!parsed.ok) assert.equal(parsed.code, ACK_SUMMARY_INVALID_SHAPE, JSON.stringify(extra))
    }
    // a summary without the fields (a v0.21 page) stays valid
    assert.equal(parseSummaryEvent(payload("allais_choices", { accuracy: 0.5 })).ok, true)
})

test("summary wiring: one shared list; the CSV and the aggregate leave the fields out", () => {
    assert.equal(CSV_EXCLUDED_SUMMARY_KEYS, SUMMARY_LOCALE_FIELD_NAMES)
    assert.deepEqual([...SUMMARY_LOCALE_FIELD_NAMES], ["uiLocale", "materialLanguage", "currency"])
    const plain = [
        { meanRtMs: 512.3, accuracy: 0.9, correct: true, label: "TL", note: null },
        { meanRtMs: 498.1, accuracy: 0.8, correct: false, label: "TR", note: null },
        { meanRtMs: 530.7, accuracy: 1, correct: true, label: "TL", note: null }
    ]
    const withFields = plain.map((summary, index) => ({ ...summary, uiLocale: index === 1 ? "de" : "en", materialLanguage: "de", currency: "EUR" }))
    assert.deepEqual(aggregateSummaryObjects(withFields), aggregateSummaryObjects(plain))
    // even values that look like numbers or booleans never reach the aggregate
    const odd = plain.map((summary) => ({ ...summary, uiLocale: "12", materialLanguage: "3.5", currency: "1" }))
    assert.deepEqual(aggregateSummaryObjects(odd), aggregateSummaryObjects(plain))
})

test("summary wiring: the helper's cap is the ingest's cap", () => {
    // owner decision 28 (X2): 64, a reserve of 4 over Location Probability's 60 keys with the locale fields
    assert.equal(SUMMARY_KEY_LIMIT, 64)
    const source = read("src/lib/server/summaryEvent.ts")
    assert.match(source, new RegExp(`const MAX_SUMMARY_KEYS = ${SUMMARY_KEY_LIMIT}\\b`))
})

test("summary wiring: the result page adds the fields to the payload it sends", () => {
    const page = read("src/app/_screens/result-page.tsx")
    assert.match(page, /import \{ withSummaryLocaleFields \} from "@\/lib\/tasks\/material\/summaryFields"/)
    // v0.25: the run's own material language as before (its language field, else uiLanguage), the session's
    // material language where the run records none of the task's (material/sessionLanguage.ts runMaterialLanguage)
    assert.match(page, /import \{ runMaterialLanguage \} from "@\/lib\/tasks\/material\/sessionLanguage"/)
    assert.match(page, /summary: withSummaryLocaleFields\(activeConfig\.taskName, stats, locale, runMaterialLanguage\(activeConfig\.taskName, stats, activeConfig\.materialLanguage\)\),/)
    // the payload follows the page locale
    assert.match(page, /\}, \[activeCode, activeConfig, clientId, completedTrials, demographics, ensureResultSummaryId, locale, results, stats, taskDef, testLane\]\)/)
    assert.doesNotMatch(page, /summary: stats,/)
})
