import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { HEARTS_WORDS, heartsWordFit, heartsWords, LEFT_RIGHT_WORDS, leftRightWordFit, leftRightWords, STROOP_WORDS, stroopSampleFit, stroopWordFit, stroopWords } from "../src/lib/tasks/codeCopyWords"
import { HEARTS_AND_FLOWERS_MATERIAL_SPEC, LEFT_RIGHT_MATERIAL_SPEC, STROOP_SHORT_MATERIAL_SPEC } from "../src/lib/tasks/material/neutralSpecs"
import type { TaskMaterialSpec } from "../src/lib/tasks/material/types"
import { ALL_RUNTIME_COPY, provideAllRuntimeCopy } from "../src/lib/tasks/runtimeCopy/all"
import { applyRuntimeReplacements, lookupRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy/index"

// v0.23 (Batch 8 W2, module T1): stroop_short, left_right and
// hearts_and_flowers render English interface copy that the runtime copy
// translates; their stimulus words stay in per-language tables
// (src/lib/tasks/codeCopyWords.ts). A slot is null until the translation step
// fills it, and a filled slot only shows when the task's material spec has
// that language too (the registry decides the material language, the badge
// and the pooling). These checks keep the tables and the specs in step and
// the words out of every runtime-copy table.

const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]

const TABLES: Array<{ task: string; words: Readonly<Record<string, Readonly<Record<string, string>> | null>>; spec: TaskMaterialSpec<unknown>; pick: (locale: string) => Readonly<Record<string, string>> }> = [
    { task: "stroop_short", words: STROOP_WORDS, spec: STROOP_SHORT_MATERIAL_SPEC as TaskMaterialSpec<unknown>, pick: stroopWords },
    { task: "left_right", words: LEFT_RIGHT_WORDS, spec: LEFT_RIGHT_MATERIAL_SPEC as TaskMaterialSpec<unknown>, pick: leftRightWords },
    { task: "hearts_and_flowers", words: HEARTS_WORDS, spec: HEARTS_AND_FLOWERS_MATERIAL_SPEC as TaskMaterialSpec<unknown>, pick: heartsWords }
]

function specLanguages(spec: TaskMaterialSpec<unknown>): string[] {
    return spec.variants.map((variant) => variant.language).sort()
}

test("English and German words are there; every filled slot has a variant in the spec and every variant has its words", () => {
    for (const { task, words, spec } of TABLES) {
        assert.ok(words.en, `${task}: English words`)
        assert.ok(words.de, `${task}: German words`)
        const filled = Object.keys(words).filter((language) => words[language] !== null).sort()
        assert.deepEqual(filled, specLanguages(spec), `${task}: the filled slots and the spec's languages`)
        const keys = Object.keys(words.en as object).sort()
        for (const language of filled) assert.deepEqual(Object.keys(words[language] as object).sort(), keys, `${task}/${language}: the same words`)
    }
})

// since the owner's decision of 2026-11-13 the four further languages have
// their own words (the keys stay); a regional page gets its base language
test("every language shows its own words (pt-BR the Portuguese ones, the pseudo locale the French ones); a language without words the English ones", () => {
    for (const { task, words, pick } of TABLES) {
        for (const [locale, language] of [["en", "en"], ["de", "de"], ["fr", "fr"], ["es", "es"], ["it", "it"], ["pt-BR", "pt"], ["el", "el"], ["pl", "pl"], ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ar", "ar"], ["fa", "fa"], ["he", "he"], ["hu", "hu"], ["fr-XA", "fr"]]) {
            assert.ok(words[language], `${task}/${language}: own words`)
            assert.deepEqual(pick(locale), words[language], `${task}/${locale}`)
        }
        assert.equal(new Set(Object.values(words).map((entry) => JSON.stringify(entry))).size >= 5, true, `${task}: the tables differ`)
        // a code outside the registry falls back to the default locale's words
        assert.deepEqual(pick("nl"), words.en, `${task}/nl`)
    }
})

test("no runtime-copy table of any locale changes a stimulus word (exact key or substring key)", () => {
    provideAllRuntimeCopy()
    for (const locale of Object.keys(ALL_RUNTIME_COPY)) {
        for (const { task, words } of TABLES) {
            const all = Object.values(words).filter((entry): entry is Readonly<Record<string, string>> => entry !== null).flatMap((entry) => Object.values(entry))
            for (const section of SECTIONS) {
                for (const partial of [false, true]) {
                    const table = lookupRuntimeReplacementTable(locale, task, section, { partial })
                    for (const word of all) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${task}/${section}: ${word}`)
                }
            }
        }
    }
})

// The layouts were built for BLAU, RECHTS and FLOWER. A language with longer
// words gets a print that shrinks with the stage (.stimulus-word-fit in
// globals.css); English and German get none and keep their classes. Measured
// on a phone in landscape (stage 428 px): VERMELHO 305 px like BLAU 303,
// IZQUIERDA 196 px (RECHTS 217), the CORAZÓN box 251 px (FLOWER 252).
test("the print of a longer stimulus word: none for English and German, the letters of the longest word otherwise", () => {
    const letters = (fit: Readonly<Record<string, string>> | null) => (fit ? Number(fit["--word-letters"]) : null)
    const stroop = Object.fromEntries(["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"].map((locale) => [locale, letters(stroopWordFit(stroopWords(locale)))]))
    assert.deepEqual(stroop, { en: null, de: null, fr: 5, es: null, it: 5, "pt-BR": 8, pl: 9, tr: 7, ja: null, hu: 5 })
    const leftRight = Object.fromEntries(["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"].map((locale) => [locale, letters(leftRightWordFit(leftRightWords(locale)))]))
    assert.deepEqual(leftRight, { en: null, de: null, fr: null, es: 9, it: 8, "pt-BR": 8, pl: null, tr: null, ja: null, hu: null })
    // the rule words in capitals are instruction text; the stimuli are heart and flower
    const hearts = Object.fromEntries(["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"].map((locale) => [locale, letters(heartsWordFit(heartsWords(locale)))]))
    assert.deepEqual(hearts, { en: null, de: null, fr: null, es: 7, it: null, "pt-BR": 7, pl: null, tr: null, ja: null, hu: null })
    // the Hungarian words (January 2027)
    assert.deepEqual([letters(stroopWordFit(stroopWords("hu"))), letters(leftRightWordFit(leftRightWords("hu"))), letters(heartsWordFit(heartsWords("hu")))], [5, null, null])
    // the sample in the instructions follows the same languages as the stimulus
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) assert.equal(stroopSampleFit(stroopWords(locale)) === null, stroopWordFit(stroopWords(locale)) === null, locale)
    // every fit carries the four properties the stylesheet reads, and the class exists
    const fit = stroopWordFit(stroopWords("pt-BR"))
    assert.deepEqual(Object.keys(fit ?? {}).sort(), ["--word-letters", "--word-room", "--word-room-fallback", "--word-size"])
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8")
    for (const property of Object.keys(fit ?? {})) assert.ok(css.includes(`var(${property})`), property)
    assert.match(css, /\.stimulus-word-fit \{/)
    for (const runner of ["stroop.tsx", "left_right.tsx", "hearts_and_flowers.tsx"]) {
        const source = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks", runner), "utf8")
        assert.match(source, /fit \? "stimulus-word-fit" : ""/, `${runner}: the class only with a fit`)
        assert.match(source, /fit \? "\[container-type:inline-size\]" : ""/, `${runner}: the stage as size container only with a fit`)
    }
})
