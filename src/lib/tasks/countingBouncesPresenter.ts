// The class view of Counting Bounces (counting_bounces, v0.20.4; instructors
// see "Inattentional blindness: the unexpected cross"). Between subjects:
// the colour counted (countedColour, white or black, assigned by the server)
// compared on one outcome, "cross noticed" (100 = "yes" after round 3 and
// then the cross chosen among four shapes, 0 = any other answer), over the
// persons in the comparison (inMain: none of the nine reasons applies). Each
// colour's share with its Wilson interval as bars on a fixed 0-100 % axis,
// the difference counted black minus counted white in points with Newcombe's
// interval; with fewer than 2 persons in the comparison in a colour the
// difference stays open (minEvaluable 2) and the outcome's own text stands.
// Beside it the table per group (counted by the server's assignment), under
// it four lines: the interval of the difference (the projector's group view
// shows none of its own), the same difference over everyone including prior
// knowledge, the round-4 control and the prior knowledge, and the task's
// small-group line (5-9 persons per colour; below 5 the platform's own line
// stands, never both). The dashboard adds three cards, the answer patterns
// after round 3 and the methods block with every reason. No personal
// diagnosis, no p-value; the share of both groups together is a card only.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { cbNewcombe, cbNoticedInMain, cbSignedWhole, cbWilson, isCbShapeAnswer } from "./countingBouncesLogic"
import { computeMedianOf, countValue, DESIGN_PREFIX, field, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { CB_STRUCTURE } from "./taskMetadata"
import { materialLanguageMethodRows, otherInterfaceLanguageRow, runInterfaceLanguage } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"
const DESIGN = `${DESIGN_PREFIX}.counting_bounces`
const NB = " "

type Summary = Record<string, unknown>

// every run but the repeats (those are counted apart)
const firstRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const countOf = (rows: ReadonlyArray<Summary>, matches: (summary: Summary) => boolean) => rows.filter(matches).length
const reasonCount = (runs: PresenterRuns, reason: string) => countOf(firstRuns(runs), (summary) => summary.notInMainReason === reason)

function medianOf(values: number[]): { amount: number | null; count?: number } {
    return values.length > 0 ? { amount: computeMedianOf(values), count: values.length } : { amount: null }
}

// a person's mean absolute deviation of the count over the rounds 1-3 with a number
export function cbCountError(summary: Summary): number | null {
    const errors = [1, 2, 3].flatMap((round) => {
        const count = summary[`count${round}`]
        const correct = summary[`trueCount${round}`]
        return isFiniteNumber(count) && isFiniteNumber(correct) ? [Math.abs(count - correct)] : []
    })
    return errors.length > 0 ? errors.reduce((sum, value) => sum + value, 0) / errors.length : null
}

// the persons of the comparison per colour and how many of them noticed
function groupOf(summaries: ReadonlyArray<Summary>, colour: "white" | "black", value: (summary: Summary) => number | null) {
    const values = summaries.filter((summary) => summary.countedColour === colour).map(value).filter((item): item is number => item === 0 || item === 100)
    return { count: values.length, hits: values.filter((item) => item === 100).length }
}

// "everyone, including prior knowledge": the comparison plus the runs whose
// only reason is prior knowledge (familiar is the last reason)
export function cbNoticedEveryone(summary: Summary): number | null {
    const inMain = cbNoticedInMain(summary)
    if (inMain !== null) return inMain
    return summary.notInMainReason === "familiar" && (summary.noticed3 === 0 || summary.noticed3 === 100) ? summary.noticed3 : null
}

const ANSWERED_SEEN4 = new Set(["cross", "letterE", "circle", "triangle", "nothing"])
const ANSWERED_FAMILIARITY = new Set(["yes", "no", "unsure"])

// The lines under the comparison (dashboard, projector group view, device
// groups), from the snapshot's counted runs. Numbers as the dashboard shows
// a signed whole number of points ("+45", "-3", "0")
export function countingBouncesAnnotations(summaries: ReadonlyArray<Summary>): PresenterAnnotation[] {
    const lines: PresenterAnnotation[] = []
    const white = groupOf(summaries, "white", cbNoticedInMain)
    const black = groupOf(summaries, "black", cbNoticedInMain)
    const minimum = CB_STRUCTURE.MIN_PER_COLOUR
    if (white.count >= minimum && black.count >= minimum) {
        const difference = cbNewcombe(cbWilson(white.hits, white.count)!, cbWilson(black.hits, black.count)!)
        lines.push({
            id: "cbInterval",
            key: `${PRESENTER}.annotations.counting_bounces_interval`,
            params: { diff: cbSignedWhole(difference.estimate), low: cbSignedWhole(difference.ciLow), high: cbSignedWhole(difference.ciHigh) },
            tone: "note"
        })
    }
    const everyoneWhite = groupOf(summaries, "white", cbNoticedEveryone)
    const everyoneBlack = groupOf(summaries, "black", cbNoticedEveryone)
    if (summaries.some((summary) => summary.notInMainReason === "familiar") && everyoneWhite.count >= minimum && everyoneBlack.count >= minimum) {
        const difference = cbNewcombe(cbWilson(everyoneWhite.hits, everyoneWhite.count)!, cbWilson(everyoneBlack.hits, everyoneBlack.count)!)
        lines.push({
            id: "cbEveryone",
            key: `${PRESENTER}.annotations.counting_bounces_everyone`,
            params: {
                blackNoticed: everyoneBlack.hits,
                blackCount: everyoneBlack.count,
                whiteNoticed: everyoneWhite.hits,
                whiteCount: everyoneWhite.count,
                diff: cbSignedWhole(difference.estimate),
                low: cbSignedWhole(difference.ciLow),
                high: cbSignedWhole(difference.ciHigh)
            },
            tone: "note"
        })
    }
    const answered4 = summaries.filter((summary) => typeof summary.seen4 === "string" && ANSWERED_SEEN4.has(summary.seen4))
    const answeredFamiliarity = summaries.filter((summary) => typeof summary.familiarity === "string" && ANSWERED_FAMILIARITY.has(summary.familiarity))
    if (answered4.length > 0 || answeredFamiliarity.length > 0) {
        lines.push({
            id: "cbChecks",
            key: `${PRESENTER}.annotations.counting_bounces_checks`,
            params: {
                chose: countOf(answered4, (summary) => summary.seen4 === "cross"),
                answered4: answered4.length,
                yes: countOf(answeredFamiliarity, (summary) => summary.familiarity === "yes"),
                answeredFam: answeredFamiliarity.length,
                unsure: countOf(answeredFamiliarity, (summary) => summary.familiarity === "unsure")
            },
            tone: "note"
        })
    }
    // the house rule "under 10": below 5 in a colour the platform's own line
    // stands (it cannot be switched off), from 5 to 9 this one, never both
    const counts = [white.count, black.count]
    if (!counts.some((count) => count >= 1 && count <= 4) && counts.some((count) => count >= 5 && count < CB_STRUCTURE.SMALL_GROUP_LIMIT)) {
        lines.push({ id: "cbSmallGroups", key: `${PRESENTER}.annotations.counting_bounces_smallGroups`, tone: "caution" })
    }
    return lines
}

// the answers after round 3 of a person in the comparison, by pattern
export type CbAnswerPattern = "yesCross" | "yesOther" | "noCross" | "noOther" | "noNone"
export function cbAnswerPattern(summary: Summary): CbAnswerPattern | null {
    if (cbNoticedInMain(summary) === null) return null
    if (summary.report3 === "yes") return summary.shape3 === "cross" ? "yesCross" : isCbShapeAnswer(summary.shape3) ? "yesOther" : null
    if (summary.report3 === "no") return summary.shape3 === "cross" ? "noCross" : isCbShapeAnswer(summary.shape3) ? "noOther" : "noNone"
    return null
}

const patternColumns = (pattern: CbAnswerPattern) => (summary: Summary): Array<number | null> => {
    if (cbAnswerPattern(summary) !== pattern) return [0, 0]
    return [summary.countedColour === "white" ? 1 : 0, summary.countedColour === "black" ? 1 : 0]
}

const colourColumns = [
    { id: "white", label: "Counted white", labelKey: `${DESIGN}.levels.white.name` },
    { id: "black", label: "Counted black", labelKey: `${DESIGN}.levels.black.name` }
]

export const countingBouncesPresenter: PresenterTaskDefinition = {
    heroValue: percentValue({ decimals: 0 }),
    plot: null,
    // dashboard only (the projector's group view shows no cards), over every counted run
    cards: [
        // both groups together: not the rate of inattentional blindness (it
        // mixes the blindness condition with its counter-check)
        field("bothNoticed", "noticed3", "Both groups together: cross noticed", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.cbBothNoticed`, { proportion: true, everyone: true, getValue: cbNoticedInMain }),
        field("bothYes", "report3", "‘Yes’ after round 3 (both groups)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.cbBothYes`, {
            proportion: true,
            everyone: true,
            getValue: (summary) => (summary.inMain === true ? (summary.report3 === "yes" ? 100 : summary.report3 === "no" ? 0 : null) : null)
        }),
        field("round4Cross", "detected4", "Round 4 without counting: cross chosen", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.cbRound4Cross`, {
            proportion: true,
            everyone: true,
            getValue: (summary) => (summary.repeat !== true && (summary.detected4 === 0 || summary.detected4 === 100) ? summary.detected4 : null)
        })
    ],
    groups: {
        factorKey: "countedColour",
        levels: [
            { id: "white", label: "Counted white", labelKey: `${DESIGN}.levels.white.name` },
            { id: "black", label: "Counted black", labelKey: `${DESIGN}.levels.black.name` }
        ],
        outcomes: [{
            id: "noticed",
            label: "Cross noticed",
            labelKey: `${LABEL_PREFIX}.cbNoticed`,
            value: percentValue({ decimals: 0, axisLabelKey: "axes.cbNoticedShare" }),
            getValue: cbNoticedInMain,
            statistic: "proportion",
            difference: {
                label: "Counted black minus counted white",
                labelKey: `${LABEL_PREFIX}.cbDifference`,
                value: percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY })
            },
            plot: { domain: "fixed", range: { min: 0, max: 100 }, bars: true },
            // the difference needs 2 persons in the comparison per colour (a
            // single person's share has no interval of its own); the outcome's
            // own text says so
            minEvaluable: CB_STRUCTURE.MIN_PER_COLOUR,
            emptyKey: `${PRESENTER}.emptyStates.counting_bounces_groups`,
            scopeKey: `${DESIGN}.scope`
        }],
        // the difference is black minus white (the second level minus the first)
        differenceBetween: ["white", "black"],
        directionKeys: {
            positive: `${DESIGN}.direction.positive`,
            zero: `${DESIGN}.direction.zero`,
            negative: `${DESIGN}.direction.negative`,
            always: `${DESIGN}.direction.always`
        },
        captionKey: `${DESIGN}.caption`,
        // v0.21.0 (Lane H, asked for in Batch 6 wave 2): on the projector the
        // figure beside the table keeps the figure floor at 1280 x 720
        projectorFigureFloor: true,
        table: {
            title: "Per group",
            titleKey: `${LABEL_PREFIX}.cbTableTitle`,
            builtIn: ["assigned", "completed", "excluded"],
            rows: [
                { id: "inMain", label: "In the comparison", labelKey: `${LABEL_PREFIX}.cbInMain`, statistic: "count", getValue: (summary) => summary.inMain === true },
                { id: "reportYes", label: "‘Yes’ after round 3", labelKey: `${LABEL_PREFIX}.cbReportYes`, statistic: "share", getValue: (summary) => (summary.inMain === true ? summary.report3 === "yes" : null) },
                { id: "choseCross", label: "Cross chosen (round 3)", labelKey: `${LABEL_PREFIX}.cbChoseCross`, statistic: "share", getValue: (summary) => (summary.inMain === true && isCbShapeAnswer(summary.shape3) ? summary.shape3 === "cross" : null) },
                { id: "detected4", label: "Without counting: cross chosen (round 4)", labelKey: `${LABEL_PREFIX}.cbDetected4`, statistic: "share", getValue: (summary) => (typeof summary.detected4 === "number" ? summary.detected4 === 100 : null) },
                { id: "familiar", label: "Knew such a task", labelKey: `${LABEL_PREFIX}.cbFamiliar`, statistic: "share", getValue: (summary) => (typeof summary.familiarity === "string" && ANSWERED_FAMILIARITY.has(summary.familiarity) ? summary.familiarity === "yes" : null) },
                { id: "noticedFamiliar", label: "Noticed, with prior knowledge (‘yes’)", labelKey: `${LABEL_PREFIX}.cbNoticedFamiliar`, statistic: "share", projector: false, getValue: (summary) => (summary.notInMainReason === "familiar" ? summary.noticed3 === 100 : null) },
                { id: "countPlausible", label: "Round 3 count within range", labelKey: `${LABEL_PREFIX}.cbCountPlausible`, statistic: "share", projector: false, getValue: (summary) => (summary.round3Status === "complete" && typeof summary.countPlausible3 === "boolean" ? summary.countPlausible3 : null) }
            ]
        }
    },
    // runs received, but nobody in the comparison; only repeats received
    emptyKey: `${PRESENTER}.emptyStates.counting_bounces`,
    allExcludedKey: `${PRESENTER}.emptyStates.counting_bounces_allExcluded`,
    annotate: ({ summaries }) => countingBouncesAnnotations(summaries),
    // the answers after round 3 of the persons in the comparison, by colour
    levelCounts: {
        title: "Answers after round 3",
        titleKey: `${LABEL_PREFIX}.cbAnswersTitle`,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.counting_bounces`,
        columns: colourColumns,
        rows: [
            { id: "yesCross", label: "‘Yes’ + cross (noticed)", labelKey: `${LABEL_PREFIX}.cbYesCross`, getValues: patternColumns("yesCross") },
            { id: "yesOther", label: "‘Yes’ + another shape", labelKey: `${LABEL_PREFIX}.cbYesOther`, getValues: patternColumns("yesOther") },
            { id: "noCross", label: "‘No’ + cross", labelKey: `${LABEL_PREFIX}.cbNoCross`, getValues: patternColumns("noCross") },
            { id: "noOther", label: "‘No’ + another shape", labelKey: `${LABEL_PREFIX}.cbNoOther`, getValues: patternColumns("noOther") },
            { id: "noNone", label: "‘No’ + no shape", labelKey: `${LABEL_PREFIX}.cbNoNone`, getValues: patternColumns("noNone") }
        ],
        // "no" with the cross against one in four
        shares: [{ id: "noCrossShare", label: "‘No’: cross chosen (%)", labelKey: `${LABEL_PREFIX}.cbNoCrossShare`, value: percentValue({ decimals: 1 }), numerator: "noCross", denominator: ["noCross", "noOther"] }]
    },
    // dashboard only: every reason, the restarts, the counts, the frames and the closing question
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.cbMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.counting_bounces`,
        rows: [
            ...materialLanguageMethodRows("counting_bounces", {
                de: { id: "runsDe", label: "Runs with the German interface", labelKey: `${LABEL_PREFIX}.cbRunsDe`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => runInterfaceLanguage(summary) === "de") }) },
                en: { id: "runsEn", label: "Runs with the English interface", labelKey: `${LABEL_PREFIX}.cbRunsEn`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => runInterfaceLanguage(summary) === "en") }) },
                other: otherInterfaceLanguageRow({ id: "runsOther", label: "Runs with another interface language", labelKey: `${LABEL_PREFIX}.cbRunsOther` }, firstRuns)
            }),
            { id: "repeats", label: "Repeated runs on the same device (in no analysis)", labelKey: `${LABEL_PREFIX}.cbRepeats`, value: countValue(), compute: (runs) => ({ amount: countOf([...runs.counted, ...runs.excluded], (summary) => summary.repeat === true) }) },
            { id: "seenOnDevice", label: "Device had shown the task before (earlier session or try-it page): not in the comparison", labelKey: `${LABEL_PREFIX}.cbSeenOnDevice`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "seenOnDevice") }) },
            { id: "round3NotReached", label: "Ended before the end of round 3", labelKey: `${LABEL_PREFIX}.cbRound3NotReached`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "round3NotReached") }) },
            { id: "round3Disturbed", label: "Round 3 interrupted or stalled after the cross appeared", labelKey: `${LABEL_PREFIX}.cbRound3Disturbed`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "round3Disturbed") }) },
            { id: "endedEarly", label: "Ended before the questions on round 3 were finished", labelKey: `${LABEL_PREFIX}.cbEndedEarly`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "endedEarly") }) },
            { id: "round4Missed", label: "Another answer than the cross in round 4 (without counting): not in the comparison", labelKey: `${LABEL_PREFIX}.cbRound4Missed`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "round4Missed") }) },
            { id: "countImplausible", label: `Round 3 count more than 50${NB}% off`, labelKey: `${LABEL_PREFIX}.cbCountImplausible`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "countImplausible") }) },
            { id: "noAnswer", label: "Question after round 3 skipped, or ‘yes’ without a shape", labelKey: `${LABEL_PREFIX}.cbNoAnswer`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "noAnswer") }) },
            { id: "familiar", label: "Knew such a task by their own account: not in the comparison", labelKey: `${LABEL_PREFIX}.cbFamiliarReason`, value: countValue(), compute: (runs) => ({ amount: reasonCount(runs, "familiar") }) },
            { id: "restarts", label: "Restarted rounds (interruption before the cross or in rounds 1, 2, 4)", labelKey: `${LABEL_PREFIX}.cbRestarts`, value: countValue(), compute: (runs) => ({ amount: firstRuns(runs).reduce((sum, summary) => sum + (isFiniteNumber(summary.restarts) ? summary.restarts : 0), 0) }) },
            { id: "countError", label: "Count error in rounds 1–3, median of the persons (absolute, descriptive)", labelKey: `${LABEL_PREFIX}.cbCountError`, value: numberValue({ decimals: 1 }), compute: (runs) => medianOf(firstRuns(runs).map(cbCountError).filter((value): value is number => value !== null)) },
            { id: "frameMs", label: "Frame interval, median of the persons", labelKey: `${LABEL_PREFIX}.cbFrameMs`, value: msValue({ decimals: 1 }), compute: (runs) => medianOf(firstRuns(runs).map((summary) => summary.frameMs).filter(isFiniteNumber)) },
            { id: "longFrames", label: "Runs with at least one long frame interval in round 3 (descriptive)", labelKey: `${LABEL_PREFIX}.cbLongFrames`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => isFiniteNumber(summary.longFrames3) && summary.longFrames3 > 0) }) },
            { id: "noWakeLock", label: "Runs without screen wake lock", labelKey: `${LABEL_PREFIX}.cbNoWakeLock`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.wakeLockApi === false) }) },
            { id: "famYes", label: "Closing question: yes", labelKey: `${LABEL_PREFIX}.cbFamYes`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.familiarity === "yes") }) },
            { id: "famNo", label: "Closing question: no", labelKey: `${LABEL_PREFIX}.cbFamNo`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.familiarity === "no") }) },
            { id: "famUnsure", label: "Closing question: not sure", labelKey: `${LABEL_PREFIX}.cbFamUnsure`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.familiarity === "unsure") }) },
            { id: "famSkipped", label: "Closing question: skipped", labelKey: `${LABEL_PREFIX}.cbFamSkipped`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.familiarity === "skipped") }) },
            { id: "duration", label: "Duration of a run, median (s)", labelKey: `${LABEL_PREFIX}.cbDuration`, value: countValue({ decimals: 0 }), compute: (runs) => medianOf(firstRuns(runs).map((summary) => summary.durationSec).filter(isFiniteNumber)) }
        ]
    }
}
