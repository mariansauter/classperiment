import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildInstructorPresenterData, buildInstructorPresenterDataForDefinition, getPresenterDefinition, stripPresenterIndividuals, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { MATERIAL_VERSION_RUNS_LABEL_KEY, MIXED_WORD_SETS_WARNING_KEY } from "../src/lib/tasks/material/versionRows"
import { getTaskDefinition, getTaskMetadata } from "../src/lib/tasks/taskMetadata"

// Batch 11, review F1: affective_priming, iat_flowers_insects and font_size_jol
// had no methods block and pooled runs of different word sets without a word.
// Since English pages run English words there, a class can mix the German and
// the English set (or a further one). The dashboard now counts the runs per
// recorded material version (materialVersion, materialSet, poolVersion; a run
// without one is a German-set run) and warns, but only in a class whose
// counted runs carry at least two versions: a class with one version gets no
// methods block at all and looks exactly as before.

type Messages = Record<string, unknown>
const readMessages = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8")) as Messages
const en = readMessages("en")
const de = readMessages("de")
function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

// the field each task records its version in, and its German and English versions
const TASKS = {
    affective_priming: { field: "materialVersion", de: "de-1", en: "en-1", fr: "fr-1", el: "el-1", pl: "pl-1", tr: "tr-1", zh: "zh-1", ja: "ja-1", ar: "ar-1", fa: "fa-1", he: "he-1", hu: "hu-1" },
    iat_flowers_insects: { field: "materialSet", de: "de-1", en: "en-1", fr: "fr-1", el: "el-1", pl: "pl-1", tr: "tr-1", zh: "zh-1", ja: "ja-1", ar: "ar-1", fa: "fa-1", he: "he-1", hu: "hu-1" },
    font_size_jol: { field: "poolVersion", de: "font-de-own-v1", en: "font-en-own-v1", fr: "font-fr-own-v1", el: "font-el-own-v1", pl: "font-pl-own-v1", tr: "font-tr-own-v1", zh: "font-zh-own-v1", ja: "font-ja-own-v1", ar: "font-ar-own-v1", fa: "font-fa-own-v1", he: "font-he-own-v1", hu: "font-hu-own-v1" }
} as const
type TaskName = keyof typeof TASKS

function seeded(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0
        return state / 4294967296
    }
}

// synthetic complete runs of a task with this recorded version (null: a run that records none)
function runs(task: TaskName, version: string | null, count: number, start: number): Array<Record<string, unknown>> {
    const taskVersion = getTaskDefinition(task)?.taskVersion ?? "1.0"
    const seedSummary: Record<string, unknown> = version === null ? {} : { [TASKS[task].field]: version }
    const seed = { version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "seed", taskName: task, taskVersion, summary: seedSummary, quality: { completedTrials: 10 } } as unknown as SummaryEvent
    return Array.from({ length: count }, (_, index) => {
        const summary = buildSimulatedSummaryEvent(seed, { rng: seeded(start + index), clientId: `c${start + index}`, summaryId: `s${start + index}`, sentAtIso: "2026-11-13T10:00:00.000Z", deviceClass: "phone" }).summary as Record<string, unknown>
        if (version === null) delete summary[TASKS[task].field]
        return summary
    })
}

// the snapshot as it was before the fix: the same definition without the methods block
function withoutMethods(task: TaskName, summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) {
    const definition = getPresenterDefinition(task)
    const metadata = getTaskMetadata(task)
    assert.ok(definition && metadata, task)
    const { methods: _methods, ...rest } = definition
    void _methods
    return buildInstructorPresenterDataForDefinition(task, metadata, rest, summaries, undefined, excluded)
}

test("material version rows: a class whose counted runs carry one version looks exactly as before (no methods block), German, English or French", () => {
    for (const task of Object.keys(TASKS) as TaskName[]) {
        const versions = TASKS[task]
        const classes: Array<[string, Array<Record<string, unknown>>, Array<Record<string, unknown>>]> = [
            ["German", runs(task, versions.de, 5, 10), []],
            ["German without a recorded version", [...runs(task, null, 2, 20), ...runs(task, versions.de, 2, 30)], []],
            ["English", runs(task, versions.en, 4, 40), []],
            ["French", runs(task, versions.fr, 3, 50), []],
            ["Greek", runs(task, versions.el, 3, 55), []],
            ["Polish", runs(task, versions.pl, 3, 56), []],
            ["Turkish", runs(task, versions.tr, 3, 57), []],
            ["Chinese", runs(task, versions.zh, 3, 58), []],
            ["Japanese", runs(task, versions.ja, 3, 59), []],
            ["Arabic", runs(task, versions.ar, 3, 80), []],
            ["Persian", runs(task, versions.fa, 3, 81), []],
            ["Hebrew", runs(task, versions.he, 3, 82), []],
            ["Hungarian", runs(task, versions.hu, 3, 83), []],
            // a run left out by the quality rule does not make a class mixed (the figures pool only the counted runs)
            ["German with an English run left out", runs(task, versions.de, 3, 60), runs(task, versions.en, 1, 70)],
            ["nobody yet", [], []]
        ]
        for (const [name, counted, excluded] of classes) {
            const snapshot = buildInstructorPresenterData(task, counted, undefined, excluded)
            const before = withoutMethods(task, counted, excluded)
            assert.deepEqual(snapshot, before, `${task}, ${name}: the dashboard snapshot is the one before`)
            if (snapshot) {
                assert.equal(Object.prototype.hasOwnProperty.call(snapshot, "methods"), false, `${task}, ${name}: no methods block`)
                // the projector and a published result read the same snapshot without individuals
                assert.deepEqual(stripPresenterIndividuals(snapshot), stripPresenterIndividuals(before as InstructorPresenterSnapshot), `${task}, ${name}: projector`)
            }
        }
    }
})

test("material version rows: a class with German and English runs counts the runs per version and warns; a run without a version counts as German", () => {
    for (const task of Object.keys(TASKS) as TaskName[]) {
        const versions = TASKS[task]
        const counted = [...runs(task, versions.de, 3, 100), ...runs(task, null, 1, 110), ...runs(task, versions.en, 2, 120)]
        const snapshot = buildInstructorPresenterData(task, counted) as InstructorPresenterSnapshot
        assert.ok(snapshot.methods, `${task}: the methods block`)
        assert.deepEqual(snapshot.methods.rows.map((row) => [row.id, row.amount]), [[`runs:${versions.de}`, 4], [`runs:${versions.en}`, 2]], task)
        for (const row of snapshot.methods.rows) {
            assert.equal(row.labelKey, MATERIAL_VERSION_RUNS_LABEL_KEY, task)
            assert.equal(row.label, `Runs with the material version ${row.labelValues?.version}`, task)
        }
        assert.deepEqual(snapshot.methods.rows.map((row) => row.labelValues), [{ version: versions.de }, { version: versions.en }], task)
        assert.deepEqual(snapshot.methods.warnings, [{ id: "mixedLanguages", key: MIXED_WORD_SETS_WARNING_KEY }], task)
        assert.equal(snapshot.methods.titleKey, "pages.instructorSession.results.presenter.labels.teMethodsTitle")
        // the class figures stay as before: only the methods block is new
        const { methods: _methods, ...rest } = snapshot
        void _methods
        assert.deepEqual(rest, withoutMethods(task, counted), task)
        // never published
        assert.equal(Object.prototype.hasOwnProperty.call(stripPresenterIndividuals(snapshot), "methods"), false, task)
        // a German, an English and a French run: a row each, in the order of the material languages
        const three = buildInstructorPresenterData(task, [...runs(task, versions.fr, 1, 130), ...runs(task, versions.en, 1, 140), ...runs(task, versions.de, 1, 150)]) as InstructorPresenterSnapshot
        assert.deepEqual(three.methods?.rows.map((row) => row.id), [`runs:${versions.de}`, `runs:${versions.en}`, `runs:${versions.fr}`], task)
        const greek = buildInstructorPresenterData(task, [...runs(task, versions.el, 2, 160), ...runs(task, versions.de, 1, 170)]) as InstructorPresenterSnapshot
        assert.deepEqual(greek.methods?.rows.map((row) => [row.id, row.amount]), [[`runs:${versions.de}`, 1], [`runs:${versions.el}`, 2]], task)
        for (const version of [versions.pl, versions.tr, versions.zh, versions.ja, versions.ar, versions.fa, versions.he, versions.hu]) {
            const mixed = buildInstructorPresenterData(task, [...runs(task, version, 2, 180), ...runs(task, versions.de, 1, 190)]) as InstructorPresenterSnapshot
            assert.deepEqual(mixed.methods?.rows.map((row) => [row.id, row.amount]), [[`runs:${versions.de}`, 1], [`runs:${version}`, 2]], `${task} ${version}`)
        }
    }
})

test("material version rows: one label key with the version as a parameter and one warning key shared by the three tasks, in en and de", () => {
    assert.equal(lookup(en, MATERIAL_VERSION_RUNS_LABEL_KEY), "Runs with the material version {version}")
    assert.equal(lookup(de, MATERIAL_VERSION_RUNS_LABEL_KEY), "Durchgänge mit der Materialversion {version}")
    assert.equal(lookup(en, MIXED_WORD_SETS_WARNING_KEY), "This session mixes runs with word sets in different languages. The class figures pool them; the sets are not translations of each other, so compare with care.")
    assert.equal(lookup(de, MIXED_WORD_SETS_WARNING_KEY), "Diese Sitzung mischt Durchgänge mit Wortsätzen in verschiedenen Sprachen. Die Klassengrafiken fassen sie zusammen; die Wortsätze sind keine Übersetzungen voneinander, deshalb bitte vorsichtig vergleichen.")
    // the title is the one every methods block has, the same words as the truth effect's in every language
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = readMessages(locale)
        assert.equal(lookup(messages, "pages.instructorSession.results.presenter.labels.teMethodsTitle"), lookup(messages, "pages.instructorSession.results.presenter.labels.ecMethodsTitle"), locale)
    }
    // the dashboard hands the version to the message
    const snapshot = buildInstructorPresenterData("iat_flowers_insects", [...runs("iat_flowers_insects", "de-1", 1, 200), ...runs("iat_flowers_insects", "en-1", 1, 210)]) as InstructorPresenterSnapshot
    const row = snapshot.methods!.rows[1]
    assert.equal(createTranslator({ locale: "en", messages: en as never })(row.labelKey as never, row.labelValues as never), "Runs with the material version en-1")
    assert.equal(createTranslator({ locale: "de", messages: de as never })(row.labelKey as never, row.labelValues as never), "Durchgänge mit der Materialversion en-1")
    const card = fs.readFileSync(path.resolve(process.cwd(), "src", "components", "presenter", "MethodsCard.tsx"), "utf8")
    assert.match(card, /translateMaybe\(translate, row\.labelKey, row\.label, row\.labelValues\)/)
    const plot = fs.readFileSync(path.resolve(process.cwd(), "src", "components", "presenter", "ConditionsPlot.tsx"), "utf8")
    assert.match(plot, /return values \? translate\(key as never, values as never\) : translate\(key as never\)/)
})
