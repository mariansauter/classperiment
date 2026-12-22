import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { aggregateTaskSummaries } from "../src/lib/tasks/serverSummary"
import { getTaskDefinition } from "../src/lib/tasks/taskMetadata"
import { currentTaskVersion, matchPublicationTasks } from "../src/lib/taskVersionCompat"
import {
    computeVisualSearchSummary,
    getItemsOnScreen,
    VISUAL_SEARCH_TASK_VERSION,
    VS_BOXES_PER_DISPLAY,
    VS_SET_SIZES,
    type VisualSearchSummary,
    type VisualSearchTrial,
    type VSSearchType
} from "../src/lib/tasks/visualSearchLogic"

// Since version 2.0 the visual search slopes are ms per item on the screen:
// every display shows two boxes of setSize items, so 8 to 32 items in all.
// Version 1.0 regressed on the items of one box and doubled every slope.

let nextTrialIndex = 0

function makeTrial(condition: VSSearchType, setSize: number, rtMs: number, overrides: Partial<VisualSearchTrial> = {}): VisualSearchTrial {
    return {
        trialIndex: nextTrialIndex++,
        isPractice: false,
        condition,
        setSize,
        itemsOnScreen: VS_BOXES_PER_DISPLAY * setSize,
        targetSide: "left",
        response: "left",
        correct: true,
        rtMs,
        timeout: false,
        suspectRT: false,
        timestampIso: "2026-10-03T10:00:00.000Z",
        ...overrides
    }
}

const FEATURE_INTERCEPT = 450
const CONJUNCTION_INTERCEPT = 500

// RT = intercept + slope x items on the screen. The three trials of a cell
// scatter symmetrically around that line, so the least-squares slope and the
// cell median are exact.
function linearRun(featureSlope: number, conjunctionSlope: number): VisualSearchTrial[] {
    const trials: VisualSearchTrial[] = []
    for (const setSize of VS_SET_SIZES) {
        const items = VS_BOXES_PER_DISPLAY * setSize
        for (const scatter of [-6, 0, 6]) {
            trials.push(makeTrial("feature", setSize, FEATURE_INTERCEPT + featureSlope * items + scatter))
            trials.push(makeTrial("conjunction", setSize, CONJUNCTION_INTERCEPT + conjunctionSlope * items + scatter))
        }
    }
    return trials
}

function withoutItemCount(trials: VisualSearchTrial[]): VisualSearchTrial[] {
    return trials.map((trial) => {
        const stored: VisualSearchTrial = { ...trial }
        delete stored.itemsOnScreen
        return stored
    })
}

const ITEMS_ON_SCREEN = VS_SET_SIZES.map((setSize) => VS_BOXES_PER_DISPLAY * setSize)

test("a display shows both boxes: 8, 16, 24 and 32 items", () => {
    assert.deepEqual(ITEMS_ON_SCREEN, [8, 16, 24, 32])
    assert.equal(getItemsOnScreen({ setSize: 12, itemsOnScreen: 24 }), 24)
    // a trial stored before version 2.0 carries no count of its own
    assert.equal(getItemsOnScreen({ setSize: 12 }), 24)
})

test("the slopes are ms per item on the screen, not per item of one box", () => {
    const summary = computeVisualSearchSummary(linearRun(1, 12))

    assert.equal(summary.featureSlope, 1)
    assert.equal(summary.conjunctionSlope, 12)
    // what version 1.0 reported for the same run
    assert.notEqual(summary.conjunctionSlope, 24)
})

test("a slope keeps whole milliseconds", () => {
    const summary = computeVisualSearchSummary(linearRun(0, 10.4))
    assert.equal(summary.featureSlope, 0)
    assert.equal(summary.conjunctionSlope, 10)
})

test("trials stored before version 2.0 give the same summary", () => {
    const trials = linearRun(2, 15)
    assert.deepEqual(computeVisualSearchSummary(withoutItemCount(trials)), computeVisualSearchSummary(trials))
})

test("the median correct RT at each number of items on the screen", () => {
    const summary = computeVisualSearchSummary(linearRun(1, 12))

    assert.equal(summary.featureRt8, FEATURE_INTERCEPT + 8)
    assert.equal(summary.featureRt16, FEATURE_INTERCEPT + 16)
    assert.equal(summary.featureRt24, FEATURE_INTERCEPT + 24)
    assert.equal(summary.featureRt32, FEATURE_INTERCEPT + 32)
    assert.equal(summary.conjunctionRt8, CONJUNCTION_INTERCEPT + 12 * 8)
    assert.equal(summary.conjunctionRt16, CONJUNCTION_INTERCEPT + 12 * 16)
    assert.equal(summary.conjunctionRt24, CONJUNCTION_INTERCEPT + 12 * 24)
    assert.equal(summary.conjunctionRt32, CONJUNCTION_INTERCEPT + 12 * 32)

    // the median of an even cell is rounded to whole milliseconds
    const evenCell = computeVisualSearchSummary([
        makeTrial("feature", 4, 501),
        makeTrial("feature", 4, 504)
    ])
    assert.equal(evenCell.featureRt8, 503)
})

test("the per-set-size fields are named after the items on the screen", () => {
    const keys = Object.keys(computeVisualSearchSummary(linearRun(1, 12)))
    for (const items of ITEMS_ON_SCREEN) {
        assert.ok(keys.includes(`featureRt${items}`), `featureRt${items}`)
        assert.ok(keys.includes(`conjunctionRt${items}`), `conjunctionRt${items}`)
    }
    // no field per box size, whose 8 and 16 would read as items on the screen
    assert.equal(keys.includes("featureRt4"), false)
    assert.equal(keys.includes("featureRt12"), false)
})

test("a cell without a correct trial is null, and the slope uses the other set sizes", () => {
    // every feature trial at 32 items on the screen missed: two wrong answers
    // and one timeout
    const trials = linearRun(1, 12).map((trial): VisualSearchTrial => {
        if (trial.condition !== "feature" || trial.setSize !== 16) return trial
        return trial.rtMs === FEATURE_INTERCEPT + 32
            ? { ...trial, correct: false, timeout: true, response: null, rtMs: 4000 }
            : { ...trial, correct: false, response: "right" }
    })
    const summary = computeVisualSearchSummary(trials)

    assert.equal(summary.featureRt32, null)
    assert.equal(summary.featureRt24, FEATURE_INTERCEPT + 24)
    assert.equal(summary.featureSlope, 1)
    assert.equal(summary.conjunctionRt32, CONJUNCTION_INTERCEPT + 12 * 32)

    // correct conjunction trials at one set size only: medians but no slope
    const oneSize = computeVisualSearchSummary([
        makeTrial("conjunction", 8, 700),
        makeTrial("conjunction", 8, 720),
        makeTrial("feature", 4, 480),
        makeTrial("feature", 16, 500)
    ])
    assert.equal(oneSize.conjunctionSlope, null)
    assert.equal(oneSize.conjunctionRt16, 710)
    assert.equal(oneSize.conjunctionRt8, null)
    assert.equal(oneSize.conjunctionRt24, null)
    assert.equal(oneSize.conjunctionRt32, null)
    assert.equal(oneSize.featureRt8, 480)
    assert.equal(oneSize.featureRt32, 500)
})

test("practice, errors, timeouts and too-fast answers stay out of slopes and medians", () => {
    const clean = linearRun(1, 12)
    const noisy = [
        ...clean,
        makeTrial("feature", 4, 3000, { isPractice: true }),
        makeTrial("feature", 4, 2500, { correct: false, response: "right" }),
        makeTrial("conjunction", 16, 4000, { correct: false, timeout: true, response: null }),
        makeTrial("conjunction", 16, 90, { suspectRT: true })
    ]
    const cleanSummary = computeVisualSearchSummary(clean)
    const noisySummary = computeVisualSearchSummary(noisy)

    const rtKeys: Array<keyof VisualSearchSummary> = [
        "featureSlope", "conjunctionSlope", "medFeatureRt", "medConjunctionRt",
        "featureRt8", "featureRt16", "featureRt24", "featureRt32",
        "conjunctionRt8", "conjunctionRt16", "conjunctionRt24", "conjunctionRt32"
    ]
    for (const key of rtKeys) {
        assert.equal(noisySummary[key], cleanSummary[key], key)
    }
})

test("the summary stays flat and passes the ingest check", () => {
    for (const trials of [linearRun(1, 12), withoutItemCount(linearRun(1, 12)), [makeTrial("feature", 4, 480)]]) {
        const summary = computeVisualSearchSummary(trials)
        for (const [key, value] of Object.entries(summary)) {
            assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value), `${key} is primitive`)
        }
        const parsed = parseSummaryEvent({
            version: "1.0",
            sessionCode: "ABC234",
            clientId: "3f6c1c1e-8a0b-4f57-9d3a-2a4d1f0c9b11",
            summaryId: "0b1d7c52-6f0e-4c0f-8b1e-9e3a5d2f7a10",
            taskName: "visual_search_2afc",
            taskVersion: VISUAL_SEARCH_TASK_VERSION,
            sentAtIso: "2026-10-03T10:05:00.000Z",
            summary: JSON.parse(JSON.stringify(summary)),
            quality: { suspectRate: 0, timeoutRate: 0, completedTrials: trials.length, focusLostRate: 0, isLowPrecision: false },
            meta: { userAgent: "Mozilla/5.0", viewportWidth: 1280, viewportHeight: 800 }
        })
        assert.equal(parsed.ok, true)
    }
})

test("the class aggregate takes the median of each per-set-size field and skips empty cells", () => {
    const missedLargest = linearRun(3, 16).map((trial): VisualSearchTrial =>
        trial.condition === "feature" && trial.setSize === 16 ? { ...trial, correct: false, response: "right" } : trial
    )
    const summaries = [linearRun(1, 12), linearRun(2, 14), missedLargest]
        .map((trials) => JSON.parse(JSON.stringify(computeVisualSearchSummary(trials))) as Record<string, unknown>)
    const classResult = aggregateTaskSummaries("visual_search_2afc", summaries)

    assert.equal(summaries[2].featureRt32, null)
    // median of 482 and 514 (the third student has no value)
    assert.equal(classResult.aggregate.featureRt32, 498)
    assert.equal(classResult.aggregate.conjunctionRt8, CONJUNCTION_INTERCEPT + 14 * 8)
    // the gap effect per student, in ms per item on the screen
    assert.deepEqual(classResult.distribution?.values, [11, 12, 13])
})

test("visual search runs as version 2.0, which the version guards keep apart from 1.0", () => {
    assert.equal(VISUAL_SEARCH_TASK_VERSION, "2.0")
    assert.equal(getTaskDefinition("visual_search_2afc")?.taskVersion, "2.0")
    assert.equal(currentTaskVersion("visual_search_2afc"), "2.0")
    assert.equal(
        matchPublicationTasks({ taskName: "visual_search_2afc", taskVersion: "1.0" }, { taskName: "visual_search_2afc", taskVersion: "2.0" }),
        "differentVersions"
    )
    // the benchmark range already counts items on the screen
    assert.deepEqual(
        getTaskDefinition("visual_search_2afc")?.distribution.benchmark,
        { min: 5, max: 20, source: "Wolfe et al., 1989; Treisman & Sato, 1990; Wolfe, 1998" }
    )
})

// v0.25.0: a turned phone pauses the run instead of starting it again; the
// trial on screen restarts from the get-ready screen with the same display
test("visual search pauses on a turned phone: kept mounted, trial phases restart, the practice-complete screen holds", () => {
    assert.equal(getTaskDefinition("visual_search_2afc")?.keepMountedWhenRotated, true)
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/visual_search.tsx"), "utf8")
    assert.match(runner, /const RESTART_PHASES: readonly Phase\[\] = \["GET_READY", "FIXATION", "STIMULUS", "ITI"\]/)
    assert.match(runner, /useCoverPause\(phase, RESTART_PHASES, \(\) => setPhase\("GET_READY"\)\)/)
    assert.match(runner, /if \(phase !== "STIMULUS" \|\| isPaused\(\)\) return/)
    assert.match(runner, /if \(isPaused\(\) \|\| answeredTrialRef\.current === currentTrialIdx\) return/)
})
