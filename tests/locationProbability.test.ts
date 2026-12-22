import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import {
    buildLplPlan,
    computeLplSummary,
    createRng,
    decideMount,
    LPL_DEFAULT_CONFIG,
    LPL_RUN,
    lplBoxSize,
    lplDesignString,
    lplDesignTestTrials,
    lplItemPath,
    lplMaxRun,
    lplResponseOutcome,
    lplRunKey,
    readRunStore,
    validateLplConfig,
    writeRunStore,
    type LplConfig,
    type LplEndRecord,
    type LplPhase,
    type LplPlan,
    type LplPlannedTrial,
    type LplQuadrant,
    type LplRecord,
    type LplRunStore,
    type LplSummary,
    type LplTrialRecord,
    type StorageLike
} from "../src/lib/tasks/locationProbabilityLogic"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, LPL_CONFIG_FIELDS, LPL_TASK_VERSION, taskDefinitions } from "../src/lib/tasks/taskMetadata"

const QUADRANTS: LplQuadrant[] = ["TL", "TR", "BL", "BR"]
const TIMESTAMP = "2026-10-02T10:00:00.000Z"

// Section 3.3 of the specification: the CSV column order
const SUMMARY_KEYS = [
    "effectTrain", "rtRichTrain", "rtSparseTrain", "nRichTrain", "nSparseTrain",
    "effectTest", "rtRichTest", "rtSparseTest", "nRichTest", "nSparseTest",
    "effectTestNoRep", "effectTrainNoRep", "nRichTrainNoRep", "nSparseTrainNoRep",
    "effectTrainNoRep2", "nRichTrainNoRep2", "nSparseTrainNoRep2",
    "repeatBenefitTest", "nRepeatTest",
    "effectTrainMean", "effectTrainNoRepMean", "effectTestMean",
    "rtRichE1", "rtSparseE1", "rtRichE2", "rtSparseE2", "rtRichE3", "rtSparseE3",
    "rtRichE4", "rtSparseE4", "rtRichE5", "rtSparseE5", "rtRichE6", "rtSparseE6",
    "accuracy", "practiceAccuracy",
    "errRichTrain", "errSparseTrain", "errRichTest", "errSparseTest",
    "medianRt", "outerMinusInner",
    "richQuadrant", "awarenessChoice", "awarenessCorrect", "awarenessConfidence",
    "suspectCount", "suspectWarning", "timeoutRate", "timeoutWarning", "qualityExclude",
    "boxWidthPx", "inputMode", "frameMs", "priorTrainingTrials", "priorRuns", "questionResumed", "design"
]

const EPOCH_KEYS = SUMMARY_KEYS.filter((key) => /^rt(Rich|Sparse)E\d$/.test(key))
// the eight contrasts the scripted learner must get exactly
const LEARNER_CONTRASTS = [
    "effectTrain", "effectTest", "effectTestNoRep", "effectTrainNoRep", "effectTrainNoRep2",
    "effectTrainMean", "effectTrainNoRepMean", "effectTestMean"
] as const
// every RT and effect field
const RT_KEYS = SUMMARY_KEYS.filter((key) => /^(rt|effect)/.test(key) || key === "medianRt" || key === "outerMinusInner" || key === "repeatBenefitTest")

function config(overrides: Partial<LplConfig> = {}): LplConfig {
    return validateLplConfig({ ...LPL_DEFAULT_CONFIG, ...overrides })
}

function seeds(count: number) {
    return Array.from({ length: count }, (_, index) => index + 1)
}

function value(summary: LplSummary, key: string): unknown {
    return (summary as unknown as Record<string, unknown>)[key]
}

function assertFields(summary: LplSummary, expected: Record<string, unknown>, label = "") {
    for (const [key, expectedValue] of Object.entries(expected)) {
        assert.equal(value(summary, key), expectedValue, `${label}${key}`)
    }
}

// ---------------------------------------------------------------------------
// 1 Config

test("validateLplConfig keeps every field within its bounds for garbage input", () => {
    const garbage: unknown[] = [undefined, null, "", "abc", " ", NaN, Infinity, -Infinity, 10_000_000, -10_000_000, 2.6, "7", {}, [], true]
    for (const field of LPL_CONFIG_FIELDS) {
        for (const input of garbage) {
            const result = validateLplConfig({ ...LPL_DEFAULT_CONFIG, [field.key]: input }) as unknown as Record<string, number>
            for (const bound of LPL_CONFIG_FIELDS) {
                const fieldValue = result[bound.key]
                assert.ok(Number.isInteger(fieldValue), `${field.key}=${String(input)}: ${bound.key} is ${fieldValue}`)
                assert.ok(fieldValue >= bound.min && fieldValue <= bound.max, `${field.key}=${String(input)}: ${bound.key} is ${fieldValue}`)
            }
        }
    }
    for (const input of [null, undefined, "config", 42, []]) {
        assert.deepEqual(validateLplConfig(input), LPL_DEFAULT_CONFIG, String(input))
    }
})

test("validateLplConfig keeps 0 test blocks and an L offset of 0, and snaps the rich share to a multiple of 3", () => {
    assert.equal(validateLplConfig({ testBlocks: 0 }).testBlocks, 0)
    assert.equal(validateLplConfig({ lOffset: 0 }).lOffset, 0)
    assert.equal(validateLplConfig({ richPer24: 13 }).richPer24, 12)
    assert.equal(validateLplConfig({ richPer24: 14 }).richPer24, 15)
    assert.equal(validateLplConfig({ richPer24: 2 }).richPer24, 6)
    assert.equal(validateLplConfig({ richPer24: 100 }).richPer24, 18)
    assert.equal(validateLplConfig({ richPer24: "9" }).richPer24, 9)
    assert.deepEqual(validateLplConfig(LPL_DEFAULT_CONFIG), LPL_DEFAULT_CONFIG)
    assert.equal(LPL_DEFAULT_CONFIG.lOffset, 3)
})

test("LPL_CONFIG_FIELDS lists every setting in order and its bounds match validateLplConfig", () => {
    assert.deepEqual(LPL_CONFIG_FIELDS.map((field) => field.key), [
        "trainingBlocks", "testBlocks", "richPer24", "itemsPerQuadrant", "lOffset",
        "timeoutMs", "errorFeedback", "confidenceQuestion", "practiceTrials"
    ])
    assert.deepEqual(LPL_CONFIG_FIELDS.map((field) => field.key).sort(), Object.keys(LPL_DEFAULT_CONFIG).sort())
    for (const field of LPL_CONFIG_FIELDS) {
        const key = field.key as keyof LplConfig
        assert.equal(validateLplConfig({ [key]: field.min - 1000 })[key], field.min, `${key} min`)
        assert.equal(validateLplConfig({ [key]: field.max + 1000 })[key], field.max, `${key} max`)
        assert.ok(LPL_DEFAULT_CONFIG[key] >= field.min && LPL_DEFAULT_CONFIG[key] <= field.max, `${key} default`)
    }
    // the generic "more trials take longer" duration rule applies to these
    // key names; only practiceTrials matches, and its default is its maximum
    assert.deepEqual(LPL_CONFIG_FIELDS.filter((field) => /trial|reps|repetition/i.test(field.key)).map((field) => field.key), ["practiceTrials"])
})

test("the catalog entry uses the same validator, fields, version and result hold", () => {
    const definition = taskDefinitions.location_probability
    assert.ok(definition, "location_probability is registered")
    assert.equal(definition.validateConfig, validateLplConfig)
    assert.equal(definition.taskVersion, LPL_TASK_VERSION)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.deepEqual(definition.defaultConfig, LPL_DEFAULT_CONFIG)
    assert.notEqual(definition.defaultConfig, LPL_DEFAULT_CONFIG, "the catalog holds a copy, not the shared object")
    assert.deepEqual(definition.configFields.map(({ key, min, max, step }) => ({ key, min, max, step })),
        LPL_CONFIG_FIELDS.map(({ key, min, max, step }) => ({ key, min, max, step })))
    // the create route clamps to the field bounds after validateConfig; a
    // validated config must come through that unchanged
    const inputs: unknown[] = [undefined, {}, LPL_DEFAULT_CONFIG, { richPer24: 13, testBlocks: 0, lOffset: 0 }]
    for (const field of LPL_CONFIG_FIELDS) {
        for (const input of [field.min - 1, field.max + 1, field.min, field.max, 2.5, "x"]) {
            inputs.push({ ...LPL_DEFAULT_CONFIG, [field.key]: input })
        }
    }
    for (const input of inputs) {
        const validated = validateLplConfig(input)
        assert.deepEqual(clampConfigToFields(definition, validated as unknown as Record<string, unknown>), validated, JSON.stringify(input))
    }
    // other tasks keep the default
    assert.equal(taskDefinitions.flanker.holdResultUntilReveal, false)
})

// ---------------------------------------------------------------------------
// 2-5 Plan, layout and box

// colRank 0/1/2 = inner/middle/outer column, rowRank 0/1 = inner/outer row,
// written out again here so the test does not reuse the module's mapping
function expectedCell(quadrant: LplQuadrant, cellClass: number) {
    const colRank = Math.floor(cellClass / 2)
    const rowRank = cellClass % 2
    const left = quadrant === "TL" || quadrant === "BL"
    const top = quadrant === "TL" || quadrant === "TR"
    return { col: left ? 2 - colRank : 3 + colRank, row: top ? 1 - rowRank : 2 + rowRank }
}

function quadrantOfCell(col: number, row: number): LplQuadrant {
    return row <= 1 ? (col <= 2 ? "TL" : "TR") : (col <= 2 ? "BL" : "BR")
}

function layoutProblems(trial: LplPlannedTrial, itemsPerQuadrant: number): string[] {
    const problems: string[] = []
    const { items } = trial
    if (items.length !== 4 * itemsPerQuadrant) problems.push(`${items.length} items`)
    if (!items[0]?.isTarget || items.slice(1).some((item) => item.isTarget)) problems.push("target not first or not unique")
    if (items[0] && (items[0].x !== trial.targetX || items[0].y !== trial.targetY)) problems.push("targetX/targetY differ from the target item")
    if (items[0] && items[0].rotation !== 0) problems.push("rotated target")

    const cells = new Set<string>()
    const perQuadrant: Record<LplQuadrant, number> = { TL: 0, TR: 0, BL: 0, BR: 0 }
    items.forEach((item, index) => {
        const col = Math.round((item.x - 30) / 60)
        const row = Math.round((item.y - 30) / 60)
        if (col < 0 || col > 5 || row < 0 || row > 3) problems.push(`item ${index} outside the grid`)
        if (Math.abs(item.x - (30 + 60 * col)) > 8 + 1e-9 || Math.abs(item.y - (30 + 60 * row)) > 8 + 1e-9) problems.push(`item ${index} jitter`)
        if (Math.round(item.x * 10) !== item.x * 10 && Math.abs(Math.round(item.x * 10) - item.x * 10) > 1e-6) problems.push(`item ${index} x not rounded to 0.1`)
        if (![0, 90, 180, 270].includes(item.rotation)) problems.push(`item ${index} rotation`)
        // item half-span including the stroke: 12 + 1.5 = 13.5 u
        const edgeX = Math.min(item.x - 13.5, 360 - item.x - 13.5, Math.abs(item.x - 180) - 13.5)
        const edgeY = Math.min(item.y - 13.5, 240 - item.y - 13.5, Math.abs(item.y - 120) - 13.5)
        if (edgeX < 8.5 - 1e-9 || edgeY < 8.5 - 1e-9) problems.push(`item ${index} closer than 8.5 u to an edge or midline`)
        cells.add(`${col},${row}`)
        perQuadrant[quadrantOfCell(col, row)]++
    })
    if (cells.size !== items.length) problems.push("cells not unique")
    for (const quadrant of QUADRANTS) {
        if (perQuadrant[quadrant] !== itemsPerQuadrant) problems.push(`${perQuadrant[quadrant]} items in ${quadrant}`)
    }
    if (items[0]) {
        const cell = expectedCell(trial.quadrant, trial.cellClass)
        if (Math.round((items[0].x - 30) / 60) !== cell.col || Math.round((items[0].y - 30) / 60) !== cell.row) problems.push("target not in its class cell")
    }
    for (let first = 0; first < items.length; first++) {
        for (let second = first + 1; second < items.length; second++) {
            const distance = Math.hypot(items[first].x - items[second].x, items[first].y - items[second].y)
            if (distance < 44 - 1e-9) problems.push(`items ${first}/${second} only ${distance} u apart`)
        }
    }
    return problems
}

// Every invariant of 2.4/2.5/4.2 that holds for any configuration
function planProblems(plan: LplPlan, settings: LplConfig, checkLayout: boolean): string[] {
    const problems: string[] = []
    const { trials, richQuadrant } = plan
    const practice = settings.practiceTrials
    const trainEnd = practice + 24 * settings.trainingBlocks
    if (trials.length !== practice + 24 * (settings.trainingBlocks + settings.testBlocks)) problems.push(`${trials.length} trials`)

    const maxRunOf = (phase: LplPhase) => (phase === "train" ? lplMaxRun(settings.richPer24) : 3)
    let quadrantRun = 0
    let responseRun = 0
    const blockCounts = new Map<string, Record<LplQuadrant, number>>()
    const sides = new Map<string, { left: number; right: number }>()

    trials.forEach((trial, index) => {
        const phase: LplPhase = index < practice ? "practice" : index < trainEnd ? "train" : "test"
        const offset = phase === "practice" ? 0 : phase === "train" ? index - practice : index - trainEnd
        if (trial.trialIndex !== index) problems.push(`trial ${index}: trialIndex ${trial.trialIndex}`)
        if (trial.phase !== phase) problems.push(`trial ${index}: phase ${trial.phase}`)
        if (trial.isPractice !== (phase === "practice")) problems.push(`trial ${index}: isPractice`)
        if (trial.block !== Math.floor(offset / 24)) problems.push(`trial ${index}: block ${trial.block}`)
        if (trial.isRich !== (trial.quadrant === richQuadrant)) problems.push(`trial ${index}: isRich`)
        if (trial.lag1Repeat !== (index >= 1 && trials[index - 1].quadrant === trial.quadrant)) problems.push(`trial ${index}: lag1Repeat`)
        if (trial.lag2Repeat !== (index >= 2 && trials[index - 2].quadrant === trial.quadrant)) problems.push(`trial ${index}: lag2Repeat`)
        if (!Number.isInteger(trial.cellClass) || trial.cellClass < 0 || trial.cellClass > 5) problems.push(`trial ${index}: cellClass ${trial.cellClass}`)

        quadrantRun = index > 0 && trials[index - 1].quadrant === trial.quadrant ? quadrantRun + 1 : 1
        if (quadrantRun > maxRunOf(phase)) problems.push(`trial ${index}: quadrant run ${quadrantRun}`)
        responseRun = index > 0 && trials[index - 1].orientation === trial.orientation ? responseRun + 1 : 1
        if (responseRun > 4) problems.push(`trial ${index}: response run ${responseRun}`)

        const blockKey = `${phase}|${trial.block}`
        const counts = blockCounts.get(blockKey) ?? { TL: 0, TR: 0, BL: 0, BR: 0 }
        counts[trial.quadrant]++
        blockCounts.set(blockKey, counts)
        for (const key of [`${blockKey}|${trial.quadrant}`, `${phase}|${trial.quadrant}`]) {
            const tally = sides.get(key) ?? { left: 0, right: 0 }
            tally[trial.orientation]++
            sides.set(key, tally)
        }
        if (checkLayout) {
            for (const problem of layoutProblems(trial, settings.itemsPerQuadrant)) problems.push(`trial ${index}: ${problem}`)
        }
    })

    for (const [key, counts] of blockCounts) {
        const phase = key.split("|")[0]
        if (phase === "practice") {
            const base = Math.floor(practice / 4)
            const extra = QUADRANTS.filter((quadrant) => counts[quadrant] === base + 1).length
            if (QUADRANTS.some((quadrant) => counts[quadrant] !== base && counts[quadrant] !== base + 1) || extra !== practice % 4) {
                problems.push(`${key}: counts ${JSON.stringify(counts)}`)
            }
        } else {
            for (const quadrant of QUADRANTS) {
                const expected = phase === "test" ? 6 : quadrant === richQuadrant ? settings.richPer24 : (24 - settings.richPer24) / 3
                if (counts[quadrant] !== expected) problems.push(`${key}: ${quadrant} has ${counts[quadrant]}`)
            }
        }
    }
    // half left and half right per (block, quadrant); odd counts alternate the
    // extra side, so a phase stays within one
    for (const [key, tally] of sides) {
        if (Math.abs(tally.left - tally.right) > 1) problems.push(`${key}: ${tally.left} left / ${tally.right} right`)
    }

    // target eccentricity: the rich quadrant's trials and the pooled others
    // each use every class equally often (within one) in training; in test
    // every quadrant uses every class exactly testBlocks times
    const classCounts = (selection: LplPlannedTrial[]) => [0, 1, 2, 3, 4, 5].map((cellClass) => selection.filter((trial) => trial.cellClass === cellClass).length)
    const training = trials.filter((trial) => trial.phase === "train")
    for (const [label, selection] of [["train rich", training.filter((trial) => trial.isRich)], ["train sparse", training.filter((trial) => !trial.isRich)]] as const) {
        const counts = classCounts(selection)
        if (Math.max(...counts) - Math.min(...counts) > 1) problems.push(`${label}: classes ${counts.join(",")}`)
    }
    const testTrials = trials.filter((trial) => trial.phase === "test")
    for (const quadrant of QUADRANTS) {
        const counts = classCounts(testTrials.filter((trial) => trial.quadrant === quadrant))
        if (counts.some((count) => count !== settings.testBlocks)) problems.push(`test ${quadrant}: classes ${counts.join(",")}`)
    }
    return problems
}

test("default plans: 152 trials with exact counts, run limits, balanced sides and classes, correct lag flags and layouts", () => {
    const settings = config()
    let richLag1 = 0
    let sparseLag1 = 0
    const runs = seeds(2000)
    for (const seed of runs) {
        const plan = buildLplPlan(settings, createRng(seed))
        assert.equal(plan.trials.length, 152)
        assert.deepEqual(planProblems(plan, settings, true), [], `seed ${seed}`)

        // at the default every count is even: exactly half left per (phase, quadrant)
        for (const phase of ["practice", "train", "test"] as const) {
            for (const quadrant of QUADRANTS) {
                const cell = plan.trials.filter((trial) => trial.phase === phase && trial.quadrant === quadrant)
                assert.equal(cell.filter((trial) => trial.orientation === "left").length * 2, cell.length, `seed ${seed} ${phase} ${quadrant}`)
            }
        }
        // practice: 2 per quadrant
        for (const quadrant of QUADRANTS) {
            assert.equal(plan.trials.filter((trial) => trial.isPractice && trial.quadrant === quadrant).length, 2, `seed ${seed} practice ${quadrant}`)
        }
        // classes exactly balanced: 8 each in both training cells, 2 each per quadrant in test
        const training = plan.trials.filter((trial) => trial.phase === "train")
        for (const cellClass of [0, 1, 2, 3, 4, 5]) {
            assert.equal(training.filter((trial) => trial.isRich && trial.cellClass === cellClass).length, 8, `seed ${seed} rich class ${cellClass}`)
            assert.equal(training.filter((trial) => !trial.isRich && trial.cellClass === cellClass).length, 8, `seed ${seed} sparse class ${cellClass}`)
        }
        const rich = training.filter((trial) => trial.isRich)
        const sparse = training.filter((trial) => !trial.isRich)
        richLag1 += rich.filter((trial) => trial.lag1Repeat).length / rich.length
        sparseLag1 += sparse.filter((trial) => trial.lag1Repeat).length / sparse.length
    }
    const richShare = richLag1 / runs.length
    const sparseShare = sparseLag1 / runs.length
    assert.ok(Math.abs(richShare - 0.41) <= 0.02, `rich lag-1 share ${richShare}`)
    assert.ok(Math.abs(sparseShare - 0.11) <= 0.02, `sparse lag-1 share ${sparseShare}`)
})

test("extreme configurations build without throwing and keep every invariant", () => {
    const extremes: Array<Partial<LplConfig>> = [
        { trainingBlocks: 8, testBlocks: 4, richPer24: 18, itemsPerQuadrant: 4, practiceTrials: 8 },
        { trainingBlocks: 8, testBlocks: 4, richPer24: 15 },
        { trainingBlocks: 8, testBlocks: 4, richPer24: 6 },
        { trainingBlocks: 1, testBlocks: 0, richPer24: 12, practiceTrials: 0 },
        { trainingBlocks: 1, testBlocks: 0, richPer24: 18, practiceTrials: 7 },
        { trainingBlocks: 2, testBlocks: 0, richPer24: 9 }
    ]
    for (const overrides of extremes) {
        const settings = config(overrides)
        for (const seed of seeds(500)) {
            const plan = buildLplPlan(settings, createRng(seed))
            assert.deepEqual(planProblems(plan, settings, true), [], `${JSON.stringify(overrides)} seed ${seed}`)
        }
    }
})

test("lplMaxRun allows longer quadrant runs only at the high rich shares", () => {
    assert.deepEqual([6, 9, 12, 15, 18].map(lplMaxRun), [3, 3, 3, 4, 6])
})

test("the same seed gives the same plan, a supplied rich quadrant is used, and the drawn one is uniform", () => {
    const settings = config()
    assert.deepEqual(buildLplPlan(settings, createRng(42)), buildLplPlan(settings, createRng(42)))
    for (const quadrant of QUADRANTS) {
        const plan = buildLplPlan(settings, createRng(7), quadrant)
        assert.equal(plan.richQuadrant, quadrant)
        assert.equal(plan.trials.filter((trial) => trial.phase === "train" && trial.quadrant === quadrant).length, 48)
    }
    const tally: Record<LplQuadrant, number> = { TL: 0, TR: 0, BL: 0, BR: 0 }
    for (const seed of seeds(4000)) tally[buildLplPlan(settings, createRng(seed)).richQuadrant]++
    for (const quadrant of QUADRANTS) {
        assert.ok(tally[quadrant] >= 900 && tally[quadrant] <= 1100, `${quadrant}: ${tally[quadrant]}`)
    }
})

test("lplBoxSize fits the 3:2 box above the bottom reserve", () => {
    const cases: Array<[number, number, number, number, number]> = [
        [355, 335, 38, 355, 236],
        [428, 320, 38, 423, 282],
        [522, 300, 38, 393, 262],
        [984, 312, 6, 459, 306],
        [272, 280, 38, 272, 181]
    ]
    for (const [w, h, reserve, width, height] of cases) {
        const box = lplBoxSize(w, h, reserve)
        assert.equal(box.width, width, `${w}x${h} width`)
        assert.equal(box.height, height, `${w}x${h} height`)
        assert.ok(box.width <= w, `${w}x${h} wider than the content box`)
        assert.ok(box.top >= 0 && box.top + box.height <= h - reserve, `${w}x${h} bottom ${box.top + box.height} > ${h - reserve}`)
    }
    // large monitors stop at twice the design size
    const large = lplBoxSize(2000, 1200, 6)
    assert.equal(large.width, 720)
    assert.equal(large.height, 480)
})

test("lplItemPath draws the sideways T and the offset L", () => {
    assert.equal(lplItemPath("T", "right", 3), "M -12 -12 V 12 M -12 0 H 12")
    assert.equal(lplItemPath("T", "left", 3), "M 12 -12 V 12 M 12 0 H -12")
    assert.equal(lplItemPath("L", "left", 3), "M -12 -12 V 12 M -12 9 H 12")
    assert.equal(lplItemPath("L", "right", 0), "M -12 -12 V 12 M -12 12 H 12")
})

test("lplResponseOutcome turns a press at or after the deadline into a timeout", () => {
    assert.deepEqual(lplResponseOutcome("left", 812.4, 4000), { response: "left", rtMs: 812, timeout: false })
    assert.deepEqual(lplResponseOutcome("right", 3999.4, 4000), { response: "right", rtMs: 3999, timeout: false })
    // stamped after the boundary but handled before the late deadline timer
    assert.deepEqual(lplResponseOutcome("left", 4002, 4000), { response: null, rtMs: 4000, timeout: true })
    // rounds to the deadline itself
    assert.deepEqual(lplResponseOutcome("right", 3999.5, 4000), { response: null, rtMs: 4000, timeout: true })
    // the deadline timer: no response at all
    assert.deepEqual(lplResponseOutcome(null, 4006, 2500), { response: null, rtMs: 2500, timeout: true })
})

// ---------------------------------------------------------------------------
// 6-7 Fixtures (expected values from the specification's reference script)

interface TrialSpec {
    phase: LplPhase
    quadrant: LplQuadrant
    rtMs: number
    wrong?: boolean
    timeout?: boolean
    lag1?: boolean
    lag2?: boolean
}

function fixtureRecords(rich: LplQuadrant, specs: TrialSpec[], options: { withIsRich?: boolean } = {}): Array<Record<string, unknown>> {
    return specs.map((spec, index) => {
        const timeout = spec.timeout === true
        const correct = !timeout && spec.wrong !== true
        const record: Record<string, unknown> = {
            kind: "trial",
            trialIndex: index,
            isPractice: spec.phase === "practice",
            phase: spec.phase,
            block: 0,
            quadrant: spec.quadrant,
            isRich: spec.quadrant === rich,
            targetX: 150,
            targetY: 90,
            orientation: "left",
            lag1Repeat: spec.lag1 === true,
            lag2Repeat: spec.lag2 === true,
            response: timeout ? null : correct ? "left" : "right",
            correct,
            rtMs: timeout ? 4000 : spec.rtMs,
            timeout,
            suspectRT: !timeout && spec.rtMs < 150,
            input: timeout ? null : "key",
            boxPx: 355,
            timestampIso: TIMESTAMP
        }
        if (options.withIsRich === false) delete record.isRich
        return record
    })
}

function endRecord(overrides: Partial<LplEndRecord> = {}): LplEndRecord {
    return {
        kind: "end",
        richQuadrant: "TL",
        awarenessChoice: null,
        awarenessRtMs: null,
        confidence: null,
        settings: { ...LPL_DEFAULT_CONFIG },
        frameMs: 16.7,
        priorTrainingTrials: 0,
        priorRuns: 0,
        questionResumed: false,
        seed: 1,
        timestampIso: TIMESTAMP,
        ...overrides
    }
}

function testTrials(spec: string): TrialSpec[] {
    // "TL 700, TR 800, ..." in stream order
    return spec.split(",").map((part) => {
        const [quadrant, rt] = part.trim().split(" ")
        return { phase: "test", quadrant: quadrant as LplQuadrant, rtMs: Number(rt) }
    })
}

function handFixture(): unknown[] {
    const specs: TrialSpec[] = [
        { phase: "practice", quadrant: "BR", rtMs: 2000 },
        { phase: "practice", quadrant: "TL", rtMs: 2000, wrong: true },
        { phase: "train", quadrant: "TL", rtMs: 600, lag1: true },
        { phase: "train", quadrant: "TL", rtMs: 700, lag2: true },
        { phase: "train", quadrant: "TL", rtMs: 800 },
        { phase: "train", quadrant: "TL", rtMs: 900 },
        { phase: "train", quadrant: "TL", rtMs: 1000 },
        { phase: "train", quadrant: "TR", rtMs: 1000 },
        { phase: "train", quadrant: "BL", rtMs: 1100 },
        { phase: "train", quadrant: "BR", rtMs: 1200 },
        { phase: "train", quadrant: "TR", rtMs: 1300 },
        { phase: "train", quadrant: "BL", rtMs: 1400, lag1: true },
        { phase: "train", quadrant: "TL", rtMs: 500, wrong: true },
        { phase: "train", quadrant: "BR", rtMs: 0, timeout: true },
        ...testTrials("TL 700, TL 700, TL 800, TL 800, TR 900, TR 1000, TR 1000, TR 1100, BL 1000, BL 1100, BL 1200, BL 1300, BR 800, BR 900, BR 900, BR 1000")
    ]
    const records: unknown[] = fixtureRecords("TL", specs)
    records.push(endRecord({ richQuadrant: "TL", awarenessChoice: "BL", awarenessRtMs: 3100, confidence: 2, frameMs: 16.68 }))
    return records
}

test("hand fixture (6a): every key as computed by the reference script", () => {
    const summary = computeLplSummary(handFixture())
    assertFields(summary, {
        effectTrain: 400, rtRichTrain: 800, rtSparseTrain: 1200, nRichTrain: 5, nSparseTrain: 5,
        effectTrainNoRep: 300, nRichTrainNoRep: 4, nSparseTrainNoRep: 4,
        effectTrainNoRep2: null, nRichTrainNoRep2: 3, nSparseTrainNoRep2: 4,
        // a pooled sparse median would give 1000 and an effect of 250
        rtRichTest: 750, rtSparseTest: 1017, effectTest: 267, nRichTest: 4, nSparseTest: 12,
        effectTestNoRep: 267, repeatBenefitTest: null, nRepeatTest: 0,
        effectTrainMean: 400, effectTrainNoRepMean: 300, effectTestMean: 267,
        accuracy: 92.9, practiceAccuracy: 50, errRichTrain: 16.7, errSparseTrain: 16.7, errRichTest: 0, errSparseTest: 0,
        timeoutRate: 4, timeoutWarning: false, medianRt: 1000, suspectCount: 0, suspectWarning: false, qualityExclude: false, outerMinusInner: null,
        richQuadrant: "TL", awarenessChoice: "BL", awarenessCorrect: 0, awarenessConfidence: 2,
        inputMode: "keys", boxWidthPx: 355, frameMs: 16.7, priorTrainingTrials: 0, priorRuns: 0, questionResumed: false,
        design: "v1.0 train=96 test=48 rich=12 items=3 offset=3 timeout=4000 practice=8 feedback=1 confidence=1"
    })
    // rtSparseE5 is null: only TR has 3 or more trials in epoch 5
    const epochs: Record<string, number | null> = Object.fromEntries(EPOCH_KEYS.map((key) => [key, null]))
    Object.assign(epochs, { rtRichE1: 700, rtSparseE3: 1200, rtRichE5: 750 })
    assertFields(summary, epochs)
})

const EPOCH_FIXTURE = "TL 600, TR 800, BL 900, BR 1200, TL 650, TR 900, BL 1000, BR 1300, TL 700, TR 1000, BL 1100, BR 1600, "
    + "TL 700, TR 1000, BL 1000, BR 1000, TL 700, TR 1000, BL 1000, BR 1000, TL 700, TR 1000, BL 1000"

test("epoch fixture (6b): test epochs use the mean of per-quadrant medians", () => {
    // isRich left out: the summary derives it from the end record's quadrant
    const records: unknown[] = fixtureRecords("TL", testTrials(EPOCH_FIXTURE), { withIsRich: false })
    records.push(endRecord())
    const summary = computeLplSummary(records)
    assertFields(summary, {
        // a pooled sparse median would give 1000 in epoch 5
        rtRichE5: 650, rtSparseE5: 1067,
        // BR has only 2 trials in epoch 6
        rtRichE6: 700, rtSparseE6: null,
        rtRichTest: 700, rtSparseTest: 1067, effectTest: 367, accuracy: 100
    })
})

test("share fixture (6c): the training sparse estimator follows the rich share", () => {
    const trainingSpecs = testTrials(EPOCH_FIXTURE).map((spec): TrialSpec => ({ ...spec, phase: "train" }))
    const run = (richPer24: number) => {
        const records: unknown[] = fixtureRecords("TL", trainingSpecs)
        records.push(endRecord({ settings: { ...LPL_DEFAULT_CONFIG, richPer24 } }))
        return computeLplSummary(records)
    }
    const perQuadrant = run(6)
    const pooled = run(12)
    assertFields(perQuadrant, { rtSparseTrain: 1067, effectTrain: 367 }, "share 6: ")
    assertFields(pooled, { rtSparseTrain: 1000, effectTrain: 300 }, "share 12: ")
    for (const [label, summary] of [["share 6: ", perQuadrant], ["share 12: ", pooled]] as const) {
        assertFields(summary, { rtRichTrain: 700, effectTrainMean: 372, nRichTrain: 6, nSparseTrain: 17 }, label)
    }
})

function gateFixture(sparseWrong: number): unknown[] {
    const sparseQuadrants: LplQuadrant[] = ["TR", "BL", "BR"]
    const specs: TrialSpec[] = []
    for (let index = 0; index < 10; index++) {
        specs.push({ phase: "train", quadrant: "TL", rtMs: 600 + 50 * index, wrong: index < 2 })
        specs.push({ phase: "train", quadrant: sparseQuadrants[index % 3], rtMs: 900 + 50 * index, wrong: index < sparseWrong })
    }
    return fixtureRecords("TL", specs)
}

test("accuracy gate (7): contrasts need 80 % correct, cell medians stay", () => {
    const testKeys = ["effectTest", "rtRichTest", "rtSparseTest", "effectTestNoRep", "repeatBenefitTest", "effectTestMean",
        "rtRichE5", "rtSparseE5", "rtRichE6", "rtSparseE6", "errRichTest", "errSparseTest"]
    const passing = computeLplSummary(gateFixture(2))
    assertFields(passing, {
        accuracy: 80, effectTrain: 300, rtRichTrain: 875, rtSparseTrain: 1175, effectTrainMean: 300,
        nRichTrain: 8, nSparseTrain: 8, qualityExclude: false, medianRt: 1025
    }, "w=2: ")
    const failing = computeLplSummary(gateFixture(3))
    assertFields(failing, {
        accuracy: 75, effectTrain: null, effectTrainMean: null, rtRichTrain: 875, rtSparseTrain: 1200,
        nRichTrain: 8, nSparseTrain: 7, qualityExclude: true
    }, "w=3: ")
    for (const [label, summary] of [["w=2: ", passing], ["w=3: ", failing]] as const) {
        assertFields(summary, Object.fromEntries(testKeys.map((key) => [key, null])), label)
        assertFields(summary, { nRichTest: 0, nSparseTest: 0, nRepeatTest: 0 }, label)
    }
})

// ---------------------------------------------------------------------------
// 8 Scripted responders on default plans

type PlanTrial = Omit<LplPlannedTrial, "items">
// null = no response (timeout)
type Responder = (trial: PlanTrial) => { rtMs: number; correct: boolean } | null

// Default plans without their layouts (the responders never look at them),
// built once and shared by the responder tests
let responderPlans: Array<{ seed: number; richQuadrant: LplQuadrant; trials: PlanTrial[] }> | null = null
function getResponderPlans() {
    if (!responderPlans) {
        responderPlans = seeds(3000).map((seed) => {
            const plan = buildLplPlan(config(), createRng(seed))
            return { seed, richQuadrant: plan.richQuadrant, trials: plan.trials.map(({ items: _items, ...trial }) => trial) }
        })
    }
    return responderPlans
}

function respondTo(trial: PlanTrial, outcome: { rtMs: number; correct: boolean } | null): LplTrialRecord {
    const base = {
        kind: "trial" as const,
        trialIndex: trial.trialIndex,
        isPractice: trial.isPractice,
        phase: trial.phase,
        block: trial.block,
        quadrant: trial.quadrant,
        isRich: trial.isRich,
        cellClass: trial.cellClass,
        targetX: trial.targetX,
        targetY: trial.targetY,
        orientation: trial.orientation,
        lag1Repeat: trial.lag1Repeat,
        lag2Repeat: trial.lag2Repeat,
        boxPx: 355,
        timestampIso: TIMESTAMP
    }
    if (outcome === null) {
        return { ...base, response: null, correct: false, rtMs: LPL_DEFAULT_CONFIG.timeoutMs, timeout: true, suspectRT: false, input: null }
    }
    const wrongSide = trial.orientation === "left" ? "right" : "left"
    return {
        ...base,
        response: outcome.correct ? trial.orientation : wrongSide,
        correct: outcome.correct,
        rtMs: outcome.rtMs,
        timeout: false,
        suspectRT: outcome.rtMs < 150,
        input: "key"
    }
}

function forEachResponderRun(responder: Responder, answers: boolean, check: (summary: LplSummary, label: string) => void) {
    for (const plan of getResponderPlans()) {
        const records: LplRecord[] = plan.trials.map((trial) => respondTo(trial, responder(trial)))
        records.push(endRecord({
            richQuadrant: plan.richQuadrant,
            awarenessChoice: answers ? plan.richQuadrant : null,
            awarenessRtMs: answers ? 2500 : null,
            confidence: answers ? 3 : null,
            seed: plan.seed
        }))
        check(computeLplSummary(records), `seed ${plan.seed}: `)
    }
}

test("scripted learner: every contrast is exactly 300 ms", () => {
    forEachResponderRun((trial) => ({ rtMs: trial.isRich ? 700 : 1000, correct: true }), true, (summary, label) => {
        assertFields(summary, Object.fromEntries(LEARNER_CONTRASTS.map((key) => [key, 300])), label)
        assertFields(summary, { rtSparseTest: 1000, medianRt: 1000, awarenessCorrect: 100 }, label)
        assertFields(summary, Object.fromEntries(EPOCH_KEYS.map((key) => [key, key.startsWith("rtRich") ? 700 : 1000])), label)
    })
})

test("scripted repeater: the no-repeat contrasts are 0 and the repetition benefit is 300 ms", () => {
    let nullBenefits = 0
    forEachResponderRun((trial) => ({ rtMs: trial.lag1Repeat ? 700 : 1000, correct: true }), true, (summary, label) => {
        assertFields(summary, { effectTrainNoRep: 0, effectTrainNoRep2: 0, effectTrainNoRepMean: 0, effectTestNoRep: 0 }, label)
        assert.ok((summary.effectTrainMean ?? 0) > 0, `${label}effectTrainMean ${summary.effectTrainMean}`)
        assert.equal(summary.repeatBenefitTest, summary.nRepeatTest < 4 ? null : 300, `${label}repeatBenefitTest`)
        if (summary.repeatBenefitTest === null) nullBenefits++
    })
    // fewer than 4 lag-1 repeats in the test part is rare (0.4 % in the reference)
    assert.ok(nullBenefits / getResponderPlans().length < 0.02, `${nullBenefits} plans without a repetition benefit`)
})

test("scripted lag-2 primer: removing lag-1 and lag-2 repeats removes the effect", () => {
    forEachResponderRun((trial) => ({ rtMs: trial.lag2Repeat && !trial.lag1Repeat ? 700 : 1000, correct: true }), true, (summary, label) => {
        assert.equal(summary.effectTrainNoRep2, 0, `${label}effectTrainNoRep2`)
        assert.ok((summary.effectTrainNoRepMean ?? 0) > 0, `${label}effectTrainNoRepMean ${summary.effectTrainNoRepMean}`)
    })
})

test("scripted slips: errors on every 7th stream position leave the effect intact", () => {
    forEachResponderRun((trial) => ({ rtMs: trial.isRich ? 700 : 1000, correct: trial.trialIndex % 7 !== 0 }), true, (summary, label) => {
        assertFields(summary, { accuracy: 86.1, practiceAccuracy: 75, effectTrain: 300, qualityExclude: false }, label)
    })
})

test("scripted eccentricity responder: balanced classes keep the contrasts at 0", () => {
    forEachResponderRun((trial) => ({ rtMs: 800 + 100 * Math.floor(trial.cellClass / 2), correct: true }), true, (summary, label) => {
        assertFields(summary, { outerMinusInner: 200, effectTrain: 0, effectTest: 0 }, label)
    })
})

test("scripted flat responder: all nine contrasts and the eccentricity check are 0", () => {
    forEachResponderRun(() => ({ rtMs: 900, correct: true }), true, (summary, label) => {
        assertFields(summary, Object.fromEntries(LEARNER_CONTRASTS.map((key) => [key, 0])), label)
        // same rule as for the repeater: no value with fewer than 4 repeats
        assert.equal(summary.repeatBenefitTest, summary.nRepeatTest < 4 ? null : 0, `${label}repeatBenefitTest`)
        assert.equal(summary.outerMinusInner, 0, `${label}outerMinusInner`)
    })
})

test("scripted silent run: no RT values, everything timed out and excluded", () => {
    forEachResponderRun(() => null, false, (summary, label) => {
        assertFields(summary, Object.fromEntries(RT_KEYS.map((key) => [key, null])), label)
        assertFields(summary, {
            accuracy: 0, practiceAccuracy: 0, errRichTrain: 100, errSparseTrain: 100, errRichTest: 100, errSparseTest: 100,
            timeoutRate: 100, timeoutWarning: true, qualityExclude: true,
            awarenessChoice: null, awarenessCorrect: null, awarenessConfidence: null, inputMode: null
        }, label)
    })
})

test("scripted masher: 100 ms presses are all suspect and nothing is valid", () => {
    forEachResponderRun((trial) => ({ rtMs: 100, correct: trial.trialIndex % 2 === 0 }), true, (summary, label) => {
        assertFields(summary, Object.fromEntries(RT_KEYS.map((key) => [key, null])), label)
        assertFields(summary, { suspectCount: 144, suspectWarning: true, accuracy: 50, practiceAccuracy: 50, qualityExclude: true }, label)
    })
})

// ---------------------------------------------------------------------------
// 9 Robustness and shape

function assertShape(summary: LplSummary, label: string) {
    assert.deepEqual(Object.keys(summary), SUMMARY_KEYS, label)
    for (const key of SUMMARY_KEYS) {
        const fieldValue = value(summary, key)
        assert.ok(fieldValue === null || ["number", "string", "boolean"].includes(typeof fieldValue), `${label}${key} is ${typeof fieldValue}`)
        if (typeof fieldValue === "number") assert.ok(Number.isFinite(fieldValue), `${label}${key} is ${fieldValue}`)
    }
    assert.deepStrictEqual(JSON.parse(JSON.stringify(summary)), summary, label)
    const parsed = parseSummaryEvent({
        version: "1.0",
        sessionCode: "ABC234",
        clientId: "3f6c1c1e-8a0b-4f57-9d3a-2a4d1f0c9b11",
        summaryId: "0b1d7c52-6f0e-4c0f-8b1e-9e3a5d2f7a10",
        taskName: "location_probability",
        taskVersion: "1.0",
        sentAtIso: TIMESTAMP,
        summary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 153, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "Mozilla/5.0", viewportWidth: 667, viewportHeight: 375 }
    })
    assert.equal(parsed.ok, true, label)
}

test("the summary has 58 primitive keys in order and passes the ingest check", () => {
    assert.equal(SUMMARY_KEYS.length, 58)
    assertShape(computeLplSummary(handFixture()), "hand fixture: ")
    assertShape(computeLplSummary([]), "empty: ")
    const plan = getResponderPlans()[0]
    const records: LplRecord[] = plan.trials.map((trial) => respondTo(trial, trial.trialIndex % 3 === 0 ? null : { rtMs: trial.isRich ? 640 : 955, correct: true }))
    records.push(endRecord({ richQuadrant: plan.richQuadrant, awarenessChoice: "BR", confidence: 1 }))
    assertShape(computeLplSummary(records), "mixed run: ")
})

test("empty and malformed input never throws", () => {
    const empty = computeLplSummary([])
    assertFields(empty, { qualityExclude: true, timeoutRate: 0, accuracy: null, suspectCount: 0, design: null, richQuadrant: null, questionResumed: false })

    const malformed = computeLplSummary([null, 3, {}, "trial", [], { kind: "trial" }, { kind: "trial", isPractice: false, phase: "train", rtMs: "fast" }, { kind: "end", settings: 5, richQuadrant: "middle" }])
    assert.deepEqual(Object.keys(malformed), SUMMARY_KEYS)
    assertFields(malformed, { nRichTrain: 0, nSparseTrain: 0, medianRt: null, accuracy: 0, qualityExclude: true, design: null })

    // without trialIndex the array order is the stream order
    const withoutIndex = handFixture().map((record) => {
        const copy = { ...(record as Record<string, unknown>) }
        delete copy.trialIndex
        return copy
    })
    assert.deepEqual(computeLplSummary(withoutIndex), computeLplSummary(handFixture()))
    // a shuffled array is put back into stream order by trialIndex
    const reversed = [...handFixture()].reverse()
    assert.deepEqual(computeLplSummary(reversed), computeLplSummary(handFixture()))
})

test("practice and end records never enter the valid set", () => {
    // practice trials, one of them even labelled with a scored phase, and an
    // end record carrying trial-like fields
    const records: unknown[] = [
        ...fixtureRecords("TL", [
            { phase: "practice", quadrant: "TL", rtMs: 700 },
            { phase: "practice", quadrant: "TR", rtMs: 800 },
            { phase: "practice", quadrant: "BL", rtMs: 900 },
            { phase: "practice", quadrant: "BR", rtMs: 1000 }
        ]),
        { ...fixtureRecords("TL", [{ phase: "train", quadrant: "TL", rtMs: 650 }])[0], isPractice: true, trialIndex: 4 },
        { ...endRecord(), phase: "train", quadrant: "TR", rtMs: 900, correct: true, isPractice: false }
    ]
    const summary = computeLplSummary(records)
    assertFields(summary, {
        nRichTrain: 0, nSparseTrain: 0, nRichTest: 0, nSparseTest: 0, medianRt: null, rtRichTrain: null,
        accuracy: null, practiceAccuracy: 100, suspectCount: 0, timeoutRate: 0, boxWidthPx: null, inputMode: null
    })
})

// ---------------------------------------------------------------------------
// 10 Run store

function memoryStorage(): StorageLike & { entries: Map<string, string> } {
    const entries = new Map<string, string>()
    return {
        entries,
        getItem: (key) => entries.get(key) ?? null,
        setItem: (key, item) => { entries.set(key, item) },
        removeItem: (key) => { entries.delete(key) }
    }
}

function storedRun(overrides: Partial<LplRunStore> = {}): LplRunStore {
    return {
        runKey: lplRunKey("/task", "ABC234", config()),
        writtenAt: 1_000_000,
        status: "running",
        richQuadrant: "BR",
        priorTrainingTrials: 5,
        priorRuns: 1,
        trainingDone: 0,
        ...overrides
    }
}

test("lplRunKey ignores the locale but separates /try, sessions and settings", () => {
    const settings = config()
    assert.equal(lplRunKey("/de/task", "ABC", settings), lplRunKey("/en/task", "ABC", settings))
    assert.equal(lplRunKey("/de/task", "ABC", settings), lplRunKey("/task", "ABC", settings))
    assert.notEqual(lplRunKey("/de/task", "ABC", settings), lplRunKey("/de/try/location_probability", "ABC", settings))
    assert.notEqual(lplRunKey("/de/task", "ABC", settings), lplRunKey("/de/task", "XYZ", settings))
    assert.notEqual(lplRunKey("/de/task", "ABC", settings), lplRunKey("/de/task", "ABC", config({ testBlocks: 3 })))
    // only a whole leading locale segment is removed
    assert.equal(lplRunKey("/design/task", "", settings).startsWith("/design/task|"), true)
})

test("the run store round-trips and fails closed", () => {
    const storage = memoryStorage()
    const value = storedRun({ status: "questions", trainingDone: 96, completedTrials: getResponderPlans()[0].trials.slice(0, 3).map((trial) => respondTo(trial, { rtMs: 800, correct: true })), frameMs: 16.7, seed: 99 })
    writeRunStore(storage, value)
    assert.ok(storage.entries.has(LPL_RUN.STORAGE_PREFIX + value.runKey))
    assert.deepEqual(readRunStore(storage, value.runKey), value)

    // a different run key finds nothing, and an entry whose stored key does
    // not match its slot is ignored
    assert.equal(readRunStore(storage, "/task|OTHER|{}"), null)
    storage.setItem(LPL_RUN.STORAGE_PREFIX + "/task|ABC|{}", JSON.stringify({ ...value, runKey: "/task|XYZ|{}" }))
    assert.equal(readRunStore(storage, "/task|ABC|{}"), null)

    // corrupt entries and missing or throwing storage read as empty
    storage.setItem(LPL_RUN.STORAGE_PREFIX + "broken", "{not json")
    assert.equal(readRunStore(storage, "broken"), null)
    storage.setItem(LPL_RUN.STORAGE_PREFIX + "badQuadrant", JSON.stringify({ ...value, runKey: "badQuadrant", richQuadrant: "XX" }))
    assert.equal(readRunStore(storage, "badQuadrant"), null)
    assert.equal(readRunStore(null, value.runKey), null)
    const throwing: StorageLike = {
        getItem: () => { throw new Error("blocked") },
        setItem: () => { throw new Error("blocked") },
        removeItem: () => { throw new Error("blocked") }
    }
    assert.equal(readRunStore(throwing, value.runKey), null)
    assert.doesNotThrow(() => writeRunStore(throwing, value))
    assert.doesNotThrow(() => writeRunStore(null, value))
})

test("decideMount resumes only recent questions and folds earlier exposure in", () => {
    const now = 50_000_000
    const minutes = (count: number) => count * 60_000
    const fresh = { resumeQuestions: false, richQuadrant: undefined, priorTrainingTrials: 0, priorRuns: 0 }

    assert.deepEqual(decideMount(null, now), fresh)
    assert.deepEqual(decideMount(storedRun({ writtenAt: now - LPL_RUN.TTL_MS - 1, trainingDone: 30 }), now), fresh)

    assert.deepEqual(decideMount(storedRun({ writtenAt: now - minutes(1), trainingDone: 30 }), now),
        { resumeQuestions: false, richQuadrant: "BR", priorTrainingTrials: 35, priorRuns: 1 })

    const completedTrials = getResponderPlans()[0].trials.map((trial) => respondTo(trial, { rtMs: 800, correct: true }))
    assert.deepEqual(decideMount(storedRun({ status: "questions", writtenAt: now - minutes(5), trainingDone: 96, completedTrials }), now),
        { resumeQuestions: true, richQuadrant: "BR", priorTrainingTrials: 5, priorRuns: 1 })
    assert.deepEqual(decideMount(storedRun({ status: "questions", writtenAt: now - minutes(11), trainingDone: 96, completedTrials }), now),
        { resumeQuestions: false, richQuadrant: "BR", priorTrainingTrials: 101, priorRuns: 1 })

    assert.deepEqual(decideMount(storedRun({ status: "completed", writtenAt: now - minutes(30), trainingDone: 96 }), now),
        { resumeQuestions: false, richQuadrant: "BR", priorTrainingTrials: 101, priorRuns: 2 })
})

// Reset Session gives the session a new run id under the same run key: the
// new run starts from the first trial, keeps the quadrant and counts the
// earlier exposure, while a remount within one run still resumes the question
test("decideMount resumes the questions only in the same session run", () => {
    const now = 50_000_000
    const completedTrials = getResponderPlans()[0].trials.map((trial) => respondTo(trial, { rtMs: 800, correct: true }))
    const atQuestion = storedRun({ status: "questions", writtenAt: now - 60_000, trainingDone: 96, completedTrials, runId: "RUN1" })

    assert.deepEqual(decideMount(atQuestion, now, "RUN1"),
        { resumeQuestions: true, richQuadrant: "BR", priorTrainingTrials: 5, priorRuns: 1 })
    assert.deepEqual(decideMount(atQuestion, now, "RUN2"),
        { resumeQuestions: false, richQuadrant: "BR", priorTrainingTrials: 101, priorRuns: 1 })
    // /try and phones without a run id compare equal, as before
    assert.equal(decideMount(storedRun({ ...atQuestion, runId: undefined }), now).resumeQuestions, true)

    // the run id survives the store
    const storage = memoryStorage()
    writeRunStore(storage, atQuestion)
    assert.equal(readRunStore(storage, atQuestion.runKey)?.runId, "RUN1")
})

test("lplDesignString echoes all nine settings behind the task version", () => {
    assert.equal(lplDesignString(config({ trainingBlocks: 1, testBlocks: 1, practiceTrials: 2 })),
        "v1.0 train=24 test=24 rich=12 items=3 offset=3 timeout=4000 practice=2 feedback=1 confidence=1")
})

test("lplDesignTestTrials reads the planned test trials back, so the summary can drop the Part 2 tile", () => {
    assert.equal(lplDesignTestTrials(lplDesignString(config({}))), 48)
    assert.equal(lplDesignTestTrials(lplDesignString(config({ testBlocks: 0 }))), 0)
    // the summary of a run without a test part says so through its design
    const records = [
        ...fixtureRecords("TL", [{ phase: "train", quadrant: "TL", rtMs: 600 }, { phase: "train", quadrant: "BR", rtMs: 700 }]),
        endRecord({ settings: config({ testBlocks: 0 }) })
    ]
    assert.equal(lplDesignTestTrials(computeLplSummary(records).design), 0)
    assert.equal(lplDesignTestTrials(computeLplSummary([...records.slice(0, 2), endRecord()]).design), 48)
    // no design string (dashboard fallback) or a foreign one: unknown, the tile stays
    assert.equal(lplDesignTestTrials(null), null)
    assert.equal(lplDesignTestTrials(undefined), null)
    assert.equal(lplDesignTestTrials("v1.0 train=96"), null)
    assert.equal(lplDesignTestTrials("v1.0 train=96 pretest=0"), null)
})

// ---------------------------------------------------------------------------
// 11 Duration

test("the duration model gives the table of section 7 and counts the planned trials", () => {
    const rows: Array<{ overrides: Partial<LplConfig>; typical: number; limit?: number; minutes?: number }> = [
        { overrides: {}, typical: 327.2, limit: 810.2, minutes: 5.5 },
        { overrides: { practiceTrials: 0 }, typical: 306.2, minutes: 5 },
        { overrides: { errorFeedback: 0 }, typical: 327.2, limit: 781.4 },
        { overrides: { confidenceQuestion: 0 }, typical: 324.2, limit: 810.2 },
        { overrides: { trainingBlocks: 5, testBlocks: 2 }, typical: 376.4, limit: 932.6, minutes: 6.5 },
        { overrides: { trainingBlocks: 5, testBlocks: 3 }, typical: 425.6, limit: 1055.0, minutes: 7 },
        { overrides: { trainingBlocks: 6, testBlocks: 2 }, typical: 425.6, limit: 1055.0, minutes: 7 },
        { overrides: { trainingBlocks: 6, testBlocks: 3 }, typical: 474.8, limit: 1177.4, minutes: 8 },
        { overrides: { trainingBlocks: 8, testBlocks: 4 }, typical: 622.4 },
        { overrides: { trainingBlocks: 1, testBlocks: 0, practiceTrials: 0 }, typical: 60.2, minutes: 1 },
        { overrides: { trainingBlocks: 1, testBlocks: 1, practiceTrials: 0 }, typical: 109.4 }
    ]
    for (const { overrides, typical, limit, minutes } of rows) {
        const settings = { ...LPL_DEFAULT_CONFIG, ...overrides }
        const label = JSON.stringify(overrides)
        assert.equal(estimateTaskDurationMs("location_probability", settings), Math.round(typical * 1000), `${label} typical`)
        if (limit !== undefined) {
            assert.equal(estimateTaskDurationMs("location_probability", settings, "limit"), Math.round(limit * 1000), `${label} limit`)
        }
        if (minutes !== undefined) {
            assert.deepEqual(getTaskDurationLabel("location_probability", settings), { kind: "minutes", minutes }, `${label} label`)
        }
        // the model's trial count is the one the runner plays
        const validated = config(overrides)
        assert.equal(buildLplPlan(validated, createRng(1)).trials.length,
            validated.practiceTrials + 24 * (validated.trainingBlocks + validated.testBlocks), `${label} trials`)
    }
})

// v0.25.0: a turned phone pauses the run instead of starting it again. Only
// the fixation and the search restart, and they restart to FIXATION: the
// get-ready timer measures the frame interval and resets the trial index, so
// it is never the restart target. The feedback (POST), the practice-complete
// screen and the questions hold; the saved run is not touched by the pause.
test("letter search pauses on a turned phone: fixation and search restart to FIXATION, everything else holds", () => {
    assert.equal(taskDefinitions.location_probability.keepMountedWhenRotated, true)
    const runner = fs.readFileSync(path.join(process.cwd(), "src/lib/tasks/location_probability.tsx"), "utf8")
    assert.match(runner, /const RESTART_PHASES: readonly LplRunnerPhase\[\] = \["FIXATION", "SEARCH"\]/)
    const hook = /useCoverPause\(phase, RESTART_PHASES, \(\) => \{([\s\S]*?)\}\)/.exec(runner)
    assert.ok(hook, "the runner pauses through useCoverPause")
    assert.match(hook[1], /searchTrialRef\.current = null/)
    assert.match(hook[1], /setPhase\("FIXATION"\)/)
    assert.doesNotMatch(hook[1], /GET_READY|setTrialIdx|saveRun|writeRunStore|recordsRef/)
    // nothing is recorded while covered, and no timer runs
    assert.match(runner, /const finalize = useCallback\([^\n]*\r?\n\s+\/\/ covered: nothing is recorded[^\n]*\r?\n\s+if \(isPaused\(\)\) return/)
    for (const gate of [
        "if (paused || phase !== \"GET_READY\" || !plan) return",
        "if (paused || phase !== \"FIXATION\") return",
        "if (paused || phase !== \"SEARCH\") return",
        "if (paused || phase !== \"POST\" || !plan) return",
        "if (paused || (phase !== \"QUESTION\" && phase !== \"CONFIDENCE\")) return"
    ]) assert.ok(runner.includes(gate), gate)
})
