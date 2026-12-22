import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildInstructorPresenterData, getPresenterDefinition, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import {
    computeRotationLettersSummary,
    computeRotationObjectsSummary,
    MR_ANGLES,
    rotationErrorsByAngle,
    rotationSlope,
    type MrAngle,
    type RotationLettersTrial,
    type RotationObjectsTrial
} from "../src/lib/tasks/mentalRotationLogic"

const PRESENTER = "pages.instructorSession.results.presenter"

function readMessages(locale: "en" | "de"): Record<string, unknown> {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(tree: Record<string, unknown>, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), tree)
}

// the main deck of the letters task: three letters x four angles x normal/mirror,
// repeated and cut to the count (as the runner deals it), answered by `answer`
type Answer = { correct?: boolean; rtMs?: number; timeout?: boolean }
type AnswerOf = (angle: MrAngle, isMirrored: boolean, index: number) => Answer

function lettersTrials(answer: AnswerOf, count = 32, practice = 4): RotationLettersTrial[] {
    const trials: RotationLettersTrial[] = []
    for (let index = 0; index < practice; index++) {
        trials.push({ trialIndex: index, isPractice: true, letter: "R", angle: index % 2 === 0 ? 0 : 60, isMirrored: index === 1, response: "normal", correct: index !== 1, rtMs: 900, timeout: false, suspectRT: false, timestampIso: "2026-10-28T10:00:00.000Z" })
    }
    const base: Array<{ letter: string; angle: MrAngle; isMirrored: boolean }> = []
    for (const letter of ["R", "F", "G"]) for (const angle of MR_ANGLES) for (const isMirrored of [false, true]) base.push({ letter, angle, isMirrored })
    for (let index = 0; index < count; index++) {
        const stimulus = base[index % base.length]
        const given = answer(stimulus.angle, stimulus.isMirrored, index)
        const timeout = given.timeout === true
        const correct = !timeout && given.correct !== false
        trials.push({
            trialIndex: practice + index, isPractice: false, letter: stimulus.letter, angle: stimulus.angle, isMirrored: stimulus.isMirrored,
            response: timeout ? null : correct === !stimulus.isMirrored ? "normal" : "mirror", correct, rtMs: timeout ? 3000 : given.rtMs ?? 700 + stimulus.angle * 2,
            timeout, suspectRT: !timeout && (given.rtMs ?? 700) < 150, timestampIso: "2026-10-28T10:00:00.000Z"
        })
    }
    return trials
}

function objectsTrials(answer: AnswerOf, count = 32): RotationObjectsTrial[] {
    const trials: RotationObjectsTrial[] = []
    const base: Array<{ angle: MrAngle; isMirrored: boolean }> = []
    for (const angle of MR_ANGLES) for (const isMirrored of [false, true]) base.push({ angle, isMirrored })
    for (let index = 0; index < count; index++) {
        const stimulus = base[index % base.length]
        const given = answer(stimulus.angle, stimulus.isMirrored, index)
        const timeout = given.timeout === true
        const correct = !timeout && given.correct !== false
        trials.push({
            trialIndex: index, angle: stimulus.angle, isMirrored: stimulus.isMirrored,
            response: timeout ? null : correct === !stimulus.isMirrored ? "same" : "mirror", correct, rtMs: timeout ? 7000 : given.rtMs ?? 1500 + stimulus.angle * 5,
            timeout, suspectRT: !timeout && (given.rtMs ?? 1500) < 250, timestampIso: "2026-10-28T10:00:00.000Z"
        })
    }
    return trials
}

const perfect: AnswerOf = () => ({})

test("letters: the medians per angle from the correct valid main trials, the slope through them, the accuracy and the errors per angle; the practice stays out", () => {
    const summary = computeRotationLettersSummary(lettersTrials(perfect))
    assert.deepEqual([summary.medRt0, summary.medRt60, summary.medRt120, summary.medRt180], [700, 820, 940, 1060])
    assert.equal(summary.rotationSlopeMsPerDegree, 2)
    assert.equal(summary.accOverall, 100)
    assert.deepEqual(rotationErrorsByAngle(summary as unknown as Record<string, unknown>), [0, 0, 0, 0])
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.timeoutWarning, false)
})

test("letters: errors per angle count wrong and missing answers alike, in percent of the angle's main trials, one decimal; a wrong answer leaves the medians, a missing one the accuracy too", () => {
    // 32 trials: 8 per angle; at 180° every mirror letter wrong (4 of 8), at 120° one timeout (1 of 8)
    let timeouts = 0
    const summary = computeRotationLettersSummary(lettersTrials((angle, isMirrored) => {
        if (angle === 180 && isMirrored) return { correct: false, rtMs: 1200 }
        if (angle === 120 && !isMirrored && timeouts++ === 0) return { timeout: true }
        return {}
    }))
    assert.deepEqual(rotationErrorsByAngle(summary as unknown as Record<string, unknown>), [0, 0, 12.5, 50])
    assert.equal(summary.accOverall, Math.round(((32 - 5) / 32) * 100))
    // the wrong answers' times are not in the median
    assert.equal(summary.medRt180, 1060)
    assert.equal(summary.medRt120, 940)
    // an angle never shown has no rate (null, not 0)
    const few = computeRotationLettersSummary(lettersTrials(perfect, 4, 0))
    assert.deepEqual(rotationErrorsByAngle(few as unknown as Record<string, unknown>), [0, 0, null, null])
    assert.equal(few.rotationSlopeMsPerDegree, 2)
    assert.equal(computeRotationLettersSummary([]).errAngle0, null)
    assert.equal(computeRotationLettersSummary([]).accOverall, 0)
})

test("letters: an answer under 150 ms counts for the accuracy and the errors but not for the medians; more than 10 % of them or of timeouts raise the warnings", () => {
    const summary = computeRotationLettersSummary(lettersTrials((angle, isMirrored, index) => (index < 4 ? { rtMs: 100 } : {})))
    assert.equal(summary.accOverall, 100)
    assert.deepEqual(rotationErrorsByAngle(summary as unknown as Record<string, unknown>), [0, 0, 0, 0])
    assert.equal(summary.suspectWarning, true)
    // the four fast answers (the first four stimuli: R at 0° and 60°, normal and mirror) are out of those medians, which hold
    assert.equal(summary.medRt0, 700)
    const slow = computeRotationLettersSummary(lettersTrials((angle, isMirrored, index) => (index % 8 === 0 ? { timeout: true } : {})))
    assert.equal(slow.timeoutWarning, true)
    assert.equal(slow.errAngle0, 50)
})

test("objects: the medians from the correct valid SAME pairs only, the errors per angle from every trial of the angle", () => {
    // 32 trials: 4 same + 4 mirror per angle; mirror pairs 300 ms slower and wrong twice at 60°
    let wrong = 0
    const summary = computeRotationObjectsSummary(objectsTrials((angle, isMirrored) => {
        if (isMirrored && angle === 60 && wrong++ < 2) return { correct: false, rtMs: 2500 }
        return { rtMs: (isMirrored ? 1800 : 1500) + angle * 5 }
    }))
    assert.deepEqual([summary.medRt0, summary.medRt60, summary.medRt120, summary.medRt180], [1500, 1800, 2100, 2400])
    assert.equal(summary.rotationSlopeMsPerDegree, 5)
    assert.deepEqual(rotationErrorsByAngle(summary as unknown as Record<string, unknown>), [0, 25, 0, 0])
    assert.equal(summary.accOverall, Math.round((30 / 32) * 100))
    // only mirror pairs correct at one angle: no median there, the slope through the other three
    const noSame = computeRotationObjectsSummary(objectsTrials((angle, isMirrored) => (angle === 180 && !isMirrored ? { correct: false } : { rtMs: 1500 + angle * 5 })))
    assert.equal(noSame.medRt180, null)
    assert.equal(noSame.rotationSlopeMsPerDegree, 5)
    assert.equal(noSame.errAngle180, 50)
})

test("the slope: least squares over the medians that exist, two decimals, null below two points", () => {
    assert.equal(rotationSlope([{ x: 0, y: 700 }, { x: 60, y: 820 }, { x: 120, y: 940 }, { x: 180, y: 1060 }]), 2)
    assert.equal(rotationSlope([{ x: 0, y: 700 }, { x: 60, y: null }, { x: 120, y: null }, { x: 180, y: 1000 }]), Number((300 / 180).toFixed(2)))
    assert.equal(rotationSlope([{ x: 0, y: 700 }, { x: 60, y: null }, { x: 120, y: null }, { x: 180, y: null }]), null)
})

test("the presenter: an errors-per-angle figure as the projector's companion in both tasks, with the four angles as bars and its own persons; the ids stay distinct", () => {
    for (const taskName of ["mental_rotation_letters", "mental_rotation_objects"] as const) {
        const definition = getPresenterDefinition(taskName)!
        assert.equal(definition.projectorCompanion, "errors")
        const figure = definition.supplementary?.find((item) => item.id === "errors")
        assert.ok(figure, `${taskName} errors figure`)
        assert.deepEqual(figure.plot.series.map((item) => item.id), ["err0", "err60", "err120", "err180"])
        assert.equal(figure.plot.bars, true)
        assert.equal(figure.titleKey, `${PRESENTER}.labels.mrErrorsTitle`)
        assert.equal(figure.descriptionKey, `${PRESENTER}.supplementaryDescriptions.mental_rotation_errors`)
        assert.deepEqual(presenterFigureIdProblems(definition), [])
    }
    const summaries = [
        computeRotationLettersSummary(lettersTrials(perfect)),
        computeRotationLettersSummary(lettersTrials((angle) => (angle === 180 ? { correct: false } : {}))),
        // no slope (one angle only) but errors: in the figure, not in the headline
        computeRotationLettersSummary(lettersTrials((angle) => (angle === 0 ? {} : { correct: false }), 8, 0))
    ].map((summary) => ({ ...summary }))
    const data = buildInstructorPresenterData("mental_rotation_letters", summaries) as InstructorPresenterSnapshot
    const errors = data.supplementary?.find((item) => item.id === "errors")
    assert.ok(errors)
    assert.equal(errors.count, 3)
    assert.equal(data.projectorCompanionId, "errors")
    assert.deepEqual(errors.plot?.series.map((item) => item.metric?.count), [3, 3, 3, 3])
    assert.equal(errors.plot?.series[3].metric?.mean, (0 + 100 + 100) / 3)
    assert.equal(errors.plot?.series[0].metric?.mean, 0)
})

test("the texts: the accuracy sentence of the instructions, the result page's error chart, the figure title and description in both languages", () => {
    for (const taskName of ["mental_rotation_letters", "mental_rotation_objects"] as const) {
        const instructions = getRuntimeReplacementTable("de", taskName, "instructions")
        assert.equal(applyRuntimeReplacements("Respond as accurately as you can, and quickly.", instructions), "Antworte so richtig wie möglich und dabei zügig.")
    }
    assert.equal(applyRuntimeReplacements("Errors by Angle (%)", getRuntimeReplacementTable("de", "mental_rotation_letters", "summary")), "Fehler nach Winkel (%)")
    assert.equal(applyRuntimeReplacements("Errors by Disparity (%)", getRuntimeReplacementTable("de", "mental_rotation_objects", "summary")), "Fehler nach Winkeldifferenz (%)")
    const en = readMessages("en")
    const de = readMessages("de")
    assert.equal(lookup(en, `${PRESENTER}.labels.mrErrorsTitle`), "Errors per angle")
    assert.equal(lookup(de, `${PRESENTER}.labels.mrErrorsTitle`), "Fehler je Winkel")
    assert.equal(lookup(en, `${PRESENTER}.axes.errorsPercent`), "Errors (%)")
    assert.equal(lookup(de, `${PRESENTER}.axes.errorsPercent`), "Fehler (%)")
    for (const messages of [en, de]) {
        assert.match(String(lookup(messages, `${PRESENTER}.supplementaryDescriptions.mental_rotation_errors`)), /\{count/)
    }
})

test("the wish: the error rate per angle is built in v0.18.18 and links to the objects task", () => {
    const entry = FEATURE_REQUESTS.find((item) => item.id === "rotation_error_by_angle")
    assert.equal(entry?.status, "built")
    assert.equal(entry?.builtIn, "v0.18.18")
    assert.equal(entry?.taskName, "mental_rotation_objects")
})
