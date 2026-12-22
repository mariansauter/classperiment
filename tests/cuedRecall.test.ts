import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    CUED_ANSWER_CODES,
    CUED_CODE_PRECEDENCE,
    CUED_DEFAULT_ARM_MS,
    CUED_DEFAULT_FUZZY_MIN_LENGTH,
    CUED_DEFAULT_MAX_CHARS,
    CUED_FIELD_INITIAL,
    CUED_QUESTION_CODES,
    checkCuedEntry,
    cuedFieldStep,
    cuedLimitRemainder,
    isCuedArmed,
    isCuedCorrect,
    isCuedLimitReached,
    scoreCuedAnswer,
    type CuedAnswerKey,
    type CuedFieldEvent,
    type CuedFieldSettings,
    type CuedFieldState,
    type CuedFieldStep,
    type CuedRecallRecord
} from "../src/lib/tasks/cuedRecallLogic"

// --- the material of the two consumers (specs/entry_43.md, entry_44.md) ---

// entry 43, pai-de-1 at pairRotation 1: S1 = L1K (cue-w1 in list 1), S2 = L2Ü
// (cue-w1, then cue-w2), S3 = L2K (cue-w2 in list 2), S4 = L1Ü; practice Wal-Hocker, Lama-Kelle
const PAI_SHOWN: readonly string[] = [
    "Zebra", "Schere", "Fuchs", "Waffel", "Ziege", "Brille", "Biber", "Pfanne", "Frosch", "Schwamm",
    "Kamel", "Schal", "Ampel", "Igel", "Fernrohr", "Stempel", "Dachs", "Ballon", "Gurke", "Pinguin", "Brezel", "Zitrone", "Delfin", "Hantel", "Tablett",
    "Pyramide", "Murmel", "Vulkan", "Magnet", "Oase", "Karton", "Kaktus", "Zwiebel", "Tanne", "Fackel",
    "Ritter", "Kutsche", "Treppe", "Zauberer", "Globus", "Schaufel", "Matrose", "Teekanne", "Rucksack", "Zirkus", "Puppe", "Sanduhr", "Schnecke", "Paddel", "Weste",
    "Wal", "Hocker", "Lama", "Kelle"
]
// the question about "Igel" in the block "second list" (L2Ü): the target is
// the list-2 word, the competitor the list-1 word
const IGEL_LIST2: CuedAnswerKey = { target: "Stempel", competitor: "Fernrohr", shown: PAI_SHOWN }
// the same unit asked for list 1 (L1Ü, another rotation)
const IGEL_LIST1: CuedAnswerKey = { target: "Fernrohr", competitor: "Stempel", shown: PAI_SHOWN }
// "Ritter" in the block "first list" (L1Ü at rotation 1)
const RITTER_LIST1: CuedAnswerKey = { target: "Kutsche", competitor: "Treppe", shown: PAI_SHOWN }

// entry 44, rif-de-1: the 24 words with their accepted variants, and the practice words
const RIF_WORDS: ReadonlyArray<readonly string[]> = [
    ["Pfirsich", "Pfirsiche"], ["Ananas", "Ananasse"], ["Mango", "Mangos"], ["Himbeere", "Himbeeren"],
    ["Spatz", "Spatzen"], ["Rabe", "Raben"], ["Meise", "Meisen"], ["Taube", "Tauben"],
    ["Birke", "Birken"], ["Pappel", "Pappeln"], ["Ahorn", "Ahorne"], ["Kastanie", "Kastanien"],
    ["Basketball"], ["Reiten"], ["Turnen"], ["Handball"],
    ["Knie"], ["Hals", "Hälse"], ["Nase", "Nasen"], ["Zehe", "Zeh", "Zehen"],
    ["Karpfen"], ["Hering", "Heringe"], ["Forelle", "Forellen"], ["Sardine", "Sardinen"],
    ["Hagel"], ["Sturm", "Stürme"]
]
const RIF_SHOWN = RIF_WORDS.map((forms) => forms[0])
function rifKey(word: string, stem: string): CuedAnswerKey {
    const forms = RIF_WORDS.find((entry) => entry[0] === word)
    assert.ok(forms, word)
    return { target: forms[0], variants: forms.slice(1), stem, shown: RIF_SHOWN }
}

// a record as the field reports it
function answer(text: string, how: CuedRecallRecord["how"] = "enter", remainder = false): CuedRecallRecord {
    return { text, rtMs: 1000, how, remainder, discarded: 0 }
}

// --- the field's state ---

const SETTINGS_44: CuedFieldSettings = { armMs: 250, emptySubmit: "end", maxChars: 40 }
const SETTINGS_43: CuedFieldSettings = { armMs: 250, emptySubmit: "prompt", maxChars: 40 }

function run(events: readonly CuedFieldEvent[], settings: CuedFieldSettings, from: CuedFieldState = CUED_FIELD_INITIAL) {
    let state = from
    const steps: CuedFieldStep[] = []
    for (const event of events) {
        const step = cuedFieldStep(state, event, settings)
        steps.push(step)
        state = step.state
    }
    return { state, outcomes: steps.map((step) => step.outcome), records: steps.flatMap((step) => (step.record ? [step.record] : [])) }
}

const open = (onsetTs: number, limitMs: number): CuedFieldEvent => ({ type: "open", onsetTs, limitMs })
const type = (value: string): CuedFieldEvent => ({ type: "input", value })
const enter = (stamp: number): CuedFieldEvent => ({ type: "submit", how: "enter", stamp })
const next = (stamp: number): CuedFieldEvent => ({ type: "submit", how: "button", stamp })
const dontKnow = (stamp: number): CuedFieldEvent => ({ type: "submit", how: "dontKnow", stamp })
const LIMIT: CuedFieldEvent = { type: "limit" }
const CLOSE: CuedFieldEvent = { type: "close" }

test("the code set, its order and the defaults", () => {
    assert.deepEqual([...CUED_ANSWER_CODES], ["c", "f", "o", "w", "u", "n", "t"])
    assert.deepEqual([...CUED_QUESTION_CODES], ["c", "f", "o", "w", "u", "n", "t", "h"], "h is the runner's")
    assert.deepEqual([...CUED_CODE_PRECEDENCE], ["c", "f", "o", "w", "u"])
    assert.equal(CUED_DEFAULT_ARM_MS, 250)
    assert.equal(CUED_DEFAULT_MAX_CHARS, 40)
    assert.equal(CUED_DEFAULT_FUZZY_MIN_LENGTH, 5)
    assert.deepEqual(CUED_FIELD_INITIAL, { open: false, onsetTs: null, limitMs: 0, value: "", problem: null, discarded: 0 })
    assert.ok(Object.isFrozen(CUED_FIELD_INITIAL) && Object.isFrozen(CUED_ANSWER_CODES))
})

test("isCuedCorrect: the headline counts c and f, the exact-only reading c alone", () => {
    for (const code of CUED_QUESTION_CODES) {
        assert.equal(isCuedCorrect(code), code === "c" || code === "f", code)
        assert.equal(isCuedCorrect(code, true), code === "c", `${code} exact only`)
    }
})

test("the one-word rule: checkCuedEntry is checkEntry without duplicates (empty, several words, more than maxChars)", () => {
    assert.deepEqual(checkCuedEntry("  Pfirsich! "), { ok: true, normalized: "pfirsich" })
    assert.deepEqual(checkCuedEntry("Hälse"), { ok: true, normalized: "haelse" })
    for (const empty of ["", "   ", "!!!", "„“"]) assert.deepEqual(checkCuedEntry(empty), { ok: false, problem: "empty" }, JSON.stringify(empty))
    assert.deepEqual(checkCuedEntry("Pfirsich Ananas"), { ok: false, problem: "severalWords" })
    assert.deepEqual(checkCuedEntry("Pfirsich\tAnanas"), { ok: false, problem: "severalWords" })
    assert.deepEqual(checkCuedEntry("x".repeat(40)), { ok: true, normalized: "x".repeat(40) })
    assert.deepEqual(checkCuedEntry("x".repeat(41)), { ok: false, problem: "tooLong" })
    assert.deepEqual(checkCuedEntry("Ananas", 5), { ok: false, problem: "tooLong" }, "maxChars is the caller's")
    assert.deepEqual(checkCuedEntry("Mango", 5), { ok: true, normalized: "mango" })
})

test("the arm time and the limit count from the onset", () => {
    assert.equal(isCuedArmed(1000, 1249.9, 250), false)
    assert.equal(isCuedArmed(1000, 1250, 250), true)
    assert.equal(isCuedArmed(1000, 990, 250), false, "a stamp before the onset")
    assert.equal(isCuedArmed(1000, Number.NaN, 250), false)
    assert.equal(isCuedArmed(1000, 1000, 0), true)
    assert.equal(isCuedLimitReached(1000, 7999.9, 7000), false)
    assert.equal(isCuedLimitReached(1000, 8000, 7000), true)
    assert.equal(isCuedLimitReached(1000, 13000, 12000), true)
    for (const invalid of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) assert.equal(isCuedLimitReached(1000, 1e9, invalid), false, `no limit: ${invalid}`)
})

test("a remainder at the limit: text that is not one word of at most maxChars, never an empty field", () => {
    assert.equal(cuedLimitRemainder("Pfirsich Ananas"), true)
    assert.equal(cuedLimitRemainder("x".repeat(41)), true)
    assert.equal(cuedLimitRemainder("Pfirsich"), false)
    assert.equal(cuedLimitRemainder(""), false)
    assert.equal(cuedLimitRemainder("  "), false)
    assert.equal(cuedLimitRemainder("!!!"), false, "nothing left after normalising: empty, no remainder")
    assert.equal(cuedLimitRemainder("Ananas", 5), true)
})

test("the gap: the closed field stays empty and counts every input event for the next question's record", () => {
    // the start button mounted the field; the 400-ms gap before question 1
    const before = run([type("P"), type("Pf"), type("Pfi")], SETTINGS_44)
    assert.deepEqual(before.outcomes, ["discarded", "discarded", "discarded"])
    assert.equal(before.state.value, "", "nothing stands in the field at the onset")
    assert.equal(before.state.discarded, 3)
    const question = run([open(5000, 7000), type("A"), type("Ah"), enter(6000), type("x"), type("xy")], SETTINGS_44, before.state)
    assert.deepEqual(question.outcomes, ["opened", "typed", "typed", "ended", "discarded", "discarded"])
    assert.equal(question.records.length, 1)
    assert.equal(question.records[0].discarded, 3, "the gap before this question")
    assert.equal(question.state.discarded, 2, "typed after the end: counted for the next record")
    assert.equal(question.state.value, "")
    const second = run([open(9000, 7000), type("Spatz"), next(10000)], SETTINGS_44, question.state)
    assert.equal(second.records[0].discarded, 2)
    assert.equal(second.state.discarded, 0)
})

test("the gap: open() clears the field and the status line; close() ends a question without a record and keeps the count", () => {
    const typed = run([type("a"), open(1000, 8000), type("Hag"), next(1300)], SETTINGS_43)
    assert.equal(typed.state.problem, null, "one word: no status line")
    const shown = run([open(1000, 8000), type("Hagel Sturm"), enter(2000)], SETTINGS_43, CUED_FIELD_INITIAL)
    assert.equal(shown.state.problem, "severalWords")
    const reopened = run([open(5000, 8000)], SETTINGS_43, shown.state)
    assert.equal(reopened.state.value, "")
    assert.equal(reopened.state.problem, null)
    assert.equal(reopened.state.onsetTs, 5000)
    // a hidden page during a question: the runner closes the field (its "h")
    const hidden = run([type("q"), open(1000, 8000), type("Sturm"), CLOSE, LIMIT, enter(5000), type("z")], SETTINGS_44)
    assert.deepEqual(hidden.outcomes, ["discarded", "opened", "typed", "closed", "ignored", "ignored", "discarded"])
    assert.equal(hidden.records.length, 0, "no record for a closed question")
    assert.equal(hidden.state.discarded, 2, "the count carries on to the next record")
    assert.equal(hidden.state.value, "")
    // the field leaves the page (its phase ends): the same, and the count starts again
    const detached = run([open(9000, 8000), type("Hagel"), { type: "detach" }, LIMIT], SETTINGS_44, hidden.state)
    assert.deepEqual(detached.outcomes, ["opened", "typed", "closed", "ignored"])
    assert.equal(detached.records.length, 0)
    assert.equal(detached.state.discarded, 0)
    const nextPhase = run([type("x"), open(20000, 7000), type("Rabe"), enter(21000)], SETTINGS_44, detached.state)
    assert.equal(nextPhase.records[0].discarded, 1, "the next phase counts from its own field")
})

test("the arm time: Enter, Next and Don't know count only from armMs after the onset", () => {
    for (const press of [enter, next, dontKnow]) {
        const early = run([open(1000, 7000), type("Pfirsich"), press(1249)], SETTINGS_44)
        assert.deepEqual(early.outcomes, ["opened", "typed", "early"], "an early press changes nothing")
        assert.equal(early.state.open, true)
        assert.equal(early.state.value, "Pfirsich")
        const armed = run([press(1250)], SETTINGS_44, early.state)
        assert.equal(armed.records.length, 1)
        assert.equal(armed.records[0].rtMs, 250)
    }
    const custom = run([open(0, 12000), type("Hocker"), enter(399)], { ...SETTINGS_43, armMs: 400 })
    assert.deepEqual(custom.outcomes, ["opened", "typed", "early"])
})

test("one word ends the question with its time; several words or too many characters show the status line and the question goes on", () => {
    const one = run([open(1000, 7000), type("Pfirsich"), enter(3400.5)], SETTINGS_44)
    assert.deepEqual(one.records, [{ text: "Pfirsich", rtMs: 2400.5, how: "enter", remainder: false, discarded: 0 }])
    assert.equal(one.state.open, false)
    const several = run([open(1000, 7000), type("Pfirsich Ananas"), enter(2000)], SETTINGS_44)
    assert.deepEqual(several.outcomes, ["opened", "typed", "problem"])
    assert.equal(several.state.problem, "severalWords")
    assert.equal(several.state.open, true, "the question goes on")
    const fixed = run([type("Pfirsich"), next(2500)], SETTINGS_44, several.state)
    assert.deepEqual(fixed.outcomes, ["typed", "ended"])
    assert.equal(fixed.records[0].how, "button")
    assert.equal(fixed.records[0].text, "Pfirsich")
    const long = run([open(0, 12000), type("y".repeat(41)), next(500)], SETTINGS_43)
    assert.equal(long.state.problem, "tooLong")
    assert.equal(run([type("y".repeat(40))], SETTINGS_43, long.state).state.problem, null, "typing clears the line")
})

test("an empty submit: \"end\" ends the question as no answer (44), \"prompt\" asks for a word (43)", () => {
    const ended = run([open(1000, 7000), next(1500)], SETTINGS_44)
    assert.deepEqual(ended.records, [{ text: "", rtMs: 500, how: "button", remainder: false, discarded: 0 }])
    assert.equal(scoreCuedAnswer(ended.records[0], rifKey("Pfirsich", "P")), "n")
    const blank = run([open(1000, 7000), type("   "), enter(1600)], SETTINGS_44)
    assert.equal(blank.records[0].text, "   ", "the text as typed")
    assert.equal(scoreCuedAnswer(blank.records[0], rifKey("Pfirsich", "P")), "n")
    const prompted = run([open(1000, 12000), enter(1500)], SETTINGS_43)
    assert.deepEqual(prompted.outcomes, ["opened", "problem"])
    assert.equal(prompted.state.problem, "empty")
    assert.equal(prompted.state.open, true)
    assert.equal(prompted.records.length, 0)
})

test("Don't know ends the question at once, whatever the field holds", () => {
    const step = run([open(1000, 12000), type("Stem"), dontKnow(4000)], SETTINGS_43)
    assert.deepEqual(step.records, [{ text: "Stem", rtMs: 3000, how: "dontKnow", remainder: false, discarded: 0 }])
    assert.equal(scoreCuedAnswer(step.records[0], IGEL_LIST2), "n")
    const several = run([open(0, 12000), type("Stempel Fernrohr"), dontKnow(600)], SETTINGS_43)
    assert.equal(several.records[0].how, "dontKnow", "no one-word rule for Don't know")
})

test("the limit takes exactly one word; several words or too many characters are a remainder; an empty field is no word", () => {
    const one = run([open(1000, 7000), type("Pfirsich"), LIMIT], SETTINGS_44)
    assert.deepEqual(one.records, [{ text: "Pfirsich", rtMs: 7000, how: "limit", remainder: false, discarded: 0 }])
    assert.equal(scoreCuedAnswer(one.records[0], rifKey("Pfirsich", "P")), "c", "a typed word is taken at the limit")
    const several = run([open(1000, 7000), type("Pfirsich Ananas"), enter(3000), LIMIT], SETTINGS_44)
    assert.deepEqual(several.outcomes, ["opened", "typed", "problem", "ended"])
    assert.deepEqual(several.records, [{ text: "Pfirsich Ananas", rtMs: 7000, how: "limit", remainder: true, discarded: 0 }])
    assert.equal(scoreCuedAnswer(several.records[0], rifKey("Pfirsich", "P")), "t")
    const long = run([open(0, 8000), type("z".repeat(41)), LIMIT], SETTINGS_44)
    assert.equal(long.records[0].remainder, true)
    const empty = run([open(0, 12000), LIMIT], SETTINGS_43)
    assert.deepEqual(empty.records, [{ text: "", rtMs: 12000, how: "limit", remainder: false, discarded: 0 }])
    assert.equal(scoreCuedAnswer(empty.records[0], IGEL_LIST2), "t")
})

test("a submit stamped at or after the limit is the limit", () => {
    const late = run([open(1000, 7000), type("Pfirsich"), enter(8000)], SETTINGS_44)
    assert.deepEqual(late.records, [{ text: "Pfirsich", rtMs: 7000, how: "limit", remainder: false, discarded: 0 }])
    const lateDontKnow = run([open(0, 12000), type("Stempel"), dontKnow(12000.5)], SETTINGS_43)
    assert.equal(lateDontKnow.records[0].how, "limit", "the limit came first")
    const lateEmpty = run([open(0, 12000), next(12001)], SETTINGS_43)
    assert.equal(lateEmpty.records[0].how, "limit")
    assert.equal(scoreCuedAnswer(lateEmpty.records[0], IGEL_LIST2), "t")
    const justBefore = run([open(0, 12000), type("Stempel"), enter(11999.9)], SETTINGS_43)
    assert.equal(justBefore.records[0].how, "enter")
})

test("one record per question: after its end the field ignores submits and the limit until the next open()", () => {
    const flow = run([open(0, 7000), type("Rabe"), enter(900), enter(1000), next(1100), dontKnow(1200), LIMIT, open(3000, 7000), type("Taube"), LIMIT, LIMIT], SETTINGS_44)
    assert.deepEqual(flow.outcomes, ["opened", "typed", "ended", "ignored", "ignored", "ignored", "ignored", "opened", "typed", "ended", "ignored"])
    assert.deepEqual(flow.records.map((record) => [record.text, record.how]), [["Rabe", "enter"], ["Taube", "limit"]])
    assert.deepEqual(run([enter(10), LIMIT], SETTINGS_44).outcomes, ["ignored", "ignored"], "nothing before the first open()")
})

test("a new open() during a running question replaces it without a record", () => {
    const flow = run([open(0, 7000), type("Rabe"), open(2000, 8000), enter(2100), type("Meise"), enter(2400)], SETTINGS_44)
    assert.deepEqual(flow.outcomes, ["opened", "typed", "opened", "early", "typed", "ended"])
    assert.deepEqual(flow.records, [{ text: "Meise", rtMs: 400, how: "enter", remainder: false, discarded: 0 }])
})

test("the step never mutates its input", () => {
    const frozen = Object.freeze({ ...CUED_FIELD_INITIAL, open: true, onsetTs: 0, limitMs: 7000, value: "Hagel" })
    for (const event of [type("x"), enter(500), LIMIT, CLOSE, { type: "detach" } as CuedFieldEvent, open(1, 2)]) {
        const step = cuedFieldStep(frozen, event, SETTINGS_44)
        assert.notEqual(step.state, frozen)
    }
    assert.equal(frozen.value, "Hagel")
})

test("the scorer with entry 43's examples (Igel in the second-list block: Stempel)", () => {
    for (const text of ["Stempel", "stempel", "STEMPEL.", "Stempel "]) assert.equal(scoreCuedAnswer(answer(text), IGEL_LIST2), "c", text)
    assert.equal(scoreCuedAnswer(answer("Stempl"), IGEL_LIST2), "f")
    assert.equal(scoreCuedAnswer(answer("Fernrohr"), IGEL_LIST2), "o", "the other list's word")
    assert.equal(scoreCuedAnswer(answer("Fernrhr"), IGEL_LIST2), "o", "a typo of the other list's word")
    assert.equal(scoreCuedAnswer(answer("Stempel"), IGEL_LIST1), "o", "the list-2 word asked for list 1")
    assert.equal(scoreCuedAnswer(answer("Ballon"), IGEL_LIST2), "w", "another word shown in the run")
    assert.equal(scoreCuedAnswer(answer("Igel"), IGEL_LIST2), "w", "a cue is a shown word too")
    assert.equal(scoreCuedAnswer(answer("Hocker"), IGEL_LIST2), "w", "and so is a practice word")
    assert.equal(scoreCuedAnswer(answer("Kutschen"), RITTER_LIST1), "f", "a plural with one letter more")
    assert.equal(scoreCuedAnswer(answer("Sanduhren"), { target: "Sanduhr", competitor: "Puppe", shown: PAI_SHOWN }), "u", "two letters more")
    assert.equal(scoreCuedAnswer(answer("Rucksäcke"), { target: "Rucksack", competitor: "Teekanne", shown: PAI_SHOWN }), "u", "an umlaut plural")
    assert.equal(scoreCuedAnswer(answer("Laterne"), IGEL_LIST2), "u", "a word nobody showed")
    assert.equal(scoreCuedAnswer(answer("Stempel", "dontKnow"), IGEL_LIST2), "n")
    assert.equal(scoreCuedAnswer(answer("", "limit"), IGEL_LIST2), "t", "empty at the limit (43's former n)")
    assert.equal(scoreCuedAnswer(answer("Stempel", "limit"), IGEL_LIST2), "c", "one word at the limit is scored")
    assert.equal(scoreCuedAnswer(answer("Stempel Fernrohr", "limit", true), IGEL_LIST2), "t", "two words at the limit: a remainder")
    // a typo with two candidates (an artificial list; the pools have no two words one edit apart)
    assert.equal(scoreCuedAnswer(answer("Kantel"), { target: "Hantel", shown: ["Mantel", "Zebra"] }), "u")
    assert.equal(scoreCuedAnswer(answer("Kantel"), { target: "Hantel", shown: ["Zebra"] }), "f")
})

test("the scorer with entry 44's examples (OBST / Pf and OBST / P)", () => {
    for (const text of ["pfirsich", "Pfirsiche", "PFIRSICH", "Pfirsich!"]) assert.equal(scoreCuedAnswer(answer(text), rifKey("Pfirsich", "Pf")), "c", text)
    assert.equal(scoreCuedAnswer(answer("irsich"), rifKey("Pfirsich", "Pf")), "c", "only the rest after the stem")
    assert.equal(scoreCuedAnswer(answer("Hälse"), rifKey("Hals", "H")), "c", "a variant")
    assert.equal(scoreCuedAnswer(answer("Haelse"), rifKey("Hals", "H")), "c", "ä as ae")
    assert.equal(scoreCuedAnswer(answer("Pfirsic"), rifKey("Pfirsich", "P")), "f")
    assert.equal(scoreCuedAnswer(answer("Pfrisich"), rifKey("Pfirsich", "P")), "f", "two neighbours swapped")
    assert.equal(scoreCuedAnswer(answer("Hlas"), rifKey("Hals", "H")), "u", "a target under five letters gets no typo")
    assert.equal(scoreCuedAnswer(answer("Mango"), rifKey("Pfirsich", "P")), "w", "another studied word")
    assert.equal(scoreCuedAnswer(answer("Banane"), rifKey("Pfirsich", "P")), "u")
    assert.equal(scoreCuedAnswer(answer("Sturm"), rifKey("Pfirsich", "P")), "w", "a practice word")
    assert.equal(scoreCuedAnswer(answer("", "button"), rifKey("Pfirsich", "P")), "n", "an empty submit")
    assert.equal(scoreCuedAnswer(answer("", "limit"), rifKey("Pfirsich", "P")), "t")
    assert.equal(scoreCuedAnswer(answer("Pfirsich", "limit"), rifKey("Pfirsich", "P")), "c")
    assert.equal(scoreCuedAnswer(answer("Pfirsich Ananas", "limit", true), rifKey("Pfirsich", "P")), "t")
    assert.equal(scoreCuedAnswer(answer("Karpfen"), rifKey("Karpfen", "K")), "c", "f and j are typed like every letter")
    assert.equal(scoreCuedAnswer(answer("Zeh"), rifKey("Zehe", "Z")), "c")
    assert.equal(scoreCuedAnswer(answer("Zehn"), rifKey("Zehe", "Z")), "f", "one edit from the five-letter variant Zehen")
    // the English pool's keyboard example
    assert.equal(scoreCuedAnswer(answer("Goldfish"), { target: "Goldfish", variants: ["Goldfishes"], stem: "G", shown: ["Trout", "Herring", "Sardine"] }), "c")
})

test("two readings: the whole input and the stem followed by the input; the better code counts (c > f > o > w > u)", () => {
    assert.equal(scoreCuedAnswer(answer("irsic"), rifKey("Pfirsich", "Pf")), "f", "stem + input with a typo")
    assert.equal(scoreCuedAnswer(answer("firsich"), rifKey("Pfirsich", "P")), "c")
    assert.equal(scoreCuedAnswer(answer("agel"), rifKey("Hagel", "H")), "c", "the practice's second question")
    assert.equal(scoreCuedAnswer(answer("Pfirsich"), rifKey("Pfirsich", "Pf")), "c", "the stem typed again: the whole input")
    assert.equal(scoreCuedAnswer(answer("Urnen"), { target: "Turnen", stem: "T", shown: ["Urnen"] }), "c", "w as a whole, c with the stem")
    assert.equal(scoreCuedAnswer(answer("tuhl"), { target: "Tisch", competitor: "Stuhl", stem: "S", shown: ["tuhl"] }), "o", "o before w")
    assert.equal(scoreCuedAnswer(answer("Mango"), rifKey("Pfirsich", "P")), "w", "pmango is a typo of nothing better")
    assert.equal(scoreCuedAnswer(answer("Pf"), rifKey("Pfirsich", "Pf")), "u", "only the stem")
    assert.equal(scoreCuedAnswer(answer("irsich"), { ...rifKey("Pfirsich", "Pf"), stem: undefined }), "u", "no stem, no second reading")
    assert.equal(scoreCuedAnswer(answer(" irsich "), rifKey("Pfirsich", "Pf")), "c", "outer spaces do not split the reading")
})

test("the typo pass: one edit to exactly one word, of at least fuzzyMinLength letters", () => {
    const key: CuedAnswerKey = { target: "Kelle", shown: ["Zebra"] }
    assert.equal(scoreCuedAnswer(answer("Kelel"), key), "f", "a transposition")
    assert.equal(scoreCuedAnswer(answer("Kele"), key), "f", "a deletion")
    assert.equal(scoreCuedAnswer(answer("Kellle"), key), "f", "an insertion")
    assert.equal(scoreCuedAnswer(answer("Kolle"), key), "f", "a substitution")
    assert.equal(scoreCuedAnswer(answer("Kollo"), key), "u", "two edits")
    assert.equal(scoreCuedAnswer(answer("Kelll"), { target: "Kelle", shown: ["Kell"] }), "u", "a short shown word that fits too makes it ambiguous")
    // the one such pair in the four pools (rif-de-1): Tabe is one edit from Taube and from Rabe
    assert.equal(scoreCuedAnswer(answer("Tabe"), rifKey("Taube", "T")), "u", "F3: only when no other shown word fits")
    assert.equal(scoreCuedAnswer(answer("Taub"), rifKey("Taube", "T")), "f", "a typo near Taube alone")
    assert.equal(scoreCuedAnswer(answer("Zebar"), key), "w", "a unique typo of a shown word")
    assert.equal(scoreCuedAnswer(answer("Lamma"), { target: "Lama", shown: [] }), "u", "a four-letter target")
    assert.equal(scoreCuedAnswer(answer("Lamma"), { target: "Lama", shown: [], fuzzyMinLength: 4 }), "f", "fuzzyMinLength is the caller's")
    assert.equal(scoreCuedAnswer(answer("Stempl"), { ...IGEL_LIST2, fuzzyMinLength: Number.POSITIVE_INFINITY }), "u", "Infinity: no typo pass")
    assert.equal(scoreCuedAnswer(answer("Fernrhr"), { ...IGEL_LIST2, fuzzyMinLength: Number.POSITIVE_INFINITY }), "u")
    assert.equal(scoreCuedAnswer(answer("Fernrohr"), { ...IGEL_LIST2, fuzzyMinLength: Number.POSITIVE_INFINITY }), "o", "exact matches stay")
})

test("the words of a question: a target's variants are one word, a shown entry may bring its own, duplicates never compete", () => {
    assert.equal(scoreCuedAnswer(answer("Mangso"), rifKey("Mango", "M")), "f", "near Mango and Mangos: one word")
    assert.equal(scoreCuedAnswer(answer("Himbeerem"), { target: "Pfirsich", shown: [["Himbeere", "Himbeeren"]] }), "w", "a shown word with its variants")
    assert.equal(scoreCuedAnswer(answer("Himbeerem"), { target: "Pfirsich", shown: ["Himbeere", "Himbeeren"] }), "u", "listed apart they are two words")
    assert.equal(scoreCuedAnswer(answer("Stempl"), { target: "Stempel", shown: ["Stempel", "Ballon"] }), "f", "the target among the shown words")
    assert.equal(scoreCuedAnswer(answer("Fernrhr"), { target: "Stempel", competitor: "Fernrohr", shown: ["Fernrohr"] }), "o", "the competitor among the shown words")
    assert.equal(scoreCuedAnswer(answer("Balon"), { target: "Stempel", shown: ["Ballon", "Ballon", "ballon"] }), "w", "a word listed twice counts once")
    assert.equal(scoreCuedAnswer(answer("Stempel"), { target: "Stempel", competitor: "Stempel" }), "c", "the target wins over an equal competitor")
    assert.equal(scoreCuedAnswer(answer("Ananasse"), { target: "Pfirsich", shown: RIF_SHOWN }), "u", "a shown word's plural two letters away")
    assert.equal(scoreCuedAnswer(answer("Ananasse"), { target: "Pfirsich", shown: RIF_WORDS }), "w", "the same with the shown words' variants")
})

test("codes without a word: n for Don't know and an empty submit, t at the limit without a scorable word", () => {
    assert.equal(scoreCuedAnswer(answer("Pfirsich", "dontKnow"), rifKey("Pfirsich", "P")), "n", "Don't know whatever the field holds")
    assert.equal(scoreCuedAnswer(answer("!!!", "enter"), rifKey("Pfirsich", "P")), "n", "nothing left after normalising")
    assert.equal(scoreCuedAnswer(answer("!!!", "limit"), rifKey("Pfirsich", "P")), "t")
    assert.equal(scoreCuedAnswer(answer("   ", "limit"), rifKey("Pfirsich", "P")), "t")
    assert.equal(scoreCuedAnswer(answer("Pfirsich Ananas", "limit"), rifKey("Pfirsich", "P")), "t", "several words at the limit even without the flag")
    assert.equal(scoreCuedAnswer(answer("Pfirsich Ananas", "enter"), rifKey("Pfirsich", "P")), "u", "never from the field: any other answer")
    assert.equal(scoreCuedAnswer(answer("Pfirsich", "limit", true), rifKey("Pfirsich", "P")), "t", "the field's remainder flag counts")
    for (const how of ["enter", "button", "limit"] as const) {
        assert.notEqual(scoreCuedAnswer(answer("Pfirsich", how), rifKey("Pfirsich", "P")), "h", "h is never the scorer's")
    }
})

test("field and scorer together: the specs' question flows end with the expected codes", () => {
    const igel = (events: readonly CuedFieldEvent[]) => run(events, SETTINGS_43).records.map((record) => scoreCuedAnswer(record, IGEL_LIST2))
    assert.deepEqual(igel([open(0, 12000), type("Stempl"), enter(3000)]), ["f"])
    assert.deepEqual(igel([open(0, 12000), type("Fernrohr"), LIMIT]), ["o"])
    assert.deepEqual(igel([open(0, 12000), dontKnow(2000)]), ["n"])
    assert.deepEqual(igel([open(0, 12000), enter(2000), LIMIT]), ["t"], "43: an empty Enter asks; the limit then ends it")
    const rif = (events: readonly CuedFieldEvent[]) => run(events, SETTINGS_44).records.map((record) => scoreCuedAnswer(record, rifKey("Pfirsich", "P")))
    assert.deepEqual(rif([open(0, 8000), type("Pfirsich Ananas"), enter(2000)]), [], "44: the status line, no record yet")
    assert.deepEqual(rif([open(0, 8000), type("Pfirsich Ananas"), enter(2000), LIMIT]), ["t"])
    assert.deepEqual(rif([open(0, 8000), next(400)]), ["n"])
    assert.deepEqual(rif([open(0, 8000), type("firsich"), enter(1800)]), ["c"], "the rest after the stem P")
    assert.deepEqual(rif([open(0, 8000), type("irsich"), enter(1800)]), ["f"], "P + irsich is one letter short")
})

// --- the component's source: the rules node cannot render ---

function source(file: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
}

// the code without comments (JSX comments included)
function code(file: string): string {
    return source(file).replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1")
}

test("the logic module imports only freeRecallLogic.ts (the tests load it in node)", () => {
    const imports = [...code("src/lib/tasks/cuedRecallLogic.ts").matchAll(/from "([^"]+)"/g)].map((match) => match[1])
    assert.deepEqual(imports, ["./freeRecallLogic"])
})

test("the field: one input with FreeRecallPanel's attributes, never disabled or read-only", () => {
    const field = code("src/lib/tasks/CuedRecallField.tsx")
    assert.equal(field.match(/<input\b/g)?.length, 1, "one input element")
    for (const attribute of ['autoComplete="off"', 'autoCorrect="off"', 'autoCapitalize="off"', "spellCheck={false}", 'enterKeyHint="enter"', 'inputMode="text"', "maxLength={state.maxChars + 1}", "aria-labelledby={labelledBy}", "ref={inputRef}"]) {
        assert.ok(field.includes(attribute), attribute)
    }
    assert.doesNotMatch(field, /\bdisabled\b|\breadOnly\b|display:\s*none|\shidden[=\s/>]/, "the input and the buttons are never disabled, read-only or hidden")
    assert.match(field, /text-xl/, "20-px text by default (iOS zooms below 16 px)")
})

test("the field: the buttons never take the focus, the time bar is quiet, the status line polite, no text of its own", () => {
    const field = code("src/lib/tasks/CuedRecallField.tsx")
    assert.equal(field.match(/onPointerDown=\{keepFocus\}/g)?.length, 2, "pointerdown prevented on both buttons")
    assert.equal(field.match(/onMouseDown=\{keepFocus\}/g)?.length, 2, "mousedown prevented on both buttons")
    assert.match(field, /function keepFocus\(event: React\.SyntheticEvent\) \{\s*event\.preventDefault\(\)/)
    assert.match(field, /<button\s+type="submit"/, "Next submits the field's form")
    assert.match(field, /onSubmit=\{preventSubmit\}/)
    assert.match(field, /aria-hidden="true"[^>]*data-cued-recall-timebar=""/, "the time bar is hidden from screen readers")
    assert.match(field, /role="status" aria-live="polite"/)
    // no text node of its own after a tag ("…">Text< or …}>Text<)
    assert.equal(/(?:"|\})>\s*[A-Za-zÄÖÜäöüß][^<{]*</.test(field), false, "every word comes from the task")
    // the runner's window listener skips the field's events
    assert.match(field, /closest\("\[data-cued-recall\]"\)/)
})
