import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { getPresenterDefinition, type PresenterRuns } from "../src/lib/tasks/instructorPresenter"
import { runInterfaceLanguage } from "../src/lib/tasks/material/presenterRows"

// v0.26 (LANG-7): the methods rows "Runs with the German / English interface"
// (and "Runs in German / English") counted runs from French, Spanish, Italian
// and Portuguese pages as English (runners that record their material
// language, German else English) or in neither row (runners that record the
// page locale). They now count by the page locale every run records since
// v0.22 (uiLocale), and a third row counts every further language; it shows
// only in a session that has such runs, so a German and English class looks
// exactly as before. No CSV column changes: the rows are the dashboard's.

const TASKS: Record<string, { de: string; en: string; other: string }> = {
    cancellation_task: { de: "runsDe", en: "runsEn", other: "runsOther" },
    change_blindness: { de: "runsDe", en: "runsEn", other: "runsOther" },
    classical_expectancy: { de: "runsDe", en: "runsEn", other: "runsOther" },
    counting_bounces: { de: "runsDe", en: "runsEn", other: "runsOther" },
    discrimination_generalization: { de: "german", en: "english", other: "other" },
    emotional_face_search: { de: "runsDe", en: "runsEn", other: "runsOther" },
    four_deck_learning: { de: "runsDe", en: "runsEn", other: "runsOther" },
    mere_exposure: { de: "runsDe", en: "runsEn", other: "runsOther" },
    oddball: { de: "runsDe", en: "runsEn", other: "runsOther" },
    operant_fixed_schedules: { de: "uiDe", en: "uiEn", other: "uiOther" },
    prior_entry: { de: "runsDe", en: "runsEn", other: "runsOther" },
    psychological_refractory_period: { de: "runsDe", en: "runsEn", other: "runsOther" },
    response_priming: { de: "runsDe", en: "runsEn", other: "runsOther" },
    snarc: { de: "runsDe", en: "runsEn", other: "runsOther" },
    visual_foraging: { de: "runsDe", en: "runsEn", other: "runsOther" }
}

// a first run that passes every task's filter of these rows (main trials,
// learning phase complete)
const run = (fields: Record<string, unknown>): Record<string, unknown> => ({ repeat: false, mainTrials: 12, trainingComplete: true, ...fields })

const germanAndEnglish = [
    run({ uiLocale: "de", uiLanguage: "de" }),
    run({ uiLocale: "de", uiLanguage: "de" }),
    run({ uiLocale: "en", uiLanguage: "en" }),
    run({ uiLocale: "en", uiLanguage: "en" }),
    run({ uiLocale: "en", uiLanguage: "en" })
]
const furtherLanguages = [
    // a runner that records its material language (English for a French page)
    run({ uiLocale: "fr", uiLanguage: "en" }),
    // a runner that records the page locale
    run({ uiLocale: "fr", uiLanguage: "fr" }),
    run({ uiLocale: "es", uiLanguage: "en" }),
    run({ uiLocale: "it", uiLanguage: "it" }),
    run({ uiLocale: "pt-BR", uiLanguage: "en" })
]

function rowsOf(taskName: string) {
    const rows = getPresenterDefinition(taskName)?.methods?.rows
    assert.ok(rows, taskName)
    const ids = TASKS[taskName]
    const find = (id: string) => {
        const row = rows.find((candidate) => candidate.id === id)
        assert.ok(row, `${taskName}: ${id}`)
        return row
    }
    return { de: find(ids.de), en: find(ids.en), other: find(ids.other), all: rows }
}

const amount = (row: { compute: (runs: PresenterRuns) => { amount: number | null } }, runs: PresenterRuns) => row.compute(runs).amount
const shown = (row: { when?: (runs: PresenterRuns, config: unknown) => boolean }, runs: PresenterRuns) => !row.when || row.when(runs, undefined)

test("the interface language of a run: the recorded page locale, else the task's own field", () => {
    assert.equal(runInterfaceLanguage({ uiLocale: "fr", uiLanguage: "en" }), "other")
    assert.equal(runInterfaceLanguage({ uiLocale: "pt-BR", uiLanguage: "en" }), "other")
    assert.equal(runInterfaceLanguage({ uiLocale: "de", uiLanguage: "de" }), "de")
    assert.equal(runInterfaceLanguage({ uiLocale: "en" }), "en")
    // a run without the page locale (an app older than v0.22, or "und")
    assert.equal(runInterfaceLanguage({ uiLanguage: "de-DE-x-longest" }), "de")
    assert.equal(runInterfaceLanguage({ uiLocale: "und", uiLanguage: "en-GB" }), "en")
    assert.equal(runInterfaceLanguage({ uiLanguage: "fr" }), "other")
    assert.equal(runInterfaceLanguage({}), null)
    assert.equal(runInterfaceLanguage({ uiLocale: 7, uiLanguage: null }), null)
})

test("a class on German and English pages: the same two rows and counts as before, no third row", () => {
    const runs: PresenterRuns = { counted: germanAndEnglish, excluded: [] }
    for (const taskName of Object.keys(TASKS)) {
        const rows = rowsOf(taskName)
        assert.equal(amount(rows.de, runs), 2, taskName)
        assert.equal(amount(rows.en, runs), 3, taskName)
        assert.equal(shown(rows.de, runs) && shown(rows.en, runs), true, taskName)
        assert.equal(shown(rows.other, runs), false, taskName)
        // the third row comes right after the English one
        assert.equal(rows.all.indexOf(rows.other), rows.all.indexOf(rows.en) + 1, taskName)
    }
})

test("runs from French, Spanish, Italian and Portuguese pages count in the third row, never as English", () => {
    const runs: PresenterRuns = { counted: [...germanAndEnglish, ...furtherLanguages], excluded: [] }
    for (const taskName of Object.keys(TASKS)) {
        const rows = rowsOf(taskName)
        assert.equal(amount(rows.de, runs), 2, taskName)
        assert.equal(amount(rows.en, runs), 3, taskName)
        assert.equal(amount(rows.other, runs), 5, taskName)
        assert.equal(shown(rows.other, runs), true, taskName)
    }
})

test("the third row has its label in all ten languages, English as in the code", () => {
    const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8")) as Record<string, unknown>
    const lookup = (messages: Record<string, unknown>, key: string) => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    const locales = ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"].map((locale) => [locale, read(locale)] as const)
    const status = ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"].map((locale) => [locale, JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "scripts", "i18n", "status", `${locale}.status.json`), "utf8")) as Record<string, string>] as const)
    for (const taskName of Object.keys(TASKS)) {
        const { other } = rowsOf(taskName)
        assert.ok(other.labelKey, taskName)
        for (const [locale, messages] of locales) assert.equal(typeof lookup(messages, other.labelKey), "string", `${taskName} ${locale}`)
        assert.equal(lookup(locales[0][1], other.labelKey), other.label, taskName)
        assert.doesNotMatch(String(lookup(locales[1][1], other.labelKey)), /—|–| - /, taskName)
        for (const [locale, entries] of status) assert.equal(entries[other.labelKey], "machine-draft", `${taskName} ${locale}`)
    }
})
