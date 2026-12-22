import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    AMP_CONDITIONS,
    ampTrialCode,
    buildAmpPlan,
    buildAmpTrialRecord,
    categoryForSide,
    classifyAmpTrial,
    computeAffectMisattributionSummary,
    countedPracticeTrials,
    decodeAmpTrials,
    isTimelyPracticeAnswer,
    reconcileSimulatedAffectMisattributionSummary,
    satisfiesAmpMainOrder,
    sideForCategory,
    sideForKey,
    simulateAmpRecords,
    type AmpCondition,
    type AmpEndRecord,
    type AmpItem,
    type AmpRecord,
    type AmpTrial,
    type AmpTrialEnd
} from "../src/lib/tasks/affectMisattributionLogic"
import {
    AMP_DEMO_SYMBOL_IDS,
    AMP_MAIN_SYMBOL_IDS,
    AMP_MASK,
    AMP_MATERIAL_INFO,
    AMP_PHOTOS,
    AMP_PRACTICE_SYMBOL_IDS,
    AMP_SYMBOLS,
    photosOf
} from "../src/lib/tasks/affectMisattributionMaterials"
import {
    AMP_SYMBOL_GEOMETRY,
    checkMask,
    checkSymbol,
    exactInkArea,
    rasterInk,
    rasterInkShare,
    rasterOverlap,
    type AmpStroke
} from "../src/lib/tasks/affectMisattributionGeometry"
import type { SummaryEvent } from "../src/lib/apiContract"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { getTaskMaterialCredits } from "../src/lib/tasks/materialCredits"
import { buildInstructorPresenterData, buildPairedContrast } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { toCsv } from "../src/lib/server/csv"
import { AMP_STRUCTURE, AMP_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"

// the repository (npm test and a single file run with tsx both start there)
const PROJECT_ROOT = process.cwd()

// --- the photos -------------------------------------------------------------------

// width and height from a JPEG's start-of-frame segment
function jpegSize(buffer: Buffer): { width: number; height: number } | null {
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null
    let offset = 2
    while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) return null
        const marker = buffer[offset + 1]
        const length = buffer.readUInt16BE(offset + 2)
        if (marker >= 0xc0 && marker <= 0xc2) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) }
        offset += 2 + length
    }
    return null
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

test("the photo manifest keeps the rules of the specification", () => {
    assert.equal(AMP_PHOTOS.length, 24)
    assert.equal(new Set(AMP_PHOTOS.map((photo) => photo.id)).size, 24)
    assert.equal(new Set(AMP_PHOTOS.map((photo) => photo.file)).size, 24)
    for (const photo of AMP_PHOTOS) {
        // required fields
        assert.match(photo.id, /^I\d{1,3}$/)
        assert.equal(photo.file, `${photo.id}.jpg`)
        assert.ok(photo.theme.length > 0 && photo.source.length > 0)
        assert.ok(["animal", "object", "scene"].includes(photo.category), photo.id)
        // valence by group: at least 5.0 positive, at most 3.0 negative
        if (photo.group === "positive") assert.ok(photo.valence >= 5.0, photo.id)
        else assert.ok(photo.valence <= 3.0, photo.id)
        assert.ok(photo.arousal >= 1 && photo.arousal <= 7, photo.id)
        // only Pixabay originals (documented reuse)
        assert.equal(photo.source, "Pixabay")
    }
    for (const group of ["positive", "negative"] as const) {
        const main = photosOf(group, "main")
        assert.equal(main.length, 10)
        assert.deepEqual(["animal", "object", "scene"].map((category) => main.filter((photo) => photo.category === category).length), [4, 3, 3])
        assert.equal(photosOf(group, "practice").length, 2)
    }
    // the main groups' mean arousal differs by at most 0.5
    const gap = Math.abs(mean(photosOf("positive", "main").map((photo) => photo.arousal)) - mean(photosOf("negative", "main").map((photo) => photo.arousal)))
    assert.ok(gap <= 0.5, `${gap}`)
    // the credits name the source with links and the retrieval date
    assert.match(AMP_MATERIAL_INFO.oasis.doi, /^https:\/\/doi\.org\/10\.3758\/s13428-016-0715-3$/)
    assert.equal(AMP_MATERIAL_INFO.retrieved, "2026-10-14")
    assert.equal(getTaskMaterialCredits("affect_misattribution")?.entries.length, 24)
    assert.equal(getTaskMaterialCredits("stroop_short"), null)
})

test("every photo file is there: a JPEG of 500 x 400 px, at most about 50 KB", () => {
    const folder = path.join(PROJECT_ROOT, "public", AMP_MATERIAL_INFO.photoBase)
    const files = fs.readdirSync(folder).filter((name) => name.endsWith(".jpg")).sort()
    assert.deepEqual(files, AMP_PHOTOS.map((photo) => photo.file).sort())
    for (const photo of AMP_PHOTOS) {
        const buffer = fs.readFileSync(path.join(folder, photo.file))
        assert.deepEqual(jpegSize(buffer), { width: 500, height: 400 }, photo.file)
        assert.ok(buffer.length <= 52 * 1024, `${photo.file}: ${buffer.length}`)
    }
})

// --- the symbols and the mask ---------------------------------------------------------

test("68 symbols: six strokes (2 H, 2 V, 2 D), 2-4 crossings, no closed outline, ink 10-20 %, inside the central 80 %", () => {
    const ids = Object.keys(AMP_SYMBOLS).sort()
    assert.deepEqual(ids, [...AMP_DEMO_SYMBOL_IDS, ...AMP_PRACTICE_SYMBOL_IDS, ...AMP_MAIN_SYMBOL_IDS].sort())
    assert.equal(ids.length, 68)
    for (const id of ids) {
        const strokes = AMP_SYMBOLS[id]
        const check = checkSymbol(strokes)
        assert.ok(check.valid, `${id}: ${check.faults.join(", ")}`)
        assert.ok(check.crossings >= 2 && check.crossings <= 4, id)
        // the raster count agrees with the exact area
        const raster = rasterInkShare(strokes, 4)
        assert.ok(raster >= AMP_SYMBOL_GEOMETRY.MIN_INK && raster <= AMP_SYMBOL_GEOMETRY.MAX_INK, `${id}: ${raster}`)
        assert.ok(Math.abs(raster - check.ink) < 0.004, `${id}: raster ${raster} vs exact ${check.ink}`)
    }
})

test("the symbols are distinct: no two share more than half of their ink", () => {
    const rasters = Object.entries(AMP_SYMBOLS).map(([id, strokes]) => ({ id, raster: rasterInk(strokes, 1) }))
    for (let a = 0; a < rasters.length; a++) {
        for (let b = a + 1; b < rasters.length; b++) {
            const overlap = rasterOverlap(rasters[a].raster, rasters[b].raster)
            assert.ok(overlap <= AMP_SYMBOL_GEOMETRY.MAX_OVERLAP, `${rasters[a].id} ${rasters[b].id}: ${overlap}`)
        }
    }
})

test("the geometry rules catch a closed box, a plus, touching strokes, a stroke outside and too little ink", () => {
    const valid = AMP_SYMBOLS.Z01
    assert.ok(checkSymbol(valid).valid)
    // a hash (two horizontals across two verticals): a closed outline
    const hash: AmpStroke[] = [
        { kind: "H", x1: 30, y1: 60, x2: 130, y2: 60 },
        { kind: "H", x1: 30, y1: 100, x2: 130, y2: 100 },
        { kind: "V", x1: 60, y1: 30, x2: 60, y2: 130 },
        { kind: "V", x1: 100, y1: 30, x2: 100, y2: 130 },
        { kind: "D", x1: 20, y1: 140, x2: 50, y2: 110 },
        { kind: "D", x1: 115, y1: 140, x2: 140, y2: 115 }
    ]
    assert.ok(checkSymbol(hash).faults.includes("closedOutline"))
    // a plus in the middle of both strokes
    const plus: AmpStroke[] = [
        { kind: "H", x1: 40, y1: 80, x2: 120, y2: 80 },
        { kind: "V", x1: 80, y1: 40, x2: 80, y2: 120 },
        { kind: "H", x1: 20, y1: 20, x2: 60, y2: 20 },
        { kind: "V", x1: 140, y1: 90, x2: 140, y2: 140 },
        { kind: "D", x1: 20, y1: 140, x2: 50, y2: 110 },
        { kind: "D", x1: 100, y1: 30, x2: 130, y2: 60 }
    ]
    assert.ok(checkSymbol(plus).faults.includes("dominantCross"))
    // two parallel strokes 8 px apart (centre lines): touching
    const parallel: AmpStroke[] = [{ kind: "H", x1: 30, y1: 40, x2: 100, y2: 40 }, { kind: "H", x1: 30, y1: 48, x2: 100, y2: 48 }]
    assert.ok(checkSymbol(parallel).faults.includes("touching"))
    // a stroke whose two ends lie near other strokes: a frame
    const frame: AmpStroke[] = [
        { kind: "H", x1: 40, y1: 40, x2: 120, y2: 40 },
        { kind: "V", x1: 40, y1: 60, x2: 40, y2: 120 },
        { kind: "V", x1: 120, y1: 60, x2: 120, y2: 120 }
    ]
    assert.ok(checkSymbol(frame).faults.includes("frame"))
    // outside the central 80 %
    assert.ok(checkSymbol([{ ...valid[0], y1: 15, y2: 15 }, ...valid.slice(1)]).faults.includes("outside"))
    // the exact area: rectangles minus the crossings' overlaps
    const single: AmpStroke[] = [{ kind: "H", x1: 20, y1: 80, x2: 120, y2: 80 }]
    assert.equal(exactInkArea(single), 600)
    assert.ok(checkSymbol(single).faults.includes("ink"))
})

test("the mask: 16 x 16 cells, 128 black and 128 white", () => {
    assert.deepEqual(checkMask(AMP_MASK), { valid: true, cells: 256, black: 128 })
    assert.equal(checkMask(AMP_MASK.replace("1", "0")).valid, false)
})

// --- the orders -------------------------------------------------------------------------

function checkPlan(seed: number) {
    const plan = buildAmpPlan(seed)
    assert.equal(plan.sections.length, 2)
    const main = plan.sections.flat()
    assert.equal(main.length, 60)
    for (const section of plan.sections) {
        assert.equal(section.length, 30)
        for (const condition of AMP_CONDITIONS) assert.equal(section.filter((item) => item.condition === condition).length, 10)
        // each main photo once per section
        const ids = section.filter((item) => item.photoId).map((item) => item.photoId)
        assert.equal(new Set(ids).size, 20)
    }
    // every symbol exactly once
    assert.deepEqual(main.map((item) => item.symbolId).sort(), [...AMP_MAIN_SYMBOL_IDS].sort())
    // at most two equal conditions in a row, never two grey squares, at
    // least 5 other trials between the two showings of a photo
    assert.ok(longestRun(main, (item) => item.condition) <= 2, `${seed}`)
    for (let index = 1; index < main.length; index++) {
        assert.ok(!(main[index].condition === "neutral" && main[index - 1].condition === "neutral"), `${seed} grey at ${index}`)
    }
    for (const photo of photosOf("positive", "main").concat(photosOf("negative", "main"))) {
        const places = main.flatMap((item, index) => (item.photoId === photo.id ? [index] : []))
        assert.equal(places.length, 2)
        assert.ok(places[1] - places[0] - 1 >= 5, `${seed} ${photo.id} ${places}`)
    }
    assert.ok(satisfiesAmpMainOrder(main))
    // practice: 2/2/2, U01-U06 once, no two grey squares in a row, the
    // repeat with the same pairs in another order
    assert.equal(plan.practice.length, 2)
    for (const round of plan.practice) {
        assert.equal(round.length, 6)
        for (const condition of AMP_CONDITIONS) assert.equal(round.filter((item) => item.condition === condition).length, 2)
        assert.deepEqual(round.map((item) => item.symbolId).sort(), [...AMP_PRACTICE_SYMBOL_IDS].sort())
        for (let index = 1; index < round.length; index++) assert.ok(!(round[index].condition === "neutral" && round[index - 1].condition === "neutral"))
    }
    const pairs = (round: AmpItem[]) => round.map((item) => `${item.photoId}:${item.symbolId}`).sort()
    assert.deepEqual(pairs(plan.practice[0]), pairs(plan.practice[1]))
    assert.notDeepEqual(plan.practice[0].map((item) => item.symbolId), plan.practice[1].map((item) => item.symbolId))
    return plan
}

test("10,000 seeds: 30 + 30 main trials, 20 per condition, every photo twice, every symbol once, the order rules", () => {
    for (let seed = 1; seed <= 10000; seed++) checkPlan(seed)
})

test("the same seed rebuilds the same plan; the symbols are dealt to the conditions independently of the seed", () => {
    assert.deepEqual(buildAmpPlan(4242), buildAmpPlan(4242))
    // where Z01 lands: about a third in each condition over 3000 seeds
    // (chi-square with 2 degrees of freedom below the 0.1 % bound of 13.8)
    const counts: Record<AmpCondition, number> = { positive: 0, neutral: 0, negative: 0 }
    const seeds = 3000
    for (let seed = 1; seed <= seeds; seed++) {
        const item = buildAmpPlan(seed * 7919).sections.flat().find((entry) => entry.symbolId === "Z01")
        counts[item!.condition] += 1
    }
    const expected = seeds / 3
    const chiSquare = AMP_CONDITIONS.reduce((sum, condition) => sum + ((counts[condition] - expected) ** 2) / expected, 0)
    assert.ok(chiSquare < 13.8, `${JSON.stringify(counts)} ${chiSquare}`)
})

// --- records ------------------------------------------------------------------------------

const ITEM: AmpItem = { condition: "positive", photoId: "I256", symbolId: "Z17" }
// onsets of a regular trial at 60 Hz: photo 66.7, blank 116.7, symbol 100 ms
const ONSETS = { fixation: 1000, prime: 1500, blank: 1566.7, symbol: 1683.3, mask: 1783.3 }

function record(end: AmpTrialEnd, overrides: Partial<{ item: AmpItem; onsets: Partial<Record<"fixation" | "prime" | "blank" | "symbol" | "mask", number>>; stage: "practice" | "main"; index: number; side: "left" | "right" }> = {}): AmpTrial {
    return buildAmpTrialRecord({
        item: overrides.item ?? ITEM,
        stage: overrides.stage ?? "main",
        index: overrides.index ?? 0,
        practiceRound: overrides.stage === "practice" ? 1 : null,
        end,
        pleasantSide: overrides.side ?? "left",
        onsets: overrides.onsets ?? ONSETS,
        frameMs: 1000 / 60,
        earlyPresses: 0,
        timestampIso: "2026-10-14T10:00:00.000Z"
    })
}

const answerAt = (rt: number, side: "left" | "right" = "left"): AmpTrialEnd => ({ kind: "answer", side, atMs: ONSETS.mask + rt, method: "key" })

test("the answer window: 100 and 5000 ms are valid, 99 ms an anticipation, later or none a timeout", () => {
    assert.equal(classifyAmpTrial(record(answerAt(100))), "valid")
    assert.equal(classifyAmpTrial(record(answerAt(5000))), "valid")
    assert.equal(classifyAmpTrial(record(answerAt(99))), "anticipation")
    // a late timer: an answer after the limit is a timeout, its side not kept
    const late = record(answerAt(5001))
    assert.equal(classifyAmpTrial(late), "timeout")
    assert.equal(late.side, null)
    assert.equal(late.timeout, true)
    assert.equal(classifyAmpTrial(record({ kind: "timeout" })), "timeout")
    // the side maps to the category under the assigned side
    assert.equal(record(answerAt(700, "left"), { side: "left" }).response, "pleasant")
    assert.equal(record(answerAt(700, "left"), { side: "right" }).response, "unpleasant")
    assert.equal(categoryForSide("right", "right"), "pleasant")
    assert.equal(sideForCategory("pleasant", "right"), "right")
    assert.equal(sideForKey({ key: "f" }), "left")
    assert.equal(sideForKey({ key: "J", code: "KeyJ" }), "right")
    assert.equal(sideForKey({ key: "x" }), null)
    // the measured phases
    const regular = record(answerAt(700))
    assert.equal(regular.primeMs, 66.7)
    assert.equal(regular.blankMs, 116.6)
    assert.equal(regular.symbolMs, 100)
    assert.equal(regular.technical, null)
})

test("the 100 and 5000 ms rules apply to the measured time: 99.6 ms an anticipation, 4999.6 valid, 5000.4 a timeout", () => {
    const early = record(answerAt(99.6))
    assert.equal(early.rtMs, 99)
    assert.equal(classifyAmpTrial(early), "anticipation")
    const late = record(answerAt(4999.6))
    assert.equal(late.rtMs, 4999)
    assert.equal(classifyAmpTrial(late), "valid")
    const over = record(answerAt(5000.4))
    assert.equal(over.rtMs, null)
    assert.equal(over.response, null)
    assert.equal(classifyAmpTrial(over), "timeout")
    // the stored time is rounded down, never up into the valid window
    assert.equal(record(answerAt(100.4)).rtMs, 100)
    assert.equal(classifyAmpTrial(record(answerAt(100))), "valid")
})

test("interruptions and the 35 ms rule make a trial technical; nothing is filled in", () => {
    const hidden = record({ kind: "technical", reason: "hidden" })
    assert.equal(classifyAmpTrial(hidden), "technical")
    assert.equal(hidden.response, null)
    assert.equal(hidden.timeout, false)
    const blur = record({ kind: "technical", reason: "blur" })
    assert.equal(blur.technical, "blur")
    // a symbol phase 36 ms too long: technical, the answer kept but not scored
    const slowSymbol = record(answerAt(700), { onsets: { ...ONSETS, mask: ONSETS.symbol + 136 } })
    assert.equal(slowSymbol.technical, "timing")
    assert.equal(slowSymbol.response, "pleasant")
    assert.equal(classifyAmpTrial(slowSymbol), "technical")
    // 35 ms off is still within the rule
    assert.equal(record(answerAt(700), { onsets: { ...ONSETS, mask: ONSETS.symbol + 135 } }).technical, null)
    const shortPrime = record(answerAt(700), { onsets: { ...ONSETS, blank: ONSETS.prime + 39 } })
    assert.equal(shortPrime.technical, "timing")
})

test("the practice gate: answers within 0-5000 ms count, also under 100 ms; voided trials do not", () => {
    const trials = [
        record(answerAt(50), { stage: "practice" }),
        record(answerAt(800), { stage: "practice", index: 1 }),
        record({ kind: "timeout" }, { stage: "practice", index: 2 }),
        record({ kind: "technical", reason: "hidden" }, { stage: "practice", index: 3 }),
        record(answerAt(900), { stage: "practice", index: 3 })
    ]
    assert.equal(countedPracticeTrials(trials, 1).length, 4)
    assert.equal(countedPracticeTrials(trials, 1).filter(isTimelyPracticeAnswer).length, 3)
})

test("the practice gate at its boundary: exactly four timely answers of six pass", () => {
    assert.equal(AMP_STRUCTURE.PRACTICE_PASS, 4)
    const trials = [
        // under 100 ms: counts for the gate
        record(answerAt(50), { stage: "practice", index: 0 }),
        record({ kind: "timeout" }, { stage: "practice", index: 1 }),
        // a phase off its plan: the trial is technical, the timely answer counts
        record(answerAt(700), { stage: "practice", index: 2, onsets: { ...ONSETS, mask: ONSETS.symbol + 136 } }),
        record(answerAt(700), { stage: "practice", index: 3 }),
        record(answerAt(900), { stage: "practice", index: 4 }),
        // an answer after the limit is no answer
        record(answerAt(5001), { stage: "practice", index: 5 })
    ]
    assert.equal(trials[2].technical, "timing")
    const counted = countedPracticeTrials(trials, 1)
    assert.equal(counted.length, 6)
    const timely = counted.filter(isTimelyPracticeAnswer).length
    assert.equal(timely, 4)
    assert.ok(timely >= AMP_STRUCTURE.PRACTICE_PASS)
    // the summary without the runner's count reaches the same verdict
    const summary = computeAffectMisattributionSummary(trials)
    assert.equal(summary.practiceTimely1, 4)
    assert.equal(summary.practicePassed, true)
})

// --- summaries ---------------------------------------------------------------------------

const END: AmpEndRecord = {
    kind: "end",
    skipped: false,
    practiceTimely: [6],
    pleasantSide: "left",
    seed: 99,
    generatorVersion: "amp-gen-1",
    materialVersion: "amp-1",
    uiLanguage: "de",
    awareness: "symbols",
    frameMeasurements: [16.667, 16.666, 16.668],
    devicePixelRatio: 2
}

// a complete run: per condition the pleasant answers among the 20 trials,
// the rest unpleasant; extras turn the first trials of a condition into
// timeouts or technical trials
function run(pleasant: Record<AmpCondition, number>, extras: { timeouts?: Partial<Record<AmpCondition, number>>; technical?: Partial<Record<AmpCondition, number>>; trials?: number } = {}): AmpRecord[] {
    const plan = buildAmpPlan(31)
    const main = plan.sections.flat().slice(0, extras.trials ?? 60)
    const seen: Record<AmpCondition, number> = { positive: 0, neutral: 0, negative: 0 }
    const records: AmpRecord[] = main.map((item, index) => {
        const order = seen[item.condition]++
        const timeouts = extras.timeouts?.[item.condition] ?? 0
        const technical = extras.technical?.[item.condition] ?? 0
        if (order < timeouts) return record({ kind: "timeout" }, { item, index })
        if (order < timeouts + technical) return record({ kind: "technical", reason: "blur" }, { item, index })
        const answeredBefore = order - timeouts - technical
        const category = answeredBefore < pleasant[item.condition] ? "pleasant" : "unpleasant"
        return record(answerAt(650, sideForCategory(category, "left")), { item, index })
    })
    return [...records, END]
}

test("the shares per condition and the difference in points, from the valid judgements", () => {
    const summary = computeAffectMisattributionSummary(run({ positive: 14, neutral: 10, negative: 6 }))
    assert.equal(summary.positivePct, 70)
    assert.equal(summary.neutralPct, 50)
    assert.equal(summary.negativePct, 30)
    assert.equal(summary.ampDelta, 40)
    assert.equal(summary.effectReason, null)
    assert.equal(summary.posPleasant, 14)
    assert.equal(summary.posValid, 20)
    assert.equal(summary.complete, true)
    assert.equal(summary.mainTrials, 60)
    assert.equal(summary.validCount, 60)
    assert.equal(summary.allSameResponse, false)
    assert.equal(summary.awareness, "symbols")
    assert.equal(summary.language, "de")
    assert.equal(summary.pleasantSide, "left")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.primeMsMedian, 66.7)
    assert.equal(summary.symbolMsMedian, 100)
    assert.equal(summary.frameMs, 16.67)
    // the platform's ingest limits: at most 60 keys, strings up to 400 characters
    assert.ok(Object.keys(summary).length <= 60, `${Object.keys(summary).length}`)
    assert.equal(summary.trialsSection1.length, 389)
    assert.equal(summary.trialsSection2.length, 389)
})

test("timeouts and technical trials stay out of the denominator, 0 and 100 are normal values", () => {
    const summary = computeAffectMisattributionSummary(run({ positive: 15, neutral: 0, negative: 0 }, { timeouts: { positive: 5 }, technical: { negative: 2 } }))
    // 15 of 15 valid after a positive photo, none after the others
    assert.equal(summary.posValid, 15)
    assert.equal(summary.posTimeout, 5)
    assert.equal(summary.positivePct, 100)
    assert.equal(summary.neutralPct, 0)
    assert.equal(summary.negTechnical, 2)
    assert.equal(summary.negValid, 18)
    assert.equal(summary.negativePct, 0)
    assert.equal(summary.ampDelta, 100)
    assert.equal(summary.timeoutCount, 5)
    assert.equal(summary.technicalCount, 2)
    assert.equal(summary.techBlur, 2)
})

test("11 valid judgements in a condition: no difference (tooFewValid); 12 are enough", () => {
    const eleven = computeAffectMisattributionSummary(run({ positive: 5, neutral: 5, negative: 5 }, { timeouts: { neutral: 9 } }))
    assert.equal(eleven.neuValid, 11)
    assert.equal(eleven.effectReason, "tooFewValid")
    assert.equal(eleven.ampDelta, null)
    // the shares stay descriptive
    assert.equal(eleven.positivePct, 25)
    const twelve = computeAffectMisattributionSummary(run({ positive: 5, neutral: 5, negative: 5 }, { timeouts: { neutral: 8 } }))
    assert.equal(twelve.effectReason, null)
    assert.equal(twelve.ampDelta, 0)
})

test("an unfinished run, a failed practice, a skipped task; a constant rater keeps a valid zero", () => {
    const unfinished = computeAffectMisattributionSummary(run({ positive: 10, neutral: 10, negative: 10 }, { trials: 59 }))
    assert.equal(unfinished.effectReason, "incomplete")
    assert.equal(unfinished.complete, false)
    assert.equal(unfinished.ampDelta, null)
    const practice = [record({ kind: "timeout" }, { stage: "practice" })]
    const failed = computeAffectMisattributionSummary([...practice, { ...END, practiceTimely: [2, 3], awareness: null }])
    assert.equal(failed.effectReason, "practiceFailed")
    assert.equal(failed.practicePassed, false)
    assert.equal(failed.mainTrials, 0)
    assert.equal(failed.awareness, null)
    const skipped = computeAffectMisattributionSummary([{ ...END, skipped: true, practiceTimely: [], awareness: null }])
    assert.equal(skipped.effectReason, "skipped")
    assert.equal(skipped.skipped, true)
    const constant = computeAffectMisattributionSummary(run({ positive: 20, neutral: 20, negative: 20 }))
    assert.equal(constant.allSameResponse, true)
    assert.equal(constant.ampDelta, 0)
    assert.equal(constant.effectReason, null)
})

// the run's records with another end record
function withEnd(records: AmpRecord[], end: Partial<AmpEndRecord>): AmpRecord[] {
    return records.map((entry) => ((entry as AmpEndRecord).kind === "end" ? { ...(entry as AmpEndRecord), ...end } : entry))
}

test("the practice rounds: [4] and [3, 4] pass, [3, 3] ends the run without the main part", () => {
    const once = computeAffectMisattributionSummary(withEnd(run({ positive: 14, neutral: 10, negative: 6 }), { practiceTimely: [4] }))
    assert.equal(once.practicePassed, true)
    assert.equal(once.practiceRounds, 1)
    assert.equal(once.effectReason, null)
    const repeated = computeAffectMisattributionSummary(withEnd(run({ positive: 14, neutral: 10, negative: 6 }), { practiceTimely: [3, 4] }))
    assert.equal(repeated.practicePassed, true)
    assert.equal(repeated.practiceRounds, 2)
    assert.equal(repeated.practiceTimely2, 4)
    assert.equal(repeated.effectReason, null)
    const failed = computeAffectMisattributionSummary([{ ...END, practiceTimely: [3, 3], awareness: null }])
    assert.equal(failed.practicePassed, false)
    assert.equal(failed.effectReason, "practiceFailed")
})

test("one source for the headline, the bars and the paired panel: 12 of 18 against 6 of 18", () => {
    const summary = computeAffectMisattributionSummary(run({ positive: 12, neutral: 10, negative: 6 }, { timeouts: { positive: 2, negative: 2 } }))
    assert.equal(summary.posValid, 18)
    assert.equal(summary.negValid, 18)
    // the shares keep three decimals, the difference comes from them
    assert.equal(summary.positivePct, 66.667)
    assert.equal(summary.negativePct, 33.333)
    assert.equal(summary.ampDelta, 33.334)
    const people = [
        summary as unknown as Record<string, unknown>,
        computeAffectMisattributionSummary(run({ positive: 13, neutral: 10, negative: 7 }, { timeouts: { positive: 2, negative: 2 } })) as unknown as Record<string, unknown>,
        computeAffectMisattributionSummary(run({ positive: 11, neutral: 9, negative: 4 }, { timeouts: { positive: 1, negative: 5 } })) as unknown as Record<string, unknown>
    ]
    const presenter = buildInstructorPresenterData("affect_misattribution", people)
    const paired = buildPairedContrast("affect_misattribution", people)
    assert.ok(presenter?.hero.metric && presenter.plot && paired?.stats)
    // the headline and the paired panel: the same number, also at the displayed decimal
    assert.ok(Math.abs(presenter.hero.metric.mean - paired.stats.meanDiff) < 1e-9, `${presenter.hero.metric.mean} ${paired.stats.meanDiff}`)
    assert.equal(presenter.hero.metric.mean.toFixed(1), paired.stats.meanDiff.toFixed(1))
    // the bars are the class means of the same stored shares
    const bar = (id: string) => presenter.plot?.series.find((item) => item.id === id)?.metric?.mean ?? NaN
    assert.ok(Math.abs((bar("positive") - bar("negative")) - presenter.hero.metric.mean) < 1e-9)
    // a single person: hero, bars and paired panel at one decimal
    const single = buildInstructorPresenterData("affect_misattribution", [people[0]])
    assert.equal(single?.hero.metric?.mean.toFixed(1), "33.3")
    assert.equal(single?.plot?.series[0].metric?.mean.toFixed(1), "66.7")
    assert.equal(single?.plot?.series[2].metric?.mean.toFixed(1), "33.3")
    // the paired panel's pair of that person: positive minus negative of the stored shares
    const pair = paired.pairs[0]
    assert.equal(pair ? (pair[0] - pair[1]).toFixed(1) : null, "33.3")
})

test("a repeated run keeps its values but leaves the class figure (the first participation counts)", () => {
    const first = computeAffectMisattributionSummary(run({ positive: 14, neutral: 10, negative: 6 }))
    assert.equal(first.repeat, false)
    assert.equal(first.qualityExclude, false)
    const repeat = computeAffectMisattributionSummary(withEnd(run({ positive: 16, neutral: 10, negative: 4 }), { repeat: true }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.ampDelta, 60)
    // the platform's ingest limit
    assert.ok(Object.keys(repeat).length <= 60, `${Object.keys(repeat).length}`)
})

test("the trial strings: 12 characters per trial, decoded back", () => {
    const records = run({ positive: 14, neutral: 10, negative: 6 }, { timeouts: { neutral: 1 }, technical: { negative: 1 } })
    const trials = records.filter((entry): entry is AmpTrial => (entry as AmpTrial).kind === "trial")
    const code = ampTrialCode(trials.find((trial) => trial.condition === "positive" && trial.response === "pleasant")!)
    assert.match(code, /^p\d{3}\d{2}a0650v$/)
    const summary = computeAffectMisattributionSummary(records)
    const decoded = [...decodeAmpTrials(summary.trialsSection1), ...decodeAmpTrials(summary.trialsSection2)]
    assert.equal(decoded.length, 60)
    assert.deepEqual(decoded.map((trial) => trial.symbolId).sort(), [...AMP_MAIN_SYMBOL_IDS].sort())
    assert.equal(decoded.filter((trial) => trial.outcome === "o").length, 1)
    assert.equal(decoded.filter((trial) => trial.outcome === "b").length, 1)
    assert.equal(decoded.filter((trial) => trial.condition === "neutral").every((trial) => trial.photoId === null), true)
    assert.deepEqual(decodeAmpTrials("garbage"), [])
    // the instructor guide's examples
    assert.equal(ampTrialCode(record({ kind: "technical", reason: "hidden" }, { item: { condition: "neutral", photoId: null, symbolId: "Z54" } })), "g00054x----h")
    assert.equal(ampTrialCode(record({ kind: "answer", side: "left", atMs: ONSETS.mask + 743, method: "key" }, { item: ITEM })), "p25617a0743v")
    assert.equal(ampTrialCode(record({ kind: "timeout" }, { item: { condition: "negative", photoId: "I5", symbolId: "Z03" } })), "n00503x----o")
})

test("the trial strings survive the CSV export: no formula guard, a section starting with a positive photo decodes to 30 trials", () => {
    let seed = 1
    while (buildAmpPlan(seed).sections[0][0].condition !== "positive") seed++
    const records: AmpRecord[] = buildAmpPlan(seed).sections.flat().map((item, index) => record(answerAt(700), { item, index }))
    const summary = computeAffectMisattributionSummary([...records, END])
    assert.match(summary.trialsSection1, /^p\d{5}[au]0700v,/)
    for (const germanLocale of [false, true]) {
        const csv = toCsv(["trialsSection1", "trialsSection2"], [{ trialsSection1: summary.trialsSection1, trialsSection2: summary.trialsSection2 }], { germanLocale })
        const row = csv.split("\r\n")[1]
        // both cells quoted for their commas, neither prefixed with an apostrophe
        const cells = row.match(/"(?:[^"]|"")*"/g) ?? []
        assert.equal(cells.length, 2, row.slice(0, 40))
        const unquoted = cells.map((cell) => cell.slice(1, -1).replace(/""/g, '"'))
        assert.equal(unquoted[0], summary.trialsSection1)
        assert.ok(!unquoted[0].startsWith("'"))
        assert.equal(decodeAmpTrials(unquoted[0]).length, 30)
        assert.equal(decodeAmpTrials(unquoted[1]).length, 30)
        assert.equal(decodeAmpTrials(unquoted[0])[0].condition, "positive")
    }
})

// --- the class view ------------------------------------------------------------------------

function personWith(pleasant: Record<AmpCondition, number>, extras: Parameters<typeof run>[1] = {}) {
    return computeAffectMisattributionSummary(run(pleasant, extras)) as unknown as Record<string, unknown>
}

test("the presenter: three bars of the same people, the mean difference with its interval, the paired panel in points", () => {
    const people = [
        personWith({ positive: 14, neutral: 10, negative: 6 }),
        personWith({ positive: 12, neutral: 11, negative: 8 }),
        personWith({ positive: 10, neutral: 10, negative: 10 }),
        personWith({ positive: 16, neutral: 12, negative: 4 }),
        personWith({ positive: 11, neutral: 9, negative: 9 }),
        // not in the figure: too few valid judgements
        personWith({ positive: 5, neutral: 5, negative: 5 }, { timeouts: { neutral: 10 } })
    ]
    const presenter = buildInstructorPresenterData("affect_misattribution", people)
    assert.ok(presenter && presenter.plot)
    assert.deepEqual(presenter.plot.series.map((item) => item.metric?.count), [5, 5, 5])
    assert.deepEqual(presenter.plot.series.map((item) => item.id), ["positive", "neutral", "negative"])
    // drawn as bars from 0 on the percent axis
    assert.equal(presenter.plot.bars, true)
    assert.equal(presenter.plot.domain, "percent")
    // the hero: the mean of 40, 20, 0, 60, 10 points
    assert.equal(presenter.hero.metric?.count, 5)
    assert.equal(presenter.hero.metric?.mean, 26)
    assert.ok((presenter.hero.metric?.ciLow ?? 0) < 26 && (presenter.hero.metric?.ciHigh ?? 0) > 26)
    assert.equal(presenter.smallGroup, undefined)
    assert.deepEqual(presenter.mainResult?.reasons?.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["tooFew", 1]])
    assert.equal(presenter.afterRevealNoteKey, "pages.instructorSession.results.presenter.afterRevealNotes.affect_misattribution")
    // the methods block
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)
    assert.equal(row("validPersons")?.amount, 5)
    assert.equal(row("complete")?.amount, 6)
    assert.equal(row("tooFew")?.amount, 1)
    assert.equal(row("timeouts")?.amount, 10)
    assert.equal(row("primeMs")?.amount, 66.7)
    // the closing question over everyone counted
    const card = (id: string) => presenter.cards.find((item) => item.id === id)
    assert.equal(card("awareSymbols")?.metric?.count, 6)
    assert.equal(card("awareSymbols")?.metric?.mean, 100)
    // the paired panel: positive minus negative, in points
    const paired = buildPairedContrast("affect_misattribution", people)
    assert.ok(paired && paired.stats)
    assert.equal(paired.differenceOrder, "aMinusB")
    assert.equal(paired.pairs.length, 5)
    assert.equal(paired.stats.meanDiff, 26)
    assert.equal(paired.value?.unitLabel, "pts")
})

test("n = 0 shows the empty text, n = 1 to 4 the small-group line (n = 1 without an interval)", () => {
    const invalid = personWith({ positive: 5, neutral: 5, negative: 5 }, { timeouts: { neutral: 10 } })
    const empty = buildInstructorPresenterData("affect_misattribution", [invalid])
    assert.equal(empty?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.affect_misattribution")
    assert.equal(empty?.plot, null)
    const one = buildInstructorPresenterData("affect_misattribution", [personWith({ positive: 14, neutral: 10, negative: 6 })])
    assert.equal(one?.hero.metric?.count, 1)
    assert.equal(one?.smallGroup, true)
    assert.equal(one?.hero.metric?.ciLow, one?.hero.metric?.mean)
    const four = buildInstructorPresenterData("affect_misattribution", Array.from({ length: 4 }, () => personWith({ positive: 14, neutral: 10, negative: 6 })))
    assert.equal(four?.smallGroup, true)
})

test("one valid judgement and 59 timeouts: no statement about judging every symbol alike; the card and the methods row leave it out", () => {
    const records: AmpRecord[] = buildAmpPlan(31).sections.flat().map((item, index) => (index === 0 ? record(answerAt(700), { item, index }) : record({ kind: "timeout" }, { item, index })))
    const slow = computeAffectMisattributionSummary([...records, END])
    assert.equal(slow.validCount, 1)
    assert.equal(slow.effectReason, "tooFewValid")
    assert.equal(slow.allSameResponse, null)
    const constant = personWith({ positive: 20, neutral: 20, negative: 20 })
    assert.equal(constant.allSameResponse, true)
    const presenter = buildInstructorPresenterData("affect_misattribution", [slow as unknown as Record<string, unknown>, constant, personWith({ positive: 14, neutral: 10, negative: 6 })])
    const card = presenter?.cards.find((item) => item.id === "sameResponse")
    assert.equal(card?.metric?.count, 2)
    assert.equal(card?.metric?.mean, 50)
    assert.equal(presenter?.methods?.rows.find((item) => item.id === "same")?.amount, 1)
})

test("the presenter: a repeated run is counted under its own reason and in the methods block, never in the figure", () => {
    const counted = [personWith({ positive: 14, neutral: 10, negative: 6 }), personWith({ positive: 12, neutral: 10, negative: 8 })]
    // kept apart by the server (or quality-excluded): only counted
    const repeat = computeAffectMisattributionSummary(withEnd(run({ positive: 18, neutral: 10, negative: 2 }), { repeat: true })) as unknown as Record<string, unknown>
    const presenter = buildInstructorPresenterData("affect_misattribution", counted, undefined, [repeat])
    assert.equal(presenter?.hero.metric?.count, 2)
    assert.equal(presenter?.hero.metric?.mean, 30)
    const reasons = presenter?.mainResult?.reasons ?? []
    assert.equal(reasons[0].id, "repeat")
    assert.equal(reasons[0].labelKey, "pages.instructorSession.results.presenter.labels.ampReasonRepeat")
    assert.deepEqual(reasons.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["repeat", 1]])
    const row = (id: string) => presenter?.methods?.rows.find((item) => item.id === id)?.amount
    assert.equal(row("repeats"), 1)
    assert.equal(row("complete"), 2)
    assert.equal(row("validPersons"), 2)
})

test("the closing question: the five cards over the persons who answered, 'prefer not to say' named as such", () => {
    const answers = ["symbols", "pictures", "both", "unsure", "none"] as const
    const people = answers.map((awareness) => computeAffectMisattributionSummary(withEnd(run({ positive: 14, neutral: 10, negative: 6 }), { awareness })) as unknown as Record<string, unknown>)
    // a run that never reached the question
    people.push(computeAffectMisattributionSummary(withEnd(run({ positive: 14, neutral: 10, negative: 6 }), { awareness: null })) as unknown as Record<string, unknown>)
    const presenter = buildInstructorPresenterData("affect_misattribution", people)
    const cards = ["awareSymbols", "awarePictures", "awareBoth", "awareUnsure", "awareNone"].map((id) => presenter?.cards.find((item) => item.id === id))
    for (const card of cards) {
        assert.equal(card?.metric?.count, 5)
        assert.equal(card?.metric?.mean, 20)
    }
    // the five shares add up to the persons who answered
    assert.equal(cards.reduce((sum, card) => sum + (card?.metric?.mean ?? 0), 0), 100)
    assert.equal(cards[4]?.label, "Closing question: prefer not to say")
    assert.equal(cards[4]?.labelKey, "pages.instructorSession.results.presenter.labels.ampAwareNone")
})

test("by device: the split counts the valid differences, at least 5 per device group", () => {
    const laptops = Array.from({ length: 6 }, () => personWith({ positive: 14, neutral: 10, negative: 6 }))
    const phones = Array.from({ length: 4 }, () => personWith({ positive: 12, neutral: 10, negative: 8 }))
    const evaluation = evaluateDeviceSplit({
        counts: { laptop: 6, phone: 4, tablet: 0, unknown: 0 },
        laptop: { count: 6, presenter: buildInstructorPresenterData("affect_misattribution", laptops), groups: null },
        phone: { count: 4, presenter: buildInstructorPresenterData("affect_misattribution", phones), groups: null }
    })
    assert.equal(evaluation.available, false)
    assert.deepEqual(evaluation.evaluable, { laptop: 6, phone: 4 })
})

// --- the task -----------------------------------------------------------------------------------

test("the task: experimental, no settings, the side balanced by the server, held until the reveal, the room of the frame", () => {
    const definition = taskDefinitions.affect_misattribution
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Judging symbols")
    assert.equal(definition.instructorName, "Affect Misattribution Procedure (AMP)")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "pleasantSide", levels: ["left", "right"] }] })
    assert.equal(definition.contentNote, "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.")
    assert.equal(definition.contentNoteKey, "tasks.meta.affect_misattribution.contentNote")
    assert.equal("requiredSummaryKeys" in definition, false)
    // the headline: the personal difference
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.getValue({ ampDelta: 25 }), 25)
    assert.equal(definition.distribution.getValue({ ampDelta: null }), null)
    // a 320 px phone in portrait offers the working area; a short landscape window does not
    assert.deepEqual(windowMinimumFor(definition), { width: 320, height: 340 })
    assert.equal(isViewportTooSmall(320, 640, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(740, 320, windowMinimaFor(definition)), true)
    // the duration: 3-5 min, slow up to about 7; the model shows the 5-s case
    assert.deepEqual(getTaskDurationRange("affect_misattribution"), { min: 3, max: 5, slowMax: 7 })
    const typical = estimateTaskDurationMs("affect_misattribution") ?? 0
    const slow = estimateTaskDurationMs("affect_misattribution", undefined, "limit") ?? 0
    assert.ok(typical >= 150000 && typical <= 300000, `${typical}`)
    assert.ok(slow >= 400000 && slow <= 450000, `${slow}`)
    // the main part alone with 5-s answers: almost six minutes
    const mainSlow = AMP_STRUCTURE.MAIN_TRIALS * (AMP_TIMING.FIXATION_MS + AMP_TIMING.PRIME_MS + AMP_TIMING.BLANK_MS + AMP_TIMING.SYMBOL_MS + AMP_TIMING.RESPONSE_LIMIT_MS + AMP_TIMING.ITI_MS)
    assert.ok(mainSlow > 5.5 * 60000 && mainSlow < 6.5 * 60000, `${mainSlow}`)
})

test("a simulated class: the assigned side kept, summaries through the ingest rules, a positive class difference", () => {
    const seedRecords = simulateAmpRecords(seededRandom(5), { base: 0.5, effect: 0.2, timeoutRate: 0.01, anticipationRate: 0, technicalRate: 0 }, "left")
    const seedSummary = computeAffectMisattributionSummary(seedRecords) as unknown as Record<string, unknown>
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "seed",
        summaryId: "seed",
        taskName: "affect_misattribution",
        taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 60, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-14T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random, assignment: { pleasantSide: index % 2 === 0 ? "left" : "right" } }))
    for (const [index, event] of events.entries()) {
        const parsed = parseSummaryEvent(event)
        assert.ok(parsed.ok, JSON.stringify(parsed))
        assert.equal(event.summary.pleasantSide, index % 2 === 0 ? "left" : "right")
    }
    const presenter = buildInstructorPresenterData("affect_misattribution", events.map((event) => event.summary as Record<string, unknown>))
    assert.ok(presenter?.hero.metric)
    assert.ok(presenter.hero.metric.mean > 0, `${presenter.hero.metric.mean}`)
    assert.ok(presenter.hero.metric.count >= 15)
    // every simulated value is in range and consistent
    for (const event of events) {
        const summary = event.summary as Record<string, number | null>
        if (typeof summary.ampDelta === "number") assert.ok(Math.abs(summary.ampDelta - ((summary.positivePct as number) - (summary.negativePct as number))) <= 0.15, JSON.stringify(summary))
        for (const key of ["positivePct", "neutralPct", "negativePct"]) {
            if (summary[key] !== null) assert.ok((summary[key] as number) >= 0 && (summary[key] as number) <= 100)
        }
    }
    // a skipped seed stays skipped
    const skipped = reconcileSimulatedAffectMisattributionSummary({ pleasantSide: "right" }, { skipped: true, pleasantSide: "left", repeat: true, qualityExclude: true }, seededRandom(1))
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.pleasantSide, "right")
    // a synthetic student is never a repeat
    assert.equal(skipped.repeat, false)
    assert.equal(skipped.qualityExclude, false)
    assert.ok(events.every((event) => event.summary.repeat === false))
})
