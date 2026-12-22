import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { buildClassResultsSnapshot } from "../src/lib/classResults"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimumFor } from "../src/lib/taskRoom"
import {
    blockItems,
    buildEmotionalDotProbePlan,
    buildEmotionalDotProbeTrialRecord,
    cellOf,
    checkDotProbePresentation,
    classifyAnswer,
    computeEmotionalDotProbeSummary,
    decodeEmotionalDotProbeCodes,
    dotProbeScores,
    drawSimulatedDotProbeProfile,
    EDP_CELLS,
    EDP_PRACTICE_CONSTRAINTS,
    EDP_SEQUENCE_CONSTRAINTS,
    edpBlockPipe,
    edpParsePipe,
    framePlanFor,
    hasBlockValues,
    hasDotProbeD,
    mainDisplay,
    materialOf,
    practiceDisplay,
    probeSideOf,
    reconcileSimulatedEmotionalDotProbeSummary,
    recomputeFromCodes,
    shareOfStatus,
    simulateEmotionalDotProbeRecords,
    type EdpDisplay,
    type EdpEndRecord,
    type EdpFrameLog,
    type EdpMainItem,
    type EdpRecord,
    type EdpSide,
    type EdpTrial,
    type EdpTrialEnd
} from "../src/lib/tasks/emotionalDotProbeLogic"
import { EDP_MATERIALS, edpLanguage, edpStimulusWords, getEdpMaterial } from "../src/lib/tasks/emotionalDotProbeMaterials"
import { buildInstructorPresenterData, buildPairedContrast, getPresenterDefinition, stripPresenterIndividuals, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getRuntimeReplacementTable, TASK_RUNTIME_HELPER_TASKS, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    EDP_GENERATOR_VERSION,
    EDP_MATERIAL_VERSIONS,
    EDP_STAGE,
    EDP_STRUCTURE,
    EDP_THRESHOLDS,
    EDP_TIMING,
    EMOTIONAL_DOT_PROBE_TASK_VERSION,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("emotional_dot_probe") as readonly ("de" | "en")[]

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
const PRESENTER = "pages.instructorSession.results.presenter"
// a breakable space between a number and %, €, s or ms
const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u

// --- helpers -----------------------------------------------------------------------

const FRAME_MS = 1000 / 60
const FRAMES = framePlanFor(FRAME_MS)

// an even frame log of one trial (fixation, words, the dot's first frame)
function evenLog(overrides: Partial<{ stall: number; wordFrames: number; probeInterval: number }> = {}): EdpFrameLog {
    const fixation = 1000
    const words = fixation + FRAMES.fixation * FRAME_MS
    const wordFrames = overrides.wordFrames ?? FRAMES.words
    const probe = words + wordFrames * FRAME_MS
    const wordIntervals = Array.from({ length: wordFrames }, () => FRAME_MS)
    if (overrides.stall !== undefined) wordIntervals[3] = overrides.stall
    return {
        onsets: { fixation, words, probe, hold: probe + FRAME_MS },
        intervals: { fixation: Array.from({ length: FRAMES.fixation }, () => FRAME_MS), words: wordIntervals, probe: [overrides.probeInterval ?? FRAME_MS] }
    }
}

const DE = materialOf("de")

function displayFor(cell: (typeof EDP_CELLS)[number], pair = 0): EdpDisplay {
    const emoSide = cell[1] as EdpSide
    const probeSide = cell[3] as EdpSide
    const item: EdpMainItem = { pair, emoSide, probeAt: emoSide === probeSide ? "E" : "N" }
    return mainDisplay(item, DE)
}

let indexCounter = 0
function trial(cell: (typeof EDP_CELLS)[number], end: EdpTrialEnd, block: 1 | 2 = 1, log: EdpFrameLog = evenLog()): EdpTrial {
    const display = displayFor(cell, indexCounter % 12)
    return buildEmotionalDotProbeTrialRecord({
        display,
        stage: "main",
        segment: block === 1 ? "block1" : "block2",
        index: indexCounter++,
        end,
        frameMs: FRAME_MS,
        frames: FRAMES,
        log,
        earlyPresses: 0,
        timestampIso: "2026-10-23T10:00:00.000Z"
    })
}

function correct(cell: (typeof EDP_CELLS)[number], rtMs: number, block: 1 | 2 = 1): EdpTrial {
    return trial(cell, { kind: "answer", side: cell[3] as EdpSide, rtMs, method: "key" }, block)
}

function endRecord(overrides: Partial<EdpEndRecord> = {}): EdpEndRecord {
    return {
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 12345,
        generatorVersion: EDP_GENERATOR_VERSION,
        materialVersion: EDP_MATERIAL_VERSIONS.de,
        language: "de",
        devicePixelRatio: 1,
        windowBlurs: 0,
        measurements: [],
        ...overrides
    }
}

// the medians per cell in each block (12 correct answers per cell and block)
function person(medians: [number, number, number, number], block2: [number, number, number, number] = medians): EdpRecord[] {
    const records: EdpRecord[] = []
    for (const [block, values] of [[1, medians], [2, block2]] as const) {
        EDP_CELLS.forEach((cell, index) => {
            for (let k = 0; k < 12; k++) records.push(correct(cell, values[index] + (k - 5.5) * 2, block))
        })
    }
    records.push(endRecord())
    return records
}

function summaryOf(records: EdpRecord[]): Record<string, unknown> {
    return computeEmotionalDotProbeSummary(records) as unknown as Record<string, unknown>
}

// --- material -----------------------------------------------------------------------

test("the German pool is the specification's table verbatim, the English pool the fixed pairs; equal letters in every pair", () => {
    const germanPairs = [
        ["ANGST", "KABEL"], ["PANIK", "TASSE"], ["KRIEG", "REGAL"], ["GEFAHR", "ORDNER"], ["UNFALL", "GARTEN"], ["SCHMERZ", "SCHRANK"],
        ["TRAUER", "BECHER"], ["VERLUST", "STIEFEL"], ["KRISE", "MOTOR"], ["STREIT", "BALKON"], ["FURCHT", "KISSEN"], ["ELEND", "GABEL"]
    ]
    const englishPairs = [
        ["WAR", "CUP"], ["FEAR", "VASE"], ["PAIN", "FORK"], ["LOSS", "SOFA"], ["PANIC", "CABLE"], ["CRASH", "SHELF"],
        ["GRIEF", "MOTOR"], ["DREAD", "TOWEL"], ["DANGER", "FOLDER"], ["CRISIS", "GARDEN"], ["MISERY", "PILLOW"], ["QUARREL", "BALCONY"]
    ]
    assert.deepEqual(EDP_MATERIALS.de.pairs.map((entry) => [entry.negative, entry.neutral]), germanPairs)
    assert.deepEqual(EDP_MATERIALS.en.pairs.map((entry) => [entry.negative, entry.neutral]), englishPairs)
    assert.deepEqual(EDP_MATERIALS.de.practice.map((entry) => [entry.first, entry.second]), [["BUCH", "HAUS"], ["DOSE", "HEFT"]])
    assert.deepEqual(EDP_MATERIALS.en.practice.map((entry) => [entry.first, entry.second]), [["BOOK", "LAMP"], ["WALL", "DESK"]])
    for (const language of MATERIAL_LANGUAGES) {
        const material = EDP_MATERIALS[language]
        assert.equal(material.materialVersion, EDP_MATERIAL_VERSIONS[language])
        assert.equal(material.pairs.length, EDP_STRUCTURE.PAIRS)
        assert.deepEqual(material.pairs.map((entry) => entry.id), "ABCDEFGHIJKL".split(""))
        for (const entry of [...material.pairs.map((pair) => [pair.negative, pair.neutral]), ...material.practice.map((pair) => [pair.first, pair.second])]) {
            assert.equal(entry[0].length, entry[1].length, `${language}: ${entry.join("/")}`)
            for (const word of entry) {
                assert.match(word, /^[A-Z]+$/, word)
                // 22 px monospace at 0.6 em: 7 letters are 92 px, inside the 140 px word area
                assert.ok(word.length <= 7 && word.length * 22 * 0.6 <= 140, word)
            }
        }
        const words = [...material.pairs.flatMap((pair) => [pair.negative, pair.neutral]), ...material.practice.flatMap((pair) => [pair.first, pair.second])]
        assert.equal(new Set(words).size, words.length, `${language}: no duplicates`)
        const negatives = new Set(material.pairs.map((pair) => pair.negative))
        assert.ok(material.pairs.every((pair) => !negatives.has(pair.neutral)), `${language}: disjoint categories`)
    }
    // the English pool names no colour
    const colours = ["RED", "BLUE", "GREEN", "YELLOW", "ORANGE", "PINK", "BROWN", "BLACK", "WHITE", "GREY", "GRAY", "PURPLE", "GOLD", "SILVER"]
    assert.ok(edpStimulusWords().every((word) => !colours.includes(word)))
    // the device locale decides the material
    assert.equal(edpLanguage("de"), "de")
    assert.equal(edpLanguage("en"), "en")
    assert.equal(edpLanguage("fr"), "en")
    assert.equal(getEdpMaterial("de").materialVersion, "dot-probe-de-1")
    assert.equal(getEdpMaterial("en").materialVersion, "dot-probe-en-1")
})

test("no stimulus string of either pool is a key of any runtime-copy table (the DOM rewrite would change a stimulus)", () => {
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    const words = edpStimulusWords()
    for (const taskName of TASK_RUNTIME_HELPER_TASKS) {
        for (const section of sections) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const word of words) {
                assert.ok(!(word in table.exact), `${taskName}/${section}: ${word}`)
                for (const [key] of table.substringEntries) assert.ok(!word.includes(key), `${taskName}/${section}: ${word} contains ${key}`)
            }
        }
    }
})

// --- plan ---------------------------------------------------------------------------

test("every block holds each pair in all four combinations once; at most 3 equal sides or congruences in a row, no direct pair repeat, also across the pause; the blocks differ", () => {
    for (let seed = 1; seed <= 150; seed++) {
        const plan = buildEmotionalDotProbePlan(seed * 7919, seed % 2 === 0 ? "de" : "en")
        assert.equal(plan.generatorVersion, EDP_GENERATOR_VERSION)
        assert.equal(plan.practice.length, EDP_STRUCTURE.PRACTICE_TRIALS)
        for (const block of plan.blocks) {
            assert.equal(block.length, EDP_STRUCTURE.TRIALS_PER_BLOCK)
            const keys = block.map((item) => `${item.pair}${item.emoSide}${item.probeAt}`)
            assert.equal(new Set(keys).size, 48)
            for (const cell of EDP_CELLS) assert.equal(block.filter((item) => cellOf(item.emoSide, probeSideOf(item)) === cell).length, EDP_STRUCTURE.PER_CELL_PER_BLOCK)
            assert.ok(longestRun(block, (item) => probeSideOf(item)) <= 3)
            assert.ok(longestRun(block, (item) => item.probeAt) <= 3)
        }
        const all = [...plan.blocks[0], ...plan.blocks[1]]
        assert.ok(satisfiesConstraints(all, EDP_SEQUENCE_CONSTRAINTS), `seed ${seed}`)
        for (let index = 1; index < all.length; index++) assert.notEqual(all[index].pair, all[index - 1].pair)
        assert.notDeepEqual(plan.blocks[0], plan.blocks[1])
        // the practice: 2 pairs x 2 word orders x 2 dot sides
        assert.equal(new Set(plan.practice.map((item) => `${item.pair}${item.swapped}${item.probeSide}`)).size, 8)
        assert.ok(satisfiesConstraints(plan.practice, EDP_PRACTICE_CONSTRAINTS))
    }
    // one seed, one plan
    assert.deepEqual(buildEmotionalDotProbePlan(4242, "de"), buildEmotionalDotProbePlan(4242, "de"))
    assert.equal(blockItems().length, 48)
})

test("a trial shows the pair's words on their sides and the dot at the emotional or the neutral word's place", () => {
    const display = mainDisplay({ pair: 3, emoSide: "R", probeAt: "N" }, DE)
    assert.deepEqual([display.leftWord, display.rightWord, display.probeSide, display.congruent, display.pairId], ["ORDNER", "GEFAHR", "L", false, "D"])
    const practice = practiceDisplay({ pair: 1, swapped: true, probeSide: "R" }, materialOf("en"))
    assert.deepEqual([practice.leftWord, practice.rightWord, practice.probeSide, practice.congruent, practice.emoSide], ["DESK", "WALL", "R", null, null])
})

// --- scoring ------------------------------------------------------------------------

test("the specification's example: medians 500/520 congruent give 510, 530/550 incongruent 540, D = +30; both sides weigh equally at unequal denominators", () => {
    const rows = [
        ...Array.from({ length: 16 }, () => ({ cell: "eLpL" as const, status: "correct", rtMs: 500 })),
        // more trials on one side do not shift the congruent value
        ...Array.from({ length: 30 }, () => ({ cell: "eRpR" as const, status: "correct", rtMs: 520 })),
        ...Array.from({ length: 16 }, () => ({ cell: "eLpR" as const, status: "correct", rtMs: 530 })),
        ...Array.from({ length: 20 }, () => ({ cell: "eRpL" as const, status: "correct", rtMs: 550 }))
    ]
    const scores = dotProbeScores(rows, EDP_THRESHOLDS.MIN_PER_CELL)
    assert.equal(scores.congruent, 510)
    assert.equal(scores.incongruent, 540)
    assert.equal(scores.d, 30)
    assert.equal(scores.base, 525)
    // 15 in one combination: no D
    const fewer = rows.filter((row, index) => !(row.cell === "eLpL" && index === 0))
    assert.equal(dotProbeScores(fewer, EDP_THRESHOLDS.MIN_PER_CELL).d, null)
    assert.equal(dotProbeScores(fewer, EDP_THRESHOLDS.MIN_PER_CELL).counts[0], 15)
})

test("answers: under 150 ms premature, 150 to 1500 ms valid, over 1500 a timeout; wrong side an error; the first answer counts", () => {
    assert.equal(classifyAnswer(149, "L", "L"), "premature")
    assert.equal(classifyAnswer(149, "R", "L"), "premature")
    assert.equal(classifyAnswer(150, "L", "L"), "correct")
    assert.equal(classifyAnswer(1500, "L", "L"), "correct")
    assert.equal(classifyAnswer(1501, "L", "L"), "timeout")
    assert.equal(classifyAnswer(400, "R", "L"), "error")
    const early = trial("eLpL", { kind: "answer", side: "L", rtMs: 48, method: "key" })
    assert.equal(early.status, "premature")
    assert.equal(early.rtMs, 48)
    const late = trial("eLpL", { kind: "answer", side: "L", rtMs: 1500.6, method: "touch" })
    assert.equal(late.status, "timeout")
    assert.equal(late.response, null)
    const none = trial("eRpL", { kind: "timeout" })
    assert.equal(none.status, "timeout")
    const hidden = trial("eRpR", { kind: "technical", reason: "hidden" })
    assert.deepEqual([hidden.status, hidden.technical, hidden.response, hidden.rtMs], ["technical", "hidden", null, null])
})

test("frames: a long interval from the cross to the dot, a word pair a frame off its plan, or a long first dot frame make the trial technical; the answer stays unscored", () => {
    const fine = checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog() })
    assert.equal(fine.fault, null)
    assert.ok(Math.abs((fine.wordMs ?? 0) - 500) < 0.01)
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog({ stall: 30 }) }).fault, "frameStall")
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog({ wordFrames: FRAMES.words + 2 }) }).fault, "wordDuration")
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog({ probeInterval: 26 }) }).fault, "probeInterval")
    const stalled = trial("eLpL", { kind: "answer", side: "L", rtMs: 420, method: "key" }, 1, evenLog({ stall: 40 }))
    assert.deepEqual([stalled.status, stalled.technical, stalled.response, stalled.rtMs], ["technical", "frameStall", "L", 420])
    // 60 Hz: 24 frames of cross, 30 of words; 120 Hz: 48 and 60
    assert.deepEqual(framePlanFor(1000 / 60), { fixation: 24, words: 30 })
    assert.deepEqual(framePlanFor(1000 / 120), { fixation: 48, words: 60 })
})

test("frames: an answer or the time limit before the dot's second frame bounds its first interval from below, so a stall after the dot's frame is still technical", () => {
    // the dot's first interval is logged only at the next frame; a stalled main thread can let the answer in first
    const unlogged = (): EdpFrameLog => {
        const log = evenLog()
        return { onsets: log.onsets, intervals: { ...log.intervals, probe: [] } }
    }
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: unlogged(), endMs: 200 }).fault, "probeInterval")
    // within 1.5 frames of the dot no conclusion is possible
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: unlogged(), endMs: 20 }).fault, null)
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: unlogged() }).fault, null)
    // a logged interval keeps deciding on its own
    assert.equal(checkDotProbePresentation({ frameMs: FRAME_MS, frames: FRAMES, log: evenLog(), endMs: 200 }).fault, null)
    const blind = trial("eLpL", { kind: "answer", side: "L", rtMs: 200, method: "key" }, 1, unlogged())
    assert.deepEqual([blind.status, blind.technical, blind.response, blind.rtMs, blind.probeIntervalMs], ["technical", "probeInterval", "L", 200, null])
    const early = trial("eLpL", { kind: "answer", side: "L", rtMs: 20, method: "key" }, 1, unlogged())
    assert.deepEqual([early.status, early.technical], ["premature", null])
    const late = trial("eLpL", { kind: "timeout" }, 1, unlogged())
    assert.deepEqual([late.status, late.technical], ["technical", "probeInterval"])
    assert.deepEqual([trial("eLpL", { kind: "timeout" }).status, trial("eLpL", { kind: "timeout" }).technical], ["timeout", null])
})

test("the summary: cells, D, D1, D2, base RTs, accuracy without premature answers, timeouts as not correct, the codes and the block rules (8 per combination and block)", () => {
    const records = person([500, 520, 530, 550], [490, 530, 520, 520])
    // extra trials: an error, a timeout and a premature answer in congruent trials, a technical one
    records.splice(records.length - 1, 0,
        trial("eLpL", { kind: "answer", side: "R", rtMs: 450, method: "key" }),
        trial("eRpR", { kind: "timeout" }),
        trial("eLpL", { kind: "answer", side: "L", rtMs: 90, method: "key" }),
        trial("eLpR", { kind: "technical", reason: "width" }, 2))
    const summary = summaryOf(records)
    assert.equal(summary.congruentRt, 510)
    assert.equal(summary.incongruentRt, 530)
    assert.equal(summary.dotProbeD, 20)
    assert.equal(summary.d1, 30)
    assert.equal(summary.d2, 10)
    assert.equal(summary.baseRt1, 525)
    assert.equal(summary.baseRt2, 515)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.mainTrials, 100)
    assert.equal(summary.cellCounts, "24|24|24|24")
    // congruent: 48 correct, 1 error, 1 timeout (the premature answer leaves the denominator)
    assert.equal(summary.accCongruentPct, 96)
    assert.equal(summary.accIncongruentPct, 100)
    assert.equal(summary.statusCongruent, "48|1|1|1|0")
    assert.equal(summary.statusIncongruent, "48|0|0|0|1")
    assert.equal(summary.technicalByReason, "0|1|0|0|0|0")
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(shareOfStatus(summary, "error"), 1)
    assert.equal(shareOfStatus(summary, "timeout"), 1)
    // the CSV codes rebuild every number
    const decoded = decodeEmotionalDotProbeCodes(summary)
    assert.equal(decoded.length, 100)
    assert.deepEqual(recomputeFromCodes(summary), { d: 20, d1: 30, d2: 10 })
    assert.equal(edpParsePipe(summary.cellMedians, 4).length, 4)
    assert.deepEqual(edpBlockPipe(summary.cellMediansByBlock, 2, 4), [490, 530, 520, 520])
    assert.ok(hasDotProbeD(summary) && hasBlockValues(summary))
    // 7 valid in a combination of block 2: no D2 (D stays with 19 there)
    const thin = person([500, 520, 530, 550], [490, 530, 520, 520]).filter((record, index) => !(index >= 48 + 36 && index < 48 + 41))
    const thinSummary = summaryOf(thin)
    assert.equal(thinSummary.d2, null)
    assert.equal(thinSummary.baseRt2, null)
    assert.equal(typeof thinSummary.dotProbeD, "number")
    assert.equal(hasBlockValues(thinSummary), false)
})

test("the overall D comes from the pooled combinations: with unequal valid counts per block it is not the mean of D1 and D2", () => {
    const records: EdpRecord[] = []
    for (const block of [1, 2] as const) {
        EDP_CELLS.forEach((cell) => {
            const centre = cell === "eRpL" && block === 2 ? 600 : cell === "eRpL" ? 550 : 500
            // block 2: only 8 correct answers at the neutral word on the left, 4 errors
            const correctCount = cell === "eRpL" && block === 2 ? 8 : 12
            for (let k = 0; k < correctCount; k++) records.push(correct(cell, centre + (k - (correctCount - 1) / 2) * 2, block))
            for (let k = correctCount; k < 12; k++) records.push(trial(cell, { kind: "answer", side: cell[3] === "L" ? "R" : "L", rtMs: 400, method: "key" }, block))
        })
    }
    records.push(endRecord())
    const summary = summaryOf(records)
    // block 1: incongruent (500 + 550) / 2 = 525, D1 = 25; block 2: (500 + 600) / 2 = 550, D2 = 50
    assert.equal(summary.d1, 25)
    assert.equal(summary.d2, 50)
    // pooled: the 20 answers at the neutral word on the left have the median 558, so D = 29, not 37.5
    assert.equal(summary.dotProbeD, 29)
    assert.notEqual(summary.dotProbeD, ((summary.d1 as number) + (summary.d2 as number)) / 2)
})

test("skipped, ended early and repeated runs: their reasons, no D after an early end, the task's quality rule", () => {
    const skipped = summaryOf([endRecord({ skipped: true })])
    assert.deepEqual([skipped.skipped, skipped.effectReason, skipped.mainTrials, skipped.qualityExclude], [true, "skipped", 0, false])
    const records = person([500, 520, 530, 550])
    records[records.length - 1] = endRecord({ endedEarly: true, abortPhase: "pause-block2" })
    const ended = summaryOf(records)
    assert.deepEqual([ended.endedEarly, ended.effectReason, ended.dotProbeD, ended.d1, ended.abortPhase, ended.qualityExclude], [true, "endedEarly", null, null, "pause-block2", true])
    const again = person([500, 520, 530, 550])
    again[again.length - 1] = endRecord({ repeat: true })
    const repeat = summaryOf(again)
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, typeof repeat.dotProbeD], [true, true, "number"])
    assert.equal(isQualityExcluded({ version: "1.0", sessionCode: "A", clientId: "c", summaryId: "s", taskName: "emotional_dot_probe", taskVersion: "1.0", summary: repeat, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z" }), true)
    const tooFew = summaryOf([correct("eLpL", 500), endRecord()])
    assert.equal(tooFew.effectReason, "tooFewTrials")
})

test("summary limits: at most 50 keys, every string at most 400 characters, the request at most 16 KB, also at the worst case", () => {
    // every RT four digits wide, every trial with a code: the longest strings
    const records: EdpRecord[] = []
    const plan = buildEmotionalDotProbePlan(99, "de")
    plan.blocks.forEach((block, blockIndex) => block.forEach((item, index) => records.push(buildEmotionalDotProbeTrialRecord({
        display: mainDisplay(item, DE),
        stage: "main",
        segment: blockIndex === 0 ? "block1" : "block2",
        index: blockIndex * 48 + index,
        end: { kind: "answer", side: probeSideOf(item), rtMs: 1499, method: "assistive" },
        frameMs: FRAME_MS,
        frames: FRAMES,
        log: evenLog(),
        earlyPresses: 99,
        timestampIso: "2026-10-23T10:00:00.000Z"
    }))))
    records.push(endRecord({ endedEarly: true, abortPhase: "pause-practice", windowBlurs: 999, measurements: [] }))
    const summary = summaryOf(records)
    const keys = Object.keys(summary)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    for (const key of keys) {
        const value = summary[key]
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.equal((summary.trialPlan1 as string).length, 144)
    assert.equal((summary.status1 as string).length, 48)
    assert.equal((summary.rt1 as string).length, 48 * 4 + 47)
    for (const key of ["dotProbeD", "congruentRt", "incongruentRt", "d1", "d2", "effectReason", "language", "materialVersion", "trialPlan1", "status1", "rt1"]) assert.ok(key in summary, key)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: "emotional_dot_probe", taskVersion: EMOTIONAL_DOT_PROBE_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

// --- class view ---------------------------------------------------------------------

function classPerson(d: number, d1: number, d2: number, language: "de" | "en" = "de"): Record<string, unknown> {
    // congruent medians 500, incongruent 500 + d per block
    const records = person([500, 500, 500 + d1, 500 + d1], [500, 500, 500 + d2, 500 + d2])
    records[records.length - 1] = endRecord({ language, materialVersion: EDP_MATERIAL_VERSIONS[language] })
    const summary = summaryOf(records)
    assert.equal(summary.dotProbeD, d)
    return summary
}

test("the class view: the mean of the personal D from the persons of the figure, the paired panel, the status table, the methods block and the language warning", () => {
    const people = [classPerson(10, 10, 10), classPerson(-4, -4, -4), classPerson(6, 6, 6, "en")]
    const tooFew = summaryOf([correct("eLpL", 500), endRecord()])
    const presenter = buildInstructorPresenterData("emotional_dot_probe", [...people, tooFew]) as InstructorPresenterSnapshot
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 3)
    assert.ok(Math.abs(hero.mean - 4) < 1e-9)
    assert.equal(presenter.plot!.series.map((item) => item.metric?.count).join(","), "3,3")
    assert.equal(presenter.plot!.series[0].metric!.mean, 500)
    const paired = buildPairedContrast("emotional_dot_probe", [...people, tooFew])
    assert.ok(paired?.stats)
    assert.equal(paired!.stats!.n, 3)
    assert.ok(Math.abs(paired!.stats!.meanDiff - 4) < 1e-9)
    assert.equal(presenter.smallGroupKey, `${PRESENTER}.smallGroupNotes.emotional_dot_probe`)
    assert.ok(presenter.smallGroup)
    const counts = presenter.levelCounts!
    assert.deepEqual(counts.rows.map((row) => row.id), ["congruent", "incongruent"])
    assert.equal(counts.columns.length, 5)
    assert.equal(counts.rows[0].totals[0], 3 * 48 + 1)
    const rows = Object.fromEntries(presenter.methods!.rows.map((row) => [row.id, row.amount]))
    assert.equal(rows.evaluable, 3)
    assert.equal(rows.blocks, 3)
    assert.equal(rows.sameSign, 3)
    assert.equal(rows.runsDe, 3)
    assert.equal(rows.runsEn, 1)
    assert.deepEqual(presenter.methods!.warnings.map((warning) => warning.key), [`${PRESENTER}.methodsWarnings.emotional_dot_probe_mixedLanguages`])
    assert.ok(presenter.mainResult && presenter.mainResult.notInMain === 1)
    // the scatters over the persons with both block values; the companion names the D scatter
    const scatter = presenter.scatters!.find((item) => item.id === "dBlocks")!
    assert.deepEqual([scatter.count, scatter.sameSign, scatter.changedSign, scatter.zero, scatter.minForPlot], [3, 3, 0, 0, 10])
    assert.equal(presenter.projectorCompanionId, "dBlocks")
    const base = presenter.scatters!.find((item) => item.id === "baseBlocks")!
    assert.equal(base.count, 3)
    // never published: no individuals, no scatters
    const stripped = stripPresenterIndividuals(presenter) as InstructorPresenterSnapshot
    assert.equal(stripped.scatters, undefined)
})

test("the language rows and the mixed-language warning count only runs whose main trials enter the class view", () => {
    const people = [classPerson(10, 10, 10), classPerson(-4, -4, -4)]
    // an English device skipped on the start screen, another ended in the practice: no English main pair was shown
    const skippedEn = summaryOf([endRecord({ skipped: true, language: "en", materialVersion: EDP_MATERIAL_VERSIONS.en })])
    const practiceEn = summaryOf([endRecord({ endedEarly: true, abortPhase: "pause-practice", language: "en", materialVersion: EDP_MATERIAL_VERSIONS.en })])
    const presenter = buildInstructorPresenterData("emotional_dot_probe", [...people, skippedEn, practiceEn]) as InstructorPresenterSnapshot
    const rows = Object.fromEntries(presenter.methods!.rows.map((row) => [row.id, row.amount]))
    assert.deepEqual([rows.runsDe, rows.runsEn, rows.skipped, rows.ended], [2, 0, 1, 1])
    assert.deepEqual(presenter.methods!.warnings, [])
    // an English run with main trials raises the warning
    const mixed = buildInstructorPresenterData("emotional_dot_probe", [...people, skippedEn, classPerson(6, 6, 6, "en")]) as InstructorPresenterSnapshot
    assert.equal(Object.fromEntries(mixed.methods!.rows.map((row) => [row.id, row.amount])).runsEn, 1)
    assert.deepEqual(mixed.methods!.warnings.map((warning) => warning.key), [`${PRESENTER}.methodsWarnings.emotional_dot_probe_mixedLanguages`])
    // the D scatter draws zero lines and no diagonal, so its text names the quarters; the status table says the dot's side
    const scatter = presenter.scatters!.find((item) => item.id === "dBlocks")!
    assert.deepEqual([scatter.zeroLines, Boolean(scatter.diagonal)], [true, false])
    for (const messages of [en, de]) assert.doesNotMatch(lookup(messages, `${PRESENTER}.scatterDescriptions.emotional_dot_probe_d`), /diagonal/i)
    assert.match(lookup(en, `${PRESENTER}.levelCountsDescriptions.emotional_dot_probe`), /on the dot's side/)
    // German: a run is a "Teilnahme", a trial a "Durchgang"
    for (const key of ["edpRunsDe", "edpRunsEn", "edpMainTotal"]) assert.match(lookup(de, `${PRESENTER}.labels.${key}`), /Teilnahmen/)
    assert.doesNotMatch(lookup(de, `${PRESENTER}.methodsWarnings.emotional_dot_probe_mixedLanguages`), /Durchg/)
})

test("small sessions: the specification's empty texts, one person as a single round, the block text when nobody has both block values", () => {
    const empty = buildInstructorPresenterData("emotional_dot_probe", [summaryOf([correct("eLpL", 500), endRecord()])]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, `${PRESENTER}.emptyStates.emotional_dot_probe`)
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.emotional_dot_probe`), "Für den Vergleich fehlen mindestens 16 gültige richtige Antworten in einer der vier Kombinationen.")
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.emotional_dot_probe_blocks`), "Für beide Blockwerte werden mindestens 8 gültige richtige Antworten pro Kombination und Block benötigt.")
    const blockScatter = empty.scatters?.find((item) => item.id === "dBlocks")
    assert.equal(blockScatter?.count, 0)
    assert.equal(blockScatter?.emptyKey, `${PRESENTER}.emptyStates.emotional_dot_probe_blocks`)
    const one = buildInstructorPresenterData("emotional_dot_probe", [classPerson(12, 12, 12)]) as InstructorPresenterSnapshot
    assert.equal(one.hero.metric!.count, 1)
    assert.equal(one.heroNoteKey, `${PRESENTER}.heroNotes.emotional_dot_probe`)
    assert.equal(one.singleObservation, true)
    const ten = buildInstructorPresenterData("emotional_dot_probe", Array.from({ length: 10 }, (_, index) => classPerson(index - 4, index - 4, index - 4))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    assert.equal(ten.heroNoteKey ?? null, null)
})

test("the presenter's figures are valid and their ids unique; every key it names exists in both languages", () => {
    const definition = getPresenterDefinition("emotional_dot_probe")!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    for (const key of [
        `${PRESENTER}.levelCountsDescriptions.emotional_dot_probe`, `${PRESENTER}.methodsDescriptions.emotional_dot_probe`, `${PRESENTER}.methodsWarnings.emotional_dot_probe_mixedLanguages`,
        `${PRESENTER}.scatterDescriptions.emotional_dot_probe_d`, `${PRESENTER}.scatterDescriptions.emotional_dot_probe_base`, `${PRESENTER}.scatterBelowMin.emotional_dot_probe`,
        `${PRESENTER}.smallGroupNotes.emotional_dot_probe`, `${PRESENTER}.heroNotes.emotional_dot_probe`, `${PRESENTER}.axes.edpRt`,
        "pages.result.classComparison.taskCaptions.emotional_dot_probe", "tasks.meta.emotional_dot_probe.contentNote"
    ]) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    // the placeholders of the parametrised texts
    assert.match(lookup(de, `${PRESENTER}.levelCountsDescriptions.emotional_dot_probe`), /\{evaluable\}.*\{participations\}/)
    assert.match(lookup(de, `${PRESENTER}.scatterBelowMin.emotional_dot_probe`), /\{min\}/)
    assert.match(lookup(en, `${PRESENTER}.scatterDescriptions.emotional_dot_probe_d`), /\{count, plural/)
})

test("the students' class card shows the class mean in whole ms; the class result pools both languages", () => {
    const people = [classPerson(10, 10, 10), classPerson(-4, -4, -4, "en"), classPerson(6, 6, 6), classPerson(2, 2, 2, "en"), classPerson(0, 0, 0)]
    const values = people.map((summary) => taskDefinitions.emotional_dot_probe.distribution.getValue(summary)).filter((value): value is number => value !== null)
    const snapshot = buildClassResultsSnapshot(values, people.length, values.length, { centre: "mean" })
    assert.equal(snapshot.mean, 2.8)
    assert.equal(snapshot.scoredCount, 5)
})

// --- rehearsal ----------------------------------------------------------------------

test("Simulate class: fresh runs scored by the task's own summary (codes, cells and D agree), stable base RTs, the seed's language; a skipped seed stays skipped", () => {
    const random = seededRandom(77)
    const seed = classPerson(10, 10, 10, "en")
    const base1: number[] = []
    const base2: number[] = []
    for (let index = 0; index < 20; index++) {
        const summary = reconcileSimulatedEmotionalDotProbeSummary({}, seed, random)
        assert.equal(summary.language, "en")
        assert.equal(summary.materialVersion, "dot-probe-en-1")
        assert.deepEqual(recomputeFromCodes(summary), { d: summary.dotProbeD, d1: summary.d1, d2: summary.d2 })
        assert.equal(summary.mainTrials, 96)
        if (hasBlockValues(summary)) {
            base1.push(summary.baseRt1 as number)
            base2.push(summary.baseRt2 as number)
        }
    }
    // the base RTs of the two blocks agree closely
    assert.ok(base1.length >= 15)
    const meanAbs = base1.reduce((sum, value, index) => sum + Math.abs(value - base2[index]), 0) / base1.length
    assert.ok(meanAbs < 40, `${meanAbs}`)
    const skipped = summaryOf([endRecord({ skipped: true })])
    assert.equal(reconcileSimulatedEmotionalDotProbeSummary({}, skipped, random).skipped, true)
    // through the platform's simulator
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: "emotional_dot_probe", taskVersion: "1.0", summary: seed, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 96, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-23T10:00:00.000Z" }, { rng: seededRandom(5) })
    assert.equal(event.summary?.language, "en")
    assert.equal(typeof event.summary?.trialPlan1, "string")
    // a profile draws a tiny true difference
    const profile = drawSimulatedDotProbeProfile(seededRandom(3))
    assert.ok(Math.abs(profile.trueD) < 30)
    const records = simulateEmotionalDotProbeRecords(seededRandom(8), profile, 1000 / 60, { language: "de" })
    assert.equal(records.filter((record) => record.kind === "trial" && record.stage === "practice").length, 8)
})

test("Simulate class: a seed's frame time outside 2 to 100 ms is not used (a posted tiny value would plan millions of frames)", () => {
    for (const frameMs of ["0.001|x|x", "0|0.5|1000", "x|x|x"]) {
        const seed = { ...classPerson(10, 10, 10), frameMs }
        const summary = reconcileSimulatedEmotionalDotProbeSummary({}, seed, seededRandom(11))
        const used = edpParsePipe(summary.frameMs, 3)
        assert.ok(used.every((value) => value !== null && Math.abs(value - 1000 / 60) < 0.01), `${frameMs}: ${String(summary.frameMs)}`)
        assert.equal(summary.mainTrials, 96)
    }
    const slow = reconcileSimulatedEmotionalDotProbeSummary({}, { ...classPerson(10, 10, 10), frameMs: "x|8.333|8.333" }, seededRandom(12))
    assert.ok(edpParsePipe(slow.frameMs, 3).every((value) => value !== null && Math.abs(value - 8.333) < 0.01), String(slow.frameMs))
})

// --- registration, duration, texts --------------------------------------------------

test("the task definition: experimental, held until the reveal, closes at the reveal, not ranked, an observed value, the content note, no settings, its room", () => {
    const definition = taskDefinitions.emotional_dot_probe
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Two Words and a Dot")
    assert.equal(definition.instructorName, "Emotional dot probe: a methods demonstration")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.configFields.length, 0)
    assert.equal(definition.assignmentFor, undefined)
    assert.equal(lookup(de, "tasks.meta.emotional_dot_probe.contentNote"), "Einige Wörter betreffen Angst, Konflikte und Schmerz. Du kannst die Aufgabe überspringen.")
    assert.equal(definition.distribution.getValue({ dotProbeD: 12.5 }), 12.5)
    assert.equal(definition.distribution.getValue({ dotProbeD: 12.5, endedEarly: true }), null)
    assert.equal(taskLibraryInfo.emotional_dot_probe.categoryId, "emotion_attention")
    // a 336 px window and the 330 px stage fit; 320 px do not
    assert.deepEqual(windowMinimumFor(definition), { width: EDP_STAGE.width + EDP_STAGE.chrome.width, height: EDP_STAGE.height + EDP_STAGE.chrome.height })
    assert.equal(isViewportTooSmall(336, 400, windowMinimumFor(definition)), false)
    assert.equal(isViewportTooSmall(320, 400, windowMinimumFor(definition)), true)
})

test("the duration model mirrors the timing constants: about 3.4 min typical, about 5.9 min when every window runs out; the catalogue shows 4-5 min, slow up to 6", () => {
    assert.deepEqual([EDP_TIMING.FIXATION_MS, EDP_TIMING.WORDS_MS, EDP_TIMING.RESPONSE_LIMIT_MS, EDP_TIMING.ITI_MS, EDP_TIMING.FEEDBACK_MS, EDP_TIMING.TIMEOUT_NOTE_MS, EDP_TIMING.THANKS_MS], [400, 500, 1500, 300, 500, 500, 1500])
    assert.deepEqual([EDP_STRUCTURE.PRACTICE_TRIALS, EDP_STRUCTURE.MAIN_TRIALS, EDP_STRUCTURE.BLOCKS], [8, 96, 2])
    assert.equal(estimateTaskDurationMs("emotional_dot_probe", {}, "typical"), 201600)
    assert.equal(estimateTaskDurationMs("emotional_dot_probe", {}, "limit"), 353600)
    assert.deepEqual(getTaskDurationRange("emotional_dot_probe", {}), { min: 4, max: 5, slowMax: 6 })
    assert.equal(getTaskDurationLabel("emotional_dot_probe", {})?.kind, "range")
})

test("no breakable space between a number and its unit in the task's student strings and keys", () => {
    const files = ["src/lib/tasks/emotional_dot_probe.tsx", "src/lib/tasks/emotionalDotProbeMaterials.ts"]
    for (const file of files) {
        const text = fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
        text.split("\n").forEach((line, index) => {
            if (line.trim().startsWith("//")) return
            assert.ok(!BREAKABLE_UNIT.test(line), `${file}:${index + 1}: ${line.trim()}`)
        })
    }
    const tables = (["instructions", "runner", "summary"] as const).map((section) => getRuntimeReplacementTable("de", "emotional_dot_probe", section))
    for (const table of tables) {
        for (const [key, value] of Object.entries(table.exact)) {
            assert.ok(!BREAKABLE_UNIT.test(key), key)
            assert.ok(!BREAKABLE_UNIT.test(value), value)
        }
    }
    const keys = [
        "tasks.meta.emotional_dot_probe.description", "tasks.meta.emotional_dot_probe.mobileTouchHint", "tasks.meta.emotional_dot_probe.contentNote",
        "tasks.library.emotional_dot_probe.studentAction", "tasks.library.emotional_dot_probe.lectureHallFit", "tasks.library.emotional_dot_probe.principle",
        "tasks.library.emotional_dot_probe.resultHint", "pages.result.classComparison.taskCaptions.emotional_dot_probe",
        `${PRESENTER}.levelCountsDescriptions.emotional_dot_probe`, `${PRESENTER}.methodsDescriptions.emotional_dot_probe`
    ]
    for (const key of keys) {
        assert.ok(!BREAKABLE_UNIT.test(lookup(en, key)), `en ${key}`)
        assert.ok(!BREAKABLE_UNIT.test(lookup(de, key)), `de ${key}`)
    }
    // the specification's teaching note verbatim, the overlap sentence, the question first
    assert.match(lookup(de, "tasks.library.emotional_dot_probe.teachingNote"), /^Die Dot-Probe-Aufgabe versucht, räumliche Aufmerksamkeit über Antwortzeiten nach einem Wortpaar zu erschließen\./)
    assert.match(lookup(de, "tasks.library.emotional_dot_probe.teachingNote"), /verwenden dieselben 24 emotionalen und neutralen Wörter \(in beiden Sprachen\)/)
    assert.match(lookup(de, "tasks.library.emotional_dot_probe.discussionQuestions"), /^Wie ähnlich sind die beiden Blockwerte\?/)
})
