import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { buildClassResultsSnapshot, classCentreValue } from "../src/lib/classResults"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { isQualityExcluded } from "../src/lib/qualityExclusion"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import {
    EFS_FACE,
    EFS_FACE_RECIPES,
    EFS_POSITION_CENTRES,
    exactPositionCentre,
    lineLength,
    quadraticApexY,
    quadraticLength
} from "../src/lib/tasks/emotionalFaceSearchGeometry"
import {
    absentItem,
    accuracyOf,
    blockTargetsOf,
    buildEmotionalFaceSearchPlan,
    buildEmotionalFaceSearchTrialRecord,
    computeEmotionalFaceSearchSummary,
    countLongIntervals,
    decodeEmotionalFaceSearchCodes,
    drawSimulatedSearchProfile,
    EFS_ACC_CELL_IDS,
    EFS_SEQUENCE_CONSTRAINTS,
    efsParsePipe,
    facesOf,
    hasAbsentComparison,
    hasAccuracyComparison,
    hasSearchComparison,
    isFieldComplete,
    isStalledOnset,
    outcomeOf,
    presentItem,
    ratingOf,
    reconcileSimulatedEmotionalFaceSearchSummary,
    responseOfSide,
    roundSigned1,
    sideOfResponse,
    signedWholeMsText,
    simulateEmotionalFaceSearchRecords,
    trialsByAccuracyCell,
    type EfsEndRecord,
    type EfsItem,
    type EfsRecord,
    type EfsStage,
    type EfsTrialEnd
} from "../src/lib/tasks/emotionalFaceSearchLogic"
import { emotionalFaceSearchAnnotations } from "../src/lib/tasks/emotionalFaceSearchPresenter"
import { buildInstructorPresenterData, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    EFS_BLOCK_ORDERS,
    EFS_GENERATOR_VERSION,
    EFS_GEOMETRY,
    EFS_MATERIAL_VERSION,
    EFS_PRESENT_KEYS,
    EFS_STAGE,
    EFS_STRUCTURE,
    EFS_THRESHOLDS,
    EFS_TIMING,
    taskDefinitions,
    type EfsBlockOrder,
    type EfsPresentKey
} from "../src/lib/tasks/taskMetadata"
import { longestRun, satisfiesConstraints, seededRandom } from "../src/lib/tasks/taskSequence"

const F60 = 1000 / 60

// --- helpers: a run as the runner would record it ----------------------------------

interface Decision {
    end: EfsTrialEnd
    drawOk?: boolean
    firstIntervalMs?: number
}

// the correct side of an item for a key mapping
const correctSide = (item: EfsItem, presentKey: EfsPresentKey) => sideOfResponse(item.present ? "present" : "absent", presentKey)
const wrongSide = (item: EfsItem, presentKey: EfsPresentKey) => sideOfResponse(item.present ? "absent" : "present", presentKey)

function trialOf(item: EfsItem, stage: EfsStage, index: number, presentKey: EfsPresentKey, decision: Decision) {
    return buildEmotionalFaceSearchTrialRecord({
        item,
        stage,
        index,
        presentKey,
        end: decision.end,
        frameMs: F60,
        fixationMs: 500,
        firstIntervalMs: decision.firstIntervalMs ?? F60,
        drawOk: decision.drawOk ?? true,
        earlyPresses: 0,
        blurred: false,
        timestampIso: "2026-10-23T10:00:00.000Z"
    })
}

function endRecord(overrides: Partial<EfsEndRecord> = {}): EfsEndRecord {
    return {
        kind: "end",
        skipped: false,
        skipPhase: null,
        seed: 7,
        generatorVersion: EFS_GENERATOR_VERSION,
        materialVersion: EFS_MATERIAL_VERSION,
        blockOrder: "FAAF",
        presentKey: "F",
        uiLanguage: "en",
        devicePixelRatio: 1,
        measurements: [{ segment: "practice", frameMs: F60, longIntervals: 0 }, { segment: "block1", frameMs: F60, longIntervals: 0 }],
        ratings: { friendly: 4, angry: 2, order: "FA" },
        repeat: false,
        ...overrides
    }
}

function run(decide: (item: EfsItem, index: number) => Decision, options: { seed?: number; blockOrder?: EfsBlockOrder; presentKey?: EfsPresentKey; mainCount?: number; end?: Partial<EfsEndRecord> } = {}): EfsRecord[] {
    const blockOrder = options.blockOrder ?? "FAAF"
    const presentKey = options.presentKey ?? "F"
    const plan = buildEmotionalFaceSearchPlan(options.seed ?? 7, blockOrder)
    const records: EfsRecord[] = plan.practice.map((item, index) => trialOf(item, "practice", index, presentKey, { end: { kind: "answer", side: correctSide(item, presentKey), rtMs: 800, method: "key" } }))
    plan.main.slice(0, options.mainCount ?? plan.main.length).forEach((item, index) => records.push(trialOf(item, "main", index, presentKey, decide(item, index))))
    records.push(endRecord({ seed: options.seed ?? 7, blockOrder, presentKey, ...options.end }))
    return records
}

const answer = (item: EfsItem, rtMs: number, presentKey: EfsPresentKey = "F", correct = true): Decision => ({
    end: { kind: "answer", side: correct ? correctSide(item, presentKey) : wrongSide(item, presentKey), rtMs, method: "key" }
})

// a fixed RT per cell: present friendly 4 / 8, angry 4 / 8, absent + 300
const cellRt = (item: EfsItem) => (item.present ? 0 : 300) + (item.target === "friendly" ? 700 : 650) + (item.setSize === 8 ? 100 : 0)

// --- the plan ------------------------------------------------------------------------

test("the plan over 400 seeds and both block orders: 64 main trials, 8 per cell, each position once per target x set size, 2 + 2 parities per block, the patterns, runs of at most 3", () => {
    for (const blockOrder of EFS_BLOCK_ORDERS) {
        for (let seed = 1; seed <= 400; seed++) {
            const plan = buildEmotionalFaceSearchPlan(seed, blockOrder)
            assert.equal(plan.main.length, EFS_STRUCTURE.MAIN_TRIALS)
            assert.equal(plan.practice.length, EFS_STRUCTURE.PRACTICE_TRIALS)
            assert.equal(plan.generatorVersion, "efs-gen-1")
            assert.equal(plan.materialVersion, "efs-faces-1")
            const targets = blockTargetsOf(blockOrder)
            assert.deepEqual(targets, blockOrder === "FAAF" ? ["friendly", "angry", "angry", "friendly"] : ["angry", "friendly", "friendly", "angry"])
            for (let block = 0; block < EFS_STRUCTURE.BLOCKS; block++) {
                const items = plan.main.slice(block * 16, block * 16 + 16)
                // one fixed target per block, the right block number
                assert.ok(items.every((item) => item.target === targets[block] && item.block === block + 1))
                for (const setSize of [4, 8] as const) {
                    for (const present of [true, false]) {
                        assert.equal(items.filter((item) => item.setSize === setSize && item.present === present).length, EFS_STRUCTURE.PER_CELL_PER_BLOCK)
                    }
                    // two target positions on each parity per block
                    const positions = items.filter((item) => item.present && item.setSize === setSize).map((item) => item.targetPosition as number)
                    assert.equal(positions.filter((position) => position % 2 === 0).length, 2)
                    assert.equal(positions.filter((position) => position % 2 === 1).length, 2)
                }
                // absent set size 4: 2 even + 2 odd patterns per block
                const absent4 = items.filter((item) => !item.present && item.setSize === 4)
                assert.equal(absent4.filter((item) => item.pattern === "even").length, 2)
                assert.equal(absent4.filter((item) => item.pattern === "odd").length, 2)
                // runs of at most 3 within the block
                assert.ok(longestRun(items, (item) => item.setSize) <= 3)
                assert.ok(longestRun(items, (item) => item.present) <= 3)
                assert.ok(satisfiesConstraints(items, EFS_SEQUENCE_CONSTRAINTS))
            }
            for (const target of ["friendly", "angry"] as const) {
                for (const setSize of [4, 8] as const) {
                    for (const present of [true, false]) {
                        assert.equal(plan.main.filter((item) => item.target === target && item.setSize === setSize && item.present === present).length, EFS_STRUCTURE.PER_CELL)
                    }
                    // every position once as the target
                    const positions = plan.main.filter((item) => item.target === target && item.setSize === setSize && item.present).map((item) => item.targetPosition as number).sort((a, b) => a - b)
                    assert.deepEqual(positions, [0, 1, 2, 3, 4, 5, 6, 7])
                }
                const absent4 = plan.main.filter((item) => item.target === target && item.setSize === 4 && !item.present)
                assert.equal(absent4.filter((item) => item.pattern === "even").length, 4)
                assert.equal(absent4.filter((item) => item.pattern === "odd").length, 4)
            }
            // both four-patterns equally often overall
            const four = plan.main.filter((item) => item.setSize === 4)
            assert.equal(four.filter((item) => item.pattern === "even").length, four.filter((item) => item.pattern === "odd").length)
            for (const item of plan.main) {
                assert.equal(item.positions.length, item.setSize)
                if (item.setSize === 4) assert.ok(item.positions.every((position) => position % 2 === (item.pattern === "even" ? 0 : 1)))
                if (item.present) assert.ok(item.positions.includes(item.targetPosition as number))
                else assert.equal(item.targetPosition, null)
                // distractors are always neutral; absent fields neutral only
                const faces = facesOf(item)
                assert.equal(faces.filter((face) => face.type !== "neutral").length, item.present ? 1 : 0)
                assert.ok(faces.every((face) => face.type === "neutral" || face.type === item.target))
            }
            // practice: each combination once, the first block's target first, each half after its intro
            const halves = [plan.practice.slice(0, 4), plan.practice.slice(4)]
            assert.ok(halves[0].every((item) => item.target === targets[0]))
            assert.ok(halves[1].every((item) => item.target !== targets[0]))
            for (const half of halves) {
                for (const setSize of [4, 8] as const) {
                    for (const present of [true, false]) assert.equal(half.filter((item) => item.setSize === setSize && item.present === present).length, 1)
                }
                assert.ok(half.every((item) => item.block === 0))
            }
            assert.ok(plan.ratingOrder === "FA" || plan.ratingOrder === "AF")
        }
    }
    // the same seed and order give the same plan
    assert.deepEqual(buildEmotionalFaceSearchPlan(42, "AFFA"), buildEmotionalFaceSearchPlan(42, "AFFA"))
    assert.notDeepEqual(buildEmotionalFaceSearchPlan(42, "AFFA").main, buildEmotionalFaceSearchPlan(43, "AFFA").main)
})

test("the items: a set size of 8 fills every place, set size 4 the even or the odd ones; a target decides the pattern", () => {
    assert.deepEqual(presentItem("angry", 4, 3, 1).positions, [1, 3, 5, 7])
    assert.equal(presentItem("angry", 4, 3, 1).pattern, "odd")
    assert.deepEqual(presentItem("friendly", 4, 6, 1).positions, [0, 2, 4, 6])
    assert.deepEqual(presentItem("friendly", 8, 5, 2).positions, [0, 1, 2, 3, 4, 5, 6, 7])
    assert.equal(absentItem("friendly", 8, "even", 1).pattern, "all")
    assert.deepEqual(facesOf(presentItem("angry", 4, 3, 1)).map((face) => face.type), ["neutral", "angry", "neutral", "neutral"])
})

// --- the material --------------------------------------------------------------------

test("the faces: the specification's recipe, the same outline, eyes and nose, mirrored mouths of equal length, brows of length sqrt(80)", () => {
    assert.equal(EFS_FACE.RADIUS, 20)
    assert.equal(EFS_FACE.RADIUS * 2, EFS_GEOMETRY.FACE_DIAMETER_PX)
    assert.equal(EFS_FACE.STROKE, 2)
    assert.equal(EFS_FACE.EYE_RADIUS, 1.8)
    assert.deepEqual(EFS_FACE.EYES, [[-7, -4], [7, -4]])
    assert.deepEqual(EFS_FACE.NOSE, { x1: 0, y1: 0, x2: 0, y2: 4 })
    assert.equal(EFS_FACE.LINECAP, "butt")
    assert.equal(EFS_FACE.FILL, "#EEEEEE")
    assert.equal(EFS_FACE.INK, "#000000")
    const friendly = EFS_FACE_RECIPES.friendly
    const angry = EFS_FACE_RECIPES.angry
    const neutral = EFS_FACE_RECIPES.neutral
    assert.equal(friendly.mouth.kind, "curve")
    assert.equal(angry.mouth.kind, "curve")
    if (friendly.mouth.kind !== "curve" || angry.mouth.kind !== "curve" || neutral.mouth.kind !== "line") throw new Error("mouth kinds")
    assert.equal(friendly.mouth.d, "M -9 6 Q 0 16 9 6")
    assert.equal(angry.mouth.d, "M -9 12 Q 0 2 9 12")
    assert.deepEqual(friendly.brows, [{ x1: -11, y1: -8, x2: -3, y2: -12 }, { x1: 3, y1: -12, x2: 11, y2: -8 }])
    assert.deepEqual(angry.brows, [{ x1: -11, y1: -12, x2: -3, y2: -8 }, { x1: 3, y1: -8, x2: 11, y2: -12 }])
    assert.deepEqual(neutral.mouth.line, { x1: -9, y1: 9, x2: 9, y2: 9 })
    // the two curved mouths have the same length (mirror images about y = 9)
    const friendlyLength = quadraticLength(friendly.mouth.from, friendly.mouth.control, friendly.mouth.to)
    const angryLength = quadraticLength(angry.mouth.from, angry.mouth.control, angry.mouth.to)
    assert.ok(Math.abs(friendlyLength - angryLength) < 1e-9)
    assert.ok(Math.abs(friendlyLength - 21.2) < 0.1, String(friendlyLength))
    // every brow is sqrt(80) long; the neutral ones horizontal at y = -10, centred on x = -7 and 7
    for (const recipe of [friendly, angry, neutral]) {
        for (const brow of recipe.brows) assert.ok(Math.abs(lineLength(brow) - Math.sqrt(80)) < 1e-9)
    }
    assert.ok(neutral.brows.every((brow) => brow.y1 === -10 && brow.y2 === -10))
    assert.ok(Math.abs((neutral.brows[0].x1 + neutral.brows[0].x2) / 2 + 7) < 1e-9)
    assert.ok(Math.abs((neutral.brows[1].x1 + neutral.brows[1].x2) / 2 - 7) < 1e-9)
    // the angry mouth's apex is 2 px below the nose's end (butt caps keep them apart)
    assert.equal(quadraticApexY(angry.mouth.from, angry.mouth.control, angry.mouth.to), 7)
    assert.equal(quadraticApexY(friendly.mouth.from, friendly.mouth.control, friendly.mouth.to), 11)
})

test("the eight places: radius 95 around the middle, 0 at the top, clockwise, rounded to whole pixels within 0.2 px of the circle", () => {
    assert.deepEqual(EFS_POSITION_CENTRES, [[160, 65], [227, 93], [255, 160], [227, 227], [160, 255], [93, 227], [65, 160], [93, 93]])
    EFS_POSITION_CENTRES.forEach(([x, y], index) => {
        const [ex, ey] = exactPositionCentre(index)
        assert.ok(Math.hypot(x - ex, y - ey) < 0.25)
        assert.ok(Math.abs(Math.hypot(ex - 160, ey - 160) - 95) < 1e-9)
        // every face stays inside the 320 x 320 field
        assert.ok(x - 20 >= 0 && x + 20 <= 320 && y - 20 >= 0 && y + 20 <= 320)
    })
    // the left/right balance: as many places left of the middle as right of it
    assert.equal(EFS_POSITION_CENTRES.filter(([x]) => x < 160).length, EFS_POSITION_CENTRES.filter(([x]) => x > 160).length)
})

test("the draw check: exactly the planned faces at their places on a 320 x 320 field", () => {
    const item = presentItem("angry", 4, 3, 1)
    const found = facesOf(item).map((face) => ({ position: face.position, type: face.type as string }))
    assert.equal(isFieldComplete(item, found, { width: 320, height: 320 }), true)
    assert.equal(isFieldComplete(item, found.slice(1), { width: 320, height: 320 }), false)
    assert.equal(isFieldComplete(item, found.map((face) => ({ ...face, type: "neutral" })), { width: 320, height: 320 }), false)
    assert.equal(isFieldComplete(item, found, { width: 300, height: 320 }), false)
    assert.equal(isFieldComplete(item, found, null), false)
    assert.equal(isStalledOnset(26, F60), true)
    assert.equal(isStalledOnset(25, F60), false)
    assert.equal(isStalledOnset(F60, F60), false)
    assert.equal(isStalledOnset(null, F60), false)
    assert.equal(countLongIntervals([F60, 30, F60, 40], F60), 2)
})

// --- records and scoring -------------------------------------------------------------

test("a trial record: the side by the key of Present, premature under 150 ms, a timeout is not correct, technical trials never scored", () => {
    const item = presentItem("friendly", 8, 2, 1)
    assert.equal(responseOfSide("left", "F"), "present")
    assert.equal(responseOfSide("left", "J"), "absent")
    assert.equal(sideOfResponse("present", "J"), "right")
    const correct = trialOf(item, "main", 0, "J", { end: { kind: "answer", side: "right", rtMs: 812.4, method: "key" } })
    assert.equal(correct.response, "present")
    assert.equal(correct.correct, true)
    assert.equal(correct.rtMs, 812)
    assert.equal(outcomeOf(correct), "correct")
    const miss = trialOf(item, "main", 0, "J", { end: { kind: "answer", side: "left", rtMs: 900, method: "touch" } })
    assert.equal(miss.response, "absent")
    assert.equal(miss.correct, false)
    assert.equal(outcomeOf(miss), "error")
    const premature = trialOf(item, "main", 0, "F", { end: { kind: "answer", side: "left", rtMs: 149, method: "key" } })
    assert.equal(premature.premature, true)
    assert.equal(outcomeOf(premature), "premature")
    assert.equal(trialOf(item, "main", 0, "F", { end: { kind: "answer", side: "left", rtMs: 150, method: "key" } }).premature, false)
    const timeout = trialOf(item, "main", 0, "F", { end: { kind: "timeout" } })
    assert.equal(timeout.timeout, true)
    assert.equal(timeout.correct, false)
    assert.equal(timeout.response, null)
    // an answer at the limit is a timeout
    assert.equal(trialOf(item, "main", 0, "F", { end: { kind: "answer", side: "left", rtMs: 3000, method: "key" } }).timeout, true)
    const hidden = trialOf(item, "main", 0, "F", { end: { kind: "technical", reason: "hidden" } })
    assert.equal(hidden.technical, "hidden")
    assert.equal(hidden.correct, null)
    assert.equal(hidden.timeout, false)
    // a failed draw check or a stalled first frame: technical, the answer kept unscored
    const drawn = trialOf(item, "main", 0, "F", { end: { kind: "answer", side: "left", rtMs: 700, method: "key" }, drawOk: false })
    assert.equal(drawn.technical, "draw")
    assert.equal(drawn.response, "present")
    assert.equal(drawn.correct, null)
    assert.equal(trialOf(item, "main", 0, "F", { end: { kind: "answer", side: "left", rtMs: 700, method: "key" }, firstIntervalMs: 30 }).technical, "draw")
})

test("the specification's comparison: medians from at least 5 correct valid present answers per cell, friendly minus angry, positive = angry faster", () => {
    const summary = computeEmotionalFaceSearchSummary(run((item) => answer(item, cellRt(item))))
    assert.equal(summary.rtF4, 700)
    assert.equal(summary.rtF8, 800)
    assert.equal(summary.rtA4, 650)
    assert.equal(summary.rtA8, 750)
    assert.equal(summary.diff4, 50)
    assert.equal(summary.diff8, 50)
    assert.equal(summary.searchDiff, 50)
    assert.equal(summary.rtComplete, true)
    // absent trials never enter the present medians; their own medians
    assert.equal(summary.rtAbsent, "1000|1100|950|1050")
    assert.equal(summary.rtCounts, "8|8|8|8|8|8|8|8")
    assert.equal(summary.accByCell, "100|100|100|100|100|100|100|100")
    assert.equal(summary.accComplete, true)
    // halves round away from zero for both signs (no direction favoured)
    assert.equal(roundSigned1(7.75), 7.8)
    assert.equal(roundSigned1(-7.75), -7.8)
    assert.ok(Object.is(roundSigned1(-0.04), 0))
    // the student's whole-ms text: halves away from zero for both signs, a true minus, an unsigned zero
    assert.equal(signedWholeMsText(12.5), "+13")
    assert.equal(signedWholeMsText(-12.5), "−13")
    assert.equal(signedWholeMsText(0.5), "+1")
    assert.equal(signedWholeMsText(-0.5), "−1")
    assert.equal(signedWholeMsText(-0.4), "0")
    assert.equal(signedWholeMsText(0), "0")
    // a friendly advantage gives negative values, shown the same way
    const friendlyFaster = computeEmotionalFaceSearchSummary(run((item) => answer(item, item.target === "friendly" ? 600 : 700)))
    assert.equal(friendlyFaster.diff4, -100)
    assert.equal(friendlyFaster.searchDiff, -100)
    // 4 correct answers in a cell are too few: no median, no comparison, accuracy still complete
    let errorsInF4 = 0
    const tooFew = computeEmotionalFaceSearchSummary(run((item) => {
        const inF4 = item.present && item.target === "friendly" && item.setSize === 4
        if (inF4 && errorsInF4 < 4) {
            errorsInF4 += 1
            return answer(item, 700, "F", false)
        }
        return answer(item, cellRt(item))
    }))
    assert.equal(tooFew.rtF4, null)
    assert.equal(tooFew.diff4, null)
    assert.equal(tooFew.searchDiff, null)
    assert.equal(tooFew.rtComplete, false)
    assert.equal(tooFew.diff8, 50)
    assert.equal(tooFew.accComplete, true)
    assert.equal(accuracyOf(tooFew as unknown as Record<string, unknown>, "PF4"), 50)
    assert.equal(efsParsePipe(tooFew.missesByCell, 4)[0], 4)
    // so the RT n and the accuracy n can differ
    const raw = tooFew as unknown as Record<string, unknown>
    assert.equal(hasSearchComparison(raw), false)
    assert.equal(hasAccuracyComparison(raw), true)
    // exactly 5 correct answers in a cell are enough (the boundary of the rule)
    let errorsAtLimit = 0
    const atLimit = computeEmotionalFaceSearchSummary(run((item) => {
        const inF4 = item.present && item.target === "friendly" && item.setSize === 4
        if (inF4 && errorsAtLimit < 3) {
            errorsAtLimit += 1
            return answer(item, 700, "F", false)
        }
        return answer(item, cellRt(item))
    }))
    assert.equal(efsParsePipe(atLimit.rtCounts, 8)[0], 5)
    assert.equal(atLimit.rtF4, 700)
    assert.equal(atLimit.diff4, 50)
    assert.equal(atLimit.rtComplete, true)
    assert.equal(hasSearchComparison(atLimit as unknown as Record<string, unknown>), true)
})

test("accuracy: correct over technically valid, non-premature trials, a timeout not correct, a cell from 6 such trials; misses, false alarms, timeouts", () => {
    // in the absent friendly-4 cell: 2 technical, 1 premature, 1 timeout, 1 false alarm, 3 correct
    let seen = 0
    const summary = computeEmotionalFaceSearchSummary(run((item) => {
        if (!item.present && item.target === "friendly" && item.setSize === 4) {
            seen += 1
            if (seen <= 2) return { end: { kind: "technical", reason: "hidden" } }
            if (seen === 3) return { end: { kind: "answer", side: "left", rtMs: 90, method: "key" } }
            if (seen === 4) return { end: { kind: "timeout" } }
            if (seen === 5) return answer(item, 900, "F", false)
            return answer(item, 900)
        }
        return answer(item, cellRt(item))
    }))
    const index = EFS_ACC_CELL_IDS.indexOf("AF4")
    // 8 - 2 technical - 1 premature = 5 valid trials: under 6, no accuracy
    assert.equal(efsParsePipe(summary.eligibleByCell, 8)[index], 5)
    assert.equal(efsParsePipe(summary.correctByCell, 8)[index], 3)
    assert.equal(efsParsePipe(summary.accByCell, 8)[index], null)
    assert.equal(summary.accComplete, false)
    assert.equal(efsParsePipe(summary.timeoutsByCell, 8)[index], 1)
    assert.equal(efsParsePipe(summary.falseAlarmsByCell, 4)[0], 1)
    assert.equal(summary.prematureCount, 1)
    assert.equal(summary.technicalCount, 2)
    assert.equal(summary.invalidHidden, 2)
    // the absent median needs 5 correct answers: 3 here
    assert.equal(efsParsePipe(summary.rtAbsent, 4)[0], null)
    // the present comparison is untouched
    assert.equal(summary.rtComplete, true)
    // 6 valid trials with 3 correct: 50 %
    let count = 0
    const six = computeEmotionalFaceSearchSummary(run((item) => {
        if (!item.present && item.target === "angry" && item.setSize === 8) {
            count += 1
            if (count <= 2) return { end: { kind: "technical", reason: "width" } }
            return count <= 5 ? answer(item, 900, "F", false) : answer(item, 900)
        }
        return answer(item, cellRt(item))
    }))
    assert.equal(accuracyOf(six as unknown as Record<string, unknown>, "AA8"), 50)
    assert.equal(six.invalidGeometry, 2)
})

test("the codes rebuild every main trial: block and target, set size, presence, target position, answer, validity, time", () => {
    const records = run((item, index) => (index % 11 === 3 ? { end: { kind: "timeout" } } : index % 13 === 5 ? { end: { kind: "technical", reason: "hidden" } } : answer(item, 500 + index)), { blockOrder: "AFFA", presentKey: "J", seed: 99 })
    const summary = computeEmotionalFaceSearchSummary(records) as unknown as Record<string, unknown>
    const decoded = decodeEmotionalFaceSearchCodes(summary)
    const main = records.filter((record): record is Extract<EfsRecord, { kind: "trial" }> => record.kind === "trial" && record.stage === "main")
    assert.equal(decoded.length, 64)
    decoded.forEach((trial, index) => {
        const record = main[index]
        assert.equal(trial.block, record.block)
        assert.equal(trial.target, record.target)
        assert.equal(trial.setSize, record.setSize)
        assert.equal(trial.present, record.present)
        assert.equal(trial.pattern, record.pattern)
        assert.equal(trial.targetPosition, record.targetPosition)
        assert.equal(trial.response, record.response)
        assert.equal(trial.rtMs, record.technical === null ? record.rtMs : null)
        assert.equal(trial.validity, record.technical ? "h" : record.timeout ? "t" : "v")
    })
    assert.equal((summary.trialPlan as string).length, 128)
    assert.equal((summary.validity as string).length, 64)
    assert.equal((summary.responses as string).length, 64)
    // no cell reads as a formula or a number in a spreadsheet
    for (const key of ["trialPlan", "responses", "validity", "responseTimes", "practiceCodes", "rtCounts", "accByCell"]) {
        const value = summary[key] as string
        assert.ok(!/^[-=+@]/.test(value), key)
        assert.ok(!Number.isFinite(Number(value)), key)
    }
    assert.equal((summary.practiceCodes as string).split("|").length, 8)
    assert.match(summary.practiceCodes as string, /^([FA][EOA][0-7-][PNx][vptghd]\|){7}[FA][EOA][0-7-][PNx][vptghd]$/)
    // the trials shown per accuracy cell
    assert.deepEqual(trialsByAccuracyCell(summary), [8, 8, 8, 8, 8, 8, 8, 8])
})

test("skipped, ended early, a repeat; the summary within the ingest limits even at its longest", () => {
    const skipped = computeEmotionalFaceSearchSummary([endRecord({ skipped: true, skipPhase: "start", ratings: { friendly: null, angry: null, order: "AF" } })])
    assert.equal(skipped.skipped, true)
    assert.equal(skipped.skipPhase, "start")
    assert.equal(skipped.endedEarly, false)
    assert.equal(skipped.mainTrials, 0)
    assert.equal(skipped.rtComplete, false)
    assert.equal(skipped.searchDiff, null)
    const ended = computeEmotionalFaceSearchSummary(run((item) => answer(item, cellRt(item)), { mainCount: 20, end: { skipped: true, skipPhase: "block2" } }))
    assert.equal(ended.endedEarly, true)
    assert.equal(ended.skipped, false)
    assert.equal(ended.skipPhase, "block2")
    assert.equal(ended.mainTrials, 20)
    // a skip after the 64th main trial (a pause before the ratings) only
    // leaves out the optional ratings: a complete run, not ended early
    const afterMain = computeEmotionalFaceSearchSummary(run((item) => answer(item, cellRt(item)), { end: { skipped: true, skipPhase: "ratings", ratings: { friendly: null, angry: null, order: "FA" } } }))
    assert.equal(afterMain.endedEarly, false)
    assert.equal(afterMain.skipped, false)
    assert.equal(afterMain.skipPhase, "ratings")
    assert.equal(afterMain.mainTrials, 64)
    assert.equal(afterMain.rtComplete, true)
    assert.equal(afterMain.ratingFriendly, null)
    const repeat = computeEmotionalFaceSearchSummary(run((item) => answer(item, cellRt(item)), { end: { repeat: true } }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(taskDefinitions.emotional_face_search.distribution.getValue(repeat as unknown as Record<string, unknown>), null)
    // the longest summary: every answer at 2,999 ms, all strings at their longest
    const longest = computeEmotionalFaceSearchSummary(run((item) => answer(item, 2999), { end: { uiLanguage: "de-DE-x-longest", skipped: false } }))
    const raw = longest as unknown as Record<string, unknown>
    assert.ok(Object.keys(raw).length <= 50, `${Object.keys(raw).length} keys`)
    for (const [key, value] of Object.entries(raw)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.equal((raw.responseTimes as string).length, 64 * 4 + 63)
    for (const key of ["rtF4", "rtF8", "rtA4", "rtA8", "diff4", "diff8", "searchDiff", "rtComplete", "accByCell", "accComplete", "blockOrder", "presentKey", "generatorVersion", "materialVersion", "trialPlan", "validity"]) assert.ok(key in raw, key)
    assert.equal(raw.suspectCount, 0)
    assert.equal(raw.timeoutRate, 0)
    // the whole request body under 16 KB and accepted by the ingest
    const event: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCDEF",
        clientId: "00000000-0000-4000-8000-000000000000",
        summaryId: "00000000-0000-4000-8000-000000000001",
        taskName: "emotional_face_search",
        taskVersion: "1.0",
        summary: raw,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 64, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "x".repeat(400), viewportWidth: 1280, viewportHeight: 800 },
        runId: "00000000-0000-4000-8000-000000000002",
        sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
})

// --- the class view -------------------------------------------------------------------

// a complete person: fixed medians per cell and accuracy
function person(f4: number, f8: number, a4: number, a8: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
    const diff4 = f4 - a4
    const diff8 = f8 - a8
    return {
        rtF4: f4, rtF8: f8, rtA4: a4, rtA8: a8, diff4, diff8, searchDiff: (diff4 + diff8) / 2, rtComplete: true,
        rtAbsent: "1000|1100|950|1050", accByCell: "100|87.5|100|87.5|100|100|87.5|100", accComplete: true,
        eligibleByCell: "8|8|8|8|8|8|8|8", correctByCell: "8|7|8|7|8|8|7|8", missesByCell: "0|1|0|1", falseAlarmsByCell: "0|0|1|0", timeoutsByCell: "0|0|0|0|0|0|0|0",
        mainTrials: 64, technicalCount: 0, prematureCount: 0, blockOrder: "FAAF", presentKey: "F", ratingFriendly: 4, ratingAngry: 2,
        uiLanguage: "en", frameMs: "16.67|16.67|16.67|16.67|16.67", repeat: false, qualityExclude: false, skipped: false, endedEarly: false,
        ...extra
    }
}

test("the class view: two equal-weight differences, the overlay of present medians, the accuracy with its own n, the error table, the ratings", () => {
    const definition = getPresenterDefinition("emotional_face_search")
    assert.ok(definition)
    // every figure's options are valid (the overlay, the markers)
    assert.deepEqual(validatePlotOptions(definition!.plot!), [])
    for (const figure of definition!.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition!), [])
    const people = [
        // asymmetric timeouts (accuracy order PF4|PF8|PA4|PA8|AF4|AF8|AA4|AA8):
        // the error table adds the present and the absent cell of each face x set size
        person(700, 800, 650, 760, { timeoutsByCell: "1|0|0|2|0|3|0|0" }),
        person(720, 790, 760, 840, { timeoutsByCell: "0|0|1|0|0|0|0|4" }),
        person(680, 760, 700, 740),
        // RT complete, accuracy incomplete
        person(750, 860, 720, 800, { accByCell: "100|x|100|100|100|100|100|100", accComplete: false, ratingFriendly: null }),
        // accuracy complete, RT incomplete
        person(700, 800, 650, 760, { rtF4: null, diff4: null, searchDiff: null, rtComplete: false, ratingAngry: null })
    ]
    const presenter = buildInstructorPresenterData("emotional_face_search", people) as InstructorPresenterSnapshot
    assert.equal(presenter.hero.metric?.count, 4)
    const expectedHero = [(50 + 40) / 2, (-40 - 50) / 2, (-20 + 20) / 2, (30 + 60) / 2]
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - expectedHero.reduce((sum, value) => sum + value, 0) / 4) < 1e-9)
    // the header: 4 and 8 faces with equal weight (no emphasis), means of the personal differences
    assert.deepEqual(presenter.pairedMeasures?.measures.map((measure) => measure.id), ["faces4", "faces8"])
    assert.equal(presenter.pairedMeasures?.emphasis, undefined)
    assert.ok(Math.abs((presenter.pairedMeasures?.measures[0].metric?.mean as number) - (50 - 40 - 20 + 30) / 4) < 1e-9)
    assert.ok(Math.abs((presenter.pairedMeasures?.measures[1].metric?.mean as number) - (40 - 50 + 20 + 60) / 4) < 1e-9)
    // the main figure: the overlay over 4 / 8 faces, present trials only, individual lines
    assert.equal(presenter.plot?.overlay, true)
    assert.deepEqual(presenter.plot?.categories?.map((category) => category.label), ["4 faces", "8 faces"])
    assert.deepEqual(presenter.plot?.series.map((series) => series.id), ["f4", "f8", "a4", "a8"])
    assert.equal(presenter.plot?.individuals?.length, 4)
    assert.equal(presenter.plot?.title, "Target present: median response time")
    // the accuracy figure: its own people (4 with all eight cells)
    const accuracy = presenter.supplementary?.find((item) => item.id === "accuracy")
    assert.equal(accuracy?.count, 4)
    assert.equal(accuracy?.plot.overlay, true)
    assert.deepEqual(accuracy?.plot.groups?.map((group) => [group.lineStyle, group.marker?.shape, group.marker?.fill]), [["solid", "circle", "filled"], ["solid", "square", "filled"], ["dashed", "circle", "open"], ["dashed", "square", "open"]])
    // the ratings: shares per symbol over its own answers (4 friendly, 4 angry ratings)
    const ratings = presenter.supplementary?.find((item) => item.id === "ratings")
    assert.equal(ratings?.count, 5)
    const friendly4 = ratings?.plot.series.find((series) => series.id === "rf4")
    assert.equal(friendly4?.metric?.count, 4)
    assert.equal(friendly4?.metric?.mean, 100)
    // the absent figure in its disclosure
    const absent = presenter.supplementary?.find((item) => item.id === "absentRt")
    assert.equal(absent?.disclosure?.id, "absent")
    assert.equal(absent?.count, 5)
    // the error table: misses, false alarms, timeouts per present cell
    assert.deepEqual(presenter.levelCounts?.rows.map((row) => [row.id, row.totals]), [["misses", [0, 5, 0, 5]], ["falseAlarms", [0, 0, 5, 0]], ["timeouts", [1, 3, 1, 6]]])
    assert.equal(presenter.levelCounts?.columns.length, 4)
    // the two notes, the small group under 10
    assert.deepEqual(presenter.annotations?.map((annotation) => annotation.id), ["sign", "setSizes"])
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, "pages.instructorSession.results.presenter.smallGroupNotes.emotional_face_search")
    assert.equal(presenter.mainResult?.notInMain, 1)
})

test("nobody, one person, a small group, ten persons", () => {
    const nobody = buildInstructorPresenterData("emotional_face_search", [person(700, 800, 650, 760, { rtF4: null, diff4: null, searchDiff: null, rtComplete: false })]) as InstructorPresenterSnapshot
    assert.equal(nobody.emptyKey, "pages.instructorSession.results.presenter.emptyStates.emotional_face_search")
    assert.equal(nobody.plot, null)
    const one = buildInstructorPresenterData("emotional_face_search", [person(700, 800, 650, 760)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroup, undefined)
    const ten = buildInstructorPresenterData("emotional_face_search", Array.from({ length: 10 }, (_, index) => person(700 + index, 800, 650, 760))) as InstructorPresenterSnapshot
    assert.equal(ten.smallGroup, undefined)
    assert.equal(ten.singleObservation, undefined)
    assert.deepEqual(emotionalFaceSearchAnnotations(0), [])
})

test("the class value is the mean of the two personal differences: hero, student class card; not ranked, an observed value", () => {
    const definition = taskDefinitions.emotional_face_search
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.notRanked, true)
    const people = [person(700, 800, 650, 760), person(720, 790, 760, 840), person(680, 760, 700, 740), person(750, 860, 720, 800), person(700, 800, 700, 800)]
    const values = people.map((summary) => definition.distribution.getValue(summary) as number)
    assert.deepEqual(values, [45, -45, 0, 45, 0])
    const presenter = buildInstructorPresenterData("emotional_face_search", people) as InstructorPresenterSnapshot
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - 9) < 1e-9)
    assert.equal(classCentreValue(values, definition.distribution.classCentre), 9)
    assert.equal(buildClassResultsSnapshot(values, 5, undefined, { centre: definition.distribution.classCentre }).centre, "mean")
    // a skipped run, an incomplete run: no class value
    assert.equal(definition.distribution.getValue({ skipped: true, rtComplete: false, searchDiff: null }), null)
})

test("by device: 5 complete persons per device class enable the view, 4 do not", () => {
    const laptops = buildInstructorPresenterData("emotional_face_search", Array.from({ length: 5 }, () => person(700, 800, 650, 760)))
    const phones = buildInstructorPresenterData("emotional_face_search", Array.from({ length: 5 }, () => person(750, 850, 760, 860)))
    assert.equal(evaluateDeviceSplit({ counts: { laptop: 5, phone: 5, tablet: 1, unknown: 1 }, laptop: { count: 5, presenter: laptops, groups: null }, phone: { count: 5, presenter: phones, groups: null } }).available, true)
    const fewer = buildInstructorPresenterData("emotional_face_search", [...Array.from({ length: 4 }, () => person(750, 850, 760, 860)), person(750, 850, 760, 860, { rtComplete: false, searchDiff: null })])
    assert.equal(evaluateDeviceSplit({ counts: { laptop: 5, phone: 5, tablet: 0, unknown: 0 }, laptop: { count: 5, presenter: laptops, groups: null }, phone: { count: 5, presenter: fewer, groups: null } }).available, false)
    assert.equal(taskDefinitions.emotional_face_search.deviceSplitUnavailableKey, "pages.instructorSession.devices.taskRequirement.emotional_face_search")
})

test("a simulated class: fresh runs of the assigned block order and key through the ingest rules, both signs, consistent values", () => {
    const seedSummary = computeEmotionalFaceSearchSummary(simulateEmotionalFaceSearchRecords(seededRandom(5), drawSimulatedSearchProfile(seededRandom(6)), { blockOrder: "FAAF", presentKey: "F" })) as unknown as Record<string, unknown>
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABCD",
        clientId: "seed",
        summaryId: "seed",
        taskName: "emotional_face_search",
        taskVersion: "1.0",
        summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 64, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-23T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(seed).ok)
    const random = seededRandom(77)
    const assignments = [{ blockOrder: "AFFA", presentKey: "J" }, { blockOrder: "FAAF", presentKey: "F" }]
    const events = Array.from({ length: 40 }, (_, index) => buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random, assignment: assignments[index % 2] }))
    let positive = 0
    let negative = 0
    events.forEach((event, index) => {
        assert.ok(parseSummaryEvent(event).ok)
        assert.equal(isQualityExcluded(event), false)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.blockOrder, assignments[index % 2].blockOrder)
        assert.equal(summary.presentKey, assignments[index % 2].presentKey)
        assert.equal((summary.validity as string).length, summary.mainTrials)
        assert.equal(decodeEmotionalFaceSearchCodes(summary).length, 64)
        if (summary.rtComplete === true) {
            assert.equal(summary.diff4, roundSigned1((summary.rtF4 as number) - (summary.rtA4 as number)))
            assert.equal(summary.searchDiff, roundSigned1(((summary.diff4 as number) + (summary.diff8 as number)) / 2))
            if ((summary.searchDiff as number) > 0) positive += 1
            if ((summary.searchDiff as number) < 0) negative += 1
        }
        assert.equal(summary.timeoutRate, 0)
        assert.equal(summary.frameMs, seedSummary.frameMs)
    })
    // no built-in direction: both signs appear
    assert.ok(positive > 3 && negative > 3, `${positive} / ${negative}`)
    const presenter = buildInstructorPresenterData("emotional_face_search", events.map((event) => event.summary as Record<string, unknown>)) as InstructorPresenterSnapshot
    assert.ok((presenter.hero.metric?.count ?? 0) >= 30)
    // a search from 4 to 8 faces takes longer on average
    const means = presenter.plot!.series.map((series) => series.metric!.mean)
    assert.ok(means[1] > means[0] && means[3] > means[2], JSON.stringify(means))
    // a skipped seed stays skipped, with the assigned levels
    const skippedSeed = { skipped: true, blockOrder: "FAAF", presentKey: "F", repeat: false }
    assert.deepEqual(reconcileSimulatedEmotionalFaceSearchSummary({ blockOrder: "AFFA", presentKey: "J" }, skippedSeed, seededRandom(1)), { ...skippedSeed, blockOrder: "AFFA", presentKey: "J", qualityExclude: false })
    // the ratings come with their own answers
    assert.ok(events.some((event) => ratingOf(event.summary as Record<string, unknown>, "friendly") === null))
    assert.ok(events.some((event) => hasAbsentComparison(event.summary as Record<string, unknown>)))
})

// --- the task ----------------------------------------------------------------------

test("the task: experimental, neutral name, held until the reveal, balanced by the server, the room of the stage, the duration", () => {
    const definition = taskDefinitions.emotional_face_search
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Is the Face There?")
    assert.equal(definition.instructorName, "Emotional visual search: schematic faces")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    // no required keys: a page from before the task cannot run it (the generic ingest test allows none)
    assert.equal("requiredSummaryKeys" in definition, false)
    // the server's design: the block order, the key of Present nested in it
    const design = getAssignmentDesign(definition, {})
    assert.deepEqual(design, { counterbalance: [{ key: "blockOrder", levels: EFS_BLOCK_ORDERS }, { key: "presentKey", levels: EFS_PRESENT_KEYS, within: "blockOrder" }] })
    const state = createAssignmentState(design!)
    const random = seededRandom(3)
    const assigned = Array.from({ length: 8 }, (_, index) => allocateAssignment(design!, state, `client${index}`, random))
    for (const order of EFS_BLOCK_ORDERS) {
        const within = assigned.filter((assignment) => assignment.blockOrder === order)
        assert.equal(within.length, 4)
        assert.equal(within.filter((assignment) => assignment.presentKey === "F").length, 2)
    }
    // the stage: status line, field and answer fields, or the fields beside it
    assert.ok(20 + 6 + 320 + 12 + 56 <= EFS_STAGE.height)
    assert.equal(EFS_STAGE.landscape.width, EFS_GEOMETRY.ANSWER_SIDE_WIDTH_PX * 2 + 16 * 2 + 320)
    assert.deepEqual(windowMinimumFor(definition), { width: 336, height: 460 })
    assert.deepEqual(windowMinimaFor(definition), [{ width: 336, height: 460 }, { width: 592, height: 390 }])
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(320, 568, windowMinimaFor(definition)), true)
    // two equal answer fields of at least 44 x 44
    assert.ok(EFS_GEOMETRY.ANSWER_WIDTH_PX >= 44 && EFS_GEOMETRY.ANSWER_HEIGHT_PX >= 44)
    assert.ok(EFS_GEOMETRY.ANSWER_SIDE_WIDTH_PX >= 44 && EFS_GEOMETRY.ANSWER_SIDE_HEIGHT_PX >= 44)
    assert.equal(EFS_GEOMETRY.ANSWER_WIDTH_PX * 2 + EFS_GEOMETRY.ANSWER_GAP_PX, 320)
    // the specification's numbers
    assert.equal(EFS_TIMING.FIXATION_MS, 500)
    assert.equal(EFS_TIMING.SEARCH_LIMIT_MS, 3000)
    assert.equal(EFS_TIMING.BLANK_MS, 300)
    assert.equal(EFS_TIMING.SOLUTION_MS, 700)
    assert.equal(EFS_THRESHOLDS.PREMATURE_MS, 150)
    assert.equal(EFS_THRESHOLDS.MIN_RT_PER_CELL, 5)
    assert.equal(EFS_THRESHOLDS.MIN_ACCURACY_TRIALS, 6)
    // the duration: the specification's 3-5 min, slow up to 6; the model follows the task's constants
    assert.deepEqual(getTaskDurationRange("emotional_face_search"), { min: 3, max: 5, slowMax: 6 })
    const expected = (answerMs: number) => 5000 + 8000 + 4000 + EFS_STRUCTURE.BLOCKS * 5000 + (1 + EFS_STRUCTURE.BLOCKS) * 1100
        + EFS_STRUCTURE.PRACTICE_TRIALS * (EFS_TIMING.FIXATION_MS + answerMs + EFS_TIMING.SOLUTION_MS + EFS_TIMING.BLANK_MS)
        + EFS_STRUCTURE.MAIN_TRIALS * (EFS_TIMING.FIXATION_MS + answerMs + (answerMs >= EFS_TIMING.SEARCH_LIMIT_MS ? EFS_TIMING.TIMEOUT_NOTE_MS : 0) + EFS_TIMING.BLANK_MS)
        + 2 * 4000 + EFS_TIMING.THANKS_MS
    assert.ok(Math.abs((estimateTaskDurationMs("emotional_face_search") as number) - expected(900)) < 1e-6)
    assert.ok(Math.abs((estimateTaskDurationMs("emotional_face_search", undefined, "limit") as number) - expected(EFS_TIMING.SEARCH_LIMIT_MS)) < 1e-6)
    assert.deepEqual(getTaskDurationLabel("emotional_face_search"), { kind: "range", min: 3, max: 5, slowMax: 6, typicalMinutes: 3 })
    // the library: the owner's category, the specification's teaching note and question
    const info = taskLibraryInfo.emotional_face_search
    assert.equal(info.categoryId, "emotion_attention")
    assert.equal(info.discussionQuestions?.length, 3)
    assert.ok(info.teachingNote?.startsWith("Salient face shapes can be found faster than others."))
    assert.ok(info.lectureHallFit.includes("Öhman, Lundqvist & Esteves (2001"))
    // the wish: built, the photo version still open, no promised direction
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "emotional_visual_search")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.18.10")
    assert.equal(wish?.taskName, "emotional_face_search")
    assert.match(wish?.buildNote?.en ?? "", /photographs of faces .* is still open/)
    assert.doesNotMatch(`${wish?.description.en} ${wish?.description.de} ${wish?.buildNote?.en} ${wish?.buildNote?.de}`, /found faster|schneller gefunden/)
})

const read = (locale: string) => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8")) as Record<string, unknown>
const lookup = (messages: Record<string, unknown>, key: string) => key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)

test("the messages: the specification's German sentences, both languages, no number torn from its unit", () => {
    const de = read("de")
    const en = read("en")
    assert.equal(lookup(de, "tasks.library.emotional_face_search.teachingNote"), "Auffällige Gesichtsformen können schneller gefunden werden als andere. Bei unseren Zeichnungen unterscheiden sich Mundkrümmung und Brauenrichtung. Deshalb lässt sich ein Suchvorteil nicht eindeutig allein auf Emotion zurückführen. Auch bei echten Fotos können Merkmale wie Zähne und Helligkeit die Suche beeinflussen. Die Richtung des Unterschieds ist eine Beobachtung dieser Materialfassung.")
    assert.match(lookup(de, "tasks.library.emotional_face_search.discussionQuestions") as string, /^Was wäre nötig, um eine Erklärung durch Linienformen von einer Erklärung durch emotionalen Ausdruck zu trennen\?\nWie wirkt das Symbol nach eurer eigenen Einschätzung\?/)
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.emptyStates.emotional_face_search"), "Noch kein vollständiger Suchvergleich. Pro Zielart und Setgröße werden mindestens 5 richtige, gültige Antworten mit vorhandenem Ziel benötigt.")
    assert.equal(lookup(de, "pages.instructorSession.results.presenter.annotations.emotional_face_search_setSizes"), "Mit nur zwei Setgrößen beschreibt die Linie den beobachteten Anstieg; sie beweist weder parallele noch serielle Verarbeitung.")
    assert.equal(lookup(de, "tasks.meta.emotional_face_search.displayName"), "Ist das Gesicht dabei?")
    assert.equal(lookup(en, "tasks.meta.emotional_face_search.displayName"), "Is the Face There?")
    for (const key of ["pages.instructorSession.projector.taskPanel.emotional_face_search", "pages.instructorSession.devices.taskRequirement.emotional_face_search", "pages.result.classComparison.taskCaptions.emotional_face_search", "pages.instructorSession.design.emotional_face_search.factorNames.blockOrder", "pages.instructorSession.design.emotional_face_search.levels.AFFA.name", "pages.instructorSession.design.emotional_face_search.levels.J.name"]) {
        assert.equal(typeof lookup(en, key), "string", key)
        assert.equal(typeof lookup(de, key), "string", key)
    }
    // no emotion word before the result: the student-visible catalogue texts stay neutral
    for (const messages of [en, de]) {
        for (const key of ["displayName", "description", "mobileTouchHint"]) {
            assert.doesNotMatch(lookup(messages, `tasks.meta.emotional_face_search.${key}`) as string, /friendly|angry|freundlich|ärgerlich|emotion/i, key)
        }
        assert.doesNotMatch(lookup(messages, "tasks.library.emotional_face_search.principle") as string, /friendly|angry|freundlich|ärgerlich|emotion/i)
    }
    // a number and its unit never break apart (v0.17.11)
    const breakable = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
    const strings: string[] = []
    const collect = (node: unknown) => {
        if (typeof node === "string") strings.push(node)
        else if (node && typeof node === "object") Object.values(node).forEach(collect)
    }
    for (const messages of [en, de]) {
        collect(lookup(messages, "tasks.meta.emotional_face_search"))
        collect(lookup(messages, "tasks.library.emotional_face_search"))
        const presenter = lookup(messages, "pages.instructorSession.results.presenter") as Record<string, Record<string, unknown>>
        for (const group of Object.values(presenter)) {
            if (!group || typeof group !== "object") continue
            for (const [key, value] of Object.entries(group)) {
                if (key.startsWith("efs") || key.startsWith("emotional_face_search")) collect(value)
            }
        }
        collect(lookup(messages, "pages.result.classComparison.taskCaptions.emotional_face_search"))
    }
    for (const section of ["instructions", "runner", "summary"] as const) {
        const table = getRuntimeReplacementTable("de", "emotional_face_search", section)
        for (const [key, value] of Object.entries(table.exact)) strings.push(key, value)
    }
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/emotional_face_search.tsx"), "utf8")
    strings.push(...[...source.matchAll(/>([^<>{}]+)</g)].map((match) => match[1]))
    for (const text of strings) assert.doesNotMatch(text, breakable, text)
    // in JSX the separator before a unit span is the no-break space, never a plain {" "}
    assert.doesNotMatch(source, /\{" "\}<span>(ms|%|s)<\/span>/)
    assert.match(source, /\{"\\u00a0"\}<span>ms<\/span>/)
    // the class-card caption is a full sentence in both languages
    for (const messages of [en, de]) assert.match(lookup(messages, "pages.result.classComparison.taskCaptions.emotional_face_search") as string, /\.$/)
})

test("the German runtime copy: the specification's sentences in the du-form", () => {
    const runner = getRuntimeReplacementTable("de", "emotional_face_search", "runner")
    assert.equal(runner.exact["Search for this face in this block."], "Suche in diesem Block dieses Gesicht.")
    assert.equal(runner.exact["Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once."], "Entscheide so schnell und richtig wie möglich, ob dieses Gesicht unter den anderen Gesichtern vorkommt. Wähle ‚Vorhanden‘ oder ‚Nicht vorhanden‘. Es kann höchstens einmal vorkommen.")
    assert.equal(runner.exact["No answer recorded"], "Keine Antwort erfasst")
    assert.equal(runner.exact["How does this face seem to you?"], "Wie wirkt dieses Gesicht auf dich?")
    assert.equal(runner.exact["very unfriendly"], "sehr unfreundlich")
    assert.equal(runner.exact["very friendly"], "sehr freundlich")
    assert.equal(runner.exact["Skip"], "Überspringen")
    assert.equal(runner.exact["Present"], "Vorhanden")
    assert.equal(runner.exact["Absent"], "Nicht vorhanden")
    assert.equal(runner.exact["Skip task"], "Aufgabe überspringen")
    const summary = getRuntimeReplacementTable("de", "emotional_face_search", "summary")
    assert.equal(summary.exact["Emotional visual search: schematic faces"], "Emotionale Suche: schematische Gesichter")
    assert.equal(summary.exact["There are still too few valid trials for this cell."], "Für diese Zelle liegen noch zu wenige gültige Durchgänge vor.")
    // the face ids never collide with a runtime-copy key (the DOM rewrite)
    for (const section of ["instructions", "runner", "summary"] as const) {
        const table = getRuntimeReplacementTable("de", "emotional_face_search", section)
        for (const id of ["friendly", "angry", "neutral", "FAAF", "AFFA"]) assert.equal(table.exact[id], undefined, id)
    }
})
