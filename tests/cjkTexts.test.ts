import assert from "node:assert/strict"
import { test } from "node:test"
import { taskMetaDescription } from "../src/lib/seo"
import { normalizeSearchValue, previewParagraph } from "../src/lib/tasks/libraryView"

// "First sentence", "second sentence"
const ONE = "\u7b2c\u4e00\u53e5"
const TWO = "\u7b2c\u4e8c\u53e5"
const STOP = "\u3002"

test("create page: the paragraph ends its sentences in the script of the text", () => {
    assert.equal(previewParagraph({ description: ONE + STOP, principle: TWO + STOP }), ONE + STOP + TWO + STOP)
    assert.equal(previewParagraph({ description: ONE, principle: "" }), ONE + STOP)
    for (const mark of ["\uff01", "\uff1f", "\uff1a", "\uff09", "\u3002\u201d", "\u3002\u300d"]) assert.equal(previewParagraph({ description: ONE + mark, principle: "" }), ONE + mark)
    // Latin and Greek as before
    assert.equal(previewParagraph({ description: "One", principle: "Two." }), "One. Two.")
    assert.equal(previewParagraph({ description: "One?", principle: "Two" }), "One? Two")
    assert.equal(previewParagraph({ description: "\u201eEins\u201c", principle: "" }), "\u201eEins\u201c.")
    assert.equal(previewParagraph({ description: "\u0388\u03bd\u03b1", principle: "" }), "\u0388\u03bd\u03b1.")
})

test("search: full-width Latin letters, \u0142 and \u0131 are found, other letters as before", () => {
    assert.equal(normalizeSearchValue("\uff33\uff54\uff52\uff4f\uff4f\uff50"), "stroop")
    assert.equal(normalizeSearchValue("\u0141\u00f3d\u017a"), "lodz")
    assert.equal(normalizeSearchValue("I\u015eIK \u0131\u015f\u0131k \u0130zmir"), "isik isik izmir")
    assert.equal(normalizeSearchValue("W\u00f6rter, Gr\u00f6\u00dfe"), "worter grosse")
    assert.equal(normalizeSearchValue("M\u00e9moire (N-Back)"), "memoire n back")
    assert.equal(normalizeSearchValue("\u039c\u03bd\u03ae\u03bc\u03b7"), "\u03bc\u03bd\u03b7\u03bc\u03b7")
})

test("task description: Chinese and Japanese sentences are taken one by one and joined without a space", () => {
    const parts = { displayName: "N", short: "S", studentAction: ONE + STOP + TWO + STOP, principle: ONE + "\uff01" }
    assert.equal(taskMetaDescription(parts), ONE + STOP + TWO + STOP + ONE + "\uff01")
    assert.equal(taskMetaDescription(parts, 9), ONE + STOP + TWO + STOP)
    assert.equal(taskMetaDescription(parts, 5), ONE + STOP)
    // a closing quotation mark stays with its sentence
    assert.equal(taskMetaDescription({ ...parts, studentAction: `\u201c${ONE}${STOP}\u201d${TWO}${STOP}`, principle: "" }, 7), `\u201c${ONE}${STOP}\u201d`)
    assert.equal(taskMetaDescription({ displayName: "N", short: "S", studentAction: "One. Two!  Three", principle: "Four?" }), "One. Two! Three Four?")
})
