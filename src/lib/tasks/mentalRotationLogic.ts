// Mental rotation (mental_rotation_letters, mental_rotation_objects): the
// trial records and the summaries, shared by the two runners, the presenter
// and the unit tests; no React. Per person the median RT of the correct,
// valid answers at 0°, 60°, 120° and 180° (the objects task: SAME pairs
// only, since the angular disparity means nothing for a mirror pair), the
// slope of a straight line through these medians in ms per degree, the
// overall accuracy and, since v0.18.18, the error rate per angle (a
// colleague's wish for a lecture unit): wrong answers, a missing one
// included as in the overall accuracy, in percent of the main trials of the
// angle, one decimal; null for an angle without a trial.
import { medianOrNull, roundOrNull } from "./taskMath"

export const MR_ANGLES = [0, 60, 120, 180] as const
export type MrAngle = (typeof MR_ANGLES)[number]

interface MrTrialBase {
    trialIndex: number
    angle: MrAngle
    isMirrored: boolean
    correct: boolean
    rtMs: number
    timeout: boolean
    // an answer faster than the task's limit (150 ms letters, 250 ms objects)
    suspectRT: boolean
    timestampIso: string
}

export interface RotationLettersTrial extends MrTrialBase {
    isPractice: boolean
    letter: string
    response: "normal" | "mirror" | null
}

export interface RotationObjectsTrial extends MrTrialBase {
    // v0.25.0: practice trials (missing in runs before it: all scored)
    isPractice?: boolean
    response: "same" | "mirror" | null
}

export interface RotationSummary {
    // correct answers in percent of the main trials (a timeout is not correct)
    accOverall: number
    medRt0: number | null
    medRt60: number | null
    medRt120: number | null
    medRt180: number | null
    rotationSlopeMsPerDegree: number | null
    // v0.18.18: wrong or missing answers in percent of the main trials of the
    // angle (mirror and non-mirror pairs alike), one decimal
    errAngle0: number | null
    errAngle60: number | null
    errAngle120: number | null
    errAngle180: number | null
    suspectWarning: boolean
    timeoutWarning: boolean
}

export type RotationLettersSummary = RotationSummary
export type RotationObjectsSummary = RotationSummary

// the straight line through the medians that exist (ordinary least squares);
// null with fewer than two of them
export function rotationSlope(points: ReadonlyArray<{ x: number; y: number | null }>): number | null {
    const fitted = points.filter((point): point is { x: number; y: number } => point.y !== null)
    if (fitted.length < 2) return null
    const meanX = fitted.reduce((sum, point) => sum + point.x, 0) / fitted.length
    const meanY = fitted.reduce((sum, point) => sum + point.y, 0) / fitted.length
    let numerator = 0
    let denominator = 0
    for (const point of fitted) {
        numerator += (point.x - meanX) * (point.y - meanY)
        denominator += (point.x - meanX) ** 2
    }
    return denominator !== 0 ? Math.round((numerator / denominator) * 100) / 100 : null
}

function errorRate(trials: readonly MrTrialBase[]): number | null {
    if (trials.length === 0) return null
    return Number(((trials.filter((trial) => !trial.correct).length / trials.length) * 100).toFixed(1))
}

function buildSummary(main: readonly MrTrialBase[], validForRt: readonly MrTrialBase[]): RotationSummary {
    const medianAt = (angle: MrAngle) => roundOrNull(medianOrNull(validForRt.filter((trial) => trial.angle === angle).map((trial) => trial.rtMs)))
    const medRt0 = medianAt(0)
    const medRt60 = medianAt(60)
    const medRt120 = medianAt(120)
    const medRt180 = medianAt(180)
    const errorAt = (angle: MrAngle) => errorRate(main.filter((trial) => trial.angle === angle))
    return {
        accOverall: main.length ? Math.round((main.filter((trial) => trial.correct).length / main.length) * 100) : 0,
        medRt0,
        medRt60,
        medRt120,
        medRt180,
        rotationSlopeMsPerDegree: rotationSlope([{ x: 0, y: medRt0 }, { x: 60, y: medRt60 }, { x: 120, y: medRt120 }, { x: 180, y: medRt180 }]),
        errAngle0: errorAt(0),
        errAngle60: errorAt(60),
        errAngle120: errorAt(120),
        errAngle180: errorAt(180),
        suspectWarning: main.filter((trial) => trial.suspectRT).length / main.length > 0.1,
        timeoutWarning: main.filter((trial) => trial.timeout).length / main.length > 0.1
    }
}

// letters: the practice trials are left out; the medians use every correct
// valid answer (normal and mirror letters alike)
export function computeRotationLettersSummary(trials: readonly RotationLettersTrial[]): RotationLettersSummary {
    const main = trials.filter((trial) => trial.isPractice !== true)
    const valid = main.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
    return buildSummary(main, valid)
}

// objects: the practice trials (v0.25.0) are left out; the medians use the
// correct valid SAME pairs only, the accuracy and the errors per angle every
// main trial
export function computeRotationObjectsSummary(trials: readonly RotationObjectsTrial[]): RotationObjectsSummary {
    const main = trials.filter((trial) => trial.isPractice !== true)
    const validSame = main.filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT && !trial.isMirrored)
    return buildSummary(main, validSame)
}

// --- The objects task's trial plan (mental_rotation_objects.tsx) ---

export interface RotationObjectsStimulus {
    angle: MrAngle
    isMirrored: boolean
    // the reference object's own turn, so it is not always shown the same way
    baseRot: number
    isPractice: boolean
}

// The deck of the runner before v0.25.0: the eight cells (four angles x
// same/mirror, each with one random base turn) repeated, cut to the count and
// shuffled. The same generator deals the practice block, but for practice
// the eight cells are shuffled before the cut, so a short practice block
// draws its cells at random from all eight (not always 0° and 60°). The
// scored deck's path is unchanged.
export function buildRotationObjectsDeck(count: number, isPractice: boolean, random: () => number = Math.random): RotationObjectsStimulus[] {
    const baseTrials: RotationObjectsStimulus[] = []
    for (const angle of MR_ANGLES) {
        for (const isMirrored of [false, true]) {
            baseTrials.push({ angle, isMirrored, baseRot: Math.floor(random() * 36) * 10, isPractice })
        }
    }
    if (isPractice) {
        for (let i = baseTrials.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1))
            ;[baseTrials[i], baseTrials[j]] = [baseTrials[j], baseTrials[i]]
        }
    }

    const generated: RotationObjectsStimulus[] = []
    const reps = Math.ceil(count / baseTrials.length)
    for (let i = 0; i < reps; i++) generated.push(...baseTrials)

    const sliced = generated.slice(0, count)
    for (let i = sliced.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[sliced[i], sliced[j]] = [sliced[j], sliced[i]]
    }
    return sliced
}

// The run: the practice block first, then the scored deck. The scored deck
// is drawn first, so with the same random numbers it is the deck a run
// without practice gets (with practiceTrials = 0 exactly the deck of the
// runner before v0.25.0).
export function buildRotationObjectsTrialPlan(trialsCount: number, practiceTrials: number, random: () => number = Math.random): RotationObjectsStimulus[] {
    const main = buildRotationObjectsDeck(trialsCount, false, random)
    const practice = practiceTrials > 0 ? buildRotationObjectsDeck(practiceTrials, true, random) : []
    return [...practice, ...main]
}

// the error rates of a summary in the order of the angles (the class view
// and the result page)
export function rotationErrorsByAngle(summary: Partial<Record<`errAngle${MrAngle}`, unknown>>): Array<number | null> {
    return MR_ANGLES.map((angle) => {
        const value = summary[`errAngle${angle}`]
        return typeof value === "number" && Number.isFinite(value) ? value : null
    })
}
