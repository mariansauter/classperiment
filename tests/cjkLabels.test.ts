import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { test } from "node:test"
import { cutCjkLabel, halveCjkLabel, hasCjk, labelChars, wrapCjkLabel } from "../src/lib/cjkLabel"
import { dotPlotLabelLines } from "../src/lib/pairedMeasuresLayout"
import { fitBandLabels } from "../src/lib/presenterOverlay"

// Chinese: "comparison condition: repeated minus new", "mean of all participants"
const LONG = "\u6bd4\u8f83\u6761\u4ef6\uff1a\u91cd\u590d \u2212 \u65b0"
const MEAN = "\u5168\u90e8\u53c2\u4e0e\u8005\u7684\u5e73\u5747\u503c"
const LATIN = ["Same", "Wiederholt \u2212 neu", "M\u00e9moire", "\u039c\u03bd\u03ae\u03bc\u03b7", "\u0141\u00f3d\u017a", "I\u015f\u0131k", "95 % CI \u2026", "\u201eGr\u00f6\u00dfe\u201c", ""]

test("labels: a label without CJK characters is measured by its length, as before", () => {
    for (const text of LATIN) {
        assert.equal(hasCjk(text), false, text)
        assert.equal(labelChars(text, 0.55), text.length, text)
    }
})

test("labels: no text of the live languages in Latin script counts as CJK, so no figure of theirs takes the new path", () => {
    const walk = (node: unknown, key: string): void => {
        // the version names of the Chinese and Japanese statements are written in their own script;
        // the count rows that quote them are table rows, not figure labels
        if (typeof node === "string") assert.equal(hasCjk(node.replace(/\u5929\u6587\u5b66 (ZH|JA) 1/g, "")), false, key)
        else if (node && typeof node === "object") for (const [name, value] of Object.entries(node)) walk(value, `${key}.${name}`)
    }
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "hu"]) {
        walk((JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^\ufeff/, "")) as { pages: { instructorSession: unknown } }).pages.instructorSession, locale)
    }
})

test("labels: a CJK character is 1 em wide", () => {
    assert.equal(labelChars("\u5e73\u5747", 0.5), 4)
    assert.equal(labelChars("\u5e73\u5747 RT", 0.5), 7)
})

test("labels: broken between characters, within the width, nothing lost, no single character left over", () => {
    for (const text of [LONG, MEAN]) {
        for (let width = 6; width <= 40; width += 1) {
            const lines = wrapCjkLabel(text, width, 0.5)
            assert.equal(lines.join("").replace(/ /g, ""), text.replace(/ /g, ""), `${width}`)
            for (const line of lines) {
                assert.ok(labelChars(line, 0.5) <= width, `${width}: ${line}`)
                assert.doesNotMatch(line, /^[\uff1a\u3002\uff0c\uff09]/, `${width}: ${line}`)
                assert.doesNotMatch(line, /\u2212$/, `${width}: ${line}`)
            }
        }
    }
    assert.deepEqual(wrapCjkLabel(MEAN, 12, 0.5), ["\u5168\u90e8\u53c2\u4e0e\u8005", "\u7684\u5e73\u5747\u503c"])
    assert.equal(wrapCjkLabel(MEAN, 6, 0.5, 2).length, 2)
    // a Latin word inside a label is not split
    assert.deepEqual(wrapCjkLabel("\u5e73\u5747Stroop\u6548\u5e94", 8, 0.5), ["\u5e73\u5747", "Stroop", "\u6548\u5e94"])
    // a percent sign stays with its number
    assert.deepEqual(wrapCjkLabel("\u5e73\u5747\u503c50 %", 6, 0.5), ["\u5e73\u5747\u503c", "50 %"])
    // small kana and the long-vowel mark do not start a line
    for (const line of wrapCjkLabel("\u30c7\u30fc\u30bf\u30b7\u30e7\u30c3\u30d7", 4, 0.5)) assert.doesNotMatch(line, /^[\u30fc\u30e7\u30c3]/, line)
    assert.deepEqual(halveCjkLabel("\u4e00\u81f4\u6761\u4ef6", 0.6), ["\u4e00\u81f4", "\u6761\u4ef6"])
    assert.equal(cutCjkLabel(MEAN, 7, 0.5), "\u5168\u90e8\u53c2\u2026")
})

test("labels: the band labels and the difference plot use it, Latin labels beside it stay as they are", () => {
    const fitted = fitBandLabels([MEAN], [80], 14, { minFont: 12, fallbackLines: 3 })
    assert.ok(fitted.labels[0].lines.length > 1)
    assert.equal(fitted.labels[0].truncated, false)
    for (const line of fitted.labels[0].lines) assert.ok(labelChars(line, 0.62) * 0.62 * fitted.font <= 80 + 1e-6, line)
    const cut = fitBandLabels([MEAN + MEAN], [40], 12, { minFont: 12 })
    assert.equal(cut.labels[0].truncated, true)
    assert.ok(cut.labels[0].lines.length <= 2 && cut.labels[0].lines.every((line) => labelChars(line, 0.62) * 0.62 * 12 <= 40 + 1e-6))
    // after the full-width colon, as the Latin labels break after theirs
    assert.deepEqual(dotPlotLabelLines([LONG], 12), [["\u6bd4\u8f83\u6761\u4ef6\uff1a", "\u91cd\u590d \u2212 \u65b0"]])
    assert.deepEqual(dotPlotLabelLines([LONG, "Tool \u2212 mixed"], 12)[1], ["Tool \u2212 mixed"])
})

test("labels: the figures measure and wrap through the helper", () => {
    const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), "src", "components", "presenter", file), "utf8")
    assert.match(read("ConditionsPlot.tsx"), /if \(hasCjk\(text\)\) return wrapCjkLabel\(text, maxChars, REFERENCE_CHAR_EM\)/)
    assert.match(read("PairedLinesPlot.tsx"), /if \(hasCjk\(label\)\) return wrapCjkLabel\(/)
    assert.match(read("Subgroups.tsx"), /if \(hasCjk\(text\)\) return halveCjkLabel\(text, NAME_CHAR_EM\)/)
})

test("globals.css: letter-spacing and italics are reset under the Chinese and Japanese script only", () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), "src/app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
    const blocks = Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g), (match) => ({ selectors: match[1].split(",").map((part) => part.trim()), body: match[2] }))
    const resets = blocks.filter(({ selectors, body }) => /font-style: normal/.test(body) || (/letter-spacing: normal/.test(body) && selectors.some((selector) => selector.includes("uppercase"))))
    assert.equal(resets.length, 2)
    for (const { selectors } of resets) for (const selector of selectors) assert.match(selector, /^\[data-script="(hans|jpan)"\] /, selector)
    // code fields and the words of a running task keep their spacing
    const labels = resets.find(({ body }) => /letter-spacing/.test(body))!
    for (const selector of labels.selectors) assert.ok(selector.includes(":not(input)") && selector.includes(":not(.task-stimulus-colors *)"), selector)
})
