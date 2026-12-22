// The class view of Four cards, one rule (wason_selection, v0.19.3). The
// headline is the share of the persons with a valid letter answer who chose
// exactly E and 7 (p and not-q), with a Wilson interval (heroProportion);
// one person is a single observation, two to nine get the small-group line.
// The main figure: for every card of both rules the share of the persons who
// wanted to turn it over, as bars with Wilson intervals and n, each rule over
// its own valid answers (two plot groups; no solution marks: the solution
// belongs to the panel "Resolution"). Beside it the six classic selection
// patterns per rule (levelCounts, also in the empty states). Lines under the
// figure: the valid answers per rule; how the same persons solved both rules
// (a variant line when every one of them has the same difference, so the
// interval of the difference has zero width); the answers on prior
// knowledge. Dashboard only: the drinks share and the difference "drinks
// minus letters" of the same persons (points, t-interval clamped to ±100),
// the shares split by the answer on prior knowledge (a disclosure), and the
// methods block (runs per material, valid, skipped and hidden-page answers per
// rule, the carry-over to the drinks rule, browsers without wake lock,
// repeats, devices that had shown the cards before, the closing question and
// the times as description) with the mixed-language warning.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, isFiniteNumber, LABEL_PREFIX, msValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { WASON_MATERIAL_VERSIONS, WASON_SMALL_GROUP_LIMIT } from "./taskMetadata"
import {
    isWasonPattern,
    wasonConcordance,
    wasonDrinkCounted,
    wasonFamiliarityCounts,
    wasonIsCarryOver,
    wasonLetterCounted,
    type WasonPattern
} from "./wasonSelectionLogic"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER_PREFIX = "pages.instructorSession.results.presenter"
const EMPTY_PREFIX = `${PRESENTER_PREFIX}.emptyStates`
const ANNOTATION_PREFIX = `${PRESENTER_PREFIX}.annotations`

const share = () => percentValue({ decimals: 0 })
const numberOrNull = (value: unknown) => (isFiniteNumber(value) ? value : null)

// one card of one rule: 100 if the person wanted to turn it over, else 0,
// over the persons with a valid answer to that rule
const letterCard = (id: string, key: string, label: string, labelKey: string) => field(id, key, label, share(), labelKey, {
    proportion: true,
    qualifies: wasonLetterCounted,
    getValue: (summary) => (wasonLetterCounted(summary) ? numberOrNull(summary[key]) : null)
})
const drinkCard = (id: string, key: string, label: string, labelKey: string) => field(id, key, label, share(), labelKey, {
    proportion: true,
    qualifies: wasonDrinkCounted,
    getValue: (summary) => (wasonDrinkCounted(summary) ? numberOrNull(summary[key]) : null)
})

// the share solved per rule and answer on prior knowledge (the persons with
// a valid answer to that rule and that answer)
const familiarityLevels = [
    { level: "no", label: "No", labelKey: `${LABEL_PREFIX}.wasFamNo` },
    { level: "unsure", label: "Not sure", labelKey: `${LABEL_PREFIX}.wasFamUnsure` },
    { level: "yes", label: "Yes", labelKey: `${LABEL_PREFIX}.wasFamYes` }
] as const
const solvedBy = (rule: "letter" | "drink", level: string, label: string, labelKey: string) => {
    const counted = rule === "letter" ? wasonLetterCounted : wasonDrinkCounted
    const key = rule === "letter" ? "letterCorrect" : "drinkCorrect"
    const qualifies = (summary: Record<string, unknown>) => counted(summary) && summary.familiarity === level
    return field(`${rule}-${level}`, key, label, share(), labelKey, {
        proportion: true,
        qualifies,
        getValue: (summary) => (qualifies(summary) ? numberOrNull(summary[key]) : null)
    })
}

const runsWith = (runs: PresenterRuns, matches: (summary: Record<string, unknown>) => boolean) => runs.counted.filter(matches).length

function medianMs(runs: PresenterRuns, key: string): { amount: number | null; count?: number } {
    const values = runs.counted.map((summary) => summary[key]).filter(isFiniteNumber)
    return values.length > 0 ? { amount: Math.round(computeMedianOf(values)), count: values.length } : { amount: null }
}

// a pattern's row of the table: [letter rule, drinks rule], 1 for a person
// whose valid answer to that rule has the pattern. The specification's
// orientation: six pattern rows by the two rule columns on the dashboard and
// in its device columns; the projector turns every such table round (a row
// per column), so its side panel reads the two rules by the six patterns
const patternRow = (pattern: WasonPattern) => (summary: Record<string, unknown>): Array<number | null> => [
    wasonLetterCounted(summary) && isWasonPattern(summary.letterPattern) && summary.letterPattern === pattern ? 1 : 0,
    wasonDrinkCounted(summary) && isWasonPattern(summary.drinkPattern) && summary.drinkPattern === pattern ? 1 : 0
]

// The lines under the figure, for the combined class and every device group:
// 1 always; 2 when at least one person has both answers valid, or 2b
// instead when at least two have and all share the same difference; 3 when
// someone answered the closing question with yes, no or not sure
export function wasonAnnotations(summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const concordance = wasonConcordance(summaries)
    const lines: PresenterAnnotation[] = [{
        id: "wasonCounts",
        key: `${ANNOTATION_PREFIX}.wason_selection_counts`,
        params: { letter: concordance.letter, drink: concordance.drink, both: concordance.both },
        tone: "note"
    }]
    if (concordance.both >= 1) {
        lines.push({
            id: concordance.allSame ? "wasonConcordanceSame" : "wasonConcordance",
            key: `${ANNOTATION_PREFIX}.${concordance.allSame ? "wason_selection_concordanceSame" : "wason_selection_concordance"}`,
            params: { both: concordance.both, bothRight: concordance.bothRight, drinkOnly: concordance.drinkOnly, letterOnly: concordance.letterOnly, neither: concordance.neither },
            tone: concordance.allSame ? "caution" : "note"
        })
    }
    const familiarity = wasonFamiliarityCounts(summaries)
    if (familiarity.answered > 0) {
        lines.push({
            id: "wasonFamiliarity",
            key: `${ANNOTATION_PREFIX}.wason_selection_familiarity`,
            params: { yes: familiarity.yes, answered: familiarity.answered, unsure: familiarity.unsure },
            tone: "note"
        })
    }
    return lines
}

// the empty text while nobody has a valid letter answer: with a valid drinks
// answer it points to the table, which already shows those
export function wasonEmptyKey(summaries: ReadonlyArray<Record<string, unknown>>): string {
    return summaries.some(wasonDrinkCounted) ? `${EMPTY_PREFIX}.wason_selection_drinkOnly` : `${EMPTY_PREFIX}.wason_selection`
}

export const wasonSelectionPresenter: PresenterTaskDefinition = {
    heroValue: share(),
    heroProportion: true,
    qualifies: wasonLetterCounted,
    plot: {
        connection: "discrete",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.wasCardShare" }),
        series: [
            letterCard("lP", "letterP", "E", `${LABEL_PREFIX}.wasCardE`),
            letterCard("lNP", "letterNotP", "K", `${LABEL_PREFIX}.wasCardK`),
            letterCard("lQ", "letterQ", "4", `${LABEL_PREFIX}.wasCard4`),
            letterCard("lNQ", "letterNotQ", "7", `${LABEL_PREFIX}.wasCard7`),
            drinkCard("dP", "drinkP", "beer", `${LABEL_PREFIX}.wasCardBeer`),
            drinkCard("dNP", "drinkNotP", "cola", `${LABEL_PREFIX}.wasCardCola`),
            drinkCard("dQ", "drinkQ", "25 yrs", `${LABEL_PREFIX}.wasCard25`),
            drinkCard("dNQ", "drinkNotQ", "15 yrs", `${LABEL_PREFIX}.wasCard15`)
        ],
        groups: [
            { id: "letter", label: "Letter rule", labelKey: `${LABEL_PREFIX}.wasLetterRule`, seriesIds: ["lP", "lNP", "lQ", "lNQ"] },
            { id: "drink", label: "Drinks rule", labelKey: `${LABEL_PREFIX}.wasDrinksRule`, seriesIds: ["dP", "dNP", "dQ", "dNQ"] }
        ],
        bars: true,
        showCounts: true,
        xAxisLabel: { label: "Visible side of the card", labelKey: `${LABEL_PREFIX}.wasCardAxis` },
        title: { label: "Which cards were chosen?", labelKey: `${LABEL_PREFIX}.wasPlotTitle` }
    },
    cards: [
        field("drinkSolved", "drinkCorrect", "Drinks rule solved", share(), `${LABEL_PREFIX}.wasDrinkSolved`, {
            proportion: true,
            everyone: true,
            getValue: (summary) => (wasonDrinkCounted(summary) ? numberOrNull(summary.drinkCorrect) : null)
        }),
        field("contentDifference", "contentDifference", "Drinks rule minus letter rule (same persons)", percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } }), `${LABEL_PREFIX}.wasDifference`, {
            everyone: true,
            getValue: (summary) => (summary.bothValid === true && summary.qualityExclude !== true ? numberOrNull(summary.contentDifference) : null)
        })
    ],
    emptyKey: `${EMPTY_PREFIX}.wason_selection`,
    emptyKeyFor: (summaries) => wasonEmptyKey(summaries),
    allExcludedKey: `${EMPTY_PREFIX}.wason_selection_allExcluded`,
    smallGroupNote: true,
    smallGroupLimit: WASON_SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER_PREFIX}.smallGroupNotes.wason_selection`,
    annotate: ({ summaries }) => wasonAnnotations(summaries),
    levelCounts: {
        title: "Selection patterns",
        titleKey: `${LABEL_PREFIX}.wasPatternsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.levelCountsDescriptions.wason_selection`,
        columns: [
            { id: "letter", label: "Letter rule", labelKey: `${LABEL_PREFIX}.wasLetterRule` },
            { id: "drink", label: "Drinks rule", labelKey: `${LABEL_PREFIX}.wasDrinksRule` }
        ],
        rows: [
            { id: "pNotQ", label: "p and not-q", labelKey: `${LABEL_PREFIX}.wasPatternPNotQ`, getValues: patternRow("pNotQ") },
            { id: "pQ", label: "p and q", labelKey: `${LABEL_PREFIX}.wasPatternPQ`, getValues: patternRow("pQ") },
            { id: "pOnly", label: "p only", labelKey: `${LABEL_PREFIX}.wasPatternPOnly`, getValues: patternRow("pOnly") },
            { id: "pQNotQ", label: "p, q and not-q", labelKey: `${LABEL_PREFIX}.wasPatternPQNotQ`, getValues: patternRow("pQNotQ") },
            { id: "all", label: "all four", labelKey: `${LABEL_PREFIX}.wasPatternAll`, getValues: patternRow("all") },
            { id: "other", label: "other selection", labelKey: `${LABEL_PREFIX}.wasPatternOther`, getValues: patternRow("other") }
        ],
        // the drinks-only empty text names the table: the projector shows it there too
        projectorWhenEmpty: true
    },
    supplementary: [
        {
            id: "familiarity",
            title: "Solved, by answer on prior knowledge",
            titleKey: `${LABEL_PREFIX}.wasFamiliarityTitle`,
            descriptionKey: `${PRESENTER_PREFIX}.supplementaryDescriptions.wason_selection_familiarity`,
            qualifies: (summary) => (wasonLetterCounted(summary) || wasonDrinkCounted(summary)) && (summary.familiarity === "yes" || summary.familiarity === "no" || summary.familiarity === "unsure"),
            plot: {
                connection: "discrete",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.wasSolvedShare" }),
                series: [
                    ...familiarityLevels.map(({ level, label, labelKey }) => solvedBy("letter", level, label, labelKey)),
                    ...familiarityLevels.map(({ level, label, labelKey }) => solvedBy("drink", level, label, labelKey))
                ],
                groups: [
                    { id: "letter", label: "Letter rule", labelKey: `${LABEL_PREFIX}.wasLetterRule`, seriesIds: familiarityLevels.map(({ level }) => `letter-${level}`) },
                    { id: "drink", label: "Drinks rule", labelKey: `${LABEL_PREFIX}.wasDrinksRule`, seriesIds: familiarityLevels.map(({ level }) => `drink-${level}`) }
                ],
                bars: true,
                showCounts: true,
                xAxisLabel: { label: "Answer on prior knowledge", labelKey: `${LABEL_PREFIX}.wasFamiliarityAxis` }
            },
            disclosure: { id: "familiarity", title: "By prior knowledge", titleKey: `${LABEL_PREFIX}.wasFamiliarityDisclosure` },
            emptyKey: `${EMPTY_PREFIX}.wason_selection_familiarity`,
            keepEmpty: (summaries) => summaries.length > 0
        }
    ],
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the
        // first participation counts
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.wasReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "letterSkipped", label: "letter rule skipped", labelKey: `${LABEL_PREFIX}.wasReasonLetterSkipped`, matches: (summary) => summary.letterStatus !== "answered" && summary.letterStatus !== "pageLeft" },
        { id: "letterPageLeft", label: "letter rule: page hidden for a longer time", labelKey: `${LABEL_PREFIX}.wasReasonLetterPageLeft`, matches: (summary) => summary.letterStatus === "pageLeft" }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.wasMethodsTitle`,
        descriptionKey: `${PRESENTER_PREFIX}.methodsDescriptions.wason_selection`,
        rows: [
            ...materialLanguageMethodRows("wason_selection", {
                de: { id: "runsDe", label: `Runs with the German material (${WASON_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.wasRunsDe`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${WASON_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.wasRunsEn`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.language === "en") }) }
            }),
            { id: "letterValid", label: "Valid answers: letter rule", labelKey: `${LABEL_PREFIX}.wasLetterValid`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, wasonLetterCounted) }) },
            { id: "drinkValid", label: "Valid answers: drinks rule", labelKey: `${LABEL_PREFIX}.wasDrinkValid`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, wasonDrinkCounted) }) },
            { id: "letterSkipped", label: "Skipped: letter rule", labelKey: `${LABEL_PREFIX}.wasLetterSkipped`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.letterStatus === "skipped") }) },
            { id: "drinkSkipped", label: "Skipped: drinks rule", labelKey: `${LABEL_PREFIX}.wasDrinkSkipped`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.drinkStatus === "skipped") }) },
            { id: "letterPageLeft", label: "Page hidden for a longer time: letter rule", labelKey: `${LABEL_PREFIX}.wasLetterPageLeft`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.letterStatus === "pageLeft") }) },
            { id: "drinkPageLeft", label: "Page hidden for a longer time: drinks rule", labelKey: `${LABEL_PREFIX}.wasDrinkPageLeft`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.drinkStatus === "pageLeft") }) },
            { id: "drinkCarryOver", label: "Drinks rule not counted because the page was hidden for a longer time during problem 1", labelKey: `${LABEL_PREFIX}.wasDrinkCarryOver`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, wasonIsCarryOver) }) },
            { id: "noWakeLock", label: "Runs in browsers without screen wake lock (a screen lock counts as leaving the page there)", labelKey: `${LABEL_PREFIX}.wasNoWakeLock`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.wakeLockApi === false) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.wasRepeats`, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
            { id: "deviceSeen", label: "Runs on devices that had shown the cards before (descriptive only)", labelKey: `${LABEL_PREFIX}.wasDeviceSeen`, value: countValue(), compute: (runs) => ({ amount: runsWith(runs, (summary) => summary.deviceSeenBefore === true) }) },
            { id: "famYes", label: "Closing question: yes", labelKey: `${LABEL_PREFIX}.wasFamYesCount`, value: countValue(), compute: (runs) => ({ amount: wasonFamiliarityCounts(runs.counted).yes }) },
            { id: "famNo", label: "Closing question: no", labelKey: `${LABEL_PREFIX}.wasFamNoCount`, value: countValue(), compute: (runs) => ({ amount: wasonFamiliarityCounts(runs.counted).no }) },
            { id: "famUnsure", label: "Closing question: not sure", labelKey: `${LABEL_PREFIX}.wasFamUnsureCount`, value: countValue(), compute: (runs) => ({ amount: wasonFamiliarityCounts(runs.counted).unsure }) },
            { id: "famSkipped", label: "Closing question: skipped", labelKey: `${LABEL_PREFIX}.wasFamSkippedCount`, value: countValue(), compute: (runs) => ({ amount: wasonFamiliarityCounts(runs.counted).skipped }) },
            { id: "letterMs", label: "Time on the letter rule, median of the persons (descriptive only)", labelKey: `${LABEL_PREFIX}.wasLetterMs`, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => medianMs(runs, "letterMs") },
            { id: "drinkMs", label: "Time on the drinks rule, median of the persons (descriptive only)", labelKey: `${LABEL_PREFIX}.wasDrinkMs`, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => medianMs(runs, "drinkMs") }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER_PREFIX}.methodsWarnings.wason_selection_mixedLanguages`,
                when: (runs) => runsWith(runs, (summary) => summary.language === "de") > 0 && runsWith(runs, (summary) => summary.language === "en") > 0
            }
        ]
    }
}
