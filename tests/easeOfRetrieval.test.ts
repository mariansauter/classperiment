import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { isAssignmentDesign } from "../src/lib/assignment"
import { buildGroupedClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    allNotesFilled,
    classifyContinue,
    computeEaseOfRetrievalSummary,
    countFilledNotes,
    eorNoteLength,
    isFilledNote,
    recallElapsedMs,
    reconcileSimulatedEaseOfRetrievalSummary,
    retrievalDurationMs,
    secondsLeft,
    type EaseOfRetrievalRecord,
    type EorContinueReason,
    type EorRetrievalRecord
} from "../src/lib/tasks/easeOfRetrievalLogic"
import { EOR_MATERIAL_VERSIONS, EOR_REQUESTED, getEorMaterial, type EorGroup } from "../src/lib/tasks/easeOfRetrievalMaterials"
import { easeOfRetrievalPresenter } from "../src/lib/tasks/easeOfRetrievalPresenter"
import { buildGroupComparison, buildInstructorPresenterData, type AssignedDevice, type GroupRow } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { EOR_STRUCTURE, EOR_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("ease_of_retrieval") as readonly ("de" | "en")[]

// v0.17.4: ease of retrieval ("Remembering and judging"), Batch 3 entry 24

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

function retrieval(group: EorGroup, filledCount: number, continueReason: EorContinueReason, options: Partial<EorRetrievalRecord> = {}): EorRetrievalRecord {
    return {
        kind: "retrieval",
        retrievalGroup: group,
        requestedCount: EOR_REQUESTED[group],
        filledCount,
        retrievalMs: continueReason === "timeUp" ? 120000 : 64000,
        continueReason,
        interrupted: false,
        interruptionCount: 0,
        language: "en",
        materialVersion: EOR_MATERIAL_VERSIONS.en,
        repeat: false,
        timestampIso: "2026-10-20T10:00:00.000Z",
        ...options
    }
}

function run(group: EorGroup, self: number | null, ease: number | null, filled = EOR_REQUESTED[group], reason: EorContinueReason = "allFilled", options: Partial<EorRetrievalRecord> = {}): EaseOfRetrievalRecord[] {
    return [
        retrieval(group, filled, reason, options),
        { kind: "self", rating: self, skipped: self === null },
        { kind: "ease", rating: ease, skipped: ease === null }
    ]
}

test("a field counts as filled with 3 to 120 characters after trimming; its content is never judged", () => {
    assert.equal(isFilledNote(""), false)
    assert.equal(isFilledNote("ab"), false)
    // only spaces, or two characters inside spaces
    assert.equal(isFilledNote("      "), false)
    assert.equal(isFilledNote("  ab  "), false)
    assert.equal(isFilledNote("abc"), true)
    assert.equal(isFilledNote("  abc  "), true)
    assert.equal(isFilledNote("x".repeat(120)), true)
    assert.equal(isFilledNote("x".repeat(121)), false)
    // the same keyword three times still counts three times
    assert.equal(countFilledNotes(["Job", "Job", "Job"]), 3)
    // characters, not UTF-16 units
    assert.equal(eorNoteLength("😀😀"), 2)
    assert.equal(isFilledNote("😀😀"), false)
    assert.equal(isFilledNote("Café"), true)
    assert.equal(EOR_STRUCTURE.FIELD_MIN_CHARS, 3)
    assert.equal(EOR_STRUCTURE.FIELD_MAX_CHARS, 120)
    // "Continue to judging": every requested field filled
    assert.equal(allNotesFilled(["abc", "def", "ghi"], 3), true)
    assert.equal(allNotesFilled(["abc", "de ", "ghi"], 3), false)
    assert.equal(allNotesFilled(["abc", "def"], 3), false)
    assert.equal(allNotesFilled(Array.from({ length: 8 }, () => "Rent"), 8), true)
    assert.equal(allNotesFilled([...Array.from({ length: 7 }, () => "Rent"), ""], 8), false)
})

test("the reason for moving on and the recall time follow the deadline of 120 s from the start", () => {
    assert.equal(EOR_TIMING.RECALL_MS, 120000)
    assert.equal(classifyContinue(30000, "continue", true), "allFilled")
    assert.equal(classifyContinue(30000, "nothingMore", false), "nothingMore")
    // every field filled before the deadline: "allFilled", whichever button
    // (the alternative button stays until the deadline)
    assert.equal(classifyContinue(30000, "nothingMore", true), "allFilled")
    // after the deadline the time ran out, whichever button
    assert.equal(classifyContinue(120000, "continue", false), "timeUp")
    assert.equal(classifyContinue(150000, "nothingMore", false), "timeUp")
    assert.equal(classifyContinue(150000, "nothingMore", true), "timeUp")
    assert.equal(retrievalDurationMs(64321.4), 64321)
    assert.equal(retrievalDurationMs(185000), 120000)
    assert.equal(retrievalDurationMs(-5), 0)
    // whole seconds 120 down to 0
    assert.equal(secondsLeft(0), 120)
    assert.equal(secondsLeft(999), 120)
    assert.equal(secondsLeft(1000), 119)
    assert.equal(secondsLeft(119001), 1)
    assert.equal(secondsLeft(120000), 0)
    assert.equal(secondsLeft(500000), 0)
})

test("the deadline keeps running through a sleeping device and never gains time from a clock set back", () => {
    const start = { monotonicMs: 1000, wallMs: 1_760_000_000_000 }
    // both clocks agree
    assert.equal(recallElapsedMs(start, { monotonicMs: 31000, wallMs: start.wallMs + 30000 }), 30000)
    // a locked phone: performance.now() stood still for 2 minutes, the wall clock ran on
    const afterSleep = recallElapsedMs(start, { monotonicMs: 31000, wallMs: start.wallMs + 150000 })
    assert.equal(afterSleep, 150000)
    assert.equal(secondsLeft(afterSleep), 0)
    assert.equal(classifyContinue(afterSleep, "nothingMore", false), "timeUp")
    assert.equal(retrievalDurationMs(afterSleep), 120000)
    // the wall clock set back by a minute: the monotonic clock counts
    assert.equal(recallElapsedMs(start, { monotonicMs: 41000, wallMs: start.wallMs - 20000 }), 40000)
    assert.equal(recallElapsedMs(start, start), 0)
    // the runner measures every step with both clocks; an absence after the
    // deadline is no interruption; the focus on the alternative button moves
    // to "Continue" when that button leaves the page at the deadline
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/ease_of_retrieval.tsx"), "utf8")
    assert.doesNotMatch(runner, /performance\.now\(\) - startedAt|now - startedAt/)
    assert.match(runner, /return \{ monotonicMs: performance\.now\(\), wallMs: Date\.now\(\) \}/)
    assert.match(runner, /recallElapsedMs\(start, readClock\(\)\) >= EOR_TIMING\.RECALL_MS\) return/)
    assert.match(runner, /classifyContinue\(elapsedMs, button, filled\)/)
    assert.match(runner, /nothingMoreFocusedRef\.current \|\| active === null \|\| active === document\.body\) continueRef\.current\?\.focus/)
})

test("the two group instructions differ only in the number word, in both languages; the questions and labels are complete", () => {
    for (const locale of MATERIAL_LANGUAGES) {
        const material = getEorMaterial(locale)
        const three = material.recallInstruction("three")
        const eight = material.recallInstruction("eight")
        assert.notEqual(three, eight)
        assert.equal(three.replace(material.numberWords.three, "{n}"), eight.replace(material.numberWords.eight, "{n}"))
        // the number word occurs once and no digit or other number appears
        assert.equal(three.split(material.numberWords.three).length, 2)
        assert.doesNotMatch(three + eight, /\d/)
        assert.ok(material.privacy.length > 40)
        assert.ok(material.self.question.endsWith("?"))
        assert.ok(material.ease.question.endsWith("?"))
    }
    const german = getEorMaterial("de")
    assert.equal(german.recallInstruction("three"), "Erinnere dich an drei unterschiedliche Situationen, in denen du deinen eigenen Wunsch deutlich vertreten hast. Gemeint sind gewöhnliche Alltagssituationen. Notiere pro Situation ein kurzes Stichwort. Du hast dafür höchstens zwei Minuten.")
    assert.equal(german.privacy, "Deine Stichwörter dienen nur dir. Für die Auswertung bleiben die Anzahl, die benötigte Zeit und deine Antworten auf die beiden Skalen erhalten.")
    assert.equal(`${german.self.question} ${german.self.statement}`, "Wie gut trifft diese Aussage im Moment auf dich zu? Ich vertrete meine eigenen Wünsche deutlich.")
    assert.deepEqual(german.self.anchors, { low: "trifft überhaupt nicht zu", middle: "teils/teils", high: "trifft völlig zu" })
    assert.equal(german.ease.question, "Wie leicht oder schwer war es für dich, die geforderte Anzahl an Situationen zu erinnern?")
    assert.deepEqual(german.ease.anchors, { low: "sehr schwer", high: "sehr leicht" })
    // no expectation of how hard either number is
    for (const locale of MATERIAL_LANGUAGES) {
        const material = getEorMaterial(locale)
        assert.doesNotMatch(material.recallInstruction("eight") + material.privacy, /leicht|schwer|easy|hard|difficult/i)
    }
    assert.deepEqual(EOR_REQUESTED, { three: 3, eight: 8 })
})

const EXPECTED_KEYS = [
    "retrievalGroup", "requestedCount", "filledCount", "quotaReached", "quotaReachedPct", "retrievalMs", "continueReason",
    "allFilledPct", "continuedEarlyPct", "timeUpPct", "retrievalInterrupted", "interruptedPct", "interruptionCount",
    "selfRating", "selfSkipped", "easeRating", "easeSkipped", "language", "materialVersion", "repeat", "qualityExclude",
    "suspectCount", "timeoutRate", "timeoutWarning", "suspectWarning"
].sort()

test("the summary: counts, the reason, the two answers with their own skips; no text, no quality rate, nobody excluded but a repeat", () => {
    const full = computeEaseOfRetrievalSummary(run("three", 5, 6))
    assert.deepEqual(Object.keys(full).sort(), EXPECTED_KEYS)
    assert.ok(Object.keys(full).length <= 50)
    assert.equal(full.retrievalGroup, "three")
    assert.equal(full.requestedCount, 3)
    assert.equal(full.filledCount, 3)
    assert.equal(full.quotaReached, true)
    assert.equal(full.quotaReachedPct, 100)
    assert.equal(full.continueReason, "allFilled")
    assert.deepEqual([full.allFilledPct, full.continuedEarlyPct, full.timeUpPct], [100, 0, 0])
    assert.equal(full.selfRating, 5)
    assert.equal(full.easeRating, 6)
    assert.equal(full.selfSkipped, false)
    assert.equal(full.language, "en")
    assert.equal(full.materialVersion, "eor-en-1")
    assert.equal(full.qualityExclude, false)
    // a self-paced task: the quality rates stay 0, the time running out has its own share
    assert.equal(full.timeoutRate, 0)
    assert.equal(full.suspectCount, 0)

    // three of eight, the time ran out, the ease skipped: Y counts, L is missing (never 0)
    const partial = computeEaseOfRetrievalSummary(run("eight", 4, null, 3, "timeUp"))
    assert.equal(partial.retrievalGroup, "eight")
    assert.equal(partial.requestedCount, 8)
    assert.equal(partial.filledCount, 3)
    assert.equal(partial.quotaReached, false)
    assert.equal(partial.quotaReachedPct, 0)
    assert.equal(partial.retrievalMs, 120000)
    assert.deepEqual([partial.allFilledPct, partial.continuedEarlyPct, partial.timeUpPct], [0, 0, 100])
    assert.equal(partial.selfRating, 4)
    assert.equal(partial.easeRating, null)
    assert.equal(partial.easeSkipped, true)
    assert.equal(partial.qualityExclude, false)

    // nothing found and the time ran out: a valid run, not excluded
    const empty = computeEaseOfRetrievalSummary(run("eight", null, null, 0, "timeUp", { interrupted: true, interruptionCount: 2 }))
    assert.equal(empty.filledCount, 0)
    assert.equal(empty.selfRating, null)
    assert.equal(empty.selfSkipped, true)
    assert.equal(empty.retrievalInterrupted, true)
    assert.equal(empty.interruptedPct, 100)
    assert.equal(empty.interruptionCount, 2)
    assert.equal(empty.qualityExclude, false)
    const event = { summary: empty, quality: { suspectRate: 0, timeoutRate: empty.timeoutRate / 100, completedTrials: 3, focusLostRate: 1, isLowPrecision: false } } as unknown as SummaryEvent
    assert.equal(isQualityExcluded(event), false)

    // a repeated run on the device (the first participation counts): out of the class figures
    const repeat = computeEaseOfRetrievalSummary(run("three", 6, 6, 3, "allFilled", { repeat: true }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(isQualityExcluded({ summary: repeat, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 3, focusLostRate: 0, isLowPrecision: false } } as unknown as SummaryEvent), true)

    // out-of-range values never pass: a filled count above the request, a rating 0 or 9
    const odd = computeEaseOfRetrievalSummary([retrieval("three", 7, "nothingMore"), { kind: "self", rating: 0, skipped: false }, { kind: "ease", rating: 9, skipped: false }])
    assert.equal(odd.filledCount, 3)
    assert.equal(odd.selfRating, null)
    assert.equal(odd.easeRating, null)
    // no records: nothing
    const none = computeEaseOfRetrievalSummary([])
    assert.equal(none.retrievalGroup, null)
    assert.equal(none.selfRating, null)
    assert.equal(none.qualityExclude, false)
})

test("no keyword text can reach the records or the summary: they hold numbers, booleans and fixed codes only", () => {
    const records = run("eight", 3, 2, 5, "nothingMore")
    const allowedStrings = new Set(["retrieval", "self", "ease", "eight", "three", "nothingMore", "allFilled", "timeUp", "en", "de", "eor-en-1", "eor-de-1", "2026-10-20T10:00:00.000Z"])
    for (const record of records) {
        for (const value of Object.values(record)) {
            if (typeof value === "string") assert.ok(allowedStrings.has(value), value)
        }
    }
    const summary = computeEaseOfRetrievalSummary(records) as unknown as Record<string, unknown>
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(allowedStrings.has(value), `${key}: ${value}`)
        else assert.ok(value === null || typeof value === "number" || typeof value === "boolean", key)
    }
    // the record type has no field for text at all
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/easeOfRetrievalLogic.ts"), "utf8")
    const recordBlock = source.slice(source.indexOf("export interface EorRetrievalRecord"), source.indexOf("export type EaseOfRetrievalRecord"))
    assert.doesNotMatch(recordBlock, /notes|keyword|text\b/i)
    // and the runner keeps the keywords in its own state: inputs without a name, outside a form
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/ease_of_retrieval.tsx"), "utf8")
    assert.doesNotMatch(runner, /<form|\bname=|localStorage|sessionStorage|console\./)
    assert.match(runner, /autoComplete="off"/)
    assert.match(runner, /spellCheck=\{false\}/)
    assert.match(runner, /setNotes\(\[\]\)/)
})

test("the personal result: on /try (no shared flag) the specification's explanation follows at once; in a session the result page's hint shows it", () => {
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/ease_of_retrieval.tsx"), "utf8")
    const view = runner.slice(runner.indexOf("const SummaryComp"), runner.indexOf("export const easeOfRetrievalTask"))
    assert.match(view, /const solo = shared === undefined/)
    assert.match(view, /\{solo && \(/)
    assert.match(view, /t\("tasks\.library\.ease_of_retrieval\.resultHint"\)/)
    assert.match(view, /t\("pages\.result\.resultCard\.explainTitle"\)/)
    // the two keys exist in both languages, the hint is the specification's teaching note
    for (const messages of [en, de]) {
        assert.ok(lookup(messages, "pages.result.resultCard.explainTitle").length > 0)
        assert.ok(lookup(messages, "tasks.library.ease_of_retrieval.resultHint").length > 100)
    }
    // the floating countdown sits below the page's sticky header, never under it
    assert.match(runner, /querySelector<HTMLElement>\("\.app-header"\)/)
    assert.match(runner, /rootMargin: `-\$\{headerBottom\}px 0px 0px 0px`/)
})

test("the task is registered as experimental, neutral for students, with the condition retrievalGroup and no settings", () => {
    const definition = taskDefinitions.ease_of_retrieval
    assert.ok(definition)
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Remembering and judging")
    assert.equal(definition.instructorName, "Availability heuristic: ease of retrieval")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.getValue({ selfRating: 5 }), 5)
    assert.equal(definition.distribution.getValue({ selfRating: null }), null)
    const design = definition.assignmentFor?.({})
    assert.deepEqual(design, { condition: { key: "retrievalGroup", levels: ["three", "eight"] } })
    assert.equal(isAssignmentDesign(design), true)
    // the factor key is the summary key that carries the level (the simulation follows it)
    assert.ok("retrievalGroup" in computeEaseOfRetrievalSummary(run("three", 4, 4)))
    // the student-visible texts give neither the numbers nor the heuristic away
    const library = taskLibraryInfo.ease_of_retrieval
    assert.equal(library.categoryId, "judgement_decision")
    for (const text of [definition.displayName, definition.description, library.principle, lookup(de, "tasks.meta.ease_of_retrieval.displayName"), lookup(de, "tasks.meta.ease_of_retrieval.description"), lookup(de, "tasks.library.ease_of_retrieval.principle")]) {
        assert.doesNotMatch(text, /three|eight|drei|acht|\d|availab|verfügbar|ease|leicht|heuristi/i, text)
    }
    assert.equal(lookup(de, "tasks.meta.ease_of_retrieval.displayName"), "Erinnern und einschätzen")
    assert.equal(lookup(de, "tasks.meta.ease_of_retrieval.instructorName"), "Verfügbarkeitsheuristik: Leichtigkeit des Erinnerns")
    // the specification's teaching note, verbatim (lower-case du), as the students' result hint
    assert.equal(lookup(de, "tasks.library.ease_of_retrieval.resultHint"), "Beim Erinnern können sowohl die gefundenen Beispiele als auch das Gefühl, wie leicht sie uns einfallen, unser Urteil beeinflussen. Die klassische Forschung verglich unter anderem sechs und zwölf Beispiele. Unsere kurze Fassung verlangte drei oder acht. Wenn drei Beispiele leichter fielen und die Selbsteinschätzung danach höher ausfiel, passt das zur Nutzung der Abrufleichtigkeit. Zeitdruck, die Zahl tatsächlich gefundener Beispiele und das Gefühl, eine Vorgabe erreicht zu haben, können ebenfalls beitragen. Ein einzelnes Ergebnis beschreibt keine stabile Eigenschaft deiner Person.")
    // the specification's instructor text opens the lecture-hall note
    assert.match(lookup(de, "tasks.library.ease_of_retrieval.lectureHallFit"), /^Plane 3–5 Minuten ein\. Bitte keine Beispiele gemeinsam sammeln und keine Rückmeldung zur Zahl gefundener Situationen geben\. Die eigentliche Frage ist, ob sich die Gruppen nach der unterschiedlich großen Erinnerungsanforderung anders einschätzen\. Prüfe zusätzlich, ob die große Anforderung tatsächlich schwerer erlebt wurde\./)
    assert.ok((library.discussionQuestions?.length ?? 0) >= 3)
    // the wish is built
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "availability")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.17.4")
    assert.equal(wish?.taskName, "ease_of_retrieval")
})

test("the duration: the intro, at most two minutes of recall, two self-paced questions; shown as the specification's 3-5 min", () => {
    assert.equal(estimateTaskDurationMs("ease_of_retrieval"), 134000)
    assert.equal(estimateTaskDurationMs("ease_of_retrieval", undefined, "limit"), 164000)
    assert.deepEqual(getTaskDurationLabel("ease_of_retrieval"), { kind: "range", min: 3, max: 5, typicalMinutes: 2 })
    // the model's numbers are EOR_TIMING's (written out in taskDuration.ts)
    const model = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/taskDuration.ts"), "utf8")
    assert.match(model, new RegExp(`RECALL_LIMIT_MS = ${EOR_TIMING.RECALL_MS}\\b`))
    assert.match(model, new RegExp(`const DONE_MS = ${EOR_TIMING.DONE_MS}\\n|const DONE_MS = ${EOR_TIMING.DONE_MS}\\r`))
})

// rows by the SERVER's assignment: the summary's own group field is deliberately wrong
function row(group: EorGroup | null, self: number | null, ease: number | null, options: { filled?: number; reason?: EorContinueReason; interrupted?: boolean; language?: "de" | "en"; excluded?: boolean } = {}): GroupRow {
    const summarisedAs: EorGroup = group === "three" ? "eight" : "three"
    const filled = options.filled ?? (group ? EOR_REQUESTED[group] : 3)
    const summary = computeEaseOfRetrievalSummary(run(summarisedAs, self, ease, Math.min(filled, EOR_REQUESTED[summarisedAs]), options.reason ?? "allFilled", { interrupted: options.interrupted === true, interruptionCount: options.interrupted ? 1 : 0, language: options.language ?? "en" }))
    // the counts as the person's own run had them
    const own = { ...summary, filledCount: filled, requestedCount: group ? EOR_REQUESTED[group] : null, quotaReached: group ? filled >= EOR_REQUESTED[group] : null }
    return { summary: own as unknown as Record<string, unknown>, assignment: group === null ? null : { retrievalGroup: group }, excluded: options.excluded === true }
}

const devices = (three: number, eight: number, startedThree = three, startedEight = eight): AssignedDevice[] => [
    ...Array.from({ length: three }, (_, index) => ({ assignment: { retrievalGroup: "three" }, started: index < startedThree })),
    ...Array.from({ length: eight }, (_, index) => ({ assignment: { retrievalGroup: "eight" }, started: index < startedEight }))
]

test("group comparison: ΔY and ΔL are three minus eight, each over its own answers, by the server's assignment", () => {
    const rows: GroupRow[] = [
        row("three", 5, 6), row("three", 6, 5), row("three", 4, null), row("three", 5, 6), row("three", 6, 7),
        row("eight", 4, 3), row("eight", 3, 2, { filled: 3, reason: "timeUp" }), row("eight", null, 4, { filled: 5, reason: "nothingMore" }), row("eight", 4, 3), row("eight", 5, 4, { interrupted: true }), row("eight", 4, 2),
        // after the reveal: counted only as left out
        row("eight", 7, 7, { excluded: true }),
        // no assignment: in no version
        row(null, 1, 1)
    ]
    const groups = buildGroupComparison("ease_of_retrieval", rows, devices(6, 7, 6, 7))
    assert.ok(groups)
    assert.equal(groups.factorKey, "retrievalGroup")
    assert.deepEqual(groups.groups.map((group) => group.id), ["three", "eight"])
    const [self, ease] = groups.outcomes
    assert.equal(self.id, "self")
    assert.equal(ease.id, "ease")
    // Y: three 5, 6, 4, 5, 6 (mean 5.2, n 5); eight 4, 3, 4, 5, 4 (mean 4, n 5; one skipped)
    assert.deepEqual(self.groups.map((group) => [group.id, group.evaluable, group.metric?.mean]), [["three", 5, 5.2], ["eight", 5, 4]])
    assert.equal(self.difference.minuend, "three")
    assert.equal(self.difference.subtrahend, "eight")
    assert.ok(Math.abs((self.difference.estimate ?? NaN) - 1.2) < 1e-9)
    assert.ok(self.difference.ciLow !== null && self.difference.ciHigh !== null && self.difference.ciLow < 1.2 && self.difference.ciHigh > 1.2)
    // L has its own denominator: three 6, 5, 6, 7 (n 4), eight 3, 2, 4, 3, 4, 2 (n 6)
    assert.deepEqual(ease.groups.map((group) => [group.id, group.evaluable]), [["three", 4], ["eight", 6]])
    assert.ok(Math.abs((ease.difference.estimate ?? NaN) - (6 - 3)) < 1e-9)
    // the fixed 1-7 axis with bars and n under each bar; the axis reads whole steps
    for (const outcome of [self, ease]) {
        assert.equal(outcome.plot.domain, "scale")
        assert.deepEqual(outcome.plot.range, { min: 1, max: 7 })
        assert.equal(outcome.plot.bars, true)
        assert.equal(outcome.plot.showCounts, true)
        assert.equal(outcome.plot.value.decimals, 0)
        assert.equal(outcome.value.decimals, 2)
        assert.equal(outcome.statistic, "mean")
    }
    assert.equal(self.emptyKey, "pages.instructorSession.design.ease_of_retrieval.empty.self")
    assert.equal(ease.emptyKey, "pages.instructorSession.design.ease_of_retrieval.empty.ease")
    assert.equal(self.directionKeys?.always, "pages.instructorSession.design.ease_of_retrieval.direction.self.always")
    assert.equal(groups.projectorFigures, true)
    assert.equal(groups.captionKey, "pages.instructorSession.design.ease_of_retrieval.caption")
    // the eight group has one answer in four with 1-4 values: no; the ease of three has 4: small groups
    assert.equal(self.smallGroups, false)
    assert.equal(ease.smallGroups, true)
    // counts by the server's assignment
    const three = groups.groups.find((group) => group.id === "three")!
    const eight = groups.groups.find((group) => group.id === "eight")!
    assert.deepEqual([three.counts.assigned, three.counts.started, three.counts.completed, three.counts.evaluable, three.counts.complete, three.counts.partial], [6, 6, 5, 5, 4, 1])
    assert.deepEqual([eight.counts.assigned, eight.counts.started, eight.counts.completed, eight.counts.evaluable, eight.counts.complete, eight.counts.partial], [7, 7, 7, 6, 5, 1])

    // the table per version, from the server's assignment
    const table = groups.table!
    assert.equal(table.projector, false)
    const cell = (id: string, level: EorGroup) => table.rows.find((item) => item.id === id)?.cells[level]
    assert.deepEqual(table.rows.map((item) => item.id), ["assigned", "started", "startedNotCompleted", "completed", "selfGiven", "easeGiven", "filled", "quota", "recallTime", "allFilled", "nothingMore", "timeUp", "interrupted", "selfUninterrupted", "runsDe", "runsEn", "excluded"])
    assert.deepEqual(cell("assigned", "three"), { amount: 6, n: 6 })
    assert.deepEqual(cell("startedNotCompleted", "three"), { amount: 1, n: 1 })
    assert.deepEqual(cell("selfGiven", "eight"), { amount: 5, n: 6 })
    assert.deepEqual(cell("easeGiven", "three"), { amount: 4, n: 5 })
    // a person with three of eight stays in the group with eight
    assert.ok(Math.abs((cell("filled", "eight")?.amount ?? NaN) - (8 + 3 + 5 + 8 + 8 + 8) / 6) < 1e-9)
    assert.ok(Math.abs((cell("quota", "eight")?.amount ?? NaN) - (100 * 4) / 6) < 1e-9)
    assert.ok(Math.abs((cell("timeUp", "eight")?.amount ?? NaN) - 100 / 6) < 1e-9)
    assert.ok(Math.abs((cell("nothingMore", "eight")?.amount ?? NaN) - 100 / 6) < 1e-9)
    assert.ok(Math.abs((cell("interrupted", "eight")?.amount ?? NaN) - 100 / 6) < 1e-9)
    // the supplementary view without interruptions: eight 4, 3, 4, 4 (the interrupted 5 out, the skipped out)
    assert.ok(Math.abs((cell("selfUninterrupted", "eight")?.amount ?? NaN) - 3.75) < 1e-9)
    assert.deepEqual(cell("excluded", "eight"), { amount: 1, n: 1 })
    assert.deepEqual(cell("runsEn", "three"), { amount: 5, n: 5 })
    assert.deepEqual(cell("runsDe", "three"), { amount: 0, n: 5 })
})

test("a missing version shows only the other version's value (no difference, the outcome's empty text); equal means are a valid 0; 1-4 answers warn", () => {
    const one = buildGroupComparison("ease_of_retrieval", [row("three", 5, 6), row("three", 4, 5)], devices(2, 1))!
    const [self, ease] = one.outcomes
    assert.equal(self.difference.estimate, null)
    assert.equal(self.groups.find((group) => group.id === "three")?.metric?.mean, 4.5)
    assert.equal(self.groups.find((group) => group.id === "eight")?.metric, null)
    assert.equal(self.emptyGroup, true)
    assert.equal(self.smallGroups, true)
    assert.equal(ease.difference.estimate, null)
    // Y given, L skipped in the other version: Y compares, L does not
    const lOnly = buildGroupComparison("ease_of_retrieval", [row("three", 5, 6), row("three", 4, 5), row("eight", 3, null), row("eight", 4, null)], devices(2, 2))!
    assert.ok(lOnly.outcomes[0].difference.estimate !== null)
    assert.equal(lOnly.outcomes[1].difference.estimate, null)
    assert.equal(lOnly.outcomes[1].groups.find((group) => group.id === "eight")?.missing, 2)
    // equal means: a valid zero difference, not a missing one
    const equal = buildGroupComparison("ease_of_retrieval", [row("three", 4, 4), row("three", 6, 4), row("eight", 5, 4), row("eight", 5, 4)], devices(2, 2))!
    assert.equal(equal.outcomes[0].difference.estimate, 0)
    assert.equal(equal.outcomes[0].emptyGroup, false)
    assert.equal(equal.outcomes[1].difference.estimate, 0)
    // five per version: no small-group line
    const five = buildGroupComparison("ease_of_retrieval", [...Array.from({ length: 5 }, () => row("three", 5, 5)), ...Array.from({ length: 5 }, () => row("eight", 4, 4))], devices(5, 5))!
    assert.equal(five.outcomes[0].smallGroups, false)
    // the students' class card: one mean per version from five answers, with two decimals and the scope line
    const card = buildGroupedClassResultsSnapshot(five, 10)
    assert.deepEqual(card.groups?.outcomes[0].values, { three: { value: 5, count: 5 }, eight: { value: 4, count: 5 } })
    assert.equal(card.groups?.outcomes[0].decimals, 2)
    assert.equal(card.groups?.outcomes[0].scopeKey, "pages.instructorSession.design.ease_of_retrieval.scope.self")
    const few = buildGroupedClassResultsSnapshot(one, 2)
    assert.equal(few.groups?.outcomes[0].values.three.value, null)
})

test("the presenter: no generic figure, the methods block counts the runs per language and warns when they mix", () => {
    const summaries = [row("three", 5, 6, { language: "de" }), row("eight", 3, 2, { language: "en" })].map((item) => item.summary)
    const presenter = buildInstructorPresenterData("ease_of_retrieval", summaries, {}, [{ ...summaries[0], repeat: true, qualityExclude: true }])
    assert.ok(presenter)
    assert.equal(presenter.plot, null)
    const methods = presenter.methods!
    assert.deepEqual(methods.rows.map((item) => [item.id, item.amount]), [["runsDe", 2], ["runsEn", 1], ["repeats", 1], ["interruptions", 0]])
    assert.deepEqual(methods.warnings?.map((warning) => warning.id), ["mixedLanguages"])
    const single = buildInstructorPresenterData("ease_of_retrieval", [summaries[1]], {}, [])!
    assert.deepEqual(single.methods?.warnings ?? [], [])
})

test("every message key the presenter and the dashboard use exists in both languages", () => {
    const keys = new Set<string>()
    const groups = easeOfRetrievalPresenter.groups!
    for (const level of groups.levels) {
        keys.add(level.labelKey!)
        keys.add(level.labelKey!.replace(/\.name$/, ".description"))
    }
    for (const outcome of groups.outcomes) {
        for (const key of [outcome.labelKey, outcome.difference.labelKey, outcome.emptyKey, outcome.scopeKey, outcome.value.axisLabelKey && `pages.instructorSession.results.presenter.${outcome.value.axisLabelKey}`]) if (key) keys.add(key)
        for (const key of Object.values(outcome.directionKeys ?? {})) keys.add(key)
    }
    keys.add(groups.captionKey!)
    keys.add(groups.table!.titleKey!)
    keys.add(groups.table!.descriptionKey!)
    for (const item of groups.table!.rows) keys.add(item.labelKey!)
    const methods = easeOfRetrievalPresenter.methods!
    keys.add(methods.titleKey!)
    keys.add(methods.descriptionKey!)
    for (const item of methods.rows) keys.add(item.labelKey!)
    for (const warning of methods.warnings ?? []) keys.add(warning.key)
    keys.add("pages.instructorSession.design.ease_of_retrieval.explanation")
    keys.add("pages.result.glossary.easeOfRetrievalScale.term")
    keys.add("pages.result.glossary.easeOfRetrievalScale.text")
    for (const key of keys) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    // the specification's empty texts and its small-group line (the platform's), verbatim
    assert.equal(lookup(de, "pages.instructorSession.design.ease_of_retrieval.empty.self"), "Für den Gruppenvergleich fehlt noch mindestens eine Gruppe mit einer gültigen Selbsteinschätzung. Ausgelassene Antworten werden nicht als niedrige Einschätzungen gewertet.")
    assert.equal(lookup(de, "pages.instructorSession.design.ease_of_retrieval.empty.ease"), "Die Abrufleichtigkeit kann noch nicht zwischen beiden Gruppen verglichen werden.")
    assert.equal(lookup(de, "pages.instructorSession.design.smallGroups"), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
    assert.equal(lookup(de, "pages.result.resultCard.heldFinished"), "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.")
})

test("rehearsal: synthetic students recall afresh in their assigned version; counts, reasons and shares agree", () => {
    let state = 11
    const rng = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "ease_of_retrieval",
        taskVersion: "1.0",
        clientId: "seed",
        summaryId: "seed-summary",
        summary: computeEaseOfRetrievalSummary(run("three", 5, 6)) as unknown as Record<string, unknown>,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 3, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-20T10:00:00.000Z"
    }
    const ease: Record<EorGroup, number[]> = { three: [], eight: [] }
    const self: Record<EorGroup, number[]> = { three: [], eight: [] }
    for (let index = 0; index < 400; index++) {
        const group: EorGroup = index % 2 === 0 ? "three" : "eight"
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, rng, assignment: { retrievalGroup: group } }).summary as Record<string, unknown>
        assert.equal(summary.retrievalGroup, group)
        assert.equal(summary.requestedCount, EOR_REQUESTED[group])
        const filled = summary.filledCount as number
        assert.ok(Number.isInteger(filled) && filled >= 0 && filled <= EOR_REQUESTED[group])
        assert.equal(summary.quotaReached, filled >= EOR_REQUESTED[group])
        assert.equal(summary.quotaReachedPct, filled >= EOR_REQUESTED[group] ? 100 : 0)
        const reason = summary.continueReason as EorContinueReason
        assert.equal((summary.allFilledPct as number) + (summary.continuedEarlyPct as number) + (summary.timeUpPct as number), 100)
        if (reason === "allFilled") assert.equal(filled, EOR_REQUESTED[group])
        if (reason === "timeUp") assert.equal(summary.retrievalMs, 120000)
        assert.ok((summary.retrievalMs as number) > 0 && (summary.retrievalMs as number) <= 120000)
        for (const key of ["selfRating", "easeRating"]) {
            const value = summary[key]
            assert.ok(value === null || (Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 7), key)
        }
        assert.equal(summary.selfSkipped, summary.selfRating === null)
        assert.equal(summary.qualityExclude, false)
        if (typeof summary.easeRating === "number") ease[group].push(summary.easeRating)
        if (typeof summary.selfRating === "number") self[group].push(summary.selfRating)
    }
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(mean(ease.three) - mean(ease.eight) > 1)
    assert.ok(mean(self.three) - mean(self.eight) > 0)
    // the reconciler alone keeps a seed's version when none is assigned
    assert.equal(reconcileSimulatedEaseOfRetrievalSummary({ retrievalGroup: "eight" }, { retrievalGroup: "three" }, rng).retrievalGroup, "eight")
    assert.equal(reconcileSimulatedEaseOfRetrievalSummary({}, { retrievalGroup: "eight" }, rng).retrievalGroup, "eight")
})
