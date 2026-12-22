import assert from "node:assert/strict"
import test from "node:test"

import { loadMerged, localesWithMessages } from "./helpers/messages"

// v0.23.0: a guard against a text landing in the wrong field of the task
// catalogue. When the wordings of a review were written into the French and
// Italian files, a script filled the name, the short description and the
// phone hint of five tasks with one and the same sentence; no test saw it
// (every key existed, every placeholder matched, nothing overflowed) and the
// rankings page listed a phone hint as a task name. In every language, as the
// app loads it (the file over English): the three short fields of a task are
// three different texts, and a task name stays short enough for a list.

const FIELDS = ["displayName", "description", "mobileTouchHint"] as const
const LONGEST_NAME = 80

test("task catalogue: name, short description and phone hint of a task are different texts in every language", () => {
    for (const locale of localesWithMessages()) {
        const meta = (loadMerged(locale) as { tasks: { meta: Record<string, Record<string, unknown>> } }).tasks.meta
        assert.ok(Object.keys(meta).length >= 88, `${locale}: the task catalogue is there`)
        for (const [taskName, fields] of Object.entries(meta)) {
            const texts = FIELDS.map((field) => [field, fields[field]] as const).filter((entry): entry is readonly [(typeof FIELDS)[number], string] => typeof entry[1] === "string")
            for (let left = 0; left < texts.length; left += 1) {
                for (let right = left + 1; right < texts.length; right += 1) {
                    assert.notEqual(texts[left][1], texts[right][1], `${locale}/${taskName}: ${texts[left][0]} and ${texts[right][0]} hold the same text`)
                }
            }
            const name = fields.displayName
            assert.equal(typeof name, "string", `${locale}/${taskName}: a task has a name`)
            assert.ok((name as string).length <= LONGEST_NAME, `${locale}/${taskName}: the name has ${(name as string).length} characters, a sentence is no task name`)
        }
    }
})
