// The class view of Choosing a room (mouselab_search, v0.20.5). The headline
// is the mean of the personal differences "share of opened fields with five
// rooms minus with two rooms" in points with a t-interval, over the persons
// with four saved choices who opened at least one field each time, not
// repeated and not ended early (headlineValid). The main figure shows the two
// shares of the same persons on a fixed 0-100 % axis with one faint line per
// person and the paired panel, which equals the headline exactly: the
// headline, both series and the paired panel read the exact shares
// (taskMetadata.ts mlsSmallShare / mlsLargeShare / mlsHeadlineValue). Below it
// the projector's companion "Search direction": Payne's search index per
// board size for the rooms as rows, as columns, and the index the same
// openings of the same persons would give in a random order (dotted), over
// the persons of the headline with an index for both sizes. Beside it the
// table of the search extent per decision (every counted run with saved
// decisions, also choices without an opened field). The dashboard adds five
// cards, three further figures behind "More search measures" (first detail
// opened, time per decision, spread across the rooms), two lines and the
// methods block. The panel "Class search map" (mouselab_search.tsx) reads
// panelData. Descriptive only: no personal diagnosis, no p-value.
import type { PresenterAnnotation, PresenterRuns, PresenterTaskDefinition } from "./instructorPresenter"
import { computeMedianOf, countValue, field, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY } from "./presenterKit"
import { MLS_MATERIAL_VERSIONS, MLS_SMALL_GROUP_LIMIT, MLS_STRUCTURE, mlsHeadlineValue, mlsLargeShare, mlsQualifies, mlsSmallShare } from "./taskMetadata"
import {
    mlsDirectionQualifies,
    mlsFirstDetailShare,
    mlsLayoutCounts,
    mlsPanelData,
    mlsSearchTypeCounts,
    mlsTopLeftCounts,
    mlsTruncatedCount,
    type MlsSearchType
} from "./mouselabSearchLogic"
import { roundHalfAway, type MlsAttr } from "./mouselabSearchMaterials"
import { localiseDecimal } from "../locale"
import { materialLanguageMethodRows } from "./material/presenterRows"

const PRESENTER = "pages.instructorSession.results.presenter"

// a difference of two shares: signed points, bounded to ±100
const pointsValue = (decimals: number) => percentValue({ signed: true, decimals, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })

// the runs a methods row counts: every run but the repeats (counted apart)
const firstRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
const countOf = (rows: ReadonlyArray<Record<string, unknown>>, matches: (summary: Record<string, unknown>) => boolean) => rows.filter(matches).length
const sumOf = (rows: ReadonlyArray<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number) => rows.reduce((sum, summary) => sum + read(summary), 0)
// the persons of the headline (counted runs with a headline value)
const headlinePersons = (runs: PresenterRuns) => runs.counted.filter((summary) => mlsHeadlineValue(summary) !== null)

function medianOf(rows: ReadonlyArray<Record<string, unknown>>, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count?: number } {
    const values = rows.map(read).filter(isFiniteNumber)
    return values.length > 0 ? { amount: computeMedianOf(values), count: values.length } : { amount: null }
}

// a value of a person who counts, else null
const ifQualified = (read: (summary: Record<string, unknown>) => number | null) => (summary: Record<string, unknown>) => (mlsQualifies(summary) ? read(summary) : null)
const numberOf = (key: string) => (summary: Record<string, unknown>) => (isFiniteNumber(summary[key]) ? (summary[key] as number) : null)

// a search index in both languages ("+0.50" / "+0,50", "−0.14" / "−0,14")
export function mlsIndexText(value: number, language: "de" | "en"): string {
    const rounded = roundHalfAway(value, 2)
    const digits = Math.abs(rounded).toFixed(2)
    const text = localiseDecimal(digits, language)
    return rounded === 0 ? text : `${rounded > 0 ? "+" : "−"}${text}`
}

// the two lines under the figure: the persons per layout (from one person in
// the headline) and the random-order values of the companion's persons (from
// one person there); the numbers come in both languages' forms
export function mouselabSearchAnnotations(heroCount: number, summaries: ReadonlyArray<Record<string, unknown>>): PresenterAnnotation[] {
    const lines: PresenterAnnotation[] = []
    if (heroCount >= 1) {
        const counts = mlsLayoutCounts(summaries)
        lines.push({ id: "mlsLayouts", key: `${PRESENTER}.annotations.mouselab_search_layouts`, params: { rows: counts.rows, cols: counts.cols }, tone: "note" })
    }
    const direction = summaries.filter(mlsDirectionQualifies)
    if (direction.length >= 1) {
        const mean = (key: string) => direction.reduce((sum, summary) => sum + (summary[key] as number), 0) / direction.length
        const c2 = mean("chanceSiSmall")
        const c5 = mean("chanceSiLarge")
        lines.push({
            id: "mlsShape",
            key: `${PRESENTER}.annotations.mouselab_search_shape`,
            // one value per number: the page writes it in its own notation
            // (localisePresenterParam: "+0.50" -> "+0,50" on German pages)
            params: { c2: mlsIndexText(c2, "en"), c5: mlsIndexText(c5, "en") },
            tone: "note"
        })
    }
    return lines
}

const CAT_SMALL = { label: "2 rooms", labelKey: `${LABEL_PREFIX}.mlsCatSmall` }
const CAT_LARGE = { label: "5 rooms", labelKey: `${LABEL_PREFIX}.mlsCatLarge` }

const DETAIL_LABELS: ReadonlyArray<{ attr: MlsAttr; label: string; labelKey: string }> = [
    { attr: "R", label: "Rent", labelKey: `${LABEL_PREFIX}.mlsRent` },
    { attr: "T", label: "Travel", labelKey: `${LABEL_PREFIX}.mlsTravel` },
    { attr: "S", label: "Size", labelKey: `${LABEL_PREFIX}.mlsSize` },
    { attr: "L", label: "Light", labelKey: `${LABEL_PREFIX}.mlsLight` }
]

const EXTENT_ROWS: ReadonlyArray<{ id: MlsSearchType; label: string; labelKey: string }> = [
    { id: "e", label: "all fields opened", labelKey: `${LABEL_PREFIX}.mlsExtentAll` },
    { id: "r", label: "every room looked at, not all fields", labelKey: `${LABEL_PREFIX}.mlsExtentRooms` },
    { id: "m", label: "at least one room not looked at", labelKey: `${LABEL_PREFIX}.mlsExtentMissing` },
    { id: "n", label: "no field opened", labelKey: `${LABEL_PREFIX}.mlsExtentNone` }
]

const indexValue = () => numberValue({ signed: true, decimals: 2, axisLabelKey: "axes.mlsSearchIndex" })
const rowsOf = (summary: Record<string, unknown>) => mlsDirectionQualifies(summary) && summary.layout === "rows"
const colsOf = (summary: Record<string, unknown>) => mlsDirectionQualifies(summary) && summary.layout === "cols"
const MORE = { id: "more", title: "More search measures", titleKey: `${LABEL_PREFIX}.mlsMoreTitle` }
const SECONDS_UNIT_KEY = `${PRESENTER}.units.mlsSeconds`

export const mouselabSearchPresenter: PresenterTaskDefinition = {
    heroValue: pointsValue(0),
    qualifies: mlsQualifies,
    plot: {
        connection: "ordered",
        domain: "percent",
        value: percentValue({ decimals: 0, axisLabelKey: "axes.mlsOpenedShare" }),
        series: [
            // the same exact shares as the headline
            field("small", "depthSmall", CAT_SMALL.label, percentValue({ decimals: 1 }), CAT_SMALL.labelKey, { getValue: ifQualified(mlsSmallShare) }),
            field("large", "depthLarge", CAT_LARGE.label, percentValue({ decimals: 1 }), CAT_LARGE.labelKey, { getValue: ifQualified(mlsLargeShare) })
        ],
        showCounts: true,
        // one faint line per person (dashboard and projector, never published)
        individualPairs: true,
        // the paired panel: 5 rooms minus 2 rooms (the second series minus the
        // first), in points; it equals the headline exactly
        paired: { value: pointsValue(1) },
        xAxisLabel: { label: "Rooms per decision", labelKey: `${LABEL_PREFIX}.mlsRoomsAxis` },
        title: { label: "Fields opened per decision", labelKey: `${LABEL_PREFIX}.mlsPlotTitle` }
    },
    cards: [
        // in absolute terms more is opened with five rooms, as a share less
        field("openedSmall", "depthSmall", "Fields opened per decision with 2 rooms (of 8)", countValue({ decimals: 1, max: 8 }), `${LABEL_PREFIX}.mlsCardSmall`, {
            getValue: ifQualified((summary) => { const share = mlsSmallShare(summary); return share === null ? null : (share * 8) / 100 })
        }),
        field("openedLarge", "depthLarge", "Fields opened per decision with 5 rooms (of 20)", countValue({ decimals: 1, max: 20 }), `${LABEL_PREFIX}.mlsCardLarge`, {
            getValue: ifQualified((summary) => { const share = mlsLargeShare(summary); return share === null ? null : (share * 20) / 100 })
        }),
        field("fullSmall", "fullRoomsSmall", "Rooms with all four details opened, with 2 rooms", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.mlsFullSmall`, { getValue: ifQualified(numberOf("fullRoomsSmall")) }),
        field("fullLarge", "fullRoomsLarge", "Rooms with all four details opened, with 5 rooms", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.mlsFullLarge`, { getValue: ifQualified(numberOf("fullRoomsLarge")) }),
        field("reopen", "reopenShare", "Fields opened again (share of all openings)", percentValue({ decimals: 0 }), `${LABEL_PREFIX}.mlsReopen`, { getValue: ifQualified(numberOf("reopenShare")) })
    ],
    emptyKey: `${PRESENTER}.emptyStates.mouselab_search`,
    allExcludedKey: `${PRESENTER}.emptyStates.mouselab_search_allExcluded`,
    smallGroupNote: true,
    smallGroupLimit: MLS_SMALL_GROUP_LIMIT,
    singleObservationNote: true,
    smallGroupKey: `${PRESENTER}.smallGroupNotes.mouselab_search`,
    annotate: ({ heroCount, summaries }) => mouselabSearchAnnotations(heroCount, summaries),
    levelCounts: {
        title: "Search extent per decision",
        titleKey: `${LABEL_PREFIX}.mlsExtentTitle`,
        descriptionKey: `${PRESENTER}.levelCountsDescriptions.mouselab_search`,
        columns: [{ id: "small", ...CAT_SMALL }, { id: "large", ...CAT_LARGE }],
        // every counted run with saved decisions, choices without an opened
        // field included (the only place where those persons appear)
        rows: EXTENT_ROWS.map((row) => ({ ...row, getValues: (summary: Record<string, unknown>) => [mlsSearchTypeCounts(summary, "small")[row.id], mlsSearchTypeCounts(summary, "large")[row.id]] })),
        projectorWhenEmpty: true
    },
    supplementary: [
        {
            // the projector's companion: the persons of the headline with an index for both sizes
            id: "direction",
            title: "Search direction (Payne's search index)",
            titleKey: `${LABEL_PREFIX}.mlsDirectionTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.mouselab_search_direction`,
            qualifies: mlsDirectionQualifies,
            emptyKey: `${PRESENTER}.emptyStates.mouselab_search_direction`,
            keepEmpty: (summaries) => summaries.length > 0,
            plot: {
                connection: "ordered",
                domain: "fixed",
                range: { min: -1, max: 1 },
                value: indexValue(),
                series: [
                    field("rowsSmall", "siSmall", CAT_SMALL.label, indexValue(), CAT_SMALL.labelKey, { qualifies: rowsOf }),
                    field("rowsLarge", "siLarge", CAT_LARGE.label, indexValue(), CAT_LARGE.labelKey, { qualifies: rowsOf }),
                    field("colsSmall", "siSmall", CAT_SMALL.label, indexValue(), CAT_SMALL.labelKey, { qualifies: colsOf }),
                    field("colsLarge", "siLarge", CAT_LARGE.label, indexValue(), CAT_LARGE.labelKey, { qualifies: colsOf }),
                    // every person of the figure (chanceSi* exists exactly where si* does)
                    field("chanceSmall", "chanceSiSmall", CAT_SMALL.label, indexValue(), CAT_SMALL.labelKey),
                    field("chanceLarge", "chanceSiLarge", CAT_LARGE.label, indexValue(), CAT_LARGE.labelKey)
                ],
                groups: [
                    { id: "rows", label: "rooms as rows", labelKey: `${LABEL_PREFIX}.mlsRowsGroup`, seriesIds: ["rowsSmall", "rowsLarge"], lineStyle: "solid", marker: { shape: "circle" } },
                    { id: "cols", label: "rooms as columns", labelKey: `${LABEL_PREFIX}.mlsColsGroup`, seriesIds: ["colsSmall", "colsLarge"], lineStyle: "dashed", marker: { shape: "square", fill: "open" } },
                    { id: "chance", label: "random order", labelKey: `${LABEL_PREFIX}.mlsChanceGroup`, seriesIds: ["chanceSmall", "chanceLarge"], lineStyle: "dotted", marker: { shape: "triangle" } }
                ],
                overlay: true,
                categories: [CAT_SMALL, CAT_LARGE],
                showCounts: true
            }
        },
        {
            id: "first",
            title: "First detail opened",
            titleKey: `${LABEL_PREFIX}.mlsFirstTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.mouselab_search_first`,
            qualifies: mlsQualifies,
            disclosure: { ...MORE },
            emptyKey: `${PRESENTER}.emptyStates.mouselab_search_first`,
            keepEmpty: (summaries) => summaries.length > 0,
            plot: {
                connection: "discrete",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.mlsFirstShare" }),
                series: (["small", "large"] as const).flatMap((size) => DETAIL_LABELS.map((detail) => field(`${size}${detail.attr}`, `first${detail.attr}`, detail.label, percentValue({ decimals: 0 }), detail.labelKey, { getValue: (summary) => mlsFirstDetailShare(summary, size, detail.attr) }))),
                groups: [
                    { id: "small", ...CAT_SMALL, seriesIds: DETAIL_LABELS.map((detail) => `small${detail.attr}`) },
                    { id: "large", ...CAT_LARGE, seriesIds: DETAIL_LABELS.map((detail) => `large${detail.attr}`) }
                ],
                bars: true,
                showCounts: true,
                references: [{ id: "equal", value: 25, label: "equally often", labelKey: `${LABEL_PREFIX}.mlsEqually` }]
            }
        },
        {
            id: "time",
            title: "Time per decision",
            titleKey: `${LABEL_PREFIX}.mlsTimeTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.mouselab_search_time`,
            qualifies: mlsQualifies,
            disclosure: { ...MORE },
            plot: {
                connection: "ordered",
                domain: "zero",
                value: numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY }),
                series: [
                    field("timeSmall", "msSmall", CAT_SMALL.label, numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY }), CAT_SMALL.labelKey, { getValue: (summary) => (isFiniteNumber(summary.msSmall) ? (summary.msSmall as number) / 1000 : null) }),
                    field("timeLarge", "msLarge", CAT_LARGE.label, numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY }), CAT_LARGE.labelKey, { getValue: (summary) => (isFiniteNumber(summary.msLarge) ? (summary.msLarge as number) / 1000 : null) })
                ],
                showCounts: true
            }
        },
        {
            id: "spread",
            title: "Uneven search across the rooms",
            titleKey: `${LABEL_PREFIX}.mlsSpreadTitle`,
            descriptionKey: `${PRESENTER}.supplementaryDescriptions.mouselab_search_spread`,
            qualifies: mlsQualifies,
            disclosure: { ...MORE },
            plot: {
                connection: "ordered",
                domain: "fixed",
                range: { min: 0, max: 50 },
                value: numberValue({ decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, axisLabelKey: "axes.mlsRoomSpread" }),
                series: [
                    field("spreadSmall", "sdRoomsSmall", CAT_SMALL.label, numberValue({ decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), CAT_SMALL.labelKey),
                    field("spreadLarge", "sdRoomsLarge", CAT_LARGE.label, numberValue({ decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), CAT_LARGE.labelKey)
                ],
                showCounts: true
            }
        }
    ],
    projectorCompanion: "direction",
    // the panel "Class search map": the two boards with five rooms
    panelData: (runs) => mlsPanelData(runs) as unknown as Record<string, unknown>,
    mainResultCounts: true,
    notInMainReasons: [
        // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
        { id: "repeat", label: "task already started once on the same device", labelKey: `${LABEL_PREFIX}.mlsReasonRepeat`, matches: (summary) => summary.repeat === true },
        { id: "skipped", label: "task skipped", labelKey: `${LABEL_PREFIX}.mlsReasonSkipped`, matches: (summary) => summary.skipped === true },
        { id: "aborted", label: "ended early", labelKey: `${LABEL_PREFIX}.mlsReasonAborted`, matches: (summary) => summary.aborted === true || summary.complete !== true },
        { id: "noSearch", label: "at least one choice without an opened field", labelKey: `${LABEL_PREFIX}.mlsReasonNoSearch`, matches: (summary) => typeof summary.noSearchBoards === "number" && summary.noSearchBoards > 0 }
    ],
    methods: {
        title: "Methods and counts",
        titleKey: `${LABEL_PREFIX}.mlsMethodsTitle`,
        descriptionKey: `${PRESENTER}.methodsDescriptions.mouselab_search`,
        rows: [
            ...materialLanguageMethodRows("mouselab_search", {
                de: { id: "runsDe", label: `Runs with the German material (${MLS_MATERIAL_VERSIONS.de})`, labelKey: `${LABEL_PREFIX}.mlsRunsDe`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.language === "de") }) },
                en: { id: "runsEn", label: `Runs with the English material (${MLS_MATERIAL_VERSIONS.en})`, labelKey: `${LABEL_PREFIX}.mlsRunsEn`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.language === "en") }) }
            }),
            { id: "layoutRows", label: "Rooms as rows (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsLayoutRows`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.layout === "rows") }) },
            { id: "layoutCols", label: "Rooms as columns (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsLayoutCols`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.layout === "cols") }) },
            { id: "orderSLLS", label: "Order 2 – 5 – 5 – 2 rooms (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsOrderSLLS`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.order === "SLLS") }) },
            { id: "orderLSSL", label: "Order 5 – 2 – 2 – 5 rooms (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsOrderLSSL`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.order === "LSSL") }) },
            { id: "complete", label: "Complete runs (four saved choices)", labelKey: `${LABEL_PREFIX}.mlsComplete`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.complete === true) }) },
            { id: "skipped", label: "Task skipped", labelKey: `${LABEL_PREFIX}.mlsSkipped`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.skipped === true) }) },
            { id: "aborted", label: "Ended early", labelKey: `${LABEL_PREFIX}.mlsAborted`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.aborted === true) }) },
            { id: "noSearchBoards", label: "Choices without an opened field (decisions)", labelKey: `${LABEL_PREFIX}.mlsNoSearchBoards`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), (summary) => (isFiniteNumber(summary.noSearchBoards) ? (summary.noSearchBoards as number) : 0)) }) },
            { id: "noSearchPersons", label: "Persons with at least one choice without an opened field (not in the main value)", labelKey: `${LABEL_PREFIX}.mlsNoSearchPersons`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => isFiniteNumber(summary.noSearchBoards) && (summary.noSearchBoards as number) > 0) }) },
            { id: "noSiSmall", label: "Without a search index with 2 rooms (fewer than 3 room or feature steps; persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsNoSiSmall`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => !isFiniteNumber(summary.siSmall)) }) },
            { id: "noSiLarge", label: "Without a search index with 5 rooms (fewer than 3 room or feature steps; persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsNoSiLarge`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => !isFiniteNumber(summary.siLarge)) }) },
            { id: "directionOut", label: "Persons in the main value without a search index for at least one size (not in the figure ‘Search direction’)", labelKey: `${LABEL_PREFIX}.mlsDirectionOut`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => !mlsDirectionQualifies(summary)) }) },
            { id: "truncated", label: `Decisions with more than ${MLS_STRUCTURE.TOKEN_CAP} openings (shortened in the CSV)`, labelKey: `${LABEL_PREFIX}.mlsTruncated`, value: countValue(), compute: (runs) => ({ amount: sumOf(firstRuns(runs), mlsTruncatedCount) }) },
            { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: `${LABEL_PREFIX}.mlsRepeats`, value: countValue(), compute: (runs) => ({ amount: countOf([...runs.counted, ...runs.excluded], (summary) => summary.repeat === true) }) },
            { id: "deviceSeen", label: "Runs on devices that had shown the rooms before (descriptive only)", labelKey: `${LABEL_PREFIX}.mlsDeviceSeen`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => summary.deviceSeenBefore === true) }) },
            { id: "inputMouse", label: "Input mostly mouse (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsInputMouse`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.inputMethod === "mouse") }) },
            { id: "inputTouch", label: "Input mostly touch (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsInputTouch`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.inputMethod === "touch") }) },
            { id: "inputPen", label: "Input mostly pen (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsInputPen`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.inputMethod === "pen") }) },
            { id: "inputKey", label: "Input mostly keyboard (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsInputKey`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.inputMethod === "key") }) },
            { id: "inputMixed", label: "Input mixed (persons in the main value)", labelKey: `${LABEL_PREFIX}.mlsInputMixed`, value: countValue(), compute: (runs) => ({ amount: countOf(headlinePersons(runs), (summary) => summary.inputMethod === "mixed") }) },
            { id: "msSmall", label: "Time per decision with 2 rooms, median of the persons", labelKey: `${LABEL_PREFIX}.mlsMsSmall`, value: numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY }), compute: (runs) => medianOf(headlinePersons(runs), (summary) => (isFiniteNumber(summary.msSmall) ? (summary.msSmall as number) / 1000 : null)) },
            { id: "msLarge", label: "Time per decision with 5 rooms, median of the persons", labelKey: `${LABEL_PREFIX}.mlsMsLarge`, value: numberValue({ decimals: 1, unitLabel: "s", unitLabelKey: SECONDS_UNIT_KEY }), compute: (runs) => medianOf(headlinePersons(runs), (summary) => (isFiniteNumber(summary.msLarge) ? (summary.msLarge as number) / 1000 : null)) },
            { id: "openMs", label: "Duration of an opening, median of the persons", labelKey: `${LABEL_PREFIX}.mlsOpenMs`, value: msValue({ decimals: 0, grouping: true }), compute: (runs) => medianOf(headlinePersons(runs), numberOf("openMsMedian")) },
            {
                id: "firstTopLeft",
                label: "First opening in the top-left field (share of decisions)",
                labelKey: `${LABEL_PREFIX}.mlsFirstTopLeft`,
                value: percentValue({ decimals: 0 }),
                compute: (runs) => {
                    const totals = headlinePersons(runs).map(mlsTopLeftCounts).reduce((sum, entry) => ({ hits: sum.hits + entry.hits, decisions: sum.decisions + entry.decisions }), { hits: 0, decisions: 0 })
                    return totals.decisions > 0 ? { amount: (100 * totals.hits) / totals.decisions, count: totals.decisions } : { amount: null }
                }
            },
            { id: "hidden", label: "Runs with a hidden page during a decision (descriptive only)", labelKey: `${LABEL_PREFIX}.mlsHidden`, value: countValue(), compute: (runs) => ({ amount: countOf(firstRuns(runs), (summary) => isFiniteNumber(summary.hiddenMs) && (summary.hiddenMs as number) > 0) }) }
        ],
        warnings: [
            {
                id: "mixedLanguages",
                key: `${PRESENTER}.methodsWarnings.mouselab_search_mixedLanguages`,
                when: (runs) => countOf(firstRuns(runs), (summary) => summary.language === "de") > 0 && countOf(firstRuns(runs), (summary) => summary.language === "en") > 0
            }
        ]
    }
}
