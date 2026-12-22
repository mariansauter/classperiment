import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { isViewportTooSmall, windowMinimaFor, windowMinimumFor } from "../src/lib/taskRoom"
import { CHB_SCENES, type ChbSceneId } from "../src/lib/tasks/changeBlindnessArt"
import {
    buildChbPlan,
    CHB_MESSAGE_ROW_TEXTS,
    CHB_SUMMARY_KEYS,
    chbChangesShown,
    chbChooseWidth,
    chbFieldLabel,
    chbMinBlankGap,
    chbMoveField,
    chbPanelData,
    chbPictureSteps,
    chbPlannedFrames,
    chbReasonOf,
    chbReplaySwitching,
    chbStepDurations,
    chbTolerance,
    computeChangeBlindnessSummary,
    decodeChbToken,
    encodeChbToken,
    formatChbSeconds,
    reconcileSimulatedChangeBlindnessSummary,
    simulateChangeBlindnessRecords,
    type ChbCondition,
    type ChbEndRecord,
    type ChbOutcome,
    type ChbRecord,
    type ChbSceneSet,
    type ChbTrialRecord
} from "../src/lib/tasks/changeBlindnessLogic"
import { CHANGE_BLINDNESS_PRESENTER_KEYS, changeBlindnessAnnotations } from "../src/lib/tasks/changeBlindnessPresenter"
import { buildInstructorPresenterData, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    CHANGE_BLINDNESS_TASK_VERSION,
    CHB_GENERATOR_VERSION,
    CHB_MATERIAL_VERSION,
    CHB_SCENE,
    CHB_STRUCTURE,
    CHB_TIMING,
    changeBlindnessQualifies,
    taskDefinitions
} from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value === "string") return value
    if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value.join("\n")
    throw new Error(`missing message ${key}`)
}

const TASK = "change_blindness"
const RUNNER = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/change_blindness.tsx"), "utf8")
const SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const MAIN_IDS: readonly ChbSceneId[] = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]

// --- helpers -------------------------------------------------------------------------------

function trial(scene: ChbSceneId, condition: ChbCondition, outcome: ChbOutcome, searchMs: number | null, options: Partial<ChbTrialRecord> = {}): ChbTrialRecord {
    const field = CHB_SCENES[scene].changeField
    const answered = outcome === "g" || outcome === "w"
    return {
        kind: "trial",
        segment: "main",
        index: 0,
        scene,
        condition,
        outcome,
        input: answered ? "key" : null,
        chosen: outcome === "g" ? field : outcome === "w" ? (field + 1) % 12 : null,
        searchMs: answered ? searchMs : null,
        changes: answered && searchMs !== null ? Math.floor(searchMs / 400) : outcome === "n" ? 75 : 3,
        locateMs: answered ? 2000 : null,
        earlyPresses: 0,
        sceneTaps: 0,
        durations: condition === "f" ? { image: [300], blank: [100], direct: [] } : { image: [], blank: [], direct: [400] },
        minBlankGapMs: condition === "f" ? 400 : null,
        stalls: 0,
        longestFrameMs: 16.7,
        ...options
    }
}

function end(overrides: Partial<ChbEndRecord> = {}): ChbEndRecord {
    return {
        kind: "end",
        skipped: false,
        endedEarly: false,
        abortPhase: null,
        repeat: false,
        seed: 12345,
        generatorVersion: CHB_GENERATOR_VERSION,
        materialVersion: CHB_MATERIAL_VERSION,
        sceneSet: "A",
        uiLanguage: "en",
        durationSec: 200,
        sceneWidth: 480,
        devicePixelRatio: 2,
        viewport: "1280x800",
        reducedMotion: false,
        measurements: [{ segment: "practice", frameMs: 16.667 }, { segment: "main", frameMs: 16.667 }],
        ...overrides
    }
}

// a complete run of set A (a-f with the blank): flicker times and direct times per scene
function runOf(flicker: Array<[ChbOutcome, number | null]>, direct: Array<[ChbOutcome, number | null]>, endOverrides: Partial<ChbEndRecord> = {}): ChbRecord[] {
    const records: ChbRecord[] = []
    MAIN_IDS.slice(0, 6).forEach((scene, index) => records.push(trial(scene, "f", flicker[index][0], flicker[index][1], { index })))
    MAIN_IDS.slice(6).forEach((scene, index) => records.push(trial(scene, "d", direct[index][0], direct[index][1], { index: index + 6 })))
    records.push(end(endOverrides))
    return records
}
const summaryOf = (records: ChbRecord[]) => computeChangeBlindnessSummary(records) as unknown as Record<string, unknown>
const ALL_FOUND_DIRECT: Array<[ChbOutcome, number]> = [["g", 1000], ["g", 1200], ["g", 1500], ["g", 900], ["g", 1100], ["g", 1300]]

function personWith(flickerSeconds: number, directSeconds: number, seed = 1): Record<string, unknown> {
    const random = seededRandom(seed)
    const jitter = () => Math.round((random() - 0.5) * 400)
    return summaryOf(runOf(
        Array.from({ length: 6 }, () => ["g", Math.max(500, flickerSeconds * 1000 + jitter())] as [ChbOutcome, number]),
        Array.from({ length: 6 }, () => ["g", Math.max(500, directSeconds * 1000 + jitter())] as [ChbOutcome, number])
    ))
}

// --- the plan ------------------------------------------------------------------------------

test("the plan: 12 main scenes once each, the set with the blank by the scene set, 3 + 3 kinds per condition, runs of at most 2, fixed practice, the same seed the same order", () => {
    for (const sceneSet of ["A", "B"] as ChbSceneSet[]) {
        for (let seed = 1; seed <= 300; seed++) {
            const plan = buildChbPlan(seed, sceneSet)
            assert.deepEqual([...plan.main.map((item) => item.scene)].sort(), [...MAIN_IDS])
            for (const item of plan.main) {
                const withBlank = CHB_SCENES[item.scene].set === (sceneSet === "A" ? 1 : 2)
                assert.equal(item.condition, withBlank ? "f" : "d")
                assert.equal(item.interest, CHB_SCENES[item.scene].interest)
            }
            for (const condition of ["f", "d"] as const) {
                const own = plan.main.filter((item) => item.condition === condition)
                assert.equal(own.length, 6)
                assert.equal(own.filter((item) => item.interest === "central").length, 3)
            }
            assert.ok(longestRun(plan.main, (item) => item.condition) <= CHB_STRUCTURE.MAX_RUN_CONDITION, `${sceneSet} ${seed}`)
            assert.ok(longestRun(plan.main, (item) => item.interest) <= CHB_STRUCTURE.MAX_RUN_INTEREST, `${sceneSet} ${seed}`)
            assert.deepEqual(plan.practice.map((item) => `${item.scene}${item.condition}`), ["pd", "qf"])
            assert.equal(plan.generatorVersion, "chb-gen-1")
        }
        assert.deepEqual(buildChbPlan(77, sceneSet), buildChbPlan(77, sceneSet))
    }
})

// --- the switching rule and the flicker limit ------------------------------------------------

// frame timestamps: segments of [rate in Hz, duration in ms], optional stalls (extra ms at given frame indices)
function framesOf(segments: Array<[number, number]>, stalls: Record<number, number> = {}): number[] {
    const times: number[] = []
    let now = 1000
    for (const [hz, duration] of segments) {
        const stop = now + duration
        while (now < stop) {
            times.push(now)
            now += 1000 / hz + (stalls[times.length] ?? 0)
        }
    }
    return times
}

test("the switching rule: two blank onsets are never closer than 358 ms at any measured frame (2-100 ms) and any real rate (24-240 Hz), with rate changes and stalls; uncapped it would fail", () => {
    const steps = chbPictureSteps("f")
    const cases: Array<Array<[number, number]>> = []
    for (const hz of [24, 25, 30, 48, 50, 59.94, 60, 72, 75, 90, 100, 120, 144, 165, 240]) cases.push([[hz, 36000]])
    cases.push([[30, 8000], [60, 28000]], [[60, 8000], [120, 28000]], [[120, 8000], [48, 28000]], [[240, 5000], [24, 5000], [144, 26000]])
    let checked = 0
    for (const measured of [2, 4.17, 6.94, 8.33, 11.1, 16.67, 20, 33.3, 41.67, 50, 100]) {
        const tolerance = chbTolerance(measured)
        assert.ok(tolerance <= 1000 / 24 + 1e-9)
        for (const segments of cases) {
            for (const stalls of [{}, { 40: 70, 90: 150, 200: 33 }] as Array<Record<number, number>>) {
                const onsets = chbReplaySwitching(steps, framesOf(segments, stalls), tolerance)
                const gap = chbMinBlankGap(onsets)
                assert.ok(gap !== null && gap >= 400 - 1000 / 24 - 1e-6, `measured ${measured}, ${JSON.stringify(segments)}: ${gap}`)
                assert.ok(gap! >= CHB_TIMING.MIN_HALF_CYCLE_MS)
                checked += 1
            }
        }
    }
    assert.ok(checked > 400)
    // the counter-check: a 10-Hz measurement (100 ms) used uncapped on a 60-Hz screen gives 300 ms
    const uncapped = chbMinBlankGap(chbReplaySwitching(steps, framesOf([[60, 36000]]), 100))
    assert.ok(uncapped !== null && uncapped < CHB_TIMING.MIN_HALF_CYCLE_MS, `${uncapped}`)
    // a steady 60 Hz: 300 + 100 ms and 400 ms without the blank; the planned frames 18,6,24
    const at60 = chbReplaySwitching(steps, framesOf([[60, 3000]]), chbTolerance(1000 / 60))
    const durations = chbStepDurations(at60.filter((entry) => entry.id !== "pre"), "f")
    assert.ok(durations.image.every((value) => Math.abs(value - 300) < 1e-6), JSON.stringify(durations.image))
    assert.ok(durations.blank.every((value) => Math.abs(value - 100) < 1e-6), JSON.stringify(durations.blank))
    const direct = chbStepDurations(chbReplaySwitching(chbPictureSteps("d"), framesOf([[60, 3000]]), chbTolerance(1000 / 60)).filter((entry) => entry.id !== "pre"), "d")
    assert.ok(direct.direct.every((value) => Math.abs(value - 400) < 1e-6))
    assert.equal(chbPlannedFrames(1000 / 60), "18,6,24")
    assert.equal(chbTolerance(null), 1000 / 60)
    assert.equal(chbTolerance(200), 1000 / 60)
})

test("the steps: pre 600 ms, pictures planned while their start lies below 34 s, an open grey end; changes counted from i1", () => {
    for (const condition of ["f", "d"] as const) {
        const steps = chbPictureSteps(condition)
        assert.deepEqual(steps[0], { id: "pre", durationMs: 600, version: "blank", kind: "pre" })
        assert.equal(steps[steps.length - 1].id, "end")
        assert.equal(steps[steps.length - 1].durationMs, undefined)
        assert.equal(new Set(steps.map((step) => step.id)).size, steps.length)
        const pictures = steps.filter((step) => /^i\d+$/.test(step.id))
        assert.equal(pictures.length, condition === "f" ? 85 : 85)
        assert.deepEqual(pictures.slice(0, 3).map((step) => step.version), ["A", "B", "A"])
    }
    const onsets = [{ id: "i0", onset: 0 }, { id: "g0", onset: 300 }, { id: "i1", onset: 400 }, { id: "g1", onset: 700 }, { id: "i2", onset: 800 }]
    assert.equal(chbChangesShown(onsets), 2)
    assert.equal(chbChangesShown(onsets, 500), 1)
    assert.equal(chbFirstVersion(), true)
})
function chbFirstVersion(): boolean {
    return chbPictureSteps("f")[1].durationMs === 300 && chbPictureSteps("d")[1].durationMs === 400
}

// --- the location answer and the room ---------------------------------------------------------

test("the grid: arrow keys move without wrapping, fields are named by row and column; the width ladder: null below a 320 px box or a 376 px stage, 352 on a 390 x 844 phone", () => {
    assert.equal(chbMoveField(0, "ArrowLeft"), 0)
    assert.equal(chbMoveField(0, "ArrowUp"), 0)
    assert.equal(chbMoveField(3, "ArrowRight"), 3)
    assert.equal(chbMoveField(11, "ArrowDown"), 11)
    assert.equal(chbMoveField(5, "ArrowRight"), 6)
    assert.equal(chbMoveField(5, "ArrowDown"), 9)
    assert.equal(chbFieldLabel(0), "Row 1, column 1")
    assert.equal(chbFieldLabel(11), "Row 3, column 4")
    assert.equal(chbChooseWidth(319, 2000), null)
    assert.equal(chbChooseWidth(1000, 375), null)
    assert.equal(chbChooseWidth(320, 376), 320)
    assert.equal(chbChooseWidth(374, 844 - 64 - 16), 352)
    assert.equal(chbChooseWidth(768, 570), 560)
    // the smallest field is 80 x 80 CSS px
    assert.ok(CHB_SCENE.LADDER_WIDTHS.every((width) => width / CHB_STRUCTURE.GRID_COLUMNS >= 44))
})

// --- tokens and scoring -------------------------------------------------------------------------

test("the token round trip decodes every field, the technical causes and wrong boxes with 99 changes; at most 20 characters", () => {
    for (const outcome of ["g", "w", "n", "h", "b", "z", "v", "e"] as ChbOutcome[]) {
        const record = trial("k", "f", outcome, outcome === "g" || outcome === "w" ? 29999 : null, { changes: 99, locateMs: outcome === "g" || outcome === "w" ? 99999 : null })
        const token = encodeChbToken(record)
        assert.ok(token.length <= 20, token)
        const decoded = decodeChbToken(token)!
        assert.equal(decoded.scene, "k")
        assert.equal(decoded.outcome, outcome)
        assert.equal(decoded.changes, 99)
        assert.equal(decoded.chosen, record.chosen)
        assert.equal(decoded.searchMs, record.searchMs)
        assert.equal(decoded.locateMs, record.locateMs)
        assert.equal(decoded.input, record.input)
    }
    assert.equal(decodeChbToken("xfg-0.1.1.1"), null)
    assert.equal(encodeChbToken(trial("b", "d", "w", 1234)), "bdwk1.1234.3.2000")
})

test("the scoring: medians with w and n at 30 s, the blank effect, the check value without wrong boxes, the cells, the counts and shares, the technical causes", () => {
    const records = runOf(
        [["g", 4000], ["w", 2000], ["n", null], ["g", 8000], ["h", null], ["e", null]],
        [["g", 1000], ["g", 1200], ["g", 1500], ["w", 900], ["v", null], ["g", 1300]]
    )
    const summary = computeChangeBlindnessSummary(records)
    // with the blank: 4000, 30000, 30000, 8000 -> median (8000 + 30000) / 2
    assert.equal(summary.medianFlickerMs, 19000)
    // without: 1000, 1200, 1500, 30000, 1300 -> 1300
    assert.equal(summary.medianDirectMs, 1300)
    assert.equal(summary.blankEffectMs, 17700)
    // without wrong boxes: with 4000, 30000, 8000 -> 8000; without 1000, 1200, 1500, 1300 -> 1250
    assert.equal(summary.blankEffectNoWrongMs, 8000 - 1250)
    // cells (set 1 = a-f with the blank): central a, b, c / marginal d, e, f
    assert.equal(CHB_SCENES.a.interest, "central")
    assert.equal(summary.medFlickerCentralMs, 30000)
    assert.equal(summary.medFlickerMarginalMs, null)
    assert.equal(summary.interestEffectMs, null)
    assert.equal(summary.countsFlicker, "2|1|1|2")
    assert.equal(summary.countsDirect, "4|1|0|1")
    assert.equal(summary.foundPctFlicker, 50)
    assert.equal(summary.foundPctDirect, 80)
    assert.equal(summary.wrongPct, 22)
    assert.equal(summary.technicalByCause, "1|0|0|1|1")
    assert.equal(summary.complete, true)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.frameMs, "16.67|16.67")
    assert.equal(summary.plannedFrames, "18,6,24")
    assert.equal(summary.measuredMs, "300.0|100.0|400.0")
    assert.equal(chbReasonOf(summary as unknown as Record<string, unknown>), null)
})

test("the quality rule: 3 valid pictures in a condition or 3 found without the blank give no value, with the reason; a missing value is never 0; repeat, skipped and ended runs are excluded", () => {
    const tooFew = summaryOf(runOf([["g", 4000], ["h", null], ["h", null], ["g", 8000], ["b", null], ["g", 5000]], ALL_FOUND_DIRECT))
    assert.equal(tooFew.blankEffectMs, null)
    assert.equal(tooFew.medianFlickerMs, null)
    assert.equal(chbReasonOf(tooFew), "tooFewValid")
    const fewFound = summaryOf(runOf(ALL_FOUND_DIRECT.map(([o, t]) => [o, t * 5] as [ChbOutcome, number]), [["g", 1000], ["w", 1200], ["g", 1500], ["w", 900], ["n", null], ["g", 1300]]))
    assert.equal(fewFound.blankEffectMs, null)
    assert.equal(typeof fewFound.medianDirectMs, "number")
    assert.equal(chbReasonOf(fewFound), "fewFoundDirect")
    const definition = taskDefinitions[TASK]
    assert.equal(definition.distribution.getValue(fewFound), null)
    const good0 = summaryOf(runOf(ALL_FOUND_DIRECT.map(([o, t]) => [o, t * 5] as [ChbOutcome, number]), ALL_FOUND_DIRECT))
    const repeat = summaryOf(runOf(ALL_FOUND_DIRECT.map(([o, t]) => [o, t * 5] as [ChbOutcome, number]), ALL_FOUND_DIRECT, { repeat: true }))
    assert.equal(repeat.qualityExclude, true)
    // a repeat shows its own difference, but never counts for the class
    assert.equal(repeat.blankEffectMs, good0.blankEffectMs)
    assert.equal(chbReasonOf(repeat), "repeat")
    assert.equal(changeBlindnessQualifies(repeat), false)
    assert.equal(definition.distribution.getValue(repeat), null)
    const good = summaryOf(runOf(ALL_FOUND_DIRECT.map(([o, t]) => [o, t * 5] as [ChbOutcome, number]), ALL_FOUND_DIRECT))
    assert.equal(definition.distribution.getValue(good), (good.blankEffectMs as number) / 1000)
    const skipped = summaryOf([end({ skipped: true, measurements: [] })])
    assert.equal(skipped.qualityExclude, true)
    assert.equal(skipped.medianFlickerMs, null)
    assert.equal(skipped.frameMs, "-|-")
    assert.equal(chbReasonOf(skipped), "skipped")
    const ended = summaryOf([...runOf(ALL_FOUND_DIRECT, ALL_FOUND_DIRECT).slice(0, 5), end({ endedEarly: true, abortPhase: "main" })])
    assert.equal(ended.endedEarly, true)
    assert.equal(ended.abortPhase, "main")
    assert.equal(ended.complete, false)
    assert.equal(ended.qualityExclude, true)
})

test("the limits: 45 keys (reducedMotion is not reported), every string at most 400 characters, trialsMain at most 251, 8 practice tokens after three repeats each, a body within 16 KB that the server accepts", () => {
    const records: ChbRecord[] = []
    for (const index of [0, 1]) {
        const scene: ChbSceneId = index === 0 ? "p" : "q"
        for (let attempt = 0; attempt < 3; attempt++) records.push(trial(scene, index === 0 ? "d" : "f", "z", null, { segment: "practice", index, changes: 99 }))
        records.push(trial(scene, index === 0 ? "d" : "f", "w", 29999, { segment: "practice", index, changes: 99, locateMs: 99999 }))
    }
    MAIN_IDS.forEach((scene, index) => records.push(trial(scene, index < 6 ? "f" : "d", "w", 29999, { index, changes: 99, locateMs: 99999 })))
    records.push(end({ viewport: "10000x10000" }))
    const summary = summaryOf(records)
    assert.equal(Object.keys(summary).length, 45)
    assert.ok(!("reducedMotion" in summary))
    assert.deepEqual(Object.keys(summary), [...CHB_SUMMARY_KEYS])
    for (const [key, value] of Object.entries(summary)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    assert.ok((summary.trialsMain as string).length <= 251, `${(summary.trialsMain as string).length}`)
    assert.equal((summary.trialsPractice as string).split(";").length, 8)
    assert.ok((summary.trialsPractice as string).length <= 167)
    const event = {
        version: "1.0", sessionCode: "ABCDEF", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: CHANGE_BLINDNESS_TASK_VERSION,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 12, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), deviceClass: "laptop", viewportWidth: 1280, viewportHeight: 800 },
        runId: "r".repeat(36),
        sentAtIso: "2026-11-06T10:00:00.000Z"
    }
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(parseSummaryEvent(event).ok, true)
})

test("seconds in texts: one decimal in the page's language, a real minus, zero without a sign", () => {
    assert.equal(formatChbSeconds(17700, "en"), "17.7")
    assert.equal(formatChbSeconds(17700, "de"), "17,7")
    assert.equal(formatChbSeconds(-1250, "en", true), "−1.3")
    assert.equal(formatChbSeconds(20, "de", true), "0,0")
    assert.equal(formatChbSeconds(3000, "en", true), "+3.0")
})

// --- the class view -----------------------------------------------------------------------------

test("the class view: the hero is the class mean of the difference in s with its t-interval; the main figure on 0-30 s with pairs and the time limit; the companion figure with two lines; valid figure options and ids", () => {
    const people = Array.from({ length: 8 }, (_, index) => personWith(6 + index, 1.2, index + 1))
    const presenter = buildInstructorPresenterData(TASK, people) as InstructorPresenterSnapshot
    const values = people.map((summary) => (summary.blankEffectMs as number) / 1000)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    assert.equal(presenter.hero.metric!.count, 8)
    assert.ok(Math.abs(presenter.hero.metric!.mean - mean) < 1e-9)
    const definition = getPresenterDefinition(TASK)!
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    assert.deepEqual(definition.plot!.range, { min: 0, max: 30 })
    assert.equal(definition.plot!.individualPairs, true)
    assert.equal(definition.plot!.references![0].value, 30)
    assert.equal(definition.projectorCompanion, "interest")
    const companion = presenter.supplementary!.find((figure) => figure.id === "interest")!
    assert.equal(companion.count, 8)
    assert.deepEqual(changeBlindnessAnnotations(people).map((note) => note.id), ["sign"])
})

test("the cards count every counted run (3 of 6 found without the blank lowers the card); the side table sums the outcomes; a run with blanks 320 ms apart raises the fast-flicker warning, one below 30 Hz the low-rate warning", () => {
    const people = Array.from({ length: 4 }, (_, index) => personWith(8, 1.2, index + 1))
    const weak = summaryOf(runOf(ALL_FOUND_DIRECT.map(([o, t]) => [o, t * 5] as [ChbOutcome, number]), [["g", 1000], ["w", 1200], ["g", 1500], ["w", 900], ["w", 900], ["g", 1300]]))
    const presenter = buildInstructorPresenterData(TASK, [...people, weak]) as InstructorPresenterSnapshot
    const card = presenter.cards.find((entry) => entry.id === "foundDirect")!
    assert.equal(card.metric!.count, 5)
    assert.ok(card.metric!.mean < 100)
    assert.ok(presenter.levelCounts)
    assert.deepEqual(presenter.methods!.warnings, [])
    const fast = { ...personWith(8, 1.2, 9), minBlankGapMs: 320 }
    const slow = { ...personWith(8, 1.2, 10), frameMs: "40.00|40.00" }
    const warned = buildInstructorPresenterData(TASK, [...people, fast, slow]) as InstructorPresenterSnapshot
    assert.deepEqual(warned.methods!.warnings.map((warning) => warning.key), [CHANGE_BLINDNESS_PRESENTER_KEYS.lowRate, CHANGE_BLINDNESS_PRESENTER_KEYS.fastFlicker])
    const rows = warned.methods!.rows.map((row) => row.id)
    assert.ok(rows.includes("setA") && rows.includes("minGap") && rows.includes("technicalEnd"))
})

test("small and empty classes: one person a single observation, 2 to 9 the small-group line; nobody evaluable the empty text with the side table and methods; every run excluded the all-excluded text with the reasons; the censored sentence", () => {
    const one = buildInstructorPresenterData(TASK, [personWith(8, 1.2)]) as InstructorPresenterSnapshot
    assert.equal(one.singleObservation, true)
    assert.equal(one.heroNoteKey, CHANGE_BLINDNESS_PRESENTER_KEYS.heroNote)
    const nine = buildInstructorPresenterData(TASK, Array.from({ length: 9 }, (_, index) => personWith(8, 1.2, index + 1))) as InstructorPresenterSnapshot
    assert.ok(nine.smallGroup)
    const ten = buildInstructorPresenterData(TASK, Array.from({ length: 10 }, (_, index) => personWith(8, 1.2, index + 1))) as InstructorPresenterSnapshot
    assert.ok(!ten.smallGroup)
    const tooFew = summaryOf(runOf([["g", 4000], ["h", null], ["h", null], ["g", 8000], ["b", null], ["g", 5000]], ALL_FOUND_DIRECT))
    const empty = buildInstructorPresenterData(TASK, [tooFew]) as InstructorPresenterSnapshot
    assert.equal(empty.emptyKey, CHANGE_BLINDNESS_PRESENTER_KEYS.empty)
    assert.ok(empty.levelCounts && empty.levelCounts.projectorWhenEmpty)
    assert.ok(empty.methods)
    const skipped = summaryOf([end({ skipped: true, measurements: [] })])
    const ended = summaryOf([end({ endedEarly: true, abortPhase: "practice" })])
    const repeat = { ...personWith(8, 1.2), repeat: true, qualityExclude: true }
    const excluded = buildInstructorPresenterData(TASK, [], undefined, [skipped, ended, repeat]) as InstructorPresenterSnapshot
    assert.equal(excluded.emptyKey, CHANGE_BLINDNESS_PRESENTER_KEYS.allExcluded)
    assert.deepEqual(excluded.mainResult!.reasons!.filter((reason) => reason.count > 0).map((reason) => [reason.id, reason.count]), [["repeat", 1], ["skipped", 1], ["endedEarly", 1]])
    const censored = summaryOf(runOf([["n", null], ["n", null], ["w", 3000], ["n", null], ["g", 9000], ["g", 12000]], ALL_FOUND_DIRECT))
    assert.equal(censored.medianFlickerMs, 30000)
    const notes = changeBlindnessAnnotations([censored, personWith(8, 1.2)])
    assert.deepEqual(notes.map((note) => note.id), ["sign", "censored"])
    assert.equal(notes[1].params?.count, 1)
})

test("the panel data: 12 scenes with n, median and share per condition over the counted runs, under 2 KB", () => {
    const people = Array.from({ length: 30 }, (_, index) => personWith(6 + (index % 5), 1.2, index + 1))
    const data = chbPanelData(people)
    assert.equal(data.scenes.length, 12)
    const a = data.scenes.find((scene) => scene.id === "a")!
    assert.equal(a.fn, 30)
    assert.equal(a.dn, 0)
    assert.equal(a.dm, null)
    assert.ok(a.fm !== null && a.fm > 5000)
    assert.equal(a.ff, 100)
    assert.ok(JSON.stringify(data).length < 2048)
    const presenter = buildInstructorPresenterData(TASK, people) as InstructorPresenterSnapshot
    assert.ok(presenter.panelData)
})

test("Simulate class: 25 simulated people show a clearly positive blank effect; the reconciler keeps the assigned scene set and a skipped seed", () => {
    const random = seededRandom(11)
    const summaries = Array.from({ length: 25 }, () => reconcileSimulatedChangeBlindnessSummary({ sceneSet: "B" }, { frameMs: "16.67|16.67" }, random))
    assert.ok(summaries.every((summary) => summary.sceneSet === "B"))
    const values = summaries.filter((summary) => typeof summary.blankEffectMs === "number").map((summary) => (summary.blankEffectMs as number) / 1000)
    assert.ok(values.length >= 20, `${values.length}`)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    assert.ok(mean > 2, `${mean}`)
    assert.equal(reconcileSimulatedChangeBlindnessSummary({}, { skipped: true }, random).skipped, true)
    const records = simulateChangeBlindnessRecords(seededRandom(3), { sceneSet: "A" })
    assert.equal(records.filter((record) => record.kind === "trial" && record.segment === "main").length, 12)
    const event = buildSimulatedSummaryEvent({ version: "1.0", sessionCode: "ABCDEF", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: "1.0", summary: summaries[0], quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 12, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "t", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-11-06T10:00:00.000Z" }, { rng: seededRandom(5), assignment: { sceneSet: "A" } })
    assert.equal(event.summary?.sceneSet, "A")
})

// --- registration, duration, texts --------------------------------------------------------------

test("the task definition: experimental, held and closed at the reveal, observed without notRanked (F2-C), the server's sceneSet, its room (352 x 416), the device note and the content note; library entry and wish", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "What Changes?")
    assert.equal(definition.instructorName, "Change blindness: the flicker paradigm with and without a blank")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.configFields.length, 0)
    assert.deepEqual(definition.assignmentFor?.({}), { counterbalance: [{ key: "sceneSet", levels: ["A", "B"] }] })
    assert.equal(definition.requiredSummaryKeys, undefined)
    assert.equal(definition.deviceSplitUnavailableKey, "pages.instructorSession.devices.taskRequirement.change_blindness")
    assert.deepEqual(windowMinimumFor(definition), { width: 352, height: 416 })
    assert.equal(isViewportTooSmall(390, 844, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(1280, 720, windowMinimaFor(definition)), false)
    assert.equal(isViewportTooSmall(844, 390, windowMinimaFor(definition)), true)
    assert.equal(isViewportTooSmall(844, 340, windowMinimaFor(definition)), true)
    assert.match(lookup(en, "tasks.meta.change_blindness.contentNote"), /You can choose “End task” at any time; the flickering stops at once\.$/)
    assert.match(lookup(de, "tasks.meta.change_blindness.contentNote"), /Du kannst jederzeit „Aufgabe beenden“ wählen; das Flackern stoppt sofort\.$/)
    assert.equal(lookup(de, "tasks.meta.change_blindness.displayName"), "Was verändert sich?")
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "attention_selection")
    assert.equal(library.teachingLevel, "Introductory")
    assert.equal(library.discussionQuestions?.length, 3)
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.deepEqual([wish.status, wish.builtIn, wish.taskName], ["built", "v0.20.8", TASK])
})

test("the duration model mirrors the constants: 174.6 s typical, 521.1 s at the limit; the catalogue 3-5 min, slow up to 8", () => {
    assert.deepEqual([CHB_TIMING.PRE_MS, CHB_TIMING.LIMIT_MS, CHB_TIMING.DONE_MS, CHB_STRUCTURE.PRACTICE_TRIALS, CHB_STRUCTURE.MAIN_TRIALS, CHB_STRUCTURE.PER_CONDITION], [600, 30000, 1500, 2, 12, 6])
    assert.equal(Math.round((estimateTaskDurationMs(TASK, {}, "typical") ?? 0) / 100) / 10, 174.6)
    assert.equal(Math.round((estimateTaskDurationMs(TASK, {}, "limit") ?? 0) / 100) / 10, 521.1)
    assert.deepEqual(getTaskDurationRange(TASK, {}), { min: 3, max: 5, slowMax: 8 })
})

test("the message row: every text at most 60 characters in English and German, rendered by the runner", () => {
    const runner = getRuntimeReplacementTable("de", TASK, "runner").exact
    assert.equal(CHB_MESSAGE_ROW_TEXTS.length, 5)
    for (const text of CHB_MESSAGE_ROW_TEXTS) {
        assert.ok(text.length <= CHB_SCENE.MESSAGE_MAX_CHARS, text)
        assert.ok(RUNNER.includes(`<span>${text}</span>`), text)
        const german = runner[text]
        assert.ok(german, text)
        assert.ok(german.length <= CHB_SCENE.MESSAGE_MAX_CHARS, german)
    }
})

test("nothing a student sees before the result names the comparison: no blank, centre or margin words in the runner, the instructions, the catalogue line, the touch hint or the content note", () => {
    const forbidden = /Veränderungsblindheit|change blindness|Leerbild|\bblank\b|zentral|Nebensache|marginal/i
    for (const section of ["instructions", "runner"] as RuntimeSection[]) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [english, german] of [...Object.entries(table.exact), ...table.substringEntries]) {
            assert.doesNotMatch(english, forbidden, english)
            assert.doesNotMatch(german, forbidden, german)
        }
    }
    for (const messages of [en, de]) {
        for (const key of ["displayName", "description", "mobileTouchHint", "contentNote"]) assert.doesNotMatch(lookup(messages, `tasks.meta.change_blindness.${key}`), forbidden, key)
        assert.doesNotMatch(lookup(messages, "tasks.library.change_blindness.principle"), forbidden)
        assert.doesNotMatch(lookup(messages, "pages.result.glossary.changeBlindnessSearchTime.text"), forbidden)
    }
})

test("the texts follow the literature check: the no-benchmark sentence, no unchecked marker, none of the dropped sources; numbers and units joined by no-break spaces", () => {
    assert.match(lookup(de, "tasks.library.change_blindness.lectureHallFit"), /Kein Benchmark: Für dieses Design ist kein publizierter Vergleichswert bekannt\.$/)
    assert.match(lookup(en, "tasks.library.change_blindness.lectureHallFit"), /No benchmark: no published reference value is known for this design\.$/)
    const unchecked = /zu prüfen|[(;,]\s*to be checked|to be checked\s*\)|to verify/i
    const guide = fs.readFileSync(path.resolve(process.cwd(), "docs/INSTRUCTOR-GUIDE.md"), "utf8")
    // after the integration strips the markers, the whole guide stands in for the task's regions
    const marked = guide.split("<!-- >>> b6:54 -->").slice(1).map((part) => part.split("<!-- <<< b6:54 -->")[0]).join("\n")
    const own = marked || guide
    assert.ok(own.length > 0)
    for (const messages of [en, de]) {
        for (const key of ["studentAction", "projectorOutput", "lectureHallFit", "resultHint", "teachingNote", "discussionQuestions"]) {
            const text = lookup(messages, `tasks.library.change_blindness.${key}`)
            assert.doesNotMatch(text, unchecked, key)
            assert.doesNotMatch(text, /Spotorno|Andermane/, key)
            assert.doesNotMatch(text, /\d [%€]|\d (s|ms)(?![\p{L}\d])/u, key)
        }
    }
    assert.doesNotMatch(own, unchecked)
    assert.doesNotMatch(own, /Spotorno|Andermane/)
    assert.match(own, /O'Regan et al\., 1999/)
    assert.match(own, /Hollingworth & Henderson, 2000/)
    // every runtime entry exists for the three sections and none is empty
    for (const section of SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        assert.ok(Object.keys(table.exact).length > 0, section)
        for (const value of Object.values(table.exact)) assert.ok(value.trim().length > 0)
    }
})
