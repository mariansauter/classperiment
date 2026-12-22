// The class view of Allais choices (allais_choices, v0.17.2). The headline is
// the share of the classic pattern A and D among the persons with two strict
// choices (a Wilson interval, heroProportion); the reverse switch B and C
// stands beside it in its own line and its own bar and is never added to it.
// The figure: the four patterns AC, AD, BC, BD as bars from 0 over the
// same persons (Wilson, n under every bar). The specification's main table:
// the 3 x 3 combinations of all complete records, pair 1 (A, B, equally
// attractive) by pair 2 (C, D, equally attractive), every cell as a count
// and its share of all complete records (crossTable). A counts line names
// the complete records, the strict ones, those with at least one
// "equally attractive", the missing ones (with the skips per pair) and the
// runs whose comprehension question was not solved. Fewer than five values
// behind a shown share: the specification's small-group sentence. No total
// rate of "irrational" choices anywhere. The methods block (dashboard)
// counts the runs per language and material version, the comprehension
// question and the skips; a session with both languages gets a warning
// line (the numbers are identical, the runs are pooled).
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, isFiniteNumber, LABEL_PREFIX, msValue, percentValue, SMALL_SAMPLE_LIMIT } from "./presenterKit"
import { allaisCellOf, ALLAIS_COLUMN_LEVELS, ALLAIS_ROW_LEVELS, countAllaisClass } from "./allaisChoicesLogic"
import { ALLAIS_MATERIAL_VERSIONS } from "./taskMetadata"
import { materialLanguageMethodRows } from "./material/presenterRows"

const EMPTY_PREFIX = "pages.instructorSession.results.presenter.emptyStates"
const ANNOTATION_PREFIX = "pages.instructorSession.results.presenter.annotations"

const strictQualifies = (summary: Record<string, unknown>) => summary.strict === true && typeof summary.pattern === "string"

// a cross-table row: 1 in the column of the person's pair-2 answer
const rowValues = (rowIndex: number) => (summary: Record<string, unknown>) => {
    const cell = allaisCellOf(summary)
    return ALLAIS_COLUMN_LEVELS.map((_, columnIndex) => (cell && cell.row === rowIndex && cell.column === columnIndex ? 1 : 0))
}

const runsWith = (runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean) => runs.counted.filter(matches).length

function medianMs(runs: PresenterRuns, key: string): { amount: number | null; count?: number } {
    const values = runs.counted.map((summary) => summary[key]).filter(isFiniteNumber)
    return values.length > 0 ? { amount: computeMedianOf(values), count: values.length } : { amount: null }
}

// the counts line and the reverse switch beside the headline (never summed
// with it); the runs whose comprehension question was not solved are in the
// main-result line's reasons and the methods block
export function allaisAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const counts = countAllaisClass(summaries)
    const lines: PresenterAnnotation[] = [{
        id: "allaisCounts",
        key: `${ANNOTATION_PREFIX}.allais_choices_counts`,
        params: {
            complete: counts.complete,
            strict: counts.strict,
            indifferent: counts.indifferent,
            missing: counts.missing,
            skip1: counts.pair1Skipped,
            skip2: counts.pair2Skipped
        },
        tone: "note"
    }]
    if (counts.strict > 0) {
        lines.push({
            id: "allaisReverse",
            key: `${ANNOTATION_PREFIX}.allais_choices_reverse`,
            params: { count: counts.patterns.BC, total: counts.strict, share: Math.round((counts.patterns.BC / counts.strict) * 100) },
            tone: "note"
        })
    }
    // the small-group sentence: the hero's line for one to four strict
    // choosers (with five or more of them the complete records are at least
    // five as well); without strict choosers the empty text carries it
    return lines
}

// the empty texts: nobody with both decisions yet; complete records, but
// none with two strict choices (the table stays; with one to four complete
// records the specification's small-group sentence follows)
export function allaisEmptyKey(summaries: ReadonlyArray<Record<string, unknown>>): string {
    const counts = countAllaisClass(summaries)
    if (counts.complete === 0) return `${EMPTY_PREFIX}.allais_choices`
    return counts.complete < SMALL_SAMPLE_LIMIT ? `${EMPTY_PREFIX}.allais_choices_noStrictSmall` : `${EMPTY_PREFIX}.allais_choices_noStrict`
}

export const allaisChoicesPresenter: PresenterTaskDefinition = {
    heroValue: percentValue({ decimals: 0 }),
    heroProportion: true,
    qualifies: strictQualifies,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.allaisShare" }),
        series: [
            field("AC", "patternACPct", "A and C", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.allaisPatternAC`, { proportion: true }),
            field("AD", "patternADPct", "A and D (classic)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.allaisPatternAD`, { proportion: true }),
            field("BC", "patternBCPct", "B and C (reverse)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.allaisPatternBC`, { proportion: true }),
            field("BD", "patternBDPct", "B and D", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.allaisPatternBD`, { proportion: true })
        ],
        showCounts: true,
        bars: true,
        xAxisLabel: { label: "Pattern of the two strict choices (A or B, C or D)", labelKey: `${LABEL_PREFIX}.allaisPatternAxis` }
    },
    cards: [],
    emptyKey: `${EMPTY_PREFIX}.allais_choices`,
    emptyKeyFor: (summaries) => allaisEmptyKey(summaries),
    allExcludedKey: `${EMPTY_PREFIX}.allais_choices`,
    // the generic line is the specification's sentence
    smallGroupNote: true,
    annotate: ({ summaries }) => allaisAnnotations(summaries),
    levelCounts: {
        title: "Answer combinations of all complete records",
        titleKey: `${LABEL_PREFIX}.allaisTableTitle`,
        descriptionKey: "pages.instructorSession.results.presenter.levelCountsDescriptions.allais_choices",
        columns: [
            { id: "C", label: "C", labelKey: `${LABEL_PREFIX}.allaisOfferC` },
            { id: "D", label: "D", labelKey: `${LABEL_PREFIX}.allaisOfferD` },
            { id: "equal", label: "equal", labelKey: `${LABEL_PREFIX}.allaisEqual` }
        ],
        rows: ALLAIS_ROW_LEVELS.map((level, index) => ({
            id: level,
            label: level === "equal" ? "equal" : level,
            labelKey: `${LABEL_PREFIX}.${level === "equal" ? "allaisEqual" : `allaisOffer${level}`}`,
            getValues: rowValues(index)
        })),
        crossTable: {
            rowTitle: "A or B",
            rowTitleKey: `${LABEL_PREFIX}.allaisRowTitle`,
            columnTitle: "C or D",
            columnTitleKey: `${LABEL_PREFIX}.allaisColumnTitle`,
            cellShareOfTotal: true
        },
        // the empty text without strict choices names the table: the
        // projector shows it there too (v0.17.2 opt-in)
        projectorWhenEmpty: true
    },
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the
        // first participation counts
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.allaisReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "comprehension", label: "comprehension question not solved", labelKey: `${LABEL_PREFIX}.allaisReasonComprehension`, matches: (summary) => summary.comprehension !== "passed" },
        { id: "skipped", label: "a decision skipped", labelKey: `${LABEL_PREFIX}.allaisReasonSkipped`, matches: (summary) => summary.complete !== true },
        { id: "indifferent", label: "at least one “Both equally attractive”", labelKey: `${LABEL_PREFIX}.allaisReasonIndifferent`, matches: (summary) => summary.complete === true && summary.strict !== true }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.allaisMethodsTitle`,
        descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.allais_choices",
        rows: [
            ...materialLanguageMethodRows("allais_choices", {
                de: { id: "runsDe", label: `Runs with the German material (${ALLAIS_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.allaisRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${ALLAIS_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.allaisRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "en") }) }
            }),
            { id: "passedFirst", label: "Comprehension question solved at the first attempt", labelKey: `${LABEL_PREFIX}.allaisPassedFirst`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.comprehension === "passed" && summary.comprehensionAttempts === 1) }) },
            { id: "passedSecond", label: "Comprehension question solved at the second attempt", labelKey: `${LABEL_PREFIX}.allaisPassedSecond`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.comprehension === "passed" && summary.comprehensionAttempts === 2) }) },
            { id: "failed", label: "Comprehension question answered wrongly twice (run ended, no decisions)", labelKey: `${LABEL_PREFIX}.allaisFailed`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.comprehension === "failed") }) },
            { id: "skippedQuestion", label: "Comprehension question skipped (run ended, no decisions)", labelKey: `${LABEL_PREFIX}.allaisSkippedQuestion`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.comprehension === "skipped") }) },
            { id: "pair1Skipped", label: "Decision between A and B skipped", labelKey: `${LABEL_PREFIX}.allaisPair1Skipped`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.pair1Choice === "skipped") }) },
            { id: "pair2Skipped", label: "Decision between C and D skipped", labelKey: `${LABEL_PREFIX}.allaisPair2Skipped`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.pair2Choice === "skipped") }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.allaisRepeats`, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
            { id: "pair1Ms", label: "Decision time A or B, median of the persons (descriptive only)", labelKey: `${LABEL_PREFIX}.allaisPair1Ms`, value: msValue({ decimals: 0 }), compute: (runs) => medianMs(runs, "pair1Ms") },
            { id: "pair2Ms", label: "Decision time C or D, median of the persons (descriptive only)", labelKey: `${LABEL_PREFIX}.allaisPair2Ms`, value: msValue({ decimals: 0 }), compute: (runs) => medianMs(runs, "pair2Ms") }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: "pages.instructorSession.results.presenter.methodsWarnings.allais_choices_mixedLanguages",
                when: (runs) => runsWith(runs, (summary) => summary.language === "de") > 0 && runsWith(runs, (summary) => summary.language === "en") > 0
            }
        ]
    }
}
