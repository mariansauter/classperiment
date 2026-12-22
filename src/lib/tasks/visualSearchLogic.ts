// Pure logic of the visual search task (visual_search.tsx): trial record,
// summary and the number of items on the screen. No React and no "@/"
// imports, so the unit tests (plain strict tsc, no JSX, no path aliases) can
// import it directly.

import { medianOrNull, roundOrNull } from "./taskMath"

export { VISUAL_SEARCH_RT_KEYS, VISUAL_SEARCH_TASK_VERSION } from "./taskMetadata"

export type VSSide = "left" | "right"
export type VSSearchType = "feature" | "conjunction"

// Items per box. Every display shows two boxes with the same number of items
// (the target is in one of them), so it shows 8, 16, 24 or 32 items in all.
export const VS_SET_SIZES = [4, 8, 12, 16] as const
export const VS_BOXES_PER_DISPLAY = 2

export interface VisualSearchTrial {
    trialIndex: number
    isPractice: boolean
    condition: VSSearchType
    // items per box (4, 8, 12, 16); the display shows two boxes
    setSize: number
    // items on the screen, both boxes together, counted from the drawn
    // shapes. Missing in trials stored before version 2.0.
    itemsOnScreen?: number
    targetSide: VSSide
    response: VSSide | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface VisualSearchSummary {
    // Slopes are ms per item on the screen (both boxes count). null = no
    // value: a slope needs correct trials at two or more set sizes, a median
    // needs at least one correct trial in that condition or cell.
    featureSlope: number | null
    conjunctionSlope: number | null
    medFeatureRt: number | null
    medConjunctionRt: number | null
    // median correct RT per search type at 8, 16, 24 and 32 items on the screen
    featureRt8: number | null
    featureRt16: number | null
    featureRt24: number | null
    featureRt32: number | null
    conjunctionRt8: number | null
    conjunctionRt16: number | null
    conjunctionRt24: number | null
    conjunctionRt32: number | null
    errFeature: string
    errConjunction: string
    suspectCount: number
    suspectWarning: boolean
    timeoutRate: number
    timeoutWarning: boolean
}

// A trial stored before version 2.0 has no count of its own, but its layout
// was the same: setSize items in each of the two boxes
export function getItemsOnScreen(trial: Pick<VisualSearchTrial, "setSize" | "itemsOnScreen">): number {
    return typeof trial.itemsOnScreen === "number" ? trial.itemsOnScreen : VS_BOXES_PER_DISPLAY * trial.setSize
}

export function computeLinearSlope(xArr: number[], yArr: number[]): number {
    if (xArr.length !== yArr.length || xArr.length < 2) return 0
    const n = xArr.length
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0
    for (let i = 0; i < n; i++) {
        sumX += xArr[i]
        sumY += yArr[i]
        sumXY += (xArr[i] * yArr[i])
        sumXX += (xArr[i] * xArr[i])
    }
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
    return isNaN(slope) ? 0 : Math.round(slope)
}

export function computeVisualSearchSummary(trials: VisualSearchTrial[]): VisualSearchSummary {
    const mainTrials = trials.filter(t => !t.isPractice)
    const valid = mainTrials.filter(t => t.correct && !t.timeout && !t.suspectRT)

    const feature = valid.filter(t => t.condition === "feature")
    const conj = valid.filter(t => t.condition === "conjunction")

    // RT is regressed on the items on the screen, as in the classic studies
    // the benchmark range comes from. Version 1.0 used the items of one box,
    // which doubled every slope and the gap effect.
    // A slope exists only with correct trials at two or more set sizes. Below
    // that computeLinearSlope falls back to 0, which would read as "perfectly
    // flat search": report no value instead.
    const slopeOrNull = (subset: VisualSearchTrial[]) => {
        const items = subset.map(t => getItemsOnScreen(t))
        return new Set(items).size < 2 ? null : computeLinearSlope(items, subset.map(t => t.rtMs))
    }

    // null for a cell without a single correct trial, like the medians above
    const medianRtAt = (subset: VisualSearchTrial[], itemsOnScreen: number) =>
        roundOrNull(medianOrNull(subset.filter(t => getItemsOnScreen(t) === itemsOnScreen).map(t => t.rtMs)))

    const fSlope = slopeOrNull(feature)
    const cSlope = slopeOrNull(conj)

    const featureAll = mainTrials.filter(t => t.condition === "feature")
    const conjAll = mainTrials.filter(t => t.condition === "conjunction")

    return {
        featureSlope: fSlope,
        conjunctionSlope: cSlope,
        medFeatureRt: roundOrNull(medianOrNull(feature.map(t => t.rtMs))),
        medConjunctionRt: roundOrNull(medianOrNull(conj.map(t => t.rtMs))),
        featureRt8: medianRtAt(feature, 8),
        featureRt16: medianRtAt(feature, 16),
        featureRt24: medianRtAt(feature, 24),
        featureRt32: medianRtAt(feature, 32),
        conjunctionRt8: medianRtAt(conj, 8),
        conjunctionRt16: medianRtAt(conj, 16),
        conjunctionRt24: medianRtAt(conj, 24),
        conjunctionRt32: medianRtAt(conj, 32),
        errFeature: featureAll.length ? ((featureAll.filter(t => !t.correct).length / featureAll.length) * 100).toFixed(1) : "0.0",
        errConjunction: conjAll.length ? ((conjAll.filter(t => !t.correct).length / conjAll.length) * 100).toFixed(1) : "0.0",
        suspectCount: mainTrials.filter(t => t.suspectRT).length,
        suspectWarning: (mainTrials.filter(t => t.suspectRT).length / mainTrials.length) > 0.1,
        timeoutRate: Math.round((mainTrials.filter(t => t.timeout).length / mainTrials.length) * 100),
        timeoutWarning: (mainTrials.filter(t => t.timeout).length / mainTrials.length) > 0.1
    }
}
