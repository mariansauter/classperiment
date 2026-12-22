import fs from "node:fs"
import path from "node:path"

import { formatClassGroupDifference, formatClassGroupNumber } from "../src/lib/classResults"
import { formatStepValue } from "../src/lib/histogram"
import { formatNewsDate } from "../src/lib/news"
import { formatPValue } from "../src/lib/pairedStats"
import { allaisLanguage, formatAllaisEuros, getAllaisMaterial } from "../src/lib/tasks/allaisChoicesMaterials"
import { anchoringMaterialLanguage, formatAnchoringNumber, getAnchoringMaterial } from "../src/lib/tasks/anchoringMaterials"
import { aazLanguageOf } from "../src/lib/tasks/approachAvoidanceZoomMaterials"
import { describeCardToSort, describeExample, describeKeyCard, KEY_CARDS } from "../src/lib/tasks/cardSortingLogic"
import { listLocalizedTaskCatalogGroups, type CatalogTranslator, type TaskCatalogGroup } from "../src/lib/tasks/catalog"
import { formatChbSeconds } from "../src/lib/tasks/changeBlindnessLogic"
import { ceMaterialVersion } from "../src/lib/tasks/classicalExpectancyMaterials"
import { getWordSet } from "../src/lib/tasks/contingencyLearningLogic"
import { cbLanguage } from "../src/lib/tasks/countingBouncesMaterials"
import { dgMaterialVersion } from "../src/lib/tasks/discriminationGeneralizationMaterials"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { eorMaterialLanguage } from "../src/lib/tasks/easeOfRetrievalMaterials"
import { eabLanguageOf } from "../src/lib/tasks/emotionalAttentionalBlinkMaterials"
import { edpLanguage } from "../src/lib/tasks/emotionalDotProbeMaterials"
import { esLanguageOf } from "../src/lib/tasks/emotionalStroopMaterials"
import { ewmLanguageOf } from "../src/lib/tasks/emotionalWordMemoryMaterials"
import { endowmentMaterialLanguage, formatEndowmentEuros, getEndowmentMaterial } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { falseConsensusLanguage } from "../src/lib/tasks/falseConsensusMaterials"
import { framingMaterialLanguage, getFramingMaterial } from "../src/lib/tasks/framingMaterials"
import {
    formatPresenterHistogramBin,
    formatPresenterHistogramValue,
    formatPresenterNumber,
    localisePresenterNumberText,
    localisePresenterParam,
    presenterNumberLocale,
    presenterTickLabels,
    type PresenterValueFormat,
    type PresenterValueSpec
} from "../src/lib/tasks/instructorPresenter"
import { getMlsMaterial, mlsLanguage, mlsMaterialTexts } from "../src/lib/tasks/mouselabSearchMaterials"
import { mlsIndexText } from "../src/lib/tasks/mouselabSearchPresenter"
import { formatOddNumber } from "../src/lib/tasks/oddballLogic"
import { paiLanguageOf } from "../src/lib/tasks/pairedAssociateInterferenceMaterials"
import { formatPenNumber } from "../src/lib/tasks/priorEntryLogic"
import { formatRpcAmount, rpcLanguage } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { getRepresentativenessMaterial, representativenessLanguage } from "../src/lib/tasks/representativenessMaterials"
import { formatRprNumber } from "../src/lib/tasks/responsePrimingLogic"
import { rifLanguageOf } from "../src/lib/tasks/retrievalInducedForgettingMaterials"
import { formatRlEuros, getRlMaterial, rlCardTexts, rlLanguage } from "../src/lib/tasks/riskyLotteriesMaterials"
import { getMaterial as getSpmMaterial } from "../src/lib/tasks/semanticPrimingLogic"
import { getWordPool } from "../src/lib/tasks/serialPositionLogic"
import { tiMaterialVersion } from "../src/lib/tasks/transitiveInferenceMaterials"
import { vclLanguageOf } from "../src/lib/tasks/valenceContingencyMaterials"
import { joinCardFaces, wasonLanguage } from "../src/lib/tasks/wasonSelectionMaterials"
import { wpMaterialVersion } from "../src/lib/tasks/weatherPredictionMaterials"

// v0.22.0 (Batch 7, module A): the characterisation grid behind
// tests/localeFormat.golden.test.ts. Every en/de number, p-value, step,
// duration, euro and material-language output a lecturer or a student can
// see, computed by today's formatters over a fixed value grid. The fixture
// tests/fixtures/localeFormat.golden.json was captured from the unchanged
// v0.22 seed (37e14d6) before the first refactor of module A; the test keeps
// every later step byte-identical for en and de.
//
// Locales: the tolerant formatters (startsWith("de") today) are also probed
// with "de-AT" and "DE"; the formatters that compared `locale === "de"` are
// probed with en and de only, because those are the only values the routed
// pages pass (a regional tag never reaches them).

export const VALUES = [-29998.4, -1234.5, -16, -1.3, -0.5, -0.004, -0, 0, 0.004, 0.03, 0.25, 0.5, 1.25, 4.2, 12.345, 99.95, 1234.5, 29998.4, 1000000]
const LIVE = ["en", "de"] as const
const TOLERANT = ["en", "de", "de-AT", "DE"] as const
const SELECTOR_INPUTS = ["en", "de", "fr", "es", "fr-XA", "de-AT", "DE", "en-GB", "", null, undefined] as const

type Messages = Record<string, unknown>

function readMessages(locale: "en" | "de"): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

function catalogOrder(locale: "en" | "de"): string[] {
    const messages = readMessages(locale)
    const t: CatalogTranslator = (key) => {
        const value = lookup(messages, key)
        return typeof value === "string" ? value : key
    }
    // the second argument (the page language) arrived with module A; the
    // grid passes it either way so the same file captures before and after
    const list = listLocalizedTaskCatalogGroups as unknown as (translate: CatalogTranslator, locale?: string) => TaskCatalogGroup[]
    return list(t, locale).map((group) => `${group.categoryId}: ${group.tasks.map((task) => task.taskName).join(",")}`)
}

function durationTranslator(locale: "en" | "de") {
    const messages = readMessages(locale)
    return (key: string, values?: Record<string, string>) => {
        const template = lookup(messages, `common.duration.${key}`)
        if (typeof template !== "string") throw new Error(`missing common.duration.${key}`)
        return template.replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? `{${name}}`)
    }
}

const show = (value: unknown) => (value === undefined ? "undefined" : value === null ? "null" : JSON.stringify(value))
const hashText = (text: string) => {
    // FNV-1a over the UTF-16 code units: a cheap, stable fingerprint of a
    // whole material object (the grid pins its identity, not its words)
    let hash = 0x811c9dc5
    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index)
        hash = Math.imul(hash, 0x01000193) >>> 0
    }
    return hash.toString(16).padStart(8, "0")
}

export function computeLocaleFormatGolden(): Record<string, string> {
    const out: Record<string, string> = {}
    const put = (key: string, value: unknown) => {
        if (Object.prototype.hasOwnProperty.call(out, key)) throw new Error(`duplicate golden key ${key}`)
        out[key] = typeof value === "string" ? value : JSON.stringify(value)
    }

    // --- the presenter core (instructorPresenter.ts 879-1000) ---
    const formats: PresenterValueFormat[] = ["number", "count", "percent", "ms"]
    const decimalsGrid: Array<number | undefined> = [undefined, 0, 1, 2, 3]
    for (const locale of [...TOLERANT, undefined]) {
        const tag = show(locale)
        put(`presenterNumberLocale|${tag}`, presenterNumberLocale(locale))
        for (const format of formats) {
            for (const decimals of decimalsGrid) {
                for (const grouping of [false, true]) {
                    for (const signed of [false, true]) {
                        const spec: PresenterValueSpec = { format, signed, grouping, ...(typeof decimals === "number" ? { decimals } : {}) }
                        const label = `${format}/d${show(decimals)}/g${grouping ? 1 : 0}/s${signed ? 1 : 0}`
                        put(`formatPresenterNumber|${tag}|${label}`, VALUES.map((value) => formatPresenterNumber(value, spec, locale)))
                        put(`presenterTickLabels|${tag}|${label}`, presenterTickLabels([-50, -12.5, 0, 12.5, 50, 1500], spec, locale))
                    }
                }
            }
        }
        put(`formatPresenterHistogramValue|${tag}`, VALUES.map((value) => formatPresenterHistogramValue(value, locale)))
        put(`formatPresenterHistogramBin|${tag}`, [
            formatPresenterHistogramBin({ start: -12.5, end: 20 }, locale),
            formatPresenterHistogramBin({ start: 3, end: 3 }, locale),
            formatPresenterHistogramBin({ start: 0.004, end: 1234.5 }, locale),
            formatPresenterHistogramBin({ start: -0.004, end: 0.25 }, locale)
        ])
        const texts = ["4.2", "-16", "+0.35", "−1.30", "1234.5", "0", " 12.5 ", "12.5 ms", "abc", "", "1,5", "-0.004", "+8"]
        put(`localisePresenterNumberText|${tag}`, texts.map((text) => localisePresenterNumberText(text, locale)))
        const params: Array<string | number> = [...VALUES, 3, 12, Number.NaN, Number.POSITIVE_INFINITY, "4.2", "-16", "label"]
        put(`localisePresenterParam|${tag}`, params.map((value) => {
            const result = localisePresenterParam(value, locale)
            return `${typeof result}:${String(result)}`
        }))
        // the histogram step labels (histogram.ts formatStepValue)
        for (const signed of [false, true]) {
            put(`formatStepValue|${tag}|s${signed ? 1 : 0}`, [...VALUES, 50, -50, 12.5, 0.04, -0.04, Number.NaN].map((value) => formatStepValue(value, signed, locale)))
        }
        // the paired panel's p (pairedStats.ts formatPValue)
        put(`formatPValue|${tag}`, [0.0004, 0.0009999, 0.001, 0.004, 0.0099, 0.01, 0.03, 0.0499, 0.05, 0.052, 0.5, 0.9, 0.999, 0.9995, 1].map((p) => formatPValue(p, locale)))
    }

    // --- the class card (classResults.ts 160-185) ---
    for (const locale of LIVE) {
        const outcomes: Array<{ format: "percent" | "number"; decimals?: number }> = [
            { format: "percent" },
            { format: "number" },
            { format: "number", decimals: 2 },
            { format: "percent", decimals: 1 },
            { format: "number", decimals: 0 }
        ]
        for (const outcome of outcomes) {
            const label = `${outcome.format}/d${show(outcome.decimals)}`
            put(`formatClassGroupNumber|${locale}|${label}`, VALUES.map((value) => formatClassGroupNumber(value, outcome, locale)))
            put(`formatClassGroupDifference|${locale}|${label}`, VALUES.map((value) => formatClassGroupDifference(value, outcome, locale)))
        }
    }

    // --- task durations (durationText.ts) ---
    for (const locale of LIVE) {
        const translate = durationTranslator(locale) as Parameters<typeof formatDurationLabel>[2]
        const labels: Array<Parameters<typeof formatDurationLabel>[0]> = [
            null,
            { kind: "underMinute" },
            { kind: "minutes", minutes: 1 },
            { kind: "minutes", minutes: 1.5 },
            { kind: "minutes", minutes: 12.25 },
            { kind: "minutes", minutes: 1234.5 },
            { kind: "range", min: 6, max: 9, typicalMinutes: 7.5, note: "pausesExtra" },
            { kind: "range", min: 4, max: 6, slowMax: 8, typicalMinutes: 5 },
            { kind: "range", min: 6, max: 9, slowMax: 11.5, note: "introExtra", typicalMinutes: 7.5 },
            { kind: "range", min: 2.5, max: 3.5, typicalMinutes: 3 }
        ] as Array<Parameters<typeof formatDurationLabel>[0]>
        for (const variant of ["long", "short", "detail"] as const) {
            put(`formatDurationLabel|${locale}|${variant}`, labels.map((label) => formatDurationLabel(label, locale, translate, variant)))
        }
    }

    // --- the exported per-task formatters ---
    for (const locale of LIVE) {
        for (const decimals of [0, 1, 2, 3]) {
            for (const signed of [false, true]) {
                const label = `d${decimals}/s${signed ? 1 : 0}`
                put(`formatOddNumber|${locale}|${label}`, VALUES.map((value) => formatOddNumber(value, locale, decimals, signed)))
                put(`formatPenNumber|${locale}|${label}`, VALUES.map((value) => formatPenNumber(value, locale, decimals, signed)))
                put(`formatRprNumber|${locale}|${label}`, VALUES.map((value) => formatRprNumber(value, locale, decimals, signed)))
            }
        }
        for (const signed of [false, true]) {
            put(`formatChbSeconds|${locale}|s${signed ? 1 : 0}`, [-29998.4, -1250, -50, -49, 0, 49, 50, 1250, 4200, 1234567].map((ms) => formatChbSeconds(ms, locale, signed)))
        }
        put(`formatAnchoringNumber|${locale}`, [0, 65, 1234.5, 200000, 29998.4, 1000000, -4500].map((value) => formatAnchoringNumber(value, locale)))
        put(`formatEndowmentEuros|${locale}`, [0, 5, 50, 1250, 123456, -350].map((cents) => formatEndowmentEuros(cents, locale)))
        put(`formatRlEuros|${locale}`, [0, 80, -80, 1234.5, -0.4, 1000000].map((amount) => formatRlEuros(amount, locale)))
        put(`formatRpcAmount|${locale}`, [0, 5, 50, 500, 1250, 123456].map((cents) => formatRpcAmount(cents, locale)))
        put(`mlsIndexText|${locale}`, [-1, -0.14, -0.004, 0, 0.004, 0.5, 0.125, 1].map((value) => mlsIndexText(value, locale)))
        put(`formatAllaisEuros|${locale}`, [0, 1000000, 5000000, 2500000, 1234.5, -1000].map((amount) => formatAllaisEuros(amount, locale)))
        put(`mlsMaterialTexts|${locale}`, mlsMaterialTexts(getMlsMaterial(locale)))
        put(`rlCardTexts|${locale}`, rlCardTexts(getRlMaterial(locale)))
        put(`joinCardFaces|${locale}`, [[], ["E"], ["E", "7"], ["E", "4", "7"], ["A", "K", "4", "7"]].map((faces) => joinCardFaces(faces, locale)))
    }
    for (const locale of TOLERANT) {
        put(`cardSorting|${locale}`, [describeExample(KEY_CARDS[0], locale), describeKeyCard(2, KEY_CARDS[1], locale), describeCardToSort(KEY_CARDS[3], locale)])
    }

    // --- material and behaviour selectors (the 22 ternaries, the 9 startsWith helpers) ---
    const selectors: Record<string, (locale: string) => unknown> = {
        allaisLanguage,
        getAllaisMaterial: (locale) => hashText(JSON.stringify(getAllaisMaterial(locale))),
        anchoringMaterialLanguage,
        getAnchoringMaterial: (locale) => hashText(JSON.stringify(getAnchoringMaterial(locale))),
        aazLanguageOf,
        ceMaterialVersion,
        getWordSet,
        dgMaterialVersion,
        eorMaterialLanguage,
        edpLanguage,
        esLanguageOf,
        endowmentMaterialLanguage,
        getEndowmentMaterial: (locale) => hashText(JSON.stringify(getEndowmentMaterial(locale))),
        falseConsensusLanguage,
        getFramingMaterial: (locale) => hashText(JSON.stringify(getFramingMaterial(locale))),
        framingMaterialLanguage,
        getRepresentativenessMaterial: (locale) => hashText(JSON.stringify(getRepresentativenessMaterial(locale))),
        representativenessLanguage,
        getSpmMaterial: (locale) => hashText(JSON.stringify(getSpmMaterial(locale))),
        getWordPool: (locale) => hashText(JSON.stringify(getWordPool(locale))),
        tiMaterialVersion,
        vclLanguageOf,
        wpMaterialVersion,
        cbLanguage,
        eabLanguageOf,
        ewmLanguageOf,
        mlsLanguage,
        paiLanguageOf,
        rpcLanguage,
        rifLanguageOf,
        rlLanguage,
        wasonLanguage
    }
    for (const [name, select] of Object.entries(selectors)) {
        put(`selector|${name}`, SELECTOR_INPUTS.map((input) => `${show(input)}=${String(select(input as string))}`))
    }

    // --- news dates (news.ts; module E's, pinned here as a reference) ---
    for (const locale of LIVE) {
        put(`formatNewsDate|${locale}`, ["2026-01-01", "2026-11-07", "2027-02-28"].map((date) => formatNewsDate(date, locale)))
    }

    // --- the catalogue order (catalog.ts sort; DECISIONS-B7 11e pins today's en/de order) ---
    for (const locale of LIVE) {
        put(`catalogOrder|${locale}`, catalogOrder(locale))
    }

    return out
}

// the fixture file's text: one key per line, every character outside
// printable ASCII written as \uXXXX, so U+2212, U+00A0 and U+202F stand in
// the file as explicit code points
export function serialiseGolden(golden: Record<string, string>): string {
    const keys = Object.keys(golden).sort()
    const lines = keys.map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(golden[key])}`)
    const text = `{\n${lines.join(",\n")}\n}\n`
    return text.replace(/[^\x20-\x7e\n]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)
}
