import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import { takesSingular } from "../src/lib/locale/plural"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"

// Batch 8 W2, module T4: sentences the student side used to build in code
// (a colon glued after a translated word, a count next to a word without a
// plural form, one key for two places that need different forms). Each
// repair lets French and Spanish write a whole sentence; English and German
// must read exactly as before. This file pins that.

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

// the English and German texts before the repair
const BEFORE: Record<"en" | "de", Record<string, string>> = {
    en: {
        "common.delay.short.month": "{count, number} mo",
        "common.delay.short.year": "{count, number} yr",
        "pages.result.meta.trialsValue": "{count} completed",
        "pages.result.resultCard.description": "Computed from {count} completed trials on this device."
    },
    de: {
        "common.delay.short.month": "{count, number} Mon",
        "common.delay.short.year": "{count, number} J",
        "pages.result.meta.trialsValue": "{count} abgeschlossen",
        "pages.result.resultCard.description": "Berechnet aus {count} abgeschlossenen Trials auf diesem Gerät."
    }
}
const COUNTS = [0, 1, 1.5, 2, 3, 7.3, 12, 25, 48, 100, 1234, 1234.5]

test("the four messages with a plural block read as before in English and German (the result card's count 1 is the one fix)", () => {
    for (const locale of ["en", "de"] as const) {
        const messages = read(locale)
        for (const [key, before] of Object.entries(BEFORE[locale])) {
            const now = lookup(messages, key)
            assert.match(now, /^\{count, plural, one \{.*\} other \{.*\}\}$/, `${locale}: ${key} is a plural block`)
            const tNow = createTranslator({ locale, messages: { m: now } })
            const tBefore = createTranslator({ locale, messages: { m: before } })
            for (const count of COUNTS) {
                const expected = tBefore("m", { count })
                const actual = tNow("m", { count })
                if (key === "pages.result.resultCard.description" && count === 1) {
                    // a defect fix: "1 completed trials" / "1 abgeschlossenen Trials"
                    assert.equal(actual, locale === "en" ? "Computed from 1 completed trial on this device." : "Berechnet aus 1 abgeschlossenen Trial auf diesem Gerät.")
                    continue
                }
                assert.equal(actual, expected, `${locale}: ${key} with ${count}`)
            }
        }
    }
})

test("takesSingular: English and German keep `count === 1`, French takes the singular below 2, Spanish for 1 only", () => {
    const values = [...Array.from({ length: 2001 }, (_, index) => index), 0.5, 1.5, 2.5, 7.3]
    for (const locale of ["en", "de"]) {
        for (const value of values) assert.equal(takesSingular(value, locale), value === 1, `${locale}: ${value}`)
    }
    assert.deepEqual([0, 1, 1.5, 2, 3].map((value) => takesSingular(value, "fr")), [true, true, true, false, false])
    assert.deepEqual([0, 1, 1.5, 2, 3].map((value) => takesSingular(value, "es")), [false, true, false, false, false])
    for (const missing of [null, undefined, Number.NaN]) assert.equal(takesSingular(missing, "fr"), false)
})

const SRC = (file: string) => fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks", file), "utf8")

function german(taskName: string, section: RuntimeSection, nodes: string[]): string {
    const table = getRuntimeReplacementTable("de", taskName, section)
    return nodes.map((node) => applyRuntimeReplacements(node, table)).join("")
}

// [task, section, text nodes after the repair, the German text before it]
const TILES: Array<[string, RuntimeSection, string[], string]> = [
    ["redundant_target", "summary", ["Left:", " ", "310 ms", " · ", "Right:", " ", "320 ms", " (", "mean", ")"], "Links: 310 ms · Rechts: 320 ms (Mittel)"],
    ["contingency_learning", "summary", ["Errors:", " ", "12 %"], "Fehler: 12 %"],
    ["emotional_stroop", "summary", ["Errors:", " ", "4"], "Fehler: 4"],
    ["serial_position", "summary", ["Primacy:", " ", "+3", " ", "pts"], "Primacy: +3 Pkt."],
    ["serial_position", "summary", ["Recency:", " ", "+1", " ", "pts"], "Recency: +1 Pkt."],
    ["semantic_priming", "summary", ["Accuracy:", " ", "95 %"], "Genauigkeit: 95 %"],
    ["semantic_priming", "summary", ["Accuracy"], "Genauigkeit"],
    ["posner_letter_match", "summary", ["Accuracy:", " ", "98 %"], "Genauigkeit: 98 %"],
    ["weather_prediction", "summary", ["Block ", "1", ": ", "14", " of ", "20"], "Block 1: 14 von 20"],
    ["transitive_inference", "summary", ["Block ", "2", ": ", "15", " of 20 correct"], "Block 2: 15 von 20 richtig"],
    ["four_deck_learning", "summary", ["Block ", "1", ": ", "8"], "Block 1: 8"],
    ["cancellation_task", "summary", ["Row ", "3", ", column ", "4", ": "], "Zeile 3, Spalte 4: "],
    ["operant_fixed_schedules", "summary", ["FR", ": ", "2"], "FR: 2"],
    ["transitive_inference", "runner", ["Learning block ", "2", " of at most 4", " · Comparison ", "5", " of 20"], "Lernblock 2 von höchstens 4 · Vergleich 5 von 20"],
    ["transitive_inference", "runner", ["Comparison ", "7", " of 48"], "Vergleich 7 von 48"]
]

test("the repaired lines read as before in German (the runtime copy over the new text nodes)", () => {
    for (const [taskName, section, nodes, expected] of TILES) {
        assert.equal(german(taskName, section, nodes), expected, `${taskName}/${section}: ${nodes.join("|")}`)
    }
})

test("the colon belongs to the label in the repaired tiles (no colon in code after a translated span)", () => {
    const sources: Record<string, string[]> = {
        "redundant_target.tsx": ["<span>Left:</span> ", "<span>Right:</span> "],
        "contingency_learning.tsx": ["<span>Errors:</span> "],
        "emotional_stroop.tsx": ["<span>Errors:</span> "],
        "serial_position.tsx": ["<span>Primacy:</span> ", "<span>Recency:</span> "],
        "semantic_priming.tsx": ["<span>Accuracy:</span> "],
        "posner_letter_match.tsx": ["<span>Accuracy:</span> "],
        "transitive_inference.tsx": ["<span> · Comparison </span>"]
    }
    for (const [file, needles] of Object.entries(sources)) {
        const text = SRC(file)
        for (const needle of needles) assert.ok(text.includes(needle), `${file}: ${needle}`)
        assert.doesNotMatch(text, /<\/span>: /, `${file}: a colon glued after a span`)
    }
})

test("the count words pick their form through takesSingular, not `=== 1`", () => {
    assert.match(SRC("delay_discounting.tsx"), /takesSingular\(count, locale\) \? UNIT_WORDS\[unit\]\[0\] : UNIT_WORDS\[unit\]\[1\]/)
    assert.match(SRC("four_deck_learning.tsx"), /takesSingular\(summary\.decisions, locale\) \? <span> decision<\/span>/)
    assert.match(SRC("four_deck_learning.tsx"), /takesSingular\(summary\.decisions, locale\) \? <span> draw<\/span>/)
    assert.equal(SRC("emotional_word_memory.tsx").match(/takesSingular\((recallEnd\.seconds|recallSeconds), locale\) \? <span> second<\/span>/g)?.length, 2)
})

test("the try page takes its 'Task time:' label with the colon from the messages", () => {
    const page = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/try-task-page.tsx"), "utf8")
    assert.ok(page.includes('{tDuration("labelColon")} <span className="tabular-nums">{durationText}</span>'))
    assert.ok(!page.includes('{tDuration("label")}: '))
    // the rendered text is the one of v0.22: label, colon, space
    assert.equal(lookup(read("en"), "common.duration.labelColon"), `${lookup(read("en"), "common.duration.label")}:`)
    assert.equal(lookup(read("de"), "common.duration.labelColon"), `${lookup(read("de"), "common.duration.label")}:`)
})
