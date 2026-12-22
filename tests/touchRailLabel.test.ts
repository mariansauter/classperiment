import assert from "node:assert/strict"
import test from "node:test"

import en from "../messages/en.json"
import de from "../messages/de.json"
import {
    RAIL_LABEL_MIN_REM,
    RAIL_LABEL_WIDTH_FACTOR,
    RAIL_SCRIPT_EM,
    getLongestWordLength,
    getLongestWordWidth,
    getRailLabelFitSize,
    getRailLabelFontSize,
    getSharedFitLabel,
    getWordWidth,
    graphemesOf,
    railScriptOf
} from "../src/lib/touchRailLabel"

// The touch rails of shared-pad tasks are minmax(88px, 11vw) wide with
// px-1.5 and a 1px border below lg. Content widths of the label box:
// 740x360 and 667x375 phones (88 px rail) and the 844x390 phone (93 px).
const RAIL_CONTENT_WIDTHS = [88 - 12 - 2, 93 - 12 - 2]
// semibold UI font, measured: "Verschieden" is 117 px wide at 20 px
// (0.53 em per character); 0.55 adds a margin for wider letters
const EM_PER_CHAR = 0.55

function railLabels(messages: unknown): string[] {
    const labels: string[] = []
    const meta = (messages as { tasks: { meta: Record<string, { responseButtons?: Record<string, { label: string }> }> } }).tasks.meta
    for (const entry of Object.values(meta)) {
        for (const button of Object.values(entry.responseButtons ?? {})) labels.push(button.label)
    }
    return labels
}

function renderedFontPx(label: string, contentWidth: number, capPx: number) {
    const fitPx = (RAIL_LABEL_WIDTH_FACTOR / Math.max(getLongestWordLength(label), 1)) * contentWidth / 100
    return Math.min(capPx, Math.max(RAIL_LABEL_MIN_REM * 16, fitPx))
}

test("longest word splits on spaces and the slash of two-rule labels", () => {
    assert.equal(getLongestWordLength("Verschieden"), 11)
    assert.equal(getLongestWordLength("Konsonant / Gerade"), 9)
    assert.equal(getLongestWordLength("Vowel/Odd"), 5)
    assert.equal(getLongestWordLength("2"), 1)
    assert.equal(getLongestWordLength(""), 0)
})

test("the font size is a clamp between the floor, the rail-relative fit and the cap", () => {
    assert.equal(getRailLabelFitSize("Verschieden"), "15.45cqw")
    assert.equal(getRailLabelFitSize(""), "170.00cqw")
    assert.equal(getRailLabelFontSize("Links", "var(--rail-label-max)"), "clamp(0.75rem, 34.00cqw, var(--rail-label-max))")
})

test("every rail label's longest word fits the narrowest phone rails on one line, EN and DE", () => {
    const labels = [...railLabels(en), ...railLabels(de)]
    assert.ok(labels.includes("Verschieden"), "the German label from the QA finding is covered")
    for (const label of labels) {
        for (const contentWidth of RAIL_CONTENT_WIDTHS) {
            // the md cap (20 px) is the larger one, so it is the harder case
            const fontPx = renderedFontPx(label, contentWidth, 20)
            const wordPx = getLongestWordLength(label) * EM_PER_CHAR * fontPx
            assert.ok(wordPx <= contentWidth, `${label}: ${wordPx.toFixed(1)} px in ${contentWidth} px`)
        }
    }
})

test("short labels keep their former size on landscape phones", () => {
    for (const label of ["Links", "Rechts", "Left", "Right", "Gleich", "Same"]) {
        assert.equal(renderedFontPx(label, 93 - 12 - 2, 20), 20, label)
    }
})

test("both rails of a task are sized from the label with the longest word", () => {
    assert.equal(getSharedFitLabel(["Verschieden", "Gleich"]), "Verschieden")
    assert.equal(getSharedFitLabel(["Same", "Different"]), "Different")
    assert.equal(getSharedFitLabel(["Left", "Left"]), "Left")
    assert.equal(getSharedFitLabel([]), "")
    // one shared size for the pair
    const fit = getSharedFitLabel(["Gleich", "Verschieden"])
    assert.equal(getRailLabelFontSize(fit, "1rem"), getRailLabelFontSize("Verschieden", "1rem"))
})

// v0.22.0 (Batch 7, module D): graphemes and per-script widths. The legacy
// formula (UTF-16 length of the longest word) is pinned for every string of
// the en and de messages, so Latin rail labels keep their exact CSS.
function legacyLongestWordLength(label: string): number {
    return label.split(/[\s/]+/).reduce((longest, word) => Math.max(longest, word.length), 0)
}
function legacyFitSize(label: string): string {
    return `${(RAIL_LABEL_WIDTH_FACTOR / Math.max(legacyLongestWordLength(label), 1)).toFixed(2)}cqw`
}
function allStrings(value: unknown, out: string[] = []): string[] {
    if (typeof value === "string") out.push(value)
    else if (value && typeof value === "object") for (const child of Object.values(value)) allStrings(child, out)
    return out
}

test("Latin labels: the same longest word, fit size and shared label as before, for every en and de message", () => {
    const strings = [...allStrings(en), ...allStrings(de)]
    assert.ok(strings.length > 5000, String(strings.length))
    for (const text of strings) {
        assert.equal(getRailLabelFitSize(text), legacyFitSize(text), text)
        assert.equal(getLongestWordLength(text), legacyLongestWordLength(text), text)
        assert.equal(getLongestWordWidth(text), legacyLongestWordLength(text), text)
    }
    for (const messages of [en, de]) {
        const meta = (messages as { tasks: { meta: Record<string, { responseButtons?: Record<string, { label: string }> }> } }).tasks.meta
        for (const entry of Object.values(meta)) {
            const labels = Object.values(entry.responseButtons ?? {}).map((button) => button.label)
            const legacyShared = labels.reduce((longest, label) => legacyLongestWordLength(label) > legacyLongestWordLength(longest) ? label : longest, "")
            assert.equal(getSharedFitLabel(labels), legacyShared, labels.join(" | "))
        }
    }
})

test("graphemes: a Devanagari or Bengali cluster counts once, an accent written as a combining mark too", () => {
    assert.deepEqual(graphemesOf("क्षि"), ["क्षि"])
    assert.equal(getLongestWordLength("समान"), 3)
    assert.equal(getLongestWordLength("ব্যঞ্জনবর্ণ"), 5)
    assert.equal(getLongestWordLength("Cafe\u0301"), 4)
    assert.equal(railScriptOf("Ж"), "cyrl")
    assert.equal(railScriptOf("क्षि"), "deva")
    assert.equal(railScriptOf("ভি"), "beng")
    assert.equal(railScriptOf("相"), "hans")
    assert.equal(railScriptOf("ß"), "latn")
    assert.equal(railScriptOf("7"), "latn")
})

test("per-script widths relative to Latin's 0.53 em", () => {
    assert.deepEqual(RAIL_SCRIPT_EM, { latn: 0.53, cyrl: 0.56, hans: 1.0, deva: 0.8, beng: 1.0 })
    assert.equal(getWordWidth("Verschieden"), 11)
    assert.ok(Math.abs(getWordWidth("Одинаковые") - (10 * 0.56) / 0.53) < 1e-9)
    assert.ok(Math.abs(getWordWidth("समान") - (3 * 0.8) / 0.53) < 1e-9)
    assert.ok(Math.abs(getWordWidth("不一致") - 3 / 0.53) < 1e-9)
    // Latin letters inside another script's word keep their Latin width
    assert.ok(Math.abs(getWordWidth("ABв") - (2 + 0.56 / 0.53)) < 1e-9)
    assert.equal(getRailLabelFitSize("Одинаковые"), "16.09cqw")
    assert.equal(getRailLabelFitSize("不一致"), "30.03cqw")
    assert.equal(getRailLabelFitSize("समान"), "37.54cqw")
    assert.equal(getRailLabelFitSize("ব্যঞ্জনবর্ণ"), "18.02cqw")
})

test("a Chinese label is one run (no word splitting); the slash of two-rule labels still splits", () => {
    assert.equal(getLongestWordLength("元音或奇数"), 5)
    assert.equal(getLongestWordLength("元音 / 奇数"), 2)
    assert.equal(getSharedFitLabel(["相同", "不一致"]), "不一致")
    // the Cyrillic label is wider than a Latin one with the same letter count
    assert.equal(getSharedFitLabel(["Одинаковые", "Verschiede"]), "Одинаковые")
})

test("labels in other scripts fit the narrowest phone rail at the measured widths", () => {
    // em per grapheme measured at weight 600 (canvas measureText, Windows system fonts;
    // the widest word of each sample, see the module D report)
    const measured: Array<[string, number]> = [
        ["Одинаковые", 0.6], ["Зеркально", 0.557], ["不一致", 1], ["镜像", 1],
        ["समान", 0.838], ["व्यंजन", 0.845], ["ব্যঞ্জনবর্ণ", 0.86], ["আয়না", 1.038]
    ]
    for (const [label, em] of measured) {
        for (const contentWidth of RAIL_CONTENT_WIDTHS) {
            const fitPx = (RAIL_LABEL_WIDTH_FACTOR / Math.max(getLongestWordWidth(label), 1)) * contentWidth / 100
            const fontPx = Math.min(20, Math.max(RAIL_LABEL_MIN_REM * 16, fitPx))
            const wordPx = getLongestWordLength(label) * em * fontPx
            assert.ok(wordPx <= contentWidth, `${label}: ${wordPx.toFixed(1)} px in ${contentWidth} px`)
        }
    }
})
