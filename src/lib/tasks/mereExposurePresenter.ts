// The class view of mere exposure (mere_exposure, v0.17.3). The headline is
// the class mean of the personal differences M8 - M0 (liking after eight
// minus after no previous presentation, in scale points) with its
// t-interval, over the valid persons (an undisturbed complete viewing
// phase, all twelve ratings, no repeat). One figure on the fixed 1-7 axis:
// the class means of the personal M0, M2 and M8 of exactly these persons at
// "0 / 2 / 8 previous presentations", n under every point; the line only
// connects the three observed levels. The paired panel reports M8 - M0 in
// scale points. Cards: M2 - M0 of the same persons, and over every counted
// run the skipped ratings and the disturbances. One to four values get the
// specification's small-group line ("Very small groups – the difference can
// vary greatly."), one value is marked a single observation (no interval);
// with nobody valid only the specification's empty text shows. The counts
// line and the reason card: started, the runs that reached the end of the
// rating, the valid persons, and the reasons (overlapping on the card, each
// excluded run once on the line): repeat, disturbed viewing phase, missing
// ratings. A methods block (dashboard only): valid persons and mean
// difference per material rotation, the runs with all twelve ratings,
// the disturbances by reason, the presentation faults, the measured shape
// durations, skipped ratings, constant raters, interruptions during the
// ratings, repeats, runs per page language. After the reveal (dashboard
// only) the class means of every shape after 0, 2 and 8 presentations.
import type { PresenterRuns, PresenterTaskDefinition, PresenterValueSpec } from "./instructorPresenter"
import { computeMean, computeMedianOf, countValue, field, getNumericValue, LABEL_PREFIX, scalePointsValue } from "./presenterKit"
import { meItemValues, meValid } from "./mereExposureLogic"
import { ME_SHAPES } from "./mereExposureMaterials"
import { ME_ROTATIONS, type MeRotation } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const labels = {
    level0: `${LABEL_PREFIX}.meLevel0`,
    level2: `${LABEL_PREFIX}.meLevel2`,
    level8: `${LABEL_PREFIX}.meLevel8`,
    xAxis: `${LABEL_PREFIX}.meXAxis`,
    delta2: `${LABEL_PREFIX}.meDelta2`,
    skipped: `${LABEL_PREFIX}.meSkipped`,
    disturbances: `${LABEL_PREFIX}.meDisturbances`,
    reasonRepeat: `${LABEL_PREFIX}.meReasonRepeat`,
    reasonDisturbed: `${LABEL_PREFIX}.meReasonDisturbed`,
    reasonMissing: `${LABEL_PREFIX}.meReasonMissing`,
    complete: `${LABEL_PREFIX}.meComplete`,
    methodsTitle: `${LABEL_PREFIX}.meMethodsTitle`,
    validR0: `${LABEL_PREFIX}.meValidR0`,
    validR1: `${LABEL_PREFIX}.meValidR1`,
    validR2: `${LABEL_PREFIX}.meValidR2`,
    meanR0: `${LABEL_PREFIX}.meMeanR0`,
    meanR1: `${LABEL_PREFIX}.meMeanR1`,
    meanR2: `${LABEL_PREFIX}.meMeanR2`,
    fullyRated: `${LABEL_PREFIX}.meFullyRated`,
    disturbedRuns: `${LABEL_PREFIX}.meDisturbedRuns`,
    hiddenTotal: `${LABEL_PREFIX}.meHiddenTotal`,
    blurTotal: `${LABEL_PREFIX}.meBlurTotal`,
    geometryTotal: `${LABEL_PREFIX}.meGeometryTotal`,
    timingTotal: `${LABEL_PREFIX}.meTimingTotal`,
    shapeMsMedian: `${LABEL_PREFIX}.meShapeMsMedian`,
    shapeMsMax: `${LABEL_PREFIX}.meShapeMsMax`,
    skippedTotal: `${LABEL_PREFIX}.meSkippedTotal`,
    constant: `${LABEL_PREFIX}.meConstant`,
    ratingInterruptions: `${LABEL_PREFIX}.meRatingInterruptions`,
    repeats: `${LABEL_PREFIX}.meRepeats`,
    runsDe: `${LABEL_PREFIX}.meRunsDe`,
    runsEn: `${LABEL_PREFIX}.meRunsEn`,
    runsOther: `${LABEL_PREFIX}.meRunsOther`,
    itemsTitle: `${LABEL_PREFIX}.meItemsTitle`,
    itemHeader: `${LABEL_PREFIX}.meItemHeader`,
    itemDifference: `${LABEL_PREFIX}.meItemDifference`
} as const

// every label key of this presenter (the unit test checks both catalogs)
export const MERE_EXPOSURE_LABEL_KEYS: readonly string[] = Object.values(labels)

const ROTATION_LABELS: Record<MeRotation, { valid: string; mean: string }> = {
    R0: { valid: labels.validR0, mean: labels.meanR0 },
    R1: { valid: labels.validR1, mean: labels.meanR1 },
    R2: { valid: labels.validR2, mean: labels.meanR2 }
}

// a liking rating or a class mean of ratings on the scale 1 to 7
const likingValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({ format: "number", decimals: 2, ...options })
// a difference of two means of four ratings: -6 to +6 scale points
const deltaValue = () => scalePointsValue({ signed: true, bounds: { min: -6, max: 6 } })

// every run but the repeats (counted on their own line)
export const meRunsWithoutRepeats = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const meSum = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)

export const meValidOfRotation = (runs: PresenterRuns, rotation: MeRotation) => runs.counted.filter((summary) => summary.rotation === rotation && meValid(summary))

export function meRotationMean(runs: PresenterRuns, rotation: MeRotation): { amount: number | null; count: number } {
    const values = meValidOfRotation(runs, rotation).map((summary) => summary.delta as number)
    return { amount: values.length > 0 ? computeMean(values) : null, count: values.length }
}

// the median of the runs' median shape durations, with the runs behind it
export function meShapeDurationMedian(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = meRunsWithoutRepeats(runs).map((summary) => getNumericValue(summary, "shapeMsMedian")).filter((value): value is number => value !== null)
    return { amount: values.length > 0 ? Number(computeMedianOf(values).toFixed(1)) : null, count: values.length }
}

export function meShapeDurationMax(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = meRunsWithoutRepeats(runs).map((summary) => getNumericValue(summary, "shapeMsMax")).filter((value): value is number => value !== null)
    return { amount: values.length > 0 ? Math.max(...values) : null, count: values.length }
}

const REASONS = [
    { id: "repeat", label: "repeated run on the same device", labelKey: labels.reasonRepeat, matches: (summary: Record<string, unknown>) => summary.repeat === true },
    { id: "disturbed", label: "viewing phase disturbed", labelKey: labels.reasonDisturbed, matches: (summary: Record<string, unknown>) => summary.exposureDisturbed === true },
    { id: "missing", label: "missing ratings", labelKey: labels.reasonMissing, matches: (summary: Record<string, unknown>) => summary.ratingsComplete !== true }
]

export const mereExposurePresenter: PresenterTaskDefinition = {
    heroValue: deltaValue(),
    qualifies: meValid,
    plot: {
        connection: "ordered",
        domain: "scale",
        range: { min: 1, max: 7 },
        value: likingValue({ decimals: 0, axisLabelKey: "axes.likingRating", max: 7 }),
        series: [
            field("m0", "m0", "0 times", likingValue(), labels.level0),
            field("m2", "m2", "2 times", likingValue(), labels.level2),
            field("m8", "m8", "8 times", likingValue(), labels.level8)
        ],
        // the paired panel: M8 - M0 of the same persons
        pairedSeries: [0, 2],
        paired: { value: scalePointsValue({ signed: true }) },
        showCounts: true,
        xAxisLabel: { label: "Previous presentations", labelKey: labels.xAxis }
    },
    cards: [
        field("delta2", "delta2", "2 times − 0 times", deltaValue(), labels.delta2),
        field("skipped", "ratingsSkipped", "Skipped ratings (of 12)", countValue({ decimals: 1, max: 12 }), labels.skipped, { everyone: true }),
        field("disturbances", "disturbanceCount", "Disturbances of the viewing phase per run", countValue({ decimals: 1 }), labels.disturbances, { everyone: true })
    ],
    emptyKey: "pages.instructorSession.results.presenter.emptyStates.mere_exposure",
    allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.mere_exposure",
    // the specification's sentence from one to four values (the platform's
    // default wording); one value: a single observation without an interval
    smallGroupNote: true,
    singleObservationNote: true,
    smallGroupFromOne: true,
    mainResultCounts: true,
    notInMainReasons: REASONS,
    reasonCounts: {
        // every received run reaches the end of the rating (rated or skipped)
        complete: (summary) => (getNumericValue(summary, "ratingsGiven") ?? 0) + (getNumericValue(summary, "ratingsSkipped") ?? 0) === ME_SHAPES.length,
        completeLabel: "Rating finished (all 12 shapes shown)",
        completeLabelKey: labels.complete,
        reasons: REASONS
    },
    methods: {
        title: "Methods and counts",
        titleKey: labels.methodsTitle,
        descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.mere_exposure",
        rows: [
            ...ME_ROTATIONS.map((rotation) => ({ id: `valid${rotation}`, label: `Valid persons, rotation ${rotation}`, labelKey: ROTATION_LABELS[rotation].valid, value: countValue(), compute: (runs: PresenterRuns) => ({ amount: meValidOfRotation(runs, rotation).length }) })),
            ...ME_ROTATIONS.map((rotation) => ({ id: `mean${rotation}`, label: `Mean difference 8 − 0, rotation ${rotation}`, labelKey: ROTATION_LABELS[rotation].mean, value: scalePointsValue({ signed: true }), compute: (runs: PresenterRuns) => meRotationMean(runs, rotation) })),
            { id: "fullyRated", label: "Runs with all 12 ratings", labelKey: labels.fullyRated, value: countValue(), compute: (runs) => ({ amount: meRunsWithoutRepeats(runs).filter((summary) => summary.ratingsComplete === true).length }) },
            { id: "disturbedRuns", label: "Runs with a disturbed viewing phase", labelKey: labels.disturbedRuns, value: countValue(), compute: (runs) => ({ amount: meRunsWithoutRepeats(runs).filter((summary) => summary.exposureDisturbed === true).length }) },
            { id: "hidden", label: "Disturbances: page in the background", labelKey: labels.hiddenTotal, value: countValue(), compute: (runs) => ({ amount: meSum(meRunsWithoutRepeats(runs), "hiddenCount") }) },
            { id: "blur", label: "Disturbances: another window in front", labelKey: labels.blurTotal, value: countValue(), compute: (runs) => ({ amount: meSum(meRunsWithoutRepeats(runs), "blurCount") }) },
            { id: "geometry", label: "Disturbances: window size, zoom or orientation changed", labelKey: labels.geometryTotal, value: countValue(), compute: (runs) => ({ amount: meSum(meRunsWithoutRepeats(runs), "geometryCount") }) },
            { id: "timing", label: "Shapes shown more than 100 ms off 1000 ms", labelKey: labels.timingTotal, value: countValue(), compute: (runs) => ({ amount: meSum(meRunsWithoutRepeats(runs), "timingFaults") }) },
            { id: "shapeMsMedian", label: "Measured shape duration, median of the runs (ms)", labelKey: labels.shapeMsMedian, value: { format: "number", decimals: 1 }, compute: meShapeDurationMedian },
            { id: "shapeMsMax", label: "Longest measured shape duration (ms)", labelKey: labels.shapeMsMax, value: { format: "number", decimals: 1 }, compute: meShapeDurationMax },
            { id: "skipped", label: "Skipped ratings", labelKey: labels.skippedTotal, value: countValue(), compute: (runs) => ({ amount: meSum(meRunsWithoutRepeats(runs), "ratingsSkipped") }) },
            { id: "constant", label: "Persons with the same rating for all 12 shapes", labelKey: labels.constant, value: countValue(), compute: (runs) => ({ amount: meRunsWithoutRepeats(runs).filter((summary) => summary.constantRater === true).length }) },
            { id: "ratingInterruptions", label: "Interruptions after the viewing phase (logged only)", labelKey: labels.ratingInterruptions, value: countValue(), compute: (runs) => ({ amount: meSum(meRunsWithoutRepeats(runs), "ratingInterruptions") }) },
            { id: "repeats", label: "Repeated runs (counted apart)", labelKey: labels.repeats, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
            ...materialLanguageMethodRows("mere_exposure", {
                de: { id: "runsDe", label: "Runs in German", labelKey: labels.runsDe, value: countValue(), compute: (runs) => ({ amount: meRunsWithoutRepeats(runs).filter((summary) => runInterfaceLanguage(summary) === "de").length }) },
                en: { id: "runsEn", label: "Runs in English", labelKey: labels.runsEn, value: countValue(), compute: (runs) => ({ amount: meRunsWithoutRepeats(runs).filter((summary) => runInterfaceLanguage(summary) === "en").length }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs in another language", labelKey: labels.runsOther }, meRunsWithoutRepeats)
            })
        ]
    },
    itemOverview: {
        title: "Shapes in detail",
        titleKey: labels.itemsTitle,
        descriptionKey: "pages.instructorSession.results.presenter.itemOverviewDescriptions.mere_exposure",
        columns: [
            { id: "0", label: "0 times", labelKey: labels.level0 },
            { id: "2", label: "2 times", labelKey: labels.level2 },
            { id: "8", label: "8 times", labelKey: labels.level8 }
        ],
        difference: { label: "8 times − 0 times", labelKey: labels.itemDifference },
        value: likingValue(),
        // the shape's id stands in the first column; the item column names its group
        itemHeader: { label: "Shape group", labelKey: labels.itemHeader },
        items: ME_SHAPES.map((shape) => ({ id: shape.id, label: shape.group })),
        qualifies: meValid,
        readValues: meItemValues
    }
}
