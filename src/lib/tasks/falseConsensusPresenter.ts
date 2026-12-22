// False consensus (false_consensus): the class result is four separate item
// cards (presenter option subgroupSets, v0.17.0). On every question the
// persons with a complete pair (an own choice and an estimate) are grouped
// by their own choice on THAT question: the mean estimate of the share of
// option A among those who chose A and among those who chose B, as bars on a
// 0-100 % axis, the difference A minus B in percentage points (Welch's
// interval when both groups have two persons or more, else the point; empty
// while a group is missing; 0 is a valid difference), and the observed share
// of A among the complete pairs of this course as the dashed line. Nothing
// is pooled or averaged across the questions and nobody gets a score; the
// hero (valid pairs of 4) is a technical completeness count that the cards
// replace. Repeated runs stay out of every card (summary.qualityExclude) and
// are counted in the methods block. Imports only types from
// instructorPresenter.ts (no cycle at run time).
import type { PresenterRuns, PresenterSubgroupSetDefinition, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, DESIGN_PREFIX, LABEL_PREFIX, numberValue, percentValue } from "./presenterKit"
import { FC_ITEM_IDS, getFalseConsensusMaterial, type FcItemId } from "./falseConsensusMaterials"
import { fcItemOpened, fcLanguageOf, fcPairChoice, fcPairEstimate } from "./falseConsensusLogic"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"
const DESIGN = `${DESIGN_PREFIX}.false_consensus`
// the English item texts: the fallback of the cards' titles (the message
// keys carry both languages)
const EN_ITEMS = getFalseConsensusMaterial("en").items

// every received run of the session: the counted ones and those the quality rule left out (repeats)
const allRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]

function itemSet(item: FcItemId): PresenterSubgroupSetDefinition {
    return {
        id: item,
        // the full question as the card's title, both options with their letters under it
        title: EN_ITEMS[item].question,
        titleKey: `${DESIGN}.items.${item}.question`,
        descriptionKey: `${DESIGN}.items.${item}.options`,
        captionKey: `${PRESENTER}.subgroupCaptions.false_consensus`,
        levelOf: (summary) => fcPairChoice(summary, item),
        // the same group ids on every item (the students' class card lists them once)
        levels: [
            { id: "A", label: "Chose A", labelKey: `${LABEL_PREFIX}.falseConsensusChoseA` },
            { id: "B", label: "Chose B", labelKey: `${LABEL_PREFIX}.falseConsensusChoseB` }
        ],
        value: percentValue({ decimals: 1, axisLabelKey: "axes.falseConsensusEstimate" }),
        getValue: (summary) => fcPairEstimate(summary, item),
        difference: {
            minuend: "A",
            subtrahend: "B",
            label: "Δ",
            labelKey: `${LABEL_PREFIX}.falseConsensusDifference`,
            value: percentValue({ signed: true, decimals: 1, unitLabel: "points", unitLabelKey: `${DESIGN}.points`, bounds: { min: -100, max: 100 } })
        },
        shareReference: { levelId: "A", label: "Observed share of A", labelKey: `${LABEL_PREFIX}.falseConsensusShare` },
        // the specification's sentences: no complete pair; one choice group missing; a group of one to four
        emptyKey: `${PRESENTER}.emptyStates.false_consensus_noPairs`,
        missingLevelKey: `${PRESENTER}.emptyStates.false_consensus_missingGroup`,
        smallGroupKey: `${PRESENTER}.smallGroupNotes.false_consensus`,
        bars: true,
        // per item: reached (the choice page shown; summaries come only at the
        // end of a run, so every finished run reached all four questions and
        // the label says so, unlike the session's started count), valid pairs
        // and missing pairs of the class runs
        counts: [
            { id: "started", label: "Reached (finished runs)", labelKey: `${LABEL_PREFIX}.falseConsensusStarted`, compute: (runs) => runs.counted.filter((summary) => fcItemOpened(summary, item)).length },
            { id: "valid", label: "Valid pairs", labelKey: `${LABEL_PREFIX}.falseConsensusValidPairs`, compute: (runs) => runs.counted.filter((summary) => fcPairChoice(summary, item) !== null).length },
            { id: "missing", label: "Missing pairs", labelKey: `${LABEL_PREFIX}.falseConsensusMissingPairs`, compute: (runs) => runs.counted.filter((summary) => fcItemOpened(summary, item) && fcPairChoice(summary, item) === null).length }
        ],
        // the students' class card while a value waits for the floor of 5
        classWaitingKey: `${DESIGN}.classWaiting`
    }
}

function runsInLanguage(runs: PresenterRuns, language: "de" | "en"): number {
    return runs.counted.filter((summary) => fcLanguageOf(summary) === language).length
}

function medianMinutes(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = runs.counted.map((summary) => summary.totalMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0)
    return { amount: values.length > 0 ? Number((computeMedianOf(values) / 60_000).toFixed(1)) : null, count: values.length }
}

export const falseConsensusPresenter: PresenterTaskDefinition = {
    heroValue: countValue({ decimals: 1, max: 4 }),
    plot: null,
    cards: [],
    subgroupSets: FC_ITEM_IDS.map(itemSet),
    // every received run so far is a repeat (kept apart)
    allExcludedKey: `${PRESENTER}.emptyStates.false_consensus_allExcluded`,
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.falseConsensusMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.false_consensus`,
        rows: [
            { id: "runs", label: "Runs in the class result", labelKey: `${LABEL_PREFIX}.falseConsensusRuns`, value: countValue(), compute: (runs) => ({ amount: runs.counted.length }) },
            { id: "complete", label: "… of them with four valid pairs", labelKey: `${LABEL_PREFIX}.falseConsensusComplete`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.validCount === 4).length }) },
            ...materialLanguageMethodRows("false_consensus", {
                de: { id: "german", label: "Runs with the German questions (false-consensus-de-1)", labelKey: `${LABEL_PREFIX}.falseConsensusGerman`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "de") }) },
                en: { id: "english", label: "Runs with the English questions (false-consensus-en-1)", labelKey: `${LABEL_PREFIX}.falseConsensusEnglish`, value: countValue(), compute: (runs) => ({ amount: runsInLanguage(runs, "en") }) }
            }),
            { id: "resumed", label: "Runs continued after a reload or a return to the page", labelKey: `${LABEL_PREFIX}.falseConsensusResumed`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.resumed === true).length }) },
            { id: "hidden", label: "Runs with the page hidden while a question was open (kept in the cards)", labelKey: `${LABEL_PREFIX}.falseConsensusHidden`, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => typeof summary.hiddenEvents === "number" && summary.hiddenEvents > 0).length }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no card)", labelKey: `${LABEL_PREFIX}.falseConsensusRepeats`, value: countValue(), compute: (runs) => ({ amount: allRuns(runs).filter((summary) => summary.repeat === true).length }) },
            { id: "duration", label: "Time on the eight pages, median (min)", labelKey: `${LABEL_PREFIX}.falseConsensusDuration`, value: numberValue({ decimals: 1 }), compute: medianMinutes }
        ],
        warnings: [
            // the device language decides the material: a session can mix both versions
            { id: "mixedLanguages", key: `${PRESENTER}.methodsWarnings.false_consensus_mixedLanguages`, when: (runs) => runsInLanguage(runs, "de") > 0 && runsInLanguage(runs, "en") > 0 }
        ]
    }
}
