import { AFP_MATERIAL_VERSION, CCR_THRESHOLDS, DRM_THEMES, FSJ_MATERIAL_VERSION, GABOR_STRUCTURE, GABOR_THRESHOLDS, getTaskHeadline, getTaskMetadata, IAT_MATERIAL_VERSION, POSNER_CUE_TYPE, posnerCueTypeOf, SP_FILLER, SPR_DEFAULT_CONFIG, SPR_THRESHOLDS, TE_THRESHOLDS, validateSerialPositionConfig, validateSperlingConfig, type SperlingSettings, type TaskDefinition } from "./taskMetadata"
import { ANCHORING_FACTS, ANCHORING_ITEM_IDS, ANCHORING_ITEM_ORDERS } from "./anchoringMaterials"
import { binsOf, toLargerLoad, type CcrLargerLoad } from "./colorReportLogic"
import { bracketingGap, gaborCorrectRtByLevel, hasEnoughAtSomeLevel, parsePipe } from "./gaborLogic"
import { teItemId, teItemValues, teMaterialOfSummary } from "./truthEffectLogic"
import { drmLanguagesOf, drmThemeRowId, drmThemeValues, hasDrmComparison, hasDrmRate } from "./drmLogic"
import { rotationErrorsByAngle } from "./mentalRotationLogic"
import { DRM_MATERIAL_SPEC } from "./drmMaterials"
import { materialLangTag } from "./material/resolve"
import { materialLanguageMethodRows } from "./material/presenterRows"
import { materialVersionMethods } from "./material/versionRows"
import { directionCounts, hasSperlingAdvantage, isDefaultSperlingSettings, meanEmptySlotPct, sperlingSettingsOf, sprParsePipe } from "./sperlingLogic"
import { TE_LANGUAGES, TE_MATERIALS, TE_STATEMENTS, teLangTag } from "./truthEffectMaterials"
import { hasTiRtComparison, tiCriterionLevel, tiInGroup, tiTestValue } from "./transitiveInferenceLogic"
import { computePairedStats, type PairedStats } from "../pairedStats"
import { DEFAULT_MARKER, LINE_STYLES, MARKER_FILLS, MARKER_SHAPES, resolveMarker, resolveOverlayGroupStyles, sameMarker } from "../presenterOverlay"
import { buildScatterSnapshot, scatterSample } from "../presenterScatter"
import { tQuantile975 } from "./statUtils"
import { localiseDecimal, ltrNumber, numberTag } from "../locale"
// v0.17.0: the value and field helpers live in presenterKit.ts, shared with
// the task presenter modules (<camel>Presenter.ts), which import their types
// from this file and their values from presenterKit.ts
import { computeMean, computeMedianOf, countValue, DESIGN_PREFIX, field, getNumericValue, isFiniteNumber, LABEL_PREFIX, msValue, numberValue, percentValue, POINTS_UNIT_KEY, scalePointsValue, SMALL_GROUP_LIMIT, SMALL_SAMPLE_LIMIT } from "./presenterKit"
// >>> b3:21
import { falseConsensusPresenter } from "./falseConsensusPresenter"
// <<< b3:21
// >>> b3:22a
import { allaisChoicesPresenter } from "./allaisChoicesPresenter"
// <<< b3:22a
// >>> b3:22b
import { repeatedPairChoicesPresenter } from "./repeatedPairChoicesPresenter"
// <<< b3:22b
// >>> b3:23
import { mereExposurePresenter } from "./mereExposurePresenter"
// <<< b3:23
// >>> b3:24
import { easeOfRetrievalPresenter } from "./easeOfRetrievalPresenter"
// <<< b3:24
// >>> b3:25
import { visualMaskingPresenter } from "./visualMaskingPresenter"
// <<< b3:25
// >>> b3:26
import { lineBisectionPresenter } from "./lineBisectionPresenter"
// <<< b3:26
// >>> b3:27
import { weatherPredictionPresenter } from "./weatherPredictionPresenter"
// <<< b3:27
// >>> b3:28
import { evaluativeConditioningPresenter } from "./evaluativeConditioningPresenter"
// <<< b3:28
// >>> b3:29
import { schemaSceneMemoryPresenter } from "./schemaSceneMemoryPresenter"
// <<< b3:29
// >>> b3:30
import { endowmentHypotheticalPresenter } from "./endowmentHypotheticalPresenter"
// <<< b3:30
// >>> b4:31
import { cancellationTaskPresenter } from "./cancellationTaskPresenter"
// <<< b4:31
// >>> b4:32
import { emotionalStroopPresenter } from "./emotionalStroopPresenter"
// <<< b4:32
// >>> b4:33
import { emotionalAttentionalBlinkPresenter } from "./emotionalAttentionalBlinkPresenter"
// <<< b4:33
// >>> b4:34
import { valenceContingencyPresenter } from "./valenceContingencyPresenter"
// <<< b4:34
// >>> b4:35
import { classicalExpectancyPresenter } from "./classicalExpectancyPresenter"
// <<< b4:35
// >>> b4:36
import { operantFixedSchedulesPresenter } from "./operantFixedSchedulesPresenter"
// <<< b4:36
// >>> b4:37
import { approachAvoidanceZoomPresenter } from "./approachAvoidanceZoomPresenter"
// <<< b4:37
// >>> b4:38
import { emotionalWordMemoryPresenter } from "./emotionalWordMemoryPresenter"
// <<< b4:38
// >>> b4:39
import { emotionalDotProbePresenter } from "./emotionalDotProbePresenter"
// <<< b4:39
// >>> b4:40
import { emotionalFaceSearchPresenter } from "./emotionalFaceSearchPresenter"
// <<< b4:40
// >>> b4:41
import { fourDeckLearningPresenter } from "./fourDeckLearningPresenter"
// <<< b4:41
// >>> b4:42
import { discriminationGeneralizationPresenter } from "./discriminationGeneralizationPresenter"
// <<< b4:42
// >>> b5:43
import { pairedAssociateInterferencePresenter } from "./pairedAssociateInterferencePresenter"
// <<< b5:43
// >>> b5:44
import { retrievalInducedForgettingPresenter } from "./retrievalInducedForgettingPresenter"
// <<< b5:44
// >>> b5:45
import { wasonSelectionPresenter } from "./wasonSelectionPresenter"
// <<< b5:45
// >>> b5:46
import { psychologicalRefractoryPeriodPresenter } from "./psychologicalRefractoryPeriodPresenter"
// <<< b5:46
// >>> b5:47
import { habituationSensitisationPresenter } from "./habituationSensitisationPresenter"
// <<< b5:47
// >>> b6:48
import { riskyLotteriesPresenter } from "./riskyLotteriesPresenter"
// <<< b6:48
// >>> b6:49
import { mouselabSearchPresenter } from "./mouselabSearchPresenter"
// <<< b6:49
// >>> b6:50
import { oddballPresenter } from "./oddballPresenter"
// <<< b6:50
// >>> b6:51
import { responsePrimingPresenter } from "./responsePrimingPresenter"
// <<< b6:51
// >>> b6:52
import { priorEntryPresenter } from "./priorEntryPresenter"
// <<< b6:52
// >>> b6:53
import { countingBouncesPresenter } from "./countingBouncesPresenter"
// <<< b6:53
// >>> b6:54
import { changeBlindnessPresenter } from "./changeBlindnessPresenter"
// <<< b6:54
// >>> b6:55
import { snarcPresenter } from "./snarcPresenter"
// <<< b6:55
import { visualForagingPresenter } from "./visualForagingPresenter"

// moved to presenterKit.ts (v0.17.0); re-exported for the existing importers
export { DESIGN_PREFIX, SMALL_GROUP_LIMIT, SMALL_SAMPLE_LIMIT }

export interface PresenterMetric {
    mean: number
    ciLow: number
    ciHigh: number
    count: number
}

export type PresenterValueFormat = "ms" | "percent" | "count" | "number"
export type PresenterPlotConnection = "ordered" | "discrete"
// "fixed" (v0.16.2): the plot's own range (InstructorPresenterPlot.range),
// the same for every class and both device groups (the colour report's
// 0 to 180 degrees). "scale" (v0.16.4): the steps of a rating scale (the
// truth ratings 1 to 6): the range with a tick at every step, and every
// interval of the plot clamped to it
export type PresenterPlotDomain = "tight" | "zero" | "percent" | "fixed" | "scale"

export interface PresenterValueSpec {
    format: PresenterValueFormat
    signed?: boolean
    // fixed number of decimals. Counts show whole numbers unless this is set
    // (opt-in); on a count plot's value spec it also sets the tick precision.
    decimals?: number
    unitLabel?: string
    unitLabelKey?: string
    // a count's largest possible value (five decisions): the interval stops there
    max?: number
    // v0.16.7: the possible range of a signed value (DRM: a difference of
    // two shares, -100 to +100 points): its interval stops there; other
    // signed values keep their interval
    bounds?: { min: number; max: number }
    // the plot's axis title when the format's own title does not fit (a
    // recall curve is not an accuracy): a key under the presenter's "axes"
    axisLabelKey?: string
    // thousands separators in the language of the page (large estimates)
    grouping?: boolean
    // v0.17.6 (opt-in, signed values): no sign on a value that rounds to
    // zero at the shown decimals, so a class mean of -0.03 reads "0.0" like
    // a task's own "at zero (to one decimal)" sentence (line bisection).
    // v0.17.11: the default for every value (signed or not) and every
    // interval bound; the field is kept for the specs that set it and has
    // no effect of its own any more
    unsignedZero?: boolean
}

export interface InstructorPresenterItem {
    id: string
    label: string
    labelKey?: string
    metric: PresenterMetric | null
    value: PresenterValueSpec
    // v0.16.7: a series of exactly one person's value in a figure whose
    // other series are class means (DRM: the theme-word bars of the one
    // person with a complete comparison beside the hit and false-alarm
    // means): a "single observation" line stands under its "n = 1"
    singleObservation?: boolean
    // v0.18.0 (Lane P): the series' own mean marker, resolved ("trained" is
    // the open square); absent = the default filled circle (in an overlay:
    // its group's marker)
    marker?: PresenterMarker
}

// v0.18.0 (Lane P): the line of an overlay group and the mean markers
export type PresenterLineStyle = "solid" | "dashed" | "dotted"
export type PresenterMarkerShape = "circle" | "square" | "triangle"
// fill default "filled"; "open" = the card colour inside a primary stroke
export interface PresenterMarker { shape: PresenterMarkerShape; fill?: "filled" | "open" }
// the label of a category slot of an overlay figure
export interface PresenterPlotCategory { label: string; labelKey?: string }
// a labelled background band over category slots (0-based, inclusive)
export interface PresenterPlotBand { id: string; fromIndex: number; toIndex: number; label: string; labelKey?: string }

export interface InstructorPresenterPlot {
    connection: PresenterPlotConnection
    domain: PresenterPlotDomain
    series: InstructorPresenterItem[]
    value: PresenterValueSpec
    // "n = k" under every series, also when the counts agree (the groups
    // of a between-subjects session are different students)
    showCounts?: boolean
    // v0.16.1: the series grouped by measure on one axis (expected and
    // actual recall, each small and large print): a label under every
    // group, an ordered plot connects the series within each group only
    groups?: PresenterPlotGroup[]
    // v0.16.2: the value range of a "fixed" domain
    range?: { min: number; max: number }
    // v0.16.2: every person's two values of a two-series plot (the
    // colour report's mean error at 2 and at 6 colours), drawn as faint
    // lines under the class means on the dashboard and the projector.
    // Values of single persons: never published (stripPresenterIndividuals)
    // and never sent to students.
    // v0.17.0 (individualLines): one row per person with an entry for every
    // series, in the order of the series; null only in a plot group (without
    // groups: the whole plot) the person has no complete values for, so a
    // drawn group is always null-free. Rows of individualPairs stay two
    // finite numbers
    individuals?: Array<Array<number | null>>
    // v0.16.2: the series hold one person's values (a task that marks a
    // single observation, with exactly one evaluable person): the figure
    // is titled and described as that person's line, not as class means
    singleObservation?: boolean
    // v0.16.5: labelled horizontal lines at fixed values (the Gabor
    // patches: the chance level at 50 % and the orientation value 75 %),
    // and a title under the categories (the x-axis); drawn wherever the
    // figure is (dashboard, projector, device groups, compare page)
    references?: PresenterPlotReference[]
    xAxisLabel?: string
    // v0.16.6: the class means as bars from 0 under the point and its
    // interval (the AMP's three shares of pleasant judgements)
    bars?: true
    xAxisLabelKey?: string
    // v0.17.7 (weather prediction): the figure's own title instead of the
    // generic "Condition means with 95% CI" (an explicit title prop wins)
    title?: string
    titleKey?: string
    // v0.21.0: the task's line under the main figure on the dashboard (a
    // full message key), in place of the generic one
    descriptionKey?: string
    // v0.18.0 (Lane P), only for plots that ask for them: the groups share
    // the category slots (the i-th series of every group at slot i; each
    // group a line in its style with a legend entry); an overlay snapshot
    // always carries its categories and every group its resolved lineStyle
    // and marker
    overlay?: true
    categories?: PresenterPlotCategory[]
    // labelled background bands over the slots (an overlay, or a plot
    // without groups: one slot per series)
    bands?: PresenterPlotBand[]
    // the legend entry of the special marker of some series (42's trained
    // endpoints), resolved
    markerLegend?: { label: string; labelKey?: string; marker: PresenterMarker }
}

// v0.16.5: a labelled horizontal line of a figure, in the plot's unit
export interface PresenterPlotReference {
    id: string
    value: number
    label: string
    labelKey?: string
}

// v0.16.5: a sentence the task computes from a built snapshot (the
// combined class and every device group alike): a full message key with
// its parameters; caution: the amber look of the small-group lines
export interface PresenterAnnotation {
    id: string
    key: string
    params?: Record<string, string | number>
    tone?: "caution" | "note"
}

// v0.16.5: class totals per category of the figure (the Gabor patches:
// valid answers, timeouts and technical failures per contrast level), over
// the participations the snapshot counts, with the people behind the figure
export interface PresenterLevelCounts {
    title: string
    titleKey?: string
    // the line under the table, with {evaluable} and {participations} (a full key)
    descriptionKey?: string
    columns: Array<{ id: string; label: string; labelKey?: string }>
    rows: Array<{ id: string; label: string; labelKey?: string; totals: number[] }>
    // a row's totals as a share of the sum of other rows per category, in
    // the value's unit (the Gabor patches: the omissions per trial and
    // level, percent); null where the sum is 0
    shares?: Array<{ id: string; label: string; labelKey?: string; value: PresenterValueSpec; values: Array<number | null> }>
    // the counted participations and those behind the figure (the hero's count)
    participations: number
    evaluable: number
    // v0.17.0, only for tables that ask for it: a cross table of two answers
    // (rows x columns): the titles of both axes, the grand total of all cells
    // and every cell as a percent of it (cellShares[row][column], one
    // decimal); null only while the total is 0, so 0 % is a real share
    crossTable?: PresenterLevelCountsCrossTable
    // v0.17.2, only for tables that ask for it: the projector shows the
    // table in the empty state too, as the dashboard does
    projectorWhenEmpty?: true
}

export interface PresenterLevelCountsCrossTable {
    rowTitle: string
    rowTitleKey?: string
    columnTitle: string
    columnTitleKey?: string
    total: number
    cellShares: Array<Array<number | null>>
}

// A profile over fixed bins (v0.16.2, the colour report's errors in six
// 30-degree bins per load): per bin and series the class mean of the
// personal shares with its interval, over the same people as the main
// figure, plus each series' denominator (the answers behind the shares)
export interface PresenterProfile {
    id: string
    title: string
    titleKey?: string
    // the line under the title, with {count} (a full message key)
    descriptionKey?: string
    bins: Array<{ id: string; label: string; labelKey?: string }>
    value: PresenterValueSpec
    series: Array<{ id: string; label: string; labelKey?: string; metrics: Array<PresenterMetric | null>; denominator: number | null }>
    // the people behind the values
    count: number
}

export interface PresenterPlotGroup {
    id: string
    label: string
    labelKey?: string
    // the plot's series of this group, in order
    seriesIds: string[]
    // v0.18.0 (Lane P), honoured only in an overlay plot: the group's line
    // and mean marker (default: by the group's index, OVERLAY_GROUP_STYLES)
    lineStyle?: PresenterLineStyle
    marker?: PresenterMarker
}

// One of the within-person differences a task shows with equal weight
// (v0.16.1, "two paired measures"): the class mean of the personal
// differences of the same people, with the paired t-interval
export interface PresenterPairedMeasure {
    id: string
    label: string
    labelKey?: string
    value: PresenterValueSpec
    metric: PresenterMetric | null
}

// a further figure over another set of the session's runs, with its own n
// (the recall of all technically complete runs)
export interface PresenterSupplementaryPlot {
    id: string
    title: string
    titleKey?: string
    // the line under the title, with {count}: what the set is (a full key)
    descriptionKey?: string
    count: number
    plot: InstructorPresenterPlot
    // v0.16.9: figures with the same disclosure stand together behind one
    // "show more" (transitive inference: the group without the criterion)
    disclosure?: { id: string; title: string; titleKey?: string }
    // v0.16.9: the figure's own text while nobody is in it (a full key)
    emptyKey?: string
    // v0.16.9: the class mean of a personal difference of the figure's
    // people with its t-interval, as a line under the figure (the time
    // comparison: distance 2 minus distance 3)
    difference?: { label: string; labelKey?: string; value: PresenterValueSpec; metric: PresenterMetric | null }
    // v0.16.9: the persons with a value per group of the figure's series
    // (plot.groups), so a device column applies its minimum to every group
    // (deviceColumnFigure)
    groupCounts?: Array<{ id: string; count: number }>
    // v0.16.9: a line under the figure that names its short series labels in
    // full (a full key), on the dashboard and on the projector
    legendKey?: string
}

// v0.18.0 (Batch 4 foundation, Lane Q1, entry 39): two values of the same
// persons against each other, one dot per person (PairScatter.tsx): D in
// block 1 against D in block 2, base RT block 1 against block 2. The points
// are sorted by x, then y (no arrival order); above MAX_SCATTER_POINTS an
// evenly spaced sample (sampled). count: every person with both values; the
// sign counts over all of them (x·y > 0, x·y < 0, x = 0 or y = 0); no
// correlation coefficient. Below minForPlot persons an anonymous pair table
// (belowMinKey: its caption, a full key with {count} and {min}); emptyKey
// only while nobody has both values. Single persons' values: never
// published (stripPresenterIndividuals), never in a device group
// (withoutCombinedOnlyParts), never sent to students
export interface PresenterScatter {
    id: string
    title: string
    titleKey?: string
    // the line under the title, with {count} (a full key)
    descriptionKey?: string
    xLabel: string
    xLabelKey?: string
    yLabel: string
    yLabelKey?: string
    // both axes (equal axes share one unit)
    value: PresenterValueSpec
    // one shared range for x and y
    equalAxes?: true
    // both zero lines; with equalAxes the shared range is symmetric around 0
    zeroLines?: true
    // the dashed line y = x
    diagonal?: true
    minForPlot: number
    points: Array<[number, number]>
    sampled?: true
    count: number
    sameSign: number
    changedSign: number
    zero: number
    belowMinKey?: string
    emptyKey?: string
    // the dashboard's grouping (with the further figures of the same id)
    disclosure?: { id: string; title: string; titleKey?: string }
}

// v0.18.0 (Lane Q1): a task's scatter (PresenterTaskDefinition.scatters),
// built by buildScatterSnapshot (presenterScatter.ts) over the counted runs
export interface PresenterScatterDefinition {
    id: string
    title: string
    titleKey?: string
    // the line under the title, with {count} (a full key)
    descriptionKey?: string
    // over the counted runs
    qualifies?: (summary: Record<string, unknown>) => boolean
    // the axis titles name the values; the unit of `value` is added to them
    x: { label: string; labelKey?: string; getValue: (summary: Record<string, unknown>) => number | null }
    y: { label: string; labelKey?: string; getValue: (summary: Record<string, unknown>) => number | null }
    // both axes (equal axes share one unit)
    value: PresenterValueSpec
    // one shared range for x and y
    equalAxes?: true
    // both zero lines; with equalAxes the shared range is symmetric around 0
    zeroLines?: true
    // the dashed line y = x
    diagonal?: true
    // default 10: below it (1 … minForPlot − 1 persons) an anonymous pair table
    minForPlot?: number
    // the table's caption (a full key with {count} and {min}); default presenter.scatter.belowMin
    belowMinKey?: string
    // the text while nobody has both values (a full key; default
    // presenter.scatter.empty); a scatter without people is kept only while
    // keepEmpty holds for the counted runs
    emptyKey?: string
    keepEmpty?: (summaries: Array<Record<string, unknown>>) => boolean
    // the dashboard's grouping only: joins the further figures' disclosure
    // of the same id, else a disclosure of its own
    disclosure?: { id: string; title: string; titleKey?: string }
}

// Descriptive subgroups (v0.16.9, transitive inference): groups the
// students formed themselves (the learning criterion reached or not), never
// a random condition: per group every person's value as a dot, the equally
// weighted mean with its t-interval and a reference line; no difference
// between the groups, no randomisation note. Optionally the share of one
// group among everyone with a group (Wilson) and counts beside the figure
export interface PresenterSubgroupLevelData {
    id: string
    label: string
    labelKey?: string
    metric: PresenterMetric | null
    // every value, or above the cap an evenly spaced sample of the sorted
    // values; single persons' values: never published
    values: number[]
    sampled?: true
    // the persons of the group, and those of them without a value for the figure
    persons: number
    withoutValue: number
    // one to four values: the small-group line
    smallGroup: boolean
    // the group's own sentence while nobody is in it (a full message key)
    emptyKey?: string
}

export interface PresenterSubgroups {
    title: string
    titleKey?: string
    // the line under the title (a full message key)
    descriptionKey?: string
    // the projector's short line under the figure (a full message key)
    captionKey?: string
    value: PresenterValueSpec
    reference?: PresenterPlotReference
    levels: PresenterSubgroupLevelData[]
    // the small-group line in the task's own words (a full message key)
    smallGroupKey?: string
    share?: { levelId: string; label: string; labelKey?: string; metric: PresenterMetric | null; count: number; of: number }
    counts?: Array<{ id: string; label: string; labelKey?: string; count: number }>
}

// v0.17.0 (Lane G2): per-item descriptive subgroup sets (entry 21, false
// consensus: every item groups the persons by their own answer on that
// item; nothing is pooled across the items). Each set is a block of
// descriptive subgroups (PresenterSubgroups, without the static reference
// line and the share line) with, only where the task asks for them: the
// difference of two level means (Welch's 95 % interval when both levels have
// at least two values, else the point only; null while a level has no
// value; 0 is a valid difference), the share of one level among the
// persons with a level (Wilson) drawn as the dashed reference line, the
// set's own sentences while no level or only one level has a value, and the
// means as bars from 0. Single values (levels[].values): never published
export interface PresenterSubgroupSetDifference {
    label: string
    labelKey?: string
    value: PresenterValueSpec
    // the minuend level's mean minus the subtrahend level's
    minuend: string
    subtrahend: string
    estimate: number | null
    // Welch's interval, null unless both levels have at least two values
    ciLow: number | null
    ciHigh: number | null
}

export interface PresenterSubgroupSetShareReference {
    levelId: string
    label: string
    labelKey?: string
    // the share in percent with its Wilson interval, null while nobody has a level
    metric: PresenterMetric | null
    // the persons of the level, and all persons with a level
    count: number
    of: number
}

export interface PresenterSubgroupSet extends PresenterSubgroups {
    id: string
    difference?: PresenterSubgroupSetDifference
    shareReference?: PresenterSubgroupSetShareReference
    // the set's text while no level has a value, and while some level has
    // none but another has (full message keys); kept in the snapshot
    // whenever the task defines them, the views decide when they apply
    emptyKey?: string
    missingLevelKey?: string
    // the level means as bars from 0
    bars?: true
    // the students' class card: the line under the item while one of its
    // values is held back by the participant floor (a full message key)
    classWaitingKey?: string
}

// finished runs that are not in the main result, by the task's reasons
export interface PresenterNotInMainReason {
    id: string
    label: string
    labelKey?: string
    count: number
}

export interface InstructorPresenterSnapshot {
    kind: "generic"
    copyKey: string
    participantCount: number
    hero: InstructorPresenterItem
    plot: InstructorPresenterPlot | null
    cards: InstructorPresenterItem[]
    // v0.16.0, only for tasks that ask for them (PresenterTaskDefinition):
    // the task's own text while nobody has a hero value yet (a full message
    // key; the result area then shows only this text)
    emptyKey?: string
    // one to four values behind the hero: "Very small groups – ..."
    smallGroup?: boolean
    // finished participations, those with a hero value, and the others
    // ("not in the main result"), each counted once; reasons (v0.16.1):
    // the task's own breakdown of the others (too few judgements,
    // interrupted, repeated), each run under its first reason
    mainResult?: { finished: number; valid: number; notInMain: number; reasons?: PresenterNotInMainReason[]; hideZeroReasons?: true }
    // v0.16.1, only for tasks that ask for them: two differences of the
    // same people shown with equal weight in place of the single hero
    // number (the hero stays the headline for rankings and the histogram).
    // v0.16.4: each measure can have its own people (showCounts: "n = k"
    // under every measure), the first can lead ("first": the headline large,
    // the second under it), and the dashboard's dot plot of the personal
    // differences can use a finer step than 10 (dotStep: scale points)
    // v0.18.0 (Lane Q3): followLayout "stack" (only when the task sets it):
    // every follow measure in one column beside the lead on the projector
    pairedMeasures?: { title: string; titleKey?: string; measures: PresenterPairedMeasure[]; emphasis?: "first"; showCounts?: true; dotStep?: number; followLayout?: "stack" }
    supplementary?: PresenterSupplementaryPlot[]
    // the task's own wording of the small-group line (a full message key)
    smallGroupKey?: string
    // v0.16.2, only for tasks that ask for them: exactly one hero value
    // ("single observation" in place of an interval and of a class mean),
    // a conditional sentence under the hero (a full message key), and a
    // profile over fixed bins
    singleObservation?: boolean
    heroNoteKey?: string
    profile?: PresenterProfile
    // v0.16.3, only for tasks that ask for them: every hero value as an
    // anonymised dot in one column with a reference line (the IAT's
    // personal D values with the zero line), on the dashboard and the
    // projector. Values of single persons: never published
    // (stripPresenterIndividuals) and never sent to students
    heroDots?: PresenterHeroDots
    // v0.16.3: every received run counted once (those left out by the
    // quality rule included): the complete runs, those with a hero value,
    // and per reason the runs it applies to; one run may have several
    // reasons, so the reasons do not add up to the runs without a value
    reasonCounts?: PresenterReasonCounts
    // v0.16.4, only for tasks that ask for them: the methods block (class
    // sums and counts, derived values and warnings; dashboard only) and the
    // overview per item (class means per column with n; the dashboard shows
    // it only after the reveal, never the projector). Never published
    methods?: PresenterMethods
    itemOverview?: PresenterItemOverview
    // v0.16.5, only for tasks that ask for them: the task's sentences for
    // this snapshot (under the hero on the dashboard, the projector and in
    // each device group), and the class totals per category under the
    // figure (dashboard and projector)
    annotations?: PresenterAnnotation[]
    levelCounts?: PresenterLevelCounts
    // v0.16.6, only for tasks that ask for it: a note shown once the results
    // are revealed (a full message key): on the dashboard as the second
    // paragraph of the teaching note, on the projector under the figure, on
    // the student's result page in the task's own view (the AMP's note on
    // the grey square)
    afterRevealNoteKey?: string
    // v0.16.7, only for tasks that ask for it: the two-column breakdown per
    // item (DRM: every theme word when its theme was studied and when not),
    // on the dashboard, in each device group and on the projector after the
    // reveal; never published
    itemBreakdown?: PresenterItemBreakdown
    // v0.16.9, only for tasks that ask for them: descriptive subgroups in
    // place of the hero box (dashboard, device groups, projector after the
    // reveal, the students' class card); the persons' values never published
    subgroups?: PresenterSubgroups
    // v0.17.0 (Lane G2), only for tasks that ask for them: per-item
    // descriptive subgroup sets in place of the hero box (dashboard grid,
    // device columns, a 2 x 2 grid on the projector after the reveal, one
    // outcome per set on the students' class card)
    subgroupSets?: PresenterSubgroupSet[]
    // v0.17.0, only for tasks that ask for it (projectorCompanion): the id of
    // the further figure (supplementary, without a disclosure) the projector's
    // standard layout shows in a second row under the main figure; set only
    // while that figure is in the snapshot (people in it, or kept empty).
    // v0.18.0 (Lane Q1): or of a scatter (scatters), with or without a
    // disclosure
    projectorCompanionId?: string
    // v0.21.0, only for tasks that ask for it (projectorCompanionLayout):
    // the companion figure beside the main figure on a wide projector
    // (projectorCompanionPlacement in projectorLayout.ts)
    projectorCompanionLayout?: "beside"
    // v0.21.0, with the layout and only for tasks that ask for it: on a
    // lower screen the main figure alone instead of the companion under it
    projectorCompanionNarrow?: "alone"
    // v0.18.0 (Lane Q2), only for tasks that ask for it (panelData): the
    // class data of the task's own panel (ProjectorPanel), a JSON object of
    // at most PANEL_DATA_MAX_CHARS characters; the projector's panel and,
    // with ProjectorPanel.dashboard, the dashboard's disclosure. Combined
    // view only: never published, never in a device group, never on the
    // students' class card
    panelData?: Record<string, unknown>
    // v0.18.0 (Lane Q1), only for tasks that ask for them: paired values of
    // the same persons as a scatter (PresenterScatter); combined view only,
    // never published
    scatters?: PresenterScatter[]
}

// A two-column breakdown per item (v0.16.7, DRM's theme words): per row and
// column the share of the value 100 among the people's 0/100 values with a
// Wilson interval and n (PresenterMetric.count); the row-balanced value, the
// mean over the rows of the first column minus the second, only when every
// cell has at least one value (else missingKey says why); imbalanced: the
// cells rest on different numbers of values (drop-outs, an incomplete block
// of the assignment), with the task's notice
export interface PresenterItemBreakdown {
    title: string
    titleKey?: string
    // the line under the title, with {count} (a full message key)
    descriptionKey?: string
    rowHeader: string
    rowHeaderKey?: string
    columns: Array<{ id: string; label: string; labelKey?: string }>
    // the first column minus the second per row, in the balanced value's unit
    difference?: { label: string; labelKey?: string }
    value: PresenterValueSpec
    rows: Array<{ id: string; label: string; lang?: string; cells: Array<PresenterMetric | null> }>
    balanced: { label: string; labelKey?: string; value: PresenterValueSpec; amount: number | null; missingKey?: string }
    imbalanced: boolean
    imbalanceKey?: string
    // the people behind the breakdown
    count: number
}

// One line of a methods block (v0.16.4): a class sum, a count or a derived
// mean; count: the people behind a mean; missingKey: why there is none (a
// full message key)
export interface PresenterMethodsRow {
    id: string
    label: string
    labelKey?: string
    // Batch 11: the parameters of the label's message ({version}); only rows that set them carry them
    labelValues?: Readonly<Record<string, string>>
    value: PresenterValueSpec
    amount: number | null
    count?: number
    missingKey?: string
}

export interface PresenterMethods {
    title: string
    titleKey?: string
    // the line under the title (a full message key)
    descriptionKey?: string
    rows: PresenterMethodsRow[]
    // the warnings that hold for this class (full message keys); v0.21.0:
    // tone "note" for a remark that is no warning (a neutral look), else
    // the amber warning as before
    warnings: Array<{ id: string; key: string; tone?: "note" }>
}

// The class mean of every item per column (v0.16.4, the truth effect: each
// statement when repeated and when new), with n
export interface PresenterItemOverview {
    title: string
    titleKey?: string
    descriptionKey?: string
    // b3:23 + b3:28 + b3:29 (additive, reconciled at integration): the header of the item column, in place of "Statement"
    itemHeader?: { label: string; labelKey?: string }
    columns: Array<{ id: string; label: string; labelKey?: string }>
    // the last column minus the first per row
    difference?: { label: string; labelKey?: string }
    value: PresenterValueSpec
    rows: Array<{ id: string; label: string; lang?: string; tag?: string; tagKey?: string; cells: Array<PresenterMetric | null> }>
    // the people behind the overview
    count: number
    // v0.18.13: the rows left out because no value reached them (hideEmptyRows)
    hiddenRows?: number
}

export interface PresenterHeroDots {
    // every valid value, or above the cap an evenly spaced sample of the
    // sorted values (sampled; the count of the description is the hero's)
    values: number[]
    sampled?: true
    reference: number
    referenceLabel: string
    referenceLabelKey?: string
    // the name of the column
    label: string
    labelKey?: string
    // v0.17.0, only for tasks that ask for it (PresenterHeroDotsLayout): a
    // wide, short horizontal strip in place of the column
    orientation?: "horizontal"
    axisLabel?: string
    axisLabelKey?: string
    endLabels?: PresenterHeroDotsEndLabels
    minSpan?: number
}

// v0.17.0: the horizontal hero-dots strip (line bisection: the personal
// deviations from the true middle). axisLabel: the title under the value
// axis; endLabels: what the two ends of the axis mean (left of the
// reference: negative, right: positive); minSpan: the smallest half-range
// of the axis around the reference (symmetric; values or an interval
// beyond it widen the axis)
export interface PresenterHeroDotsEndLabels {
    negative: string
    negativeKey?: string
    positive: string
    positiveKey?: string
}

export interface PresenterHeroDotsLayout {
    orientation?: "horizontal"
    axisLabel?: string
    axisLabelKey?: string
    endLabels?: PresenterHeroDotsEndLabels
    minSpan?: number
}

export interface PresenterReasonCounts {
    received: number
    complete: number
    // the task's own name for the complete row (the IAT: all 190 trials)
    completeLabel?: string
    completeLabelKey?: string
    valid: number
    reasons: PresenterNotInMainReason[]
}

// An interval needs two values: with one the t-interval collapses to the
// value and would suggest a certainty that is not there (v0.16.0). The
// dashboard, the projector and the plot show no interval then.
export function hasPresenterInterval(metric: Pick<PresenterMetric, "count"> | null | undefined): boolean {
    return Boolean(metric) && (metric as Pick<PresenterMetric, "count">).count >= 2
}

// The main-result line of the dashboard and the projector (v0.16.0), each
// person counted once: started = finished + not finished, and finished =
// valid + finished without a valid value + finished after a closing reveal.
// started: devices that began the task; finished: summaries received;
// valid: people with a hero value (the presenter's mainResult.valid);
// afterReveal: summaries left out because they arrived after the reveal
export interface MainResultCounts {
    started: number
    finished: number
    valid: number
    notFinished: number
    withoutValid: number
    afterReveal: number
}

// "finished" of the counts line (v0.16.3): for a task with a reason card,
// the runs completed with all planned trials (a run ended early with "End
// run" counts as not finished, as the reason card says), plus the runs
// after a closing reveal, which keep their own count; for every other task
// every received run, as before
export function mainResultFinished(presenter: { reasonCounts?: Pick<PresenterReasonCounts, "complete"> } | null | undefined, received: number, afterReveal = 0): number {
    return presenter?.reasonCounts ? presenter.reasonCounts.complete + afterReveal : received
}

export function deriveMainResultCounts(input: { started: number; finished: number; valid: number; afterReveal?: number }): MainResultCounts {
    const whole = (value: number | undefined) => (typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0)
    const finished = whole(input.finished)
    const started = Math.max(whole(input.started), finished)
    const afterReveal = Math.min(whole(input.afterReveal), finished)
    const valid = Math.min(whole(input.valid), finished - afterReveal)
    return {
        started,
        finished,
        valid,
        notFinished: started - finished,
        withoutValid: finished - afterReveal - valid,
        afterReveal
    }
}

export type InstructorPresenterData = InstructorPresenterSnapshot | null

// --- Number format and plot axis, shared by every task ----------------------
// Kept here rather than in ConditionsPlot.tsx so the unit tests can reach them.

function getPresenterDecimals(value: number, spec: PresenterValueSpec) {
    if (typeof spec.decimals === "number") {
        return spec.decimals
    }

    if (spec.format === "count") {
        return 0
    }

    if (spec.format === "percent") {
        return Number.isInteger(value) ? 0 : 1
    }

    const abs = Math.abs(value)
    if (abs >= 100) return 0
    if (abs >= 10) return 1
    return 2
}

// whether a value reads as zero at the decimals formatPresenterNumber shows
// for it: such a value has no sign, and a sentence about its direction
// (higher, lower) takes the task's "equal" sentence (v0.17.11)
export function presenterRoundsToZero(value: number, spec: PresenterValueSpec): boolean {
    if (spec.format === "count" && typeof spec.decimals !== "number") return Math.round(value) === 0
    return Number(value.toFixed(getPresenterDecimals(value, spec))) === 0
}

// a group comparison's direction sentence follows its difference as shown
// (v0.17.11): a difference that reads "0 pts" at its decimals takes the
// task's "equal" sentence, never "higher" or "lower" beside an unsigned
// zero (as line bisection's "at zero" sentence follows its rounded mean)
export function groupDirectionKey(directionKeys: Pick<PresenterGroupDirectionKeys, "positive" | "zero" | "negative">, estimate: number, value: PresenterValueSpec): string {
    if (presenterRoundsToZero(estimate, value)) return directionKeys.zero
    return estimate > 0 ? directionKeys.positive : directionKeys.negative
}

// v0.21.0: the typographic characters of every number a lecturer or a class
// sees: a real minus sign (U+2212, never the hyphen "-") and a no-break
// space between a number and its unit, so "12.5 ms" never breaks apart
export const PRESENTER_MINUS = "−"
export const PRESENTER_NBSP = " "

// the number notation of a page language from the locale registry: German
// "de-DE" (decimal comma, "29.998,4"), English "en-GB" ("29,998.4"), a
// preview language its own tag; without a language the English notation,
// as before v0.21.0
export function presenterNumberLocale(locale?: string): string {
    return numberTag(locale)
}

// the digits of a non-negative amount at a fixed count of decimals in the
// page's notation. The rounding is toFixed's, the one every presenter rule
// uses (presenterRoundsToZero, the direction sentences); grouping only
// where the spec asks for thousands separators
function presenterDigits(amount: number, decimals: number, locale: string | undefined, grouping: boolean): string {
    if (grouping) {
        return new Intl.NumberFormat(presenterNumberLocale(locale), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(amount)
    }
    const fixed = amount.toFixed(decimals)
    return localiseDecimal(fixed, locale)
}

// The one number formatter of the presenter (dashboard, projector, compare
// page and the class cards): the spec's decimals (getPresenterDecimals), the
// page's notation (locale "de": "30,0", else "30.0"), a real minus sign for
// a negative value and "+" for a positive signed one ("+8,1", "−16"). A
// value or an interval bound that rounds to zero at the shown decimals
// carries no sign: "0.00", never "−0.00" for a bound of -0.004 or "+0.0" for
// a mean of 0.03 (v0.17.6 opt-in, v0.17.11 for every task). Only rendering
// uses it; the CSV, the publication and the rankings keep their numbers
// (ltrNumber: an invisible mark on Arabic, Persian and Hebrew pages, nothing elsewhere)
export function formatPresenterNumber(value: number, spec: PresenterValueSpec, locale?: string) {
    return ltrNumber(presenterNumberText(value, spec, locale), locale)
}

function presenterNumberText(value: number, spec: PresenterValueSpec, locale?: string) {
    // counts are whole numbers unless the spec asks for decimals; a class
    // mean of 1.4 errors would otherwise read "1"
    if (spec.format === "count" && typeof spec.decimals !== "number") {
        const whole = Math.round(value)
        const digits = presenterDigits(Math.abs(whole), 0, locale, spec.grouping === true)
        return whole < 0 ? `${PRESENTER_MINUS}${digits}` : digits
    }

    const decimals = getPresenterDecimals(value, spec)
    const formatted = presenterDigits(Math.abs(value), decimals, locale, spec.grouping === true)
    if (presenterRoundsToZero(value, spec)) return presenterDigits(0, decimals, locale, spec.grouping === true)
    if (value < 0) return `${PRESENTER_MINUS}${formatted}`
    if (spec.signed && value > 0) return `+${formatted}`
    return formatted
}

// the space between a number and its unit: a no-break space before a
// short unit sign ("8,1 s", "12 ms", "−16 Pkt.", "12 %", also "12 % der
// Linienlänge"), a normal space before a unit that is a word or has a
// slash ("Prozentpunkte", "ms/Schritt"), so a large hero number on a
// phone can still wrap before it instead of running out of its card
export function presenterUnitSpace(unit: string): string {
    return unit.startsWith("%") || (unit.length <= 4 && !unit.includes("/")) ? PRESENTER_NBSP : " "
}

// a formatted number and its unit: degrees follow the number without a
// space ("+23.4°", v0.16.2), every other unit after presenterUnitSpace
// ("8,1 s", "12 %"); no unit, the number alone
export function joinPresenterUnit(formatted: string, unit: string | null | undefined): string {
    if (!unit) return formatted
    if (unit === "°") return `${formatted}°`
    return `${formatted}${presenterUnitSpace(unit)}${unit}`
}

// the "{unitSuffix}" of an interval sentence ("95 % CI 3.1 to 8.4 ms"):
// the unit after presenterUnitSpace, a degree sign directly, else nothing
export function presenterUnitSuffix(unit: string | null | undefined): string {
    if (!unit) return ""
    return unit === "°" ? "°" : `${presenterUnitSpace(unit)}${unit}`
}

// a number some other code formatted in the English notation ("4.2",
// "-16", "+0.35"), shown in the page's notation with a real minus sign;
// any other text stays as it is (a task's annotation parameters, the class
// card's values from classResults)
const PLAIN_NUMBER_TEXT = /^([+\-−]?)(\d+(?:\.\d+)?)$/
export function localisePresenterNumberText(text: string, locale?: string): string {
    const match = PLAIN_NUMBER_TEXT.exec(text.trim())
    if (!match) return text
    const sign = match[1] === "-" || match[1] === PRESENTER_MINUS ? PRESENTER_MINUS : match[1]
    const digits = localiseDecimal(match[2], locale)
    return ltrNumber(`${sign}${digits}`, locale)
}

// a value of a task's sentence (PresenterAnnotation.params) for the page:
// a text or a number with decimals or a sign in the page's notation; a
// whole non-negative number stays a number, since the sentence may count
// with it ("{count, plural, …}")
export function localisePresenterParam(value: string | number, locale?: string): string | number {
    if (typeof value === "number") {
        if (Object.is(value, -0)) return 0
        if (!Number.isFinite(value) || (Number.isInteger(value) && value >= 0)) return value
        return localisePresenterNumberText(String(value), locale)
    }
    return localisePresenterNumberText(value, locale)
}

// the student card's histogram numbers (v0.21.0: the page's notation and a
// real minus sign): the magnitude rule of formatHistogramValue (no decimal
// from 100, one from 10, else two), no sign on a value that rounds to zero
export function formatPresenterHistogramValue(value: number, locale?: string): string {
    const abs = Math.abs(value)
    return formatPresenterNumber(value, { format: "number", decimals: abs >= 100 ? 0 : abs >= 10 ? 1 : 2 }, locale)
}

// a histogram bin's label as formatHistogramBinLabel writes it ("12.5 –
// 20.0", one value for a bin of one value), in the page's notation
export function formatPresenterHistogramBin(bin: { start: number; end: number }, locale?: string): string {
    return bin.start === bin.end
        ? formatPresenterHistogramValue(bin.start, locale)
        : `${formatPresenterHistogramValue(bin.start, locale)} – ${formatPresenterHistogramValue(bin.end, locale)}`
}

// the tick labels of a conditions plot in the page's notation (the
// projector measures their length for the left margin)
export function presenterTickLabels(ticks: readonly number[], spec: PresenterValueSpec, locale?: string): string[] {
    return ticks.map((tick) => formatPresenterNumber(tick, spec, locale))
}

export interface PresenterPlotAxis {
    domainMin: number
    domainMax: number
    ticks: number[]
}

const MAX_COUNT_TICKS = 6
const TICK_MANTISSAS = [1, 2, 2.5, 5]
// float slack for "is this value a multiple of the step"
const TICK_EPSILON = 1e-9

// Five evenly spaced ticks, labelled with the magnitude-dependent precision
// (ms, percent, plain numbers). Their rounding error stays below half a unit
// of the last shown digit, which is invisible at these ranges.
function buildEvenTicks(min: number, max: number, count = 5) {
    if (count <= 1 || min === max) return [max]

    return Array.from({ length: count }, (_, index) => {
        const ratio = index / (count - 1)
        return max - ((max - min) * ratio)
    })
}

function countStepMultiples(min: number, max: number, step: number) {
    return Math.floor((max / step) + TICK_EPSILON) - Math.ceil((min / step) - TICK_EPSILON) + 1
}

// Count plots: evenly spaced ticks labelled as whole numbers sat at the wrong
// height (with a CI maximum of 3 errors the label "4" was drawn at 3.54). The
// ticks are therefore multiples of a nice step (1, 2, 2.5 or 5 times a power
// of ten) that the label shows exactly: whole numbers, or the decimals the
// spec asks for. The smallest such step with at most six ticks wins. A domain
// narrower than one step is widened to the neighbouring ticks, so the axis
// always carries at least two labels (e.g. 0 and 1 for a mean of 0.3 errors).
function pickCountTickStep(min: number, max: number, decimals: number) {
    for (let exponent = -decimals; exponent <= 15; exponent++) {
        for (const mantissa of TICK_MANTISSAS) {
            // 2.5 times the label resolution itself is not a multiple of it
            if (mantissa === 2.5 && exponent === -decimals) continue
            const step = mantissa * (10 ** exponent)
            if (countStepMultiples(min, max, step) <= MAX_COUNT_TICKS) return step
        }
    }
    return max - min
}

function buildCountAxis(min: number, max: number, decimals: number): PresenterPlotAxis {
    const step = pickCountTickStep(min, max, decimals)
    let domainMin = min
    let domainMax = max
    if (countStepMultiples(min, max, step) < 2) {
        domainMin = Math.floor((min / step) + TICK_EPSILON) * step
        domainMax = Math.max(Math.ceil((max / step) - TICK_EPSILON) * step, domainMin + step)
    }

    const ticks: number[] = []
    const last = Math.floor((domainMax / step) + TICK_EPSILON)
    for (let index = Math.ceil((domainMin / step) - TICK_EPSILON); index <= last; index++) {
        // toFixed strips float noise (3 * 0.1 = 0.30000000000000004)
        ticks.push(Number((index * step).toFixed(decimals)))
    }
    return { domainMin, domainMax, ticks }
}

// Value domain and ticks of a conditions plot. rawMin/rawMax span the CI
// bounds (on the compare page pooled across both publications, so both
// plots get the same axis). Only count plots use nice ticks; every other
// plot keeps its five evenly spaced ticks.
export function buildPresenterPlotAxis(rawMin: number, rawMax: number, domain: PresenterPlotDomain, value: PresenterValueSpec, range?: { min: number; max: number }): PresenterPlotAxis {
    // a fixed range (v0.16.2): the same axis for every class, whatever the data
    if (domain === "fixed" && range && Number.isFinite(range.min) && Number.isFinite(range.max) && range.max > range.min) {
        return { domainMin: range.min, domainMax: range.max, ticks: buildEvenTicks(range.min, range.max) }
    }
    // the steps of a rating scale (v0.16.4): a tick at every step
    if (domain === "scale" && range && Number.isFinite(range.min) && Number.isFinite(range.max) && range.max > range.min) {
        const steps = Math.round(range.max - range.min)
        return {
            domainMin: range.min,
            domainMax: range.max,
            ticks: steps <= 10 ? Array.from({ length: steps + 1 }, (_, index) => range.max - index) : buildEvenTicks(range.min, range.max)
        }
    }
    const rawRange = rawMax - rawMin
    const padding = rawRange === 0 ? Math.max(Math.abs(rawMax) * 0.2, 1) : rawRange * 0.18
    const domainMin = domain === "percent" || domain === "zero" ? 0 : rawMin - padding
    const domainMax = domain === "percent" ? 100 : rawMax + padding

    if (value.format !== "count" || !Number.isFinite(domainMin) || !Number.isFinite(domainMax) || domainMax <= domainMin) {
        return { domainMin, domainMax, ticks: buildEvenTicks(domainMin, domainMax) }
    }

    // truncated like toFixed() does, so ticks and their labels agree
    const decimals = typeof value.decimals === "number" ? Math.min(6, Math.max(0, Math.trunc(value.decimals))) : 0
    return buildCountAxis(domainMin, domainMax, decimals)
}

// v0.17.0: the domains whose axis follows the data ("tight", "zero"): drawn
// individual values widen them (ConditionsPlot, the shared axis of the
// device columns); a fixed range, a rating scale and 0-100 % stay as they are
export function individualsWidenAxis(domain: PresenterPlotDomain): boolean {
    return domain === "tight" || domain === "zero"
}

// v0.21.0: the axis title stands above the plot area's top edge. A dashed
// reference line at (or near) the top of the axis ran through its
// descenders (change blindness: the 30-s time limit at the top of the fixed
// 0-30 s axis). The plot area then starts lower by what the line lacks, so
// the line's upper edge stays clear of the title (its descenders and a
// small gap, 0.55 em under the baseline); a line further down needs
// nothing and the figure stays as it was. ratio: the line's height as a
// share of the axis from its bottom (1 = the top). minPlotHeight: the plot
// area's floor (v0.17.10: four tick heights; the drawing grows to keep it),
// so an area that is shorter, or would invert, counts at the floor and does
// not shrink further as it moves down; returns whole pixels
export function axisTitleReferenceClearance(input: {
    marginTop: number
    plotHeight: number
    minPlotHeight?: number
    axisTitleBaseline: number
    tickFont: number
    strokeWidth: number
    referenceRatios: readonly number[]
}): number {
    const needed = input.axisTitleBaseline + (input.tickFont * 0.55) + (input.strokeWidth / 2)
    const floor = Math.max(0, input.minPlotHeight ?? 0)
    const height = Math.max(input.plotHeight, floor)
    // how far the area can move down while it shrinks; beyond, it keeps the floor
    const shrinkRoom = Math.max(0, input.plotHeight - floor)
    let extra = 0
    for (const raw of input.referenceRatios) {
        if (!Number.isFinite(raw)) continue
        const ratio = Math.min(1, Math.max(0, raw))
        if (ratio <= 0) continue
        const deficit = needed - (input.marginTop + ((1 - ratio) * height))
        if (deficit <= 0) continue
        // the plot area shrinks as it moves down, so a line below the top
        // moves by only its ratio of the shift; once the area is at its
        // floor it moves as a whole
        const shrinking = deficit / ratio
        extra = Math.max(extra, shrinking <= shrinkRoom ? shrinking : needed - input.marginTop - ((1 - ratio) * floor))
    }
    return Math.ceil(extra)
}

// v0.21.0: the fitted class line of a figure over a numeric domain
// (PresenterTaskDefinition.plot.fittedLine): true, or the x-unit its
// caption names the slope in ("2.63 ms per degree") and the slope's
// decimals (default: the magnitude rule, as for any number). It stays in
// the task's definition: the figure (ConditionsPlot's fittedLine prop) takes
// it from there on the dashboard, the projector and the compare page, so it
// never enters the snapshot or a publication
export type PresenterFittedLine = true | { perLabel: string; perLabelKey?: string; decimals?: number }

export interface LeastSquaresLine {
    slope: number
    intercept: number
}

// the ordinary least-squares line y = intercept + slope * x through the
// points; null with fewer than two finite points or a single x
export function leastSquaresLine(points: ReadonlyArray<{ x: number; y: number }>): LeastSquaresLine | null {
    const finite = points.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
    if (finite.length < 2) return null
    const meanX = finite.reduce((sum, point) => sum + point.x, 0) / finite.length
    const meanY = finite.reduce((sum, point) => sum + point.y, 0) / finite.length
    let sxx = 0
    let sxy = 0
    for (const point of finite) {
        sxx += (point.x - meanX) ** 2
        sxy += (point.x - meanX) * (point.y - meanY)
    }
    if (sxx === 0) return null
    const slope = sxy / sxx
    return { slope, intercept: meanY - (slope * meanX) }
}

// the number a series label stands for ("0°" -> 0, "16" -> 16, "2.5 s" ->
// 2.5): the whole label is a number with at most a unit sign; any other
// label (a condition's name) -> null
const SERIES_NUMBER = /^\s*([+\-−]?\d+(?:\.\d+)?)\s*(?:°|%|ms|s)?\s*$/
export function presenterSeriesNumber(label: string): number | null {
    const match = SERIES_NUMBER.exec(label)
    if (!match) return null
    const value = Number(match[1].replace(PRESENTER_MINUS, "-"))
    return Number.isFinite(value) ? value : null
}

export interface PresenterFittedLineLayout {
    line: LeastSquaresLine
    // the class means the line is fitted through
    count: number
    // the drawn pieces: per plot block (a group of the figure, else the
    // whole figure) from its first to its last series, at their x values
    segments: Array<{ fromIndex: number; toIndex: number; fromX: number; toX: number }>
}

// Where a figure's fitted line goes, or null when the figure does not
// qualify: the option (the task definition's plot.fittedLine) is set, no
// overlay, at least three series whose labels are numbers, increasing and
// evenly spaced within each plot block
// with one common step (the figure sets its series evenly apart, so the
// line is straight in every block), every block a run of neighbouring
// series, and at least three class means to fit. Groups set apart in the
// figure (SNARC's small and large digits around the missing 5) get one
// piece of the same line each
export function presenterFittedLineLayout(plot: Pick<InstructorPresenterPlot, "series" | "groups" | "overlay">, option: PresenterFittedLine | null | undefined): PresenterFittedLineLayout | null {
    if (!option || plot.overlay) return null
    const series = plot.series
    if (series.length < 3) return null
    const xs = series.map((item) => presenterSeriesNumber(item.label))
    if (xs.some((x) => x === null)) return null
    const values = xs as number[]
    const blocks = plotGroupIndices(series.map((item) => item.id), plot.groups)
    let step: number | null = null
    for (const block of blocks) {
        for (let position = 1; position < block.length; position++) {
            if (block[position] !== block[position - 1] + 1) return null
            const difference = values[block[position]] - values[block[position - 1]]
            if (!(difference > 0)) return null
            if (step === null) step = difference
            else if (Math.abs(difference - step) > Math.abs(step) * 1e-9) return null
        }
    }
    if (step === null) return null
    const points = series.flatMap((item, index) => (item.metric && Number.isFinite(item.metric.mean) ? [{ x: values[index], y: item.metric.mean }] : []))
    if (points.length < 3) return null
    const line = leastSquaresLine(points)
    if (!line) return null
    const segments = blocks
        .filter((block) => block.length >= 2)
        .map((block) => ({ fromIndex: block[0], toIndex: block[block.length - 1], fromX: values[block[0]], toX: values[block[block.length - 1]] }))
    return segments.length > 0 ? { line, count: points.length, segments } : null
}

// the slope of the caption in the figure's unit: its decimals as the
// option says, else the magnitude rule; a falling line with its minus sign
export function fittedLineSlopeSpec(plotValue: PresenterValueSpec, option: PresenterFittedLine): PresenterValueSpec {
    const decimals = typeof option === "object" && typeof option.decimals === "number" ? option.decimals : undefined
    return { format: "number", ...(decimals !== undefined ? { decimals } : {}), ...(plotValue.grouping ? { grouping: true } : {}) }
}

export interface PresenterItemDefinition {
    id: string
    label: string
    labelKey?: string
    value: PresenterValueSpec
    getValue: (summary: Record<string, unknown>) => number | null
    // each student contributes 0 or 100 (a yes/no answer): the class share
    // gets a Wilson interval, because the t-interval leaves 0-100 % in
    // ordinary class sizes
    proportion?: boolean
    // a card over every student, also those the definition's qualifies()
    // leaves out (awareness answers, nonword accuracy)
    everyone?: boolean
    // v0.16.4: a plot series over its own people (the presenter's summaries
    // that pass this rule) instead of the definition's qualified ones (the
    // truth effect: true statements with their own n)
    qualifies?: (summary: Record<string, unknown>) => boolean
    // v0.18.0 (Lane P), plot series only, any plot (overlay or not): the
    // series' own mean marker; "trained" = { shape: "square", fill: "open" }
    // (42's trained endpoints, with the plot's markerLegend)
    marker?: PresenterMarker | "trained"
}

// v0.18.0 (Lane P): the options of a main or a further figure (all optional;
// without them nothing changes). validatePlotOptions names every problem;
// the builder drops what is invalid (an invalid overlay falls back to the
// groups side by side) and never throws
export interface PresenterPlotOverlayOptions {
    // the groups share the category slots: the i-th series of every group
    // sits at slot i (>= 2 groups with the same K >= 2 series each, every
    // series in exactly one group; not with bars or individualPairs: use
    // individualLines)
    overlay?: true
    // the slots' labels (default: the first group's series labels)
    categories?: PresenterPlotCategory[]
    // labelled background bands over slots (overlay plots, or plots
    // without groups); 0-based slots, inclusive, sorted, not overlapping
    bands?: PresenterPlotBand[]
    // a legend entry for the special marker of some series (default: the
    // first marked series' marker); needs a series with a marker
    markerLegend?: { label: string; labelKey?: string; marker?: PresenterMarker }
}

// the session's runs a methods block counts (v0.16.4): those in the class
// results and those the quality rule left out (repeats included)
export interface PresenterRuns {
    counted: Array<Record<string, unknown>>
    excluded: Array<Record<string, unknown>>
}

// v0.21.0: the figures a task can choose by the session's settings
// (PresenterTaskDefinition.figuresFor)
// v0.33.0: also the parts that name a condition by its settings (the colour
// report with four colours): who counts, the profile, the cards, the reasons
// and the empty text
export type PresenterFigures = Partial<Pick<PresenterTaskDefinition, "plot" | "supplementary" | "projectorCompanion" | "qualifies" | "profile" | "cards" | "notInMainReasons" | "emptyKey">>

export interface PresenterTaskDefinition {
    heroValue: PresenterValueSpec
    // Students whose summary counts for the plot, the paired panel and the
    // cards (cards marked everyone count all). Contingency learning and
    // semantic priming: only students with a valid personal effect, so the
    // conditions and the headline describe the same people.
    qualifies?: (summary: Record<string, unknown>) => boolean
    // a further limit for the paired panel only (digit span: both spans
    // complete and inside the scale)
    pairedQualifies?: (summary: Record<string, unknown>) => boolean
    plot: {
        connection: PresenterPlotConnection
        domain: PresenterPlotDomain
        value: PresenterValueSpec
        series: PresenterItemDefinition[]
        // indices of the two series that feed the paired panel; without it
        // only a plot of exactly two series has a pair (see buildPairedContrast)
        pairedSeries?: readonly [number, number]
        // The panel reports the second series of the pair minus the first.
        // "firstMinusSecond" turns the difference around and leaves the
        // order of the conditions as the plot shows it.
        pairedDifference?: "firstMinusSecond"
        // v0.31.5: the two measures of the paired panel when they are not
        // series of the figure (visual search: the medians of the two search
        // types under a figure of the set sizes); the second minus the first
        pairedItems?: readonly [PresenterItemDefinition, PresenterItemDefinition]
        // series grouped by measure (v0.16.1)
        groups?: PresenterPlotGroup[]
        // v0.16.2: the range of a "fixed" domain
        range?: { min: number; max: number }
        // v0.16.2: every qualified person's values of the two series as
        // faint lines (dashboard and projector only, never published)
        individualPairs?: boolean
        // v0.16.2: the paired panel for a plot that is not in ms, with the
        // unit of the difference (the colour report's degrees); without
        // it only ms plots have the panel
        paired?: { value: PresenterValueSpec }
        // v0.16.4: "n = k" under every series, also when the counts agree
        showCounts?: boolean
        // v0.16.5: labelled horizontal lines and a title under the categories
        references?: PresenterPlotReference[]
        xAxisLabel?: { label: string; labelKey?: string }
        // v0.16.6: the class means as bars from 0
        bars?: true
        // v0.17.0: every qualified person's values over all series as a
        // faint line per plot group (one series: a dot), for any number of
        // series (individualPairs keeps its two-series lines); a person
        // counts when every series of at least one group has a value;
        // dashboard, projector and device columns only, never published
        individualLines?: true
        // v0.17.7: the figure's own title (dashboard, projector, compare
        // page) instead of the generic one; without it nothing changes
        title?: { label: string; labelKey?: string }
        // v0.21.0: the line under the figure on the dashboard (a full
        // message key) instead of the generic one; without it nothing changes
        descriptionKey?: string
        // v0.21.0: a least-squares line through the class means over a numeric domain (presenterFittedLineLayout)
        fittedLine?: PresenterFittedLine
    } & PresenterPlotOverlayOptions | null
    // v0.21.0: the figures chosen by the session's settings (the validated
    // config of the session, undefined where none is known): the fields it
    // returns replace the main figure, the further figures and the
    // projector's companion (an absent field keeps the definition's; null
    // or undefined keeps all three). Serial position: with the filler task
    // for half of the class the two groups' curves are the main figure.
    // Every reader goes through resolvePresenterDefinition (the snapshot,
    // the paired panel), so the dashboard, the projector, the compare page
    // and a publication see the same figure
    figuresFor?: (config: unknown) => PresenterFigures | null | undefined
    // v0.21.0: "beside" puts the companion figure (projectorCompanion) beside
    // the main figure on a projector at least PROJECTOR_BESIDE_MIN_WIDTH px
    // wide; on a narrower one it stays under the main figure
    // (projectorCompanionPlacement in projectorLayout.ts); without it nothing
    // changes
    projectorCompanionLayout?: "beside"
    // v0.21.0, with "beside" only: "alone" gives a lower screen's figure box
    // to the main figure alone when the companion's row would fall under the
    // figure floor; only for a task whose sentence carries the companion's
    // numbers (oddball's A2), so nothing the class needs leaves the screen
    projectorCompanionNarrow?: "alone"
    // v0.21.0: the projector's reasons line (notInMainReasons) leaves the
    // reasons with a count of 0 out; the dashboard keeps every reason
    projectorHideZeroReasons?: true
    cards: PresenterItemDefinition[]
    // a between-subjects task: how the groups of its condition factor are
    // compared (buildGroupComparison)
    groups?: PresenterGroupsDefinition
    // v0.16.0 (Batch 2 rules): the task's text while no participant has a
    // hero value (a full message key), instead of the plain fallback
    emptyKey?: string
    // the small-group line under the hero at one to four values
    smallGroupNote?: boolean
    // the line with the finished participations that are not in the main
    // result (finished minus those with a hero value)
    mainResultCounts?: boolean
    // v0.16.1 ("two paired measures"): within-person differences of the
    // plot's series pairs, of the qualified people, shown with equal
    // weight in the header; seriesIds = [subtrahend, minuend] of the plot.
    // The paired panel and the dashboard's difference dot plot use them too.
    pairedMeasures?: {
        title: string
        titleKey?: string
        // v0.16.4: the first measure leads (the headline), the second follows
        emphasis?: "first"
        // v0.18.0 (Lane Q3): with emphasis "first", every follow measure in
        // ONE column beside the lead on the projector (more than two
        // measures; entry 38); without emphasis it changes nothing
        followLayout?: "stack"
        // v0.16.4: the step of the dot plot's axis (default 10)
        dotStep?: number
        measures: Array<{
            id: string
            label: string
            labelKey?: string
            seriesIds: readonly [string, string]
            // v0.18.13: the two sides named by the measure itself, for a task
            // whose two series share one overlay category label (33: the
            // negative and the neutral series of a lag both read "Lag 3 ·
            // 300 ms"); without them the series labels name the sides
            labelA?: string
            labelAKey?: string
            labelB?: string
            labelBKey?: string
            value: PresenterValueSpec
            // the person's difference
            getValue: (summary: Record<string, unknown>) => number | null
            // v0.16.4: the measure's own people (else the qualified ones);
            // with it every measure shows its n
            qualifies?: (summary: Record<string, unknown>) => boolean
        }>
    }
    // further figures over the summaries that pass their own rule (all of
    // the presenter's summaries without one), each with its own n
    supplementary?: Array<{
        id: string
        title: string
        titleKey?: string
        descriptionKey?: string
        qualifies?: (summary: Record<string, unknown>) => boolean
        // v0.16.9: "n = k" under every series and labelled lines.
        // v0.17.0: the main figure's options as well: a fixed range, bars
        // from 0, a title under the categories and individual lines
        plot: {
            connection: PresenterPlotConnection
            domain: PresenterPlotDomain
            value: PresenterValueSpec
            series: PresenterItemDefinition[]
            groups?: PresenterPlotGroup[]
            showCounts?: boolean
            references?: PresenterPlotReference[]
            range?: { min: number; max: number }
            bars?: true
            xAxisLabel?: { label: string; labelKey?: string }
            individualLines?: true
        } & PresenterPlotOverlayOptions
        // v0.16.9: behind one disclosure with the figures of the same id
        disclosure?: { id: string; title: string; titleKey?: string }
        // v0.16.9: kept with this text while nobody is in it, when keepEmpty
        // holds for the counted runs (else a figure without people is left out)
        emptyKey?: string
        keepEmpty?: (summaries: Array<Record<string, unknown>>) => boolean
        // v0.16.9: a personal difference of the figure's people (mean, t-interval)
        difference?: { label: string; labelKey?: string; value: PresenterValueSpec; getValue: (summary: Record<string, unknown>) => number | null }
        // v0.16.9: the series' full names under the figure (a full key)
        legendKey?: string
    }>
    // v0.17.0: the id of a supplementary figure without a disclosure that the
    // projector's standard layout shows in a second row under the main
    // figure (with its title, its own n and its legend line); while that
    // figure is not in the snapshot the projector keeps its usual layout.
    // v0.18.0 (Lane Q1): it may also name a scatter (scatters below), with
    // or without a disclosure; ids are unique across supplementary and
    // scatters (presenterFigureIdProblems)
    projectorCompanion?: string
    // v0.18.0 (Lane Q2): the class data of the task's own panel
    // (ProjectorPanel, its `data` prop), from the counted runs and those the
    // quality rule left out; a non-null plain object whose JSON is at most
    // PANEL_DATA_MAX_CHARS characters, else left out. The task caps its own
    // payload (it travels with every dashboard update)
    panelData?: (runs: PresenterRuns) => Record<string, unknown> | null
    // v0.18.0 (Lane Q1): two values of the same persons against each other
    // (PresenterScatter, PairScatter.tsx), over the counted runs that pass
    // qualifies; on the dashboard after the further figures (in the
    // disclosure of the same id), and as the projector's companion figure
    // when projectorCompanion names it
    scatters?: PresenterScatterDefinition[]
    // v0.16.9: descriptive subgroups by a summary field (PresenterSubgroups)
    subgroups?: {
        title: string
        titleKey?: string
        descriptionKey?: string
        // the projector's short line under the figure (a full key)
        captionKey?: string
        levelOf: (summary: Record<string, unknown>) => string | null
        levels: Array<PresenterGroupLevel & { emptyKey?: string }>
        value: PresenterValueSpec
        getValue: (summary: Record<string, unknown>) => number | null
        reference?: PresenterPlotReference
        smallGroupKey?: string
        // the small-group line below this many values (default SMALL_SAMPLE_LIMIT)
        smallGroupLimit?: number
        // the share of this level among the counted persons with a level
        share?: { levelId: string; label: string; labelKey?: string }
        counts?: Array<{ id: string; label: string; labelKey?: string; compute: (runs: PresenterRuns) => number }>
    }
    // v0.17.0 (Lane G2): per-item descriptive subgroup sets
    // (PresenterSubgroupSetDefinition), each built like the subgroups above
    subgroupSets?: PresenterSubgroupSetDefinition[]
    // the text while runs were received but every one is left out by the
    // quality rule (interrupted, repeated): none in the presenter's set (a
    // full key). With nothing received at all the dashboard and the
    // projector keep their waiting screens (no presenter)
    allExcludedKey?: string
    // the small-group line in the task's own words (a full message key)
    smallGroupKey?: string
    // why finished runs are not in the main result; each run (without a
    // hero value, or left out by the quality rule) counts under its first
    // matching reason
    notInMainReasons?: Array<{ id: string; label: string; labelKey?: string; matches: (summary: Record<string, unknown>) => boolean }>
    // v0.16.2: the small-group line below this many hero values instead of
    // SMALL_SAMPLE_LIMIT (the colour report: under 10)
    smallGroupLimit?: number
    // v0.16.2: one hero value is marked "single observation"; then the
    // small-group line starts at two values
    singleObservationNote?: boolean
    // v0.16.7: the small-group line also at one value, beside the
    // single-observation marker (DRM: the specification's sentence applies
    // from one person)
    smallGroupFromOne?: boolean
    // v0.16.2: a sentence under the hero when the class mean meets the
    // condition (a full message key); a description, never a test
    heroNote?: { key: string; when: (metric: PresenterMetric) => boolean }
    // v0.16.3: the hero values as dots in one column with a reference line
    // (dashboard and projector; capped like the other individual values).
    // v0.17.0: orientation "horizontal" draws them as a wide, short strip
    // with an axis title, end labels and a smallest symmetric half-range
    // (PresenterHeroDotsLayout); without it the column stays as it was
    heroDots?: { reference: number; referenceLabel: string; referenceLabelKey?: string; label: string; labelKey?: string } & PresenterHeroDotsLayout
    // v0.17.0: every hero value is 0 or 100 (a person shows the pattern or
    // not): the hero is the class share with a Wilson interval instead of
    // the t-interval, which leaves 0-100 % or collapses at 0 and 100 %
    heroProportion?: true
    // v0.16.3: the reason card over every received run: which runs are
    // complete, and the reasons, each counting every run it applies to
    reasonCounts?: {
        complete: (summary: Record<string, unknown>) => boolean
        completeLabel?: string
        completeLabelKey?: string
        reasons: Array<{ id: string; label: string; labelKey?: string; matches: (summary: Record<string, unknown>) => boolean }>
    }
    // v0.16.4: the methods block: rows computed over the session's runs
    // and warnings with their condition (dashboard only, never published)
    methods?: {
        title: string
        titleKey?: string
        descriptionKey?: string
        // Batch 11: no methods block at all when no row and no warning holds
        // for the session (a block that exists only for a mixed class)
        omitWhenEmpty?: true
        rows: Array<{
            id: string
            label: string
            labelKey?: string
            // Batch 11: the parameters of the label's message ({version})
            labelValues?: Readonly<Record<string, string>>
            value: PresenterValueSpec
            compute: (runs: PresenterRuns) => { amount: number | null; count?: number }
            // why the amount is missing (a full message key)
            missingKey?: string
            // v0.21.0: the row only where this holds for the session's runs
            // and settings (the validated config, undefined where none is
            // known); without it the row always stands
            when?: (runs: PresenterRuns, config: unknown) => boolean
        }>
        // v0.21.0: when also gets the session's settings; tone "note" shows
        // the line as a neutral remark instead of the amber warning
        warnings?: Array<{ id: string; key: string; when: (runs: PresenterRuns, config: unknown) => boolean; tone?: "caution" | "note" }>
    }
    // v0.16.4: the class mean of every item per column over the people
    // that pass its rule (dashboard only, after the reveal; never published)
    itemOverview?: {
        title: string
        titleKey?: string
        descriptionKey?: string
        // b3:28 (additive): the header of the item column (default "Statement")
        itemHeader?: { label: string; labelKey?: string }
        columns: Array<{ id: string; label: string; labelKey?: string }>
        difference?: { label: string; labelKey?: string }
        value: PresenterValueSpec
        // v0.21.0: silentWhenEmpty: a row without any value is always left
        // out and never counted in the hidden-rows note (with or without
        // hideEmptyRows): rows that only some sessions can fill (the
        // replaced words of an earlier word list). v0.23: group (the material
        // language) as in itemBreakdown: a group's rows only when one of its
        // cells has a value, the first group when no cell has one; rows
        // without a group always stay
        items: Array<{ id: string; label: string; lang?: string; group?: string; tag?: string; tagKey?: string; silentWhenEmpty?: true }>
        qualifies?: (summary: Record<string, unknown>) => boolean
        // a person's valid values by item and column
        readValues: (summary: Record<string, unknown>) => Array<{ itemId: string; columnId: string; value: number }>
        // v0.18.13: rows without any value are left out while at least one
        // row has one (a word list in two languages: an English-only class
        // sees no German rows); the count of hidden rows is reported
        hideEmptyRows?: true
    }
    // v0.16.5: the task's sentences, computed for every snapshot (the
    // combined class and each device group): heroCount is the number of
    // hero values, plot the built figure, summaries the counted runs
    annotate?: (snapshot: { heroCount: number; plot: InstructorPresenterPlot | null; summaries: Array<Record<string, unknown>> }) => PresenterAnnotation[]
    // v0.16.5: the empty text chosen by the counted runs (a full message
    // key), in place of emptyKey
    emptyKeyFor?: (summaries: Array<Record<string, unknown>>) => string
    // v0.16.6: a note shown once the results are revealed (a full message key)
    afterRevealNoteKey?: string
    // v0.16.7: the two-column breakdown per item over the people that pass
    // its rule (each value 0 or 100), with the row-balanced difference of
    // the two columns and the notice for unequal cells
    itemBreakdown?: {
        title: string
        titleKey?: string
        descriptionKey?: string
        rowHeader: { label: string; labelKey?: string }
        columns: readonly [{ id: string; label: string; labelKey?: string }, { id: string; label: string; labelKey?: string }]
        difference?: { label: string; labelKey?: string }
        value: PresenterValueSpec
        // v0.23: group (DRM: the material language) keeps a group's rows only
        // when one of its cells has a value; rows without a group always stay
        rows: Array<{ id: string; label: string; lang?: string; group?: string }>
        qualifies?: (summary: Record<string, unknown>) => boolean
        // a person's values (0 or 100) by row and column
        readValues: (summary: Record<string, unknown>) => Array<{ itemId: string; columnId: string; value: number }>
        balanced: { label: string; labelKey?: string; value: PresenterValueSpec; missingKey: string }
        imbalanceKey: string
    }
    // v0.16.5: class totals per category over the counted runs; every row
    // reads a person's values in the order of the columns
    levelCounts?: {
        title: string
        titleKey?: string
        descriptionKey?: string
        columns: Array<{ id: string; label: string; labelKey?: string }>
        rows: Array<{ id: string; label: string; labelKey?: string; getValues: (summary: Record<string, unknown>) => Array<number | null> }>
        // a row's totals per category as a percent of the sum of the named rows
        shares?: Array<{ id: string; label: string; labelKey?: string; value: PresenterValueSpec; numerator: string; denominator: string[] }>
        // v0.17.0: the table is a cross table of two answers (the rows by the
        // columns): both axes named in the corner, every cell as "n (x %)"
        // with x the cell's share of the grand total of all cells
        crossTable?: { rowTitle: string; rowTitleKey?: string; columnTitle: string; columnTitleKey?: string; cellShareOfTotal: true }
        // v0.17.2 (default off): the projector shows the table in the empty
        // state too (the dashboard always does), for a table the empty text names
        projectorWhenEmpty?: true
    }
    // v0.16.2: a profile over fixed bins, over the qualified people
    profile?: {
        id: string
        title: string
        titleKey?: string
        descriptionKey?: string
        bins: Array<{ id: string; label: string; labelKey?: string }>
        value: PresenterValueSpec
        series: Array<{
            id: string
            label: string
            labelKey?: string
            // the person's share per bin
            getValues: (summary: Record<string, unknown>) => Array<number | null>
            // the person's answers behind the shares
            getDenominator?: (summary: Record<string, unknown>) => number | null
        }>
    }
}

// v0.17.0 (Lane G2): one set of descriptive subgroups (one item of entry
// 21): the persons of the counted runs grouped by levelOf (a level only for
// a person who belongs to the set's comparison; null leaves the person out
// of the set, of its share and of its difference), their values by
// getValue. difference: the minuend level's mean minus the subtrahend's.
// shareReference: the share of a level among the persons with a level, in
// percent (Wilson), drawn as the dashed line on the value axis (so the
// value should be a percent). emptyKey: no level has a value;
// missingLevelKey: a level has none while another has; smallGroupKey and
// smallGroupLimit: the line (once per set) while a level has one to
// limit - 1 values (default SMALL_SAMPLE_LIMIT); classWaitingKey: the
// students' class card line while a value of the set is under the floor
export interface PresenterSubgroupSetDefinition {
    id: string
    title: string
    titleKey?: string
    descriptionKey?: string
    // the projector's short line under the sets (a full key)
    captionKey?: string
    levelOf: (summary: Record<string, unknown>) => string | null
    levels: Array<PresenterGroupLevel & { emptyKey?: string }>
    value: PresenterValueSpec
    getValue: (summary: Record<string, unknown>) => number | null
    difference?: { minuend: string; subtrahend: string; label: string; labelKey?: string; value: PresenterValueSpec }
    shareReference?: { levelId: string; label: string; labelKey?: string }
    emptyKey?: string
    missingLevelKey?: string
    smallGroupKey?: string
    smallGroupLimit?: number
    bars?: true
    counts?: Array<{ id: string; label: string; labelKey?: string; compute: (runs: PresenterRuns) => number }>
    classWaitingKey?: string
}

// --- Independent groups: between-subjects sessions (v0.14.0) ---------------

export interface PresenterGroupLevel {
    id: string
    label: string
    labelKey?: string
}

// One outcome a task compares between its groups. "proportion": every
// student contributes 0 or 100, each group gets a Wilson interval and the
// difference Newcombe's; "mean": t intervals and Welch's interval;
// "median": the median per group with the raw values for a dot plot and
// the difference of the medians, without an interval (anchoring: no
// winsorising, the median is the main figure).
export interface PresenterGroupOutcomeDefinition {
    id: string
    label: string
    labelKey?: string
    value: PresenterValueSpec
    getValue: (summary: Record<string, unknown>) => number | null
    statistic: "proportion" | "mean" | "median"
    // the raw values travel for a dot plot also for a mean (medians always)
    dots?: boolean
    // the difference between the two levels of differenceBetween, in the
    // outcome's unit (percentage points for a proportion)
    difference: { label: string; labelKey?: string; value: PresenterValueSpec }
    // what the difference would be if the groups used the given
    // information fully (the base rates), shown as a description
    differenceReference?: { value: number; label: string; labelKey?: string }
    // a reference value drawn as a labelled line in the dot plot (the true
    // value of an estimation question), or one per group (the base rate
    // each group was given); the source is linked when given
    reference?: { value?: number; byGroup?: Record<string, number>; label: string; labelKey?: string; source?: string; url?: string }
    // what each group saw for this outcome (the anchors), in the outcome's unit
    shown?: { label: string; labelKey?: string; byGroup: Record<string, number> }
    // a second figure per group, as a mean (the absolute deviation from the base rate)
    secondary?: { label: string; labelKey?: string; value: PresenterValueSpec; getValue: (summary: Record<string, unknown>) => number | null }
    // v0.17.0 (Lane G1), only for outcomes that ask for them. plot: the
    // figure on a fixed axis (a 1-7 rating: "scale" with a tick at every
    // step, or "fixed" with five even ticks) instead of the axis that
    // follows the data, optionally with bars from the axis minimum; a dot
    // plot (dots, medians) uses the same range
    plot?: PresenterGroupOutcomePlot
    // the outcome's own text while the difference cannot be computed (a
    // version or both without an evaluable answer), a full message key: it
    // replaces design.noAnswers, design.emptyGroup and design.notComputable
    // on the dashboard, in the device columns and on the projector; the
    // difference then reads "–" and the projector keeps the figure of the
    // version(s) with answers, with the small-group line on its own
    emptyKey?: string
    // the line at the difference value (a full message key): what the
    // compared values are; it replaces design.differenceOfMedians, stands
    // under the interval of a mean or a share, and is carried to the
    // students' class card
    scopeKey?: string
    // the outcome's own sentences for the sign of its difference, in place
    // of the definition's directionKeys
    directionKeys?: PresenterGroupDirectionKeys
    // v0.17.10 (entry 30, a foundation request): the line under the dot
    // plot that counts per version the received summaries without a value
    // of this outcome, in the outcome's own words (a full message key with
    // {list}), in place of design.missingPerGroup ("Missing estimates")
    missingKey?: string
    // v0.17.10 (entry 30, a foundation request): the median per version is
    // rounded to value.decimals before the difference of the medians is
    // taken (prices in whole cents: the mean of the two middle values is a
    // binary float, so two medians shown as the same cents could differ by
    // 2e-16 and read "-0,00 €" with the sentence of a negative difference)
    roundMedian?: true
    // v0.20.0 (Batch 6 Lane G, piece G): the fewest evaluable answers every
    // version needs before the difference is taken (a whole number; default
    // 1, as before). Below it in any version the difference and its
    // interval stay null and emptyGroup is true, so the outcome's emptyKey
    // text, the "–" and the figure without a direction sentence appear: a
    // share of a single person has a point interval, and Newcombe's
    // interval would ignore that version's uncertainty (8 of 9 against 0 of
    // 1 read +88.9 [+56.5; +98.0] instead of [+3.2; +98.0]). Give such an
    // outcome its emptyKey: the platform's own texts speak of a version
    // without answers. Entry 53 sets 2
    minEvaluable?: number
}

// v0.17.0 (Lane G1): the fixed axis of a group outcome's figure
export interface PresenterGroupOutcomePlot {
    domain: "scale" | "fixed"
    range: { min: number; max: number }
    bars?: true
}

// the task's sentences for the sign of a difference and the sentence that
// always follows them (full message keys)
export interface PresenterGroupDirectionKeys {
    positive: string
    zero: string
    negative: string
    always: string
}

// v0.17.0 (Lane G1): a table per version under the group comparison
// (dashboard, the device columns and, unless projector is false, the
// projector): counts, shares and means of the received summaries, each
// counted by the SERVER's assignment of the device (GroupRow.assignment),
// never by a level the summary names; no interval, no difference.
// builtIn: rows from the group counts, by name: "assigned", "started",
// "startedNotCompleted" (started minus finished, never below 0),
// "completed" (summaries received) and "excluded" (received summaries left
// out by the quality rule or after a closing reveal); the flow rows stand
// first in the order given, "excluded" closes the table after the task's rows
export type PresenterGroupTableBuiltIn = "assigned" | "started" | "startedNotCompleted" | "completed" | "excluded"

// "count": the persons whose value is true or a number other than 0;
// "share": that count as a percent of the persons with a value (true,
// false or a number); "mean": the mean of the values (true = 1, false = 0).
// A value of null leaves the person out of the row
export type PresenterGroupTableStatistic = "count" | "share" | "mean"

export interface PresenterGroupTableRowDefinition {
    id: string
    label: string
    labelKey?: string
    // the versions the row applies to (the others show "–"); all without it
    levels?: string[]
    statistic: PresenterGroupTableStatistic
    // default: a whole count, a percent without decimals, a number with one decimal
    value?: PresenterValueSpec
    // also the summaries left out (quality rule, after the reveal); default: the counted ones only
    includeExcluded?: boolean
    // v0.17.10 (entry 30, a foundation request): false keeps the row on the
    // dashboard and in the device columns but leaves it out of the
    // projector's table, which has room for about ten rows at 1280 x 720
    projector?: false
    getValue: (summary: Record<string, unknown>) => number | boolean | null
}

export interface PresenterGroupTableDefinition {
    title: string
    titleKey?: string
    // the line under the title (a full message key)
    descriptionKey?: string
    builtIn?: PresenterGroupTableBuiltIn[]
    rows: PresenterGroupTableRowDefinition[]
    // false: the dashboard and the device columns only, not on the projector
    projector?: false
}

// How a task compares the versions of its condition factor
// (TaskAssignmentDesign.condition): its outcomes, the levels in display
// order, and which level is subtracted from which. No paired difference:
// the groups are different students.
export interface PresenterGroupsDefinition {
    factorKey: string
    levels: PresenterGroupLevel[]
    outcomes: PresenterGroupOutcomeDefinition[]
    // the difference is the second level's value minus the first's
    differenceBetween: readonly [string, string]
    // a counterbalance factor whose cells the dashboard lists as a check
    cells?: { factorKey: string; levels: PresenterGroupLevel[] }
    // the task's sentences for the sign of a difference and the sentence
    // that always follows them (full message keys)
    directionKeys?: { positive: string; zero: string; negative: string; always: string }
    // the presenter's cards (over everyone) come before the group outcomes,
    // under their own title, and the outcomes under theirs (representativeness:
    // the conjunction part first, then the base rates)
    cardsFirst?: { cardsTitle: string; cardsTitleKey?: string; outcomesTitle: string; outcomesTitleKey?: string }
    // v0.17.0 (Lane G1), only for tasks that ask for them: a table per
    // version (PresenterGroupTableDefinition); a line under the results
    // title on the dashboard and the projector (a full message key); with
    // several outcomes the projector gives every outcome its own column with
    // the difference, the group line, the figure, the direction sentence and
    // the small-group line, instead of the number panels
    table?: PresenterGroupTableDefinition
    captionKey?: string
    projectorFigures?: true
    // v0.21.0: on the projector the figure keeps the figure floor and the
    // lines around it the text floor (projectorFigureFloor and
    // projectorGroupTextSize in projectorLayout.ts); without it nothing changes
    projectorFigureFloor?: true
}

export interface GroupCounts {
    // devices the server assigned to the group
    assigned: number
    // of them, devices that began the task with sharing on
    started: number
    // summaries received from the group (quality-excluded rows included)
    completed: number
    // summaries that count: not quality-excluded and with at least one outcome
    evaluable: number
    // of the summaries that count: with every outcome, with some, with none
    complete: number
    partial: number
    noneValid: number
}

export interface GroupComparisonGroup extends PresenterGroupLevel {
    counts: GroupCounts
}

export interface GroupOutcomeGroupData {
    id: string
    metric: PresenterMetric | null
    // summaries that count for this outcome, and completed summaries of the group without it
    evaluable: number
    missing: number
    // the raw values (medians, and means with dots), capped like the paired pairs
    values?: number[]
    // the second figure of the group (secondary), as a mean
    secondary?: number | null
}

export interface GroupComparisonCell extends PresenterGroupLevel {
    groupId: string
    evaluable: number
    metric: PresenterMetric | null
}

export interface GroupOutcomeData {
    id: string
    label: string
    labelKey?: string
    value: PresenterValueSpec
    statistic: "proportion" | "mean" | "median"
    groups: GroupOutcomeGroupData[]
    difference: {
        label: string
        labelKey?: string
        value: PresenterValueSpec
        // the difference is the minuend's value minus the subtrahend's
        minuend: string
        subtrahend: string
        // null while a group has no evaluable answer
        estimate: number | null
        // null for medians (no interval)
        ciLow: number | null
        ciHigh: number | null
    }
    differenceReference?: { value: number; label: string; labelKey?: string }
    reference?: { value?: number; byGroup?: Record<string, number>; label: string; labelKey?: string; source?: string; url?: string }
    shown?: { label: string; labelKey?: string; byGroup: Record<string, number> }
    secondary?: { label: string; labelKey?: string; value: PresenterValueSpec }
    // a group with one to four evaluable answers: the difference may swing
    smallGroups: boolean
    // a group without an evaluable answer: no difference yet
    emptyGroup: boolean
    cells: GroupComparisonCell[] | null
    // the groups as series, for the conditions plot (proportions and means);
    // v0.17.0: on the outcome's fixed axis (range, bars) where it asks for one
    plot: InstructorPresenterPlot
    // v0.17.0 (Lane G1), only for outcomes that ask for them
    // (PresenterGroupOutcomeDefinition)
    emptyKey?: string
    scopeKey?: string
    directionKeys?: PresenterGroupDirectionKeys
    // v0.17.10 (entry 30): the outcome's own words for the missing values
    missingKey?: string
}

// v0.17.0 (Lane G1): one cell of the table per version: the row's count,
// share or mean and the persons behind it; null where the row does not
// apply to the version ("–"); amount null while nobody has a value (a share
// or a mean)
export interface PresenterGroupTableCell {
    amount: number | null
    n: number
}

export interface PresenterGroupTableRow {
    id: string
    label: string
    labelKey?: string
    statistic: PresenterGroupTableStatistic
    value: PresenterValueSpec
    // by version id
    cells: Record<string, PresenterGroupTableCell | null>
    // v0.17.10 (entry 30): not in the projector's table
    projector?: false
}

export interface PresenterGroupTable {
    title: string
    titleKey?: string
    descriptionKey?: string
    rows: PresenterGroupTableRow[]
    projector?: false
}

export interface GroupComparisonData {
    factorKey: string
    groups: GroupComparisonGroup[]
    outcomes: GroupOutcomeData[]
    // over all outcomes
    smallGroups: boolean
    emptyGroup: boolean
    directionKeys?: { positive: string; zero: string; negative: string; always: string }
    cardsFirst?: { cardsTitle: string; cardsTitleKey?: string; outcomesTitle: string; outcomesTitleKey?: string }
    // v0.17.0 (Lane G1), only for tasks that ask for them
    // (PresenterGroupsDefinition)
    captionKey?: string
    projectorFigures?: true
    table?: PresenterGroupTable
    // v0.21.0, only for tasks that ask for it (PresenterGroupsDefinition)
    projectorFigureFloor?: true
}

export interface GroupRow {
    summary: Record<string, unknown>
    // the server's assignment of the device: the only word that counts. A
    // row without one (a page that never asked, a forged summary) belongs
    // to no group and is left out of the comparison
    assignment: Record<string, string> | null | undefined
    excluded: boolean
}

export interface AssignedDevice {
    assignment: Record<string, string>
    started: boolean
}

const MAX_GROUP_VALUES = 200

// At most `cap` values: all of them sorted, or above the cap an evenly
// spaced sample of the sorted values (the smallest and the largest always
// among them)
export function evenlySpacedSample(values: readonly number[], cap: number): number[] {
    const sorted = [...values].sort((left, right) => left - right)
    if (sorted.length <= cap) return sorted
    if (cap <= 1) return cap === 1 ? [sorted[0]] : []
    return Array.from({ length: cap }, (_, index) => sorted[Math.round((index * (sorted.length - 1)) / (cap - 1))])
}

function levelOf(row: Pick<GroupRow, "assignment">, factorKey: string): string | null {
    const assigned = row.assignment?.[factorKey]
    return typeof assigned === "string" ? assigned : null
}

// Newcombe's hybrid score interval for the difference of two proportions
// (second minus first) from the two Wilson intervals, in percentage points
function differenceOfProportions(first: PresenterMetric, second: PresenterMetric): { estimate: number; ciLow: number; ciHigh: number } {
    const estimate = second.mean - first.mean
    return {
        estimate,
        ciLow: estimate - Math.sqrt(((second.mean - second.ciLow) ** 2) + ((first.ciHigh - first.mean) ** 2)),
        ciHigh: estimate + Math.sqrt(((second.ciHigh - second.mean) ** 2) + ((first.mean - first.ciLow) ** 2))
    }
}

// Welch's interval for the difference of two means (second minus first)
function differenceOfMeans(first: number[], second: number[]): { estimate: number; ciLow: number; ciHigh: number } {
    const estimate = computeMean(second) - computeMean(first)
    if (first.length < 2 || second.length < 2) return { estimate, ciLow: estimate, ciHigh: estimate }
    const varianceFirst = (computeSampleStandardDeviation(first) ** 2) / first.length
    const varianceSecond = (computeSampleStandardDeviation(second) ** 2) / second.length
    const standardError = Math.sqrt(varianceFirst + varianceSecond)
    if (standardError === 0) return { estimate, ciLow: estimate, ciHigh: estimate }
    const df = ((varianceFirst + varianceSecond) ** 2) / (((varianceFirst ** 2) / (first.length - 1)) + ((varianceSecond ** 2) / (second.length - 1)))
    const halfWidth = tQuantile975(df) * standardError
    return { estimate, ciLow: estimate - halfWidth, ciHigh: estimate + halfWidth }
}

// the median as a metric with a point interval: the dashboard shows no
// interval for medians
function buildMedianMetric(values: number[]): PresenterMetric | null {
    if (values.length === 0) return null
    const median = computeMedianOf(values)
    return { mean: median, ciLow: median, ciHigh: median, count: values.length }
}

function metricOf(outcome: PresenterGroupOutcomeDefinition, values: number[]): PresenterMetric | null {
    if (outcome.statistic === "proportion") return buildProportionMetric(values)
    if (outcome.statistic === "median") {
        const metric = buildMedianMetric(values)
        // v0.17.10 (entry 30): the median at the value's decimals, where the outcome asks for it
        if (!metric || !outcome.roundMedian || typeof outcome.value.decimals !== "number") return metric
        const factor = 10 ** outcome.value.decimals
        const median = Math.round(metric.mean * factor) / factor
        return { ...metric, mean: median, ciLow: median, ciHigh: median }
    }
    return clampMetricToRange(buildPresenterMetric(values), outcome.value)
}

// v0.20.0 (Batch 6 Lane G, piece G): the outcome's minimum of evaluable
// answers per version as a whole number of at least 1 (minEvaluable rounded
// up; absent, not finite or below 1: 1, which changes nothing)
function groupOutcomeMinimum(outcome: PresenterGroupOutcomeDefinition): number {
    const value = outcome.minEvaluable
    return typeof value === "number" && Number.isFinite(value) ? Math.max(1, Math.ceil(value)) : 1
}

export function buildGroupComparisonForDefinition(definition: PresenterGroupsDefinition, rows: GroupRow[], assigned: AssignedDevice[]): GroupComparisonData {
    const { factorKey } = definition
    const [subtrahend, minuend] = definition.differenceBetween
    const countsByLevel = new Map<string, GroupCounts>()
    for (const level of definition.levels) {
        countsByLevel.set(level.id, { assigned: 0, started: 0, completed: 0, evaluable: 0, complete: 0, partial: 0, noneValid: 0 })
    }
    for (const device of assigned) {
        const counts = countsByLevel.get(device.assignment[factorKey] ?? "")
        if (!counts) continue
        counts.assigned += 1
        if (device.started) counts.started += 1
    }

    // the values per outcome and level, and per cell
    const valuesByOutcome = new Map<string, Map<string, number[]>>()
    const secondaryByOutcome = new Map<string, Map<string, number[]>>()
    const cellValues = new Map<string, number[]>()
    for (const outcome of definition.outcomes) {
        valuesByOutcome.set(outcome.id, new Map(definition.levels.map((level) => [level.id, [] as number[]])))
        secondaryByOutcome.set(outcome.id, new Map(definition.levels.map((level) => [level.id, [] as number[]])))
    }
    for (const row of rows) {
        const level = levelOf(row, factorKey)
        const counts = level === null ? undefined : countsByLevel.get(level)
        if (level === null || !counts) continue
        counts.completed += 1
        if (row.excluded) continue
        let valid = 0
        const cell = definition.cells ? levelOf(row, definition.cells.factorKey) : null
        for (const outcome of definition.outcomes) {
            const value = outcome.getValue(row.summary)
            if (value === null || !Number.isFinite(value)) continue
            valid += 1
            valuesByOutcome.get(outcome.id)!.get(level)!.push(value)
            const secondary = outcome.secondary?.getValue(row.summary)
            if (typeof secondary === "number" && Number.isFinite(secondary)) secondaryByOutcome.get(outcome.id)!.get(level)!.push(secondary)
            if (cell !== null) {
                const key = `${outcome.id}/${level}/${cell}`
                cellValues.set(key, [...(cellValues.get(key) ?? []), value])
            }
        }
        if (valid > 0) counts.evaluable += 1
        if (valid === definition.outcomes.length) counts.complete += 1
        else if (valid > 0) counts.partial += 1
        else counts.noneValid += 1
    }

    const groups: GroupComparisonGroup[] = definition.levels.map((level) => ({ ...level, counts: countsByLevel.get(level.id)! }))

    const outcomes: GroupOutcomeData[] = definition.outcomes.map((outcome) => {
        const byLevel = valuesByOutcome.get(outcome.id)!
        const outcomeGroups: GroupOutcomeGroupData[] = definition.levels.map((level) => {
            const values = byLevel.get(level.id)!
            const secondaryValues = secondaryByOutcome.get(outcome.id)!.get(level.id)!
            return {
                id: level.id,
                metric: metricOf(outcome, values),
                evaluable: values.length,
                missing: Math.max(0, countsByLevel.get(level.id)!.completed - values.length),
                ...(outcome.statistic === "median" || outcome.dots ? { values: values.slice(0, MAX_GROUP_VALUES) } : {}),
                ...(outcome.secondary ? { secondary: secondaryValues.length > 0 ? computeMean(secondaryValues) : null } : {})
            }
        })
        const first = outcomeGroups.find((group) => group.id === subtrahend)
        const second = outcomeGroups.find((group) => group.id === minuend)
        // v0.20.0 (Batch 6 Lane G, piece G): a version below the outcome's
        // minimum leaves the difference open (minEvaluable; never with 1)
        const minimum = groupOutcomeMinimum(outcome)
        const belowMinimum = minimum > 1 && outcomeGroups.some((group) => group.evaluable < minimum)
        let difference: { estimate: number; ciLow: number | null; ciHigh: number | null } | null = null
        if (!belowMinimum && first?.metric && second?.metric) {
            if (outcome.statistic === "proportion") difference = differenceOfProportions(first.metric, second.metric)
            else if (outcome.statistic === "mean") difference = differenceOfMeans(byLevel.get(subtrahend) ?? [], byLevel.get(minuend) ?? [])
            else difference = { estimate: second.metric.mean - first.metric.mean, ciLow: null, ciHigh: null }
        }
        return {
            id: outcome.id,
            label: outcome.label,
            labelKey: outcome.labelKey,
            value: outcome.value,
            statistic: outcome.statistic,
            groups: outcomeGroups,
            difference: {
                label: outcome.difference.label,
                labelKey: outcome.difference.labelKey,
                value: outcome.difference.value,
                minuend,
                subtrahend,
                estimate: difference?.estimate ?? null,
                ciLow: difference?.ciLow ?? null,
                ciHigh: difference?.ciHigh ?? null
            },
            ...(outcome.reference ? { reference: outcome.reference } : {}),
            ...(outcome.differenceReference ? { differenceReference: outcome.differenceReference } : {}),
            ...(outcome.shown ? { shown: outcome.shown } : {}),
            ...(outcome.secondary ? { secondary: { label: outcome.secondary.label, labelKey: outcome.secondary.labelKey, value: outcome.secondary.value } } : {}),
            smallGroups: outcomeGroups.some((group) => group.evaluable > 0 && group.evaluable < SMALL_GROUP_LIMIT),
            emptyGroup: belowMinimum || outcomeGroups.some((group) => group.evaluable === 0),
            cells: definition.cells
                ? definition.levels.flatMap((level) => definition.cells!.levels.map((cell) => {
                    const values = cellValues.get(`${outcome.id}/${level.id}/${cell.id}`) ?? []
                    return { ...cell, groupId: level.id, evaluable: values.length, metric: metricOf(outcome, values) }
                }))
                : null,
            plot: {
                connection: "discrete",
                // v0.17.0: the outcome's fixed axis where it asks for one
                domain: outcome.plot ? outcome.plot.domain : outcome.statistic === "proportion" ? "percent" : "tight",
                value: groupOutcomeAxisValue(outcome),
                series: definition.levels.map((level) => ({
                    id: level.id,
                    label: level.label,
                    labelKey: level.labelKey,
                    value: outcome.value,
                    metric: outcomeGroups.find((group) => group.id === level.id)?.metric ?? null
                })),
                showCounts: true,
                ...(outcome.plot ? { range: { min: outcome.plot.range.min, max: outcome.plot.range.max } } : {}),
                ...(outcome.plot?.bars ? { bars: true as const } : {})
            },
            // v0.17.0 (Lane G1): the outcome's own texts, where it has them
            ...(outcome.emptyKey ? { emptyKey: outcome.emptyKey } : {}),
            ...(outcome.scopeKey ? { scopeKey: outcome.scopeKey } : {}),
            ...(outcome.directionKeys ? { directionKeys: { ...outcome.directionKeys } } : {}),
            // v0.17.10 (entry 30): the line of the missing values in the outcome's words
            ...(outcome.missingKey ? { missingKey: outcome.missingKey } : {})
        }
    })

    const table = definition.table ? buildGroupTable(definition, rows, countsByLevel) : null

    return {
        factorKey,
        groups,
        outcomes,
        smallGroups: outcomes.some((outcome) => outcome.smallGroups),
        emptyGroup: outcomes.some((outcome) => outcome.emptyGroup),
        ...(definition.directionKeys ? { directionKeys: definition.directionKeys } : {}),
        ...(definition.cardsFirst ? { cardsFirst: definition.cardsFirst } : {}),
        // v0.17.0 (Lane G1), only where the task asks for them
        ...(definition.captionKey ? { captionKey: definition.captionKey } : {}),
        ...(definition.projectorFigures ? { projectorFigures: true as const } : {}),
        ...(table ? { table } : {}),
        ...(definition.projectorFigureFloor ? { projectorFigureFloor: true as const } : {})
    }
}

// v0.17.0 (Lane G1): the axis spec of a group outcome's figure: the
// outcome's own spec, but on a rating scale of whole steps (a tick at
// every step) the ticks read without decimals ("7", not "7.00"); the
// values themselves keep the outcome's decimals
function groupOutcomeAxisValue(outcome: PresenterGroupOutcomeDefinition): PresenterValueSpec {
    const plot = outcome.plot
    if (!plot || plot.domain !== "scale") return outcome.value
    const { min, max } = plot.range
    const wholeSteps = Number.isInteger(min) && Number.isInteger(max) && max > min && max - min <= 10
    return wholeSteps && typeof outcome.value.decimals === "number" && outcome.value.decimals > 0 ? { ...outcome.value, decimals: 0 } : outcome.value
}

const GROUP_TABLE_DEFAULT_VALUES: Record<PresenterGroupTableStatistic, PresenterValueSpec> = {
    count: { format: "count" },
    share: { format: "percent", decimals: 0 },
    mean: { format: "number", decimals: 1 }
}

const GROUP_TABLE_BUILT_IN_LABELS: Record<PresenterGroupTableBuiltIn, string> = {
    assigned: "Assigned",
    started: "Started",
    startedNotCompleted: "Started without finishing",
    completed: "Finished",
    excluded: "Left out (quality rule or after the reveal)"
}

// a value of a table row: true or a number other than 0 counts
function isTableHit(value: number | boolean): boolean {
    return value === true || (typeof value === "number" && value !== 0)
}

// v0.17.0 (Lane G1): the table per version, over the received summaries of
// every version by the server's assignment
function buildGroupTable(definition: PresenterGroupsDefinition, rows: GroupRow[], countsByLevel: Map<string, GroupCounts>): PresenterGroupTable {
    const table = definition.table!
    const levelIds = definition.levels.map((level) => level.id)
    const received = new Map(levelIds.map((id) => [id, [] as GroupRow[]]))
    for (const row of rows) {
        const level = levelOf(row, definition.factorKey)
        if (level !== null) received.get(level)?.push(row)
    }
    const builtInRow = (id: PresenterGroupTableBuiltIn): PresenterGroupTableRow => ({
        id,
        label: GROUP_TABLE_BUILT_IN_LABELS[id],
        labelKey: `${DESIGN_PREFIX}.table.builtIn.${id}`,
        statistic: "count",
        value: GROUP_TABLE_DEFAULT_VALUES.count,
        cells: Object.fromEntries(levelIds.map((level) => {
            const counts = countsByLevel.get(level)!
            const amount = id === "assigned" ? counts.assigned
                : id === "started" ? counts.started
                : id === "startedNotCompleted" ? Math.max(0, counts.started - counts.completed)
                : id === "completed" ? counts.completed
                : (received.get(level) ?? []).filter((row) => row.excluded).length
            return [level, { amount, n: amount }]
        }))
    })
    const taskRow = (row: PresenterGroupTableRowDefinition): PresenterGroupTableRow => ({
        id: row.id,
        label: row.label,
        ...(row.labelKey ? { labelKey: row.labelKey } : {}),
        statistic: row.statistic,
        value: row.value ?? GROUP_TABLE_DEFAULT_VALUES[row.statistic],
        // v0.17.10 (entry 30): a row the projector's table leaves out
        ...(row.projector === false ? { projector: false as const } : {}),
        cells: Object.fromEntries(levelIds.map((level) => {
            if (row.levels && !row.levels.includes(level)) return [level, null]
            const values = (received.get(level) ?? [])
                .filter((item) => row.includeExcluded === true || !item.excluded)
                .map((item) => row.getValue(item.summary))
                .filter((value): value is number | boolean => typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value)))
            const n = values.length
            const hits = values.filter(isTableHit).length
            const amount = row.statistic === "count" ? hits
                : n === 0 ? null
                : row.statistic === "share" ? (100 * hits) / n
                : computeMean(values.map((value) => (typeof value === "boolean" ? (value ? 1 : 0) : value)))
            return [level, { amount, n }]
        }))
    })
    const builtIn = table.builtIn ?? []
    return {
        title: table.title,
        ...(table.titleKey ? { titleKey: table.titleKey } : {}),
        ...(table.descriptionKey ? { descriptionKey: table.descriptionKey } : {}),
        rows: [
            ...builtIn.filter((id) => id !== "excluded").map(builtInRow),
            ...table.rows.map(taskRow),
            ...builtIn.filter((id) => id === "excluded").map(builtInRow)
        ],
        ...(table.projector === false ? { projector: false as const } : {})
    }
}

// the comparison of a task's groups, null for a task without one
export function buildGroupComparison(taskName: string, rows: GroupRow[], assigned: AssignedDevice[]): GroupComparisonData | null {
    const definition = Object.prototype.hasOwnProperty.call(presenterDefinitions, taskName) ? presenterDefinitions[taskName].groups : undefined
    return definition ? buildGroupComparisonForDefinition(definition, rows, assigned) : null
}

const labels = {
    valid: `${LABEL_PREFIX}.valid`,
    invalid: `${LABEL_PREFIX}.invalid`,
    neutral: `${LABEL_PREFIX}.neutral`,
    congruent: `${LABEL_PREFIX}.congruent`,
    incongruent: `${LABEL_PREFIX}.incongruent`,
    mixed: `${LABEL_PREFIX}.mixed`,
    cued: `${LABEL_PREFIX}.cued`,
    uncued: `${LABEL_PREFIX}.uncued`,
    corresponding: `${LABEL_PREFIX}.corresponding`,
    nonCorresponding: `${LABEL_PREFIX}.nonCorresponding`,
    clear: `${LABEL_PREFIX}.clear`,
    degraded: `${LABEL_PREFIX}.degraded`,
    physicalMatch: `${LABEL_PREFIX}.physicalMatch`,
    nameMatch: `${LABEL_PREFIX}.nameMatch`,
    differentNames: `${LABEL_PREFIX}.differentNames`,
    physicalIdentityAccuracy: `${LABEL_PREFIX}.physicalIdentityAccuracy`,
    nameIdentityAccuracy: `${LABEL_PREFIX}.nameIdentityAccuracy`,
    differentNamesAccuracy: `${LABEL_PREFIX}.differentNamesAccuracy`,
    sequence: `${LABEL_PREFIX}.sequence`,
    random: `${LABEL_PREFIX}.random`,
    repeat: `${LABEL_PREFIX}.repeat`,
    switch: `${LABEL_PREFIX}.switch`,
    simple: `${LABEL_PREFIX}.simple`,
    goNoGo: `${LABEL_PREFIX}.goNoGo`,
    choice: `${LABEL_PREFIX}.choice`,
    alerting: `${LABEL_PREFIX}.alerting`,
    orienting: `${LABEL_PREFIX}.orienting`,
    conflict: `${LABEL_PREFIX}.conflict`,
    global: `${LABEL_PREFIX}.global`,
    local: `${LABEL_PREFIX}.local`,
    setSize2: `${LABEL_PREFIX}.setSize2`,
    setSize4: `${LABEL_PREFIX}.setSize4`,
    setSize6: `${LABEL_PREFIX}.setSize6`,
    lag2: `${LABEL_PREFIX}.lag2`,
    lag4: `${LABEL_PREFIX}.lag4`,
    lag8: `${LABEL_PREFIX}.lag8`,
    coherence5: `${LABEL_PREFIX}.coherence5`,
    coherence15: `${LABEL_PREFIX}.coherence15`,
    coherence30: `${LABEL_PREFIX}.coherence30`,
    angle0: `${LABEL_PREFIX}.angle0`,
    angle60: `${LABEL_PREFIX}.angle60`,
    angle120: `${LABEL_PREFIX}.angle120`,
    angle180: `${LABEL_PREFIX}.angle180`,
    length3: `${LABEL_PREFIX}.length3`,
    length4: `${LABEL_PREFIX}.length4`,
    length5: `${LABEL_PREFIX}.length5`,
    length6: `${LABEL_PREFIX}.length6`,
    length7: `${LABEL_PREFIX}.length7`,
    featureSearch: `${LABEL_PREFIX}.featureSearch`,
    conjunctionSearch: `${LABEL_PREFIX}.conjunctionSearch`,
    vsFeature8: `${LABEL_PREFIX}.vsFeature8`,
    vsFeature16: `${LABEL_PREFIX}.vsFeature16`,
    vsFeature24: `${LABEL_PREFIX}.vsFeature24`,
    vsFeature32: `${LABEL_PREFIX}.vsFeature32`,
    vsConjunction8: `${LABEL_PREFIX}.vsConjunction8`,
    vsConjunction16: `${LABEL_PREFIX}.vsConjunction16`,
    vsConjunction24: `${LABEL_PREFIX}.vsConjunction24`,
    vsConjunction32: `${LABEL_PREFIX}.vsConjunction32`,
    vsItemsAxis: `${LABEL_PREFIX}.vsItemsAxis`,
    vsMainTitle: `${LABEL_PREFIX}.vsMainTitle`,
    lplFrequentPart1: `${LABEL_PREFIX}.lplFrequentPart1`,
    lplOtherPart1: `${LABEL_PREFIX}.lplOtherPart1`,
    lplFrequentPart2: `${LABEL_PREFIX}.lplFrequentPart2`,
    lplOtherPart2: `${LABEL_PREFIX}.lplOtherPart2`,
    lplEffectPart2: `${LABEL_PREFIX}.lplEffectPart2`,
    lplEffectNoRep: `${LABEL_PREFIX}.lplEffectNoRep`,
    lplEffectNoRep2: `${LABEL_PREFIX}.lplEffectNoRep2`,
    lplRepeatBenefit: `${LABEL_PREFIX}.lplRepeatBenefit`,
    lplAwareness: `${LABEL_PREFIX}.lplAwareness`,
    hitRate: `${LABEL_PREFIX}.hitRate`,
    falseAlarmRate: `${LABEL_PREFIX}.falseAlarmRate`,
    criterion: `${LABEL_PREFIX}.criterion`,
    accuracy: `${LABEL_PREFIX}.accuracy`,
    meanRt: `${LABEL_PREFIX}.meanRt`,
    medianRt: `${LABEL_PREFIX}.medianRt`,
    forwardSpan: `${LABEL_PREFIX}.forwardSpan`,
    backwardSpan: `${LABEL_PREFIX}.backwardSpan`,
    forwardAccuracy: `${LABEL_PREFIX}.forwardAccuracy`,
    backwardAccuracy: `${LABEL_PREFIX}.backwardAccuracy`,
    partA: `${LABEL_PREFIX}.partA`,
    partB: `${LABEL_PREFIX}.partB`,
    meanSegmentA: `${LABEL_PREFIX}.meanSegmentA`,
    meanSegmentB: `${LABEL_PREFIX}.meanSegmentB`,
    errorsA: `${LABEL_PREFIX}.errorsA`,
    errorsB: `${LABEL_PREFIX}.errorsB`,
    earlyBlock: `${LABEL_PREFIX}.earlyBlock`,
    lateBlock: `${LABEL_PREFIX}.lateBlock`,
    fatigueCost: `${LABEL_PREFIX}.fatigueCost`,
    noGoAccuracy: `${LABEL_PREFIX}.noGoAccuracy`,
    choiceAccuracy: `${LABEL_PREFIX}.choiceAccuracy`,
    goNoGoCost: `${LABEL_PREFIX}.goNoGoCost`,
    choiceCost: `${LABEL_PREFIX}.choiceCost`,
    interferenceEffect: `${LABEL_PREFIX}.interferenceEffect`,
    goAccuracy: `${LABEL_PREFIX}.goAccuracy`,
    stopSuccessRate: `${LABEL_PREFIX}.stopSuccessRate`,
    stopDelay: `${LABEL_PREFIX}.stopDelay`,
    t1Accuracy: `${LABEL_PREFIX}.t1Accuracy`,
    overallAccuracy: `${LABEL_PREFIX}.overallAccuracy`,
    mrErrorsTitle: `${LABEL_PREFIX}.mrErrorsTitle`,
    navonCongruencyTitle: `${LABEL_PREFIX}.navonCongruencyTitle`,
    maxSpanReached: `${LABEL_PREFIX}.maxSpanReached`,
    featureSlope: `${LABEL_PREFIX}.featureSlope`,
    conjunctionSlope: `${LABEL_PREFIX}.conjunctionSlope`,
    congruentError: `${LABEL_PREFIX}.congruentError`,
    incongruentError: `${LABEL_PREFIX}.incongruentError`,
    featureError: `${LABEL_PREFIX}.featureError`,
    conjunctionError: `${LABEL_PREFIX}.conjunctionError`,
    errorRate: `${LABEL_PREFIX}.errorRate`,
    equalLengthBias: `${LABEL_PREFIX}.equalLengthBias`,
    reversalRate: `${LABEL_PREFIX}.reversalRate`,
    lapseCount: `${LABEL_PREFIX}.lapseCount`,
    slowTrials: `${LABEL_PREFIX}.slowTrials`,
    rtVariability: `${LABEL_PREFIX}.rtVariability`,
    timeoutRate: `${LABEL_PREFIX}.timeoutRate`,
    categoriesCompleted: `${LABEL_PREFIX}.categoriesCompleted`,
    totalErrors: `${LABEL_PREFIX}.totalErrors`,
    perseverativeErrors: `${LABEL_PREFIX}.perseverativeErrors`,
    // card sorting 1.0; published presenter snapshots of 1.0 sessions still
    // carry this label key
    setShiftCost: `${LABEL_PREFIX}.setShiftCost`,
    trialsToFirstCategory: `${LABEL_PREFIX}.trialsToFirstCategory`,
    failuresToMaintainSet: `${LABEL_PREFIX}.failuresToMaintainSet`,
    cardSortCategory1: `${LABEL_PREFIX}.cardSortCategory1`,
    cardSortCategory2: `${LABEL_PREFIX}.cardSortCategory2`,
    cardSortCategory3: `${LABEL_PREFIX}.cardSortCategory3`,
    cardSortCategory4: `${LABEL_PREFIX}.cardSortCategory4`,
    cardSortCategory5: `${LABEL_PREFIX}.cardSortCategory5`,
    cardSortCategory6: `${LABEL_PREFIX}.cardSortCategory6`,
    rteSingle: `${LABEL_PREFIX}.rteSingle`,
    rteRedundant: `${LABEL_PREFIX}.rteRedundant`,
    rteLeft: `${LABEL_PREFIX}.rteLeft`,
    rteRight: `${LABEL_PREFIX}.rteRight`,
    rteGainVsFaster: `${LABEL_PREFIX}.rteGainVsFaster`,
    rteMissed: `${LABEL_PREFIX}.rteMissed`,
    rteEarly: `${LABEL_PREFIX}.rteEarly`,
    ddLaterChoices: `${LABEL_PREFIX}.ddLaterChoices`,
    ddFirstLater: `${LABEL_PREFIX}.ddFirstLater`,
    ddAtBoundary: `${LABEL_PREFIX}.ddAtBoundary`,
    dsForwardCeiling: `${LABEL_PREFIX}.dsForwardCeiling`,
    dsBackwardCeiling: `${LABEL_PREFIX}.dsBackwardCeiling`,
    dsForwardBelowStart: `${LABEL_PREFIX}.dsForwardBelowStart`,
    dsBackwardBelowStart: `${LABEL_PREFIX}.dsBackwardBelowStart`,
    clFrequent: `${LABEL_PREFIX}.clFrequent`,
    clRare: `${LABEL_PREFIX}.clRare`,
    clErrFrequent: `${LABEL_PREFIX}.clErrFrequent`,
    clErrRare: `${LABEL_PREFIX}.clErrRare`,
    clBlock1: `${LABEL_PREFIX}.clBlock1`,
    clBlock2: `${LABEL_PREFIX}.clBlock2`,
    clBlock3: `${LABEL_PREFIX}.clBlock3`,
    clNamedEffect: `${LABEL_PREFIX}.clNamedEffect`,
    clNotNamedEffect: `${LABEL_PREFIX}.clNotNamedEffect`,
    clNoticed: `${LABEL_PREFIX}.clNoticed`,
    clAwarenessCorrect: `${LABEL_PREFIX}.clAwarenessCorrect`,
    clNoticedNo: `${LABEL_PREFIX}.clNoticedNo`,
    clNoticedUnsure: `${LABEL_PREFIX}.clNoticedUnsure`,
    clConfidence: `${LABEL_PREFIX}.clConfidence`,
    spmAccuracy: `${LABEL_PREFIX}.spmAccuracy`,
    framingRisky: `${LABEL_PREFIX}.framingRisky`,
    framingSkipped: `${LABEL_PREFIX}.framingSkipped`,
    framingDifference: `${LABEL_PREFIX}.framingDifference`,
    framingSafeFirst: `${LABEL_PREFIX}.framingSafeFirst`,
    framingRiskyFirst: `${LABEL_PREFIX}.framingRiskyFirst`,
    anchoringSkippedComparisons: `${LABEL_PREFIX}.anchoringSkippedComparisons`,
    anchoringDifference: `${LABEL_PREFIX}.anchoringDifference`,
    repK1Violation: `${LABEL_PREFIX}.repK1Violation`,
    repK2Violation: `${LABEL_PREFIX}.repK2Violation`,
    repK1Equal: `${LABEL_PREFIX}.repK1Equal`,
    repK2Equal: `${LABEL_PREFIX}.repK2Equal`,
    repDifference: `${LABEL_PREFIX}.repDifference`,
    repDeviation: `${LABEL_PREFIX}.repDeviation`,
    spPrimacy: `${LABEL_PREFIX}.spPrimacy`,
    spRecency: `${LABEL_PREFIX}.spRecency`,
    spIntrusions: `${LABEL_PREFIX}.spIntrusions`,
    spUnknown: `${LABEL_PREFIX}.spUnknown`,
    spFuzzyExtra: `${LABEL_PREFIX}.spFuzzyExtra`,
    // v0.20.9: the Sperling settings in the methods block
    sprSettingFieldMs: `${LABEL_PREFIX}.sprSettingFieldMs`,
    sprSettingAnswer: `${LABEL_PREFIX}.sprSettingAnswer`,
    sprSettingRowLength: `${LABEL_PREFIX}.sprSettingRowLength`,
    // v0.20.9: the filler task
    spByFillerTitle: `${LABEL_PREFIX}.spByFillerTitle`,
    spWholeClassTitle: `${LABEL_PREFIX}.spWholeClassTitle`,
    spGroupNoFiller: `${LABEL_PREFIX}.spGroupNoFiller`,
    spGroupFiller: `${LABEL_PREFIX}.spGroupFiller`,
    spPositionAxis: `${LABEL_PREFIX}.spPositionAxis`,
    spPrimacyNoFiller: `${LABEL_PREFIX}.spPrimacyNoFiller`,
    spPrimacyFiller: `${LABEL_PREFIX}.spPrimacyFiller`,
    spRecencyNoFiller: `${LABEL_PREFIX}.spRecencyNoFiller`,
    spRecencyFiller: `${LABEL_PREFIX}.spRecencyFiller`,
    spMethodsTitle: `${LABEL_PREFIX}.spMethodsTitle`,
    spInCurve: `${LABEL_PREFIX}.spInCurve`,
    spLeftOut: `${LABEL_PREFIX}.spLeftOut`,
    spRunsFiller: `${LABEL_PREFIX}.spRunsFiller`,
    spmRelated: `${LABEL_PREFIX}.spmRelated`,
    spmUnrelated: `${LABEL_PREFIX}.spmUnrelated`,
    spmAccRelated: `${LABEL_PREFIX}.spmAccRelated`,
    spmAccUnrelated: `${LABEL_PREFIX}.spmAccUnrelated`,
    spmAccNonword: `${LABEL_PREFIX}.spmAccNonword`,
    spmTimeouts: `${LABEL_PREFIX}.spmTimeouts`,
    afpMatch: `${LABEL_PREFIX}.afpMatch`,
    afpMismatch: `${LABEL_PREFIX}.afpMismatch`,
    afpPP: `${LABEL_PREFIX}.afpPP`,
    afpNN: `${LABEL_PREFIX}.afpNN`,
    afpPN: `${LABEL_PREFIX}.afpPN`,
    afpNP: `${LABEL_PREFIX}.afpNP`,
    afpAccPP: `${LABEL_PREFIX}.afpAccPP`,
    afpAccNN: `${LABEL_PREFIX}.afpAccNN`,
    afpAccPN: `${LABEL_PREFIX}.afpAccPN`,
    afpAccNP: `${LABEL_PREFIX}.afpAccNP`,
    afpAccuracy: `${LABEL_PREFIX}.afpAccuracy`,
    fsjSmall: `${LABEL_PREFIX}.fsjSmall`,
    fsjLarge: `${LABEL_PREFIX}.fsjLarge`,
    fsjExpected: `${LABEL_PREFIX}.fsjExpected`,
    fsjActual: `${LABEL_PREFIX}.fsjActual`,
    fsjJolDiff: `${LABEL_PREFIX}.fsjJolDiff`,
    fsjRecallDiff: `${LABEL_PREFIX}.fsjRecallDiff`,
    fsjPairTitle: `${LABEL_PREFIX}.fsjPairTitle`,
    fsjRecallAll: `${LABEL_PREFIX}.fsjRecallAll`,
    fsjCalibSmall: `${LABEL_PREFIX}.fsjCalibSmall`,
    fsjCalibLarge: `${LABEL_PREFIX}.fsjCalibLarge`,
    fsjCalibDiff: `${LABEL_PREFIX}.fsjCalibDiff`,
    fsjJolMissing: `${LABEL_PREFIX}.fsjJolMissing`,
    fsjIntrusions: `${LABEL_PREFIX}.fsjIntrusions`,
    fsjUnknown: `${LABEL_PREFIX}.fsjUnknown`,
    fsjFuzzyExtra: `${LABEL_PREFIX}.fsjFuzzyExtra`,
    fsjReasonTooFew: `${LABEL_PREFIX}.fsjReasonTooFew`,
    fsjReasonInterrupted: `${LABEL_PREFIX}.fsjReasonInterrupted`,
    fsjReasonRepeat: `${LABEL_PREFIX}.fsjReasonRepeat`,
    ccrLoad2: `${LABEL_PREFIX}.ccrLoad2`,
    ccrLoad6: `${LABEL_PREFIX}.ccrLoad6`,
    // v0.33.0: the same labels for a session with four colours as its larger load
    ccrLoad4: `${LABEL_PREFIX}.ccrLoad4`,
    ccrConfirmed4: `${LABEL_PREFIX}.ccrConfirmed4`,
    ccrOmit4: `${LABEL_PREFIX}.ccrOmit4`,
    ccrTech4: `${LABEL_PREFIX}.ccrTech4`,
    ccrRt4: `${LABEL_PREFIX}.ccrRt4`,
    ccrReasonTooFew4: `${LABEL_PREFIX}.ccrReasonTooFew4`,
    ccrConfirmed2: `${LABEL_PREFIX}.ccrConfirmed2`,
    ccrConfirmed6: `${LABEL_PREFIX}.ccrConfirmed6`,
    ccrOmit2: `${LABEL_PREFIX}.ccrOmit2`,
    ccrOmit6: `${LABEL_PREFIX}.ccrOmit6`,
    ccrTech2: `${LABEL_PREFIX}.ccrTech2`,
    ccrTech6: `${LABEL_PREFIX}.ccrTech6`,
    ccrRt2: `${LABEL_PREFIX}.ccrRt2`,
    ccrRt6: `${LABEL_PREFIX}.ccrRt6`,
    ccrProfile: `${LABEL_PREFIX}.ccrProfile`,
    ccrBin1: `${LABEL_PREFIX}.ccrBin1`,
    ccrBin2: `${LABEL_PREFIX}.ccrBin2`,
    ccrBin3: `${LABEL_PREFIX}.ccrBin3`,
    ccrBin4: `${LABEL_PREFIX}.ccrBin4`,
    ccrBin5: `${LABEL_PREFIX}.ccrBin5`,
    ccrBin6: `${LABEL_PREFIX}.ccrBin6`,
    ccrReasonSkipped: `${LABEL_PREFIX}.ccrReasonSkipped`,
    ccrReasonTooFew: `${LABEL_PREFIX}.ccrReasonTooFew`,
    iatA: `${LABEL_PREFIX}.iatA`,
    iatB: `${LABEL_PREFIX}.iatB`,
    iatDAFirst: `${LABEL_PREFIX}.iatDAFirst`,
    iatDBFirst: `${LABEL_PREFIX}.iatDBFirst`,
    iatErrA: `${LABEL_PREFIX}.iatErrA`,
    iatErrB: `${LABEL_PREFIX}.iatErrB`,
    iatDots: `${LABEL_PREFIX}.iatDots`,
    iatZero: `${LABEL_PREFIX}.iatZero`,
    iatReasonRepeat: `${LABEL_PREFIX}.iatReasonRepeat`,
    iatComplete: `${LABEL_PREFIX}.iatComplete`,
    iatReasonStopped: `${LABEL_PREFIX}.iatReasonStopped`,
    iatReasonTechnical: `${LABEL_PREFIX}.iatReasonTechnical`,
    iatReasonOver10s: `${LABEL_PREFIX}.iatReasonOver10s`,
    iatReasonFast: `${LABEL_PREFIX}.iatReasonFast`,
    iatReasonTooFew: `${LABEL_PREFIX}.iatReasonTooFew`,
    iatReasonNoSpread: `${LABEL_PREFIX}.iatReasonNoSpread`,
    teNew: `${LABEL_PREFIX}.teNew`,
    teRepeated: `${LABEL_PREFIX}.teRepeated`,
    teFalse: `${LABEL_PREFIX}.teFalse`,
    teTrue: `${LABEL_PREFIX}.teTrue`,
    teFalseDiff: `${LABEL_PREFIX}.teFalseDiff`,
    teTrueDiff: `${LABEL_PREFIX}.teTrueDiff`,
    tePairTitle: `${LABEL_PREFIX}.tePairTitle`,
    teCombined: `${LABEL_PREFIX}.teCombined`,
    teMissing: `${LABEL_PREFIX}.teMissing`,
    teInterruptedExposure: `${LABEL_PREFIX}.teInterruptedExposure`,
    teReasonRepeat: `${LABEL_PREFIX}.teReasonRepeat`,
    teReasonAborted: `${LABEL_PREFIX}.teReasonAborted`,
    teReasonTooFew: `${LABEL_PREFIX}.teReasonTooFew`,
    teMethodsTitle: `${LABEL_PREFIX}.teMethodsTitle`,
    teValidA: `${LABEL_PREFIX}.teValidA`,
    teValidB: `${LABEL_PREFIX}.teValidB`,
    teFormMeanA: `${LABEL_PREFIX}.teFormMeanA`,
    teFormMeanB: `${LABEL_PREFIX}.teFormMeanB`,
    teFormBalanced: `${LABEL_PREFIX}.teFormBalanced`,
    teCompletedTests: `${LABEL_PREFIX}.teCompletedTests`,
    teMissingTotal: `${LABEL_PREFIX}.teMissingTotal`,
    teInterruptedTestTotal: `${LABEL_PREFIX}.teInterruptedTestTotal`,
    teInterruptedExposureTotal: `${LABEL_PREFIX}.teInterruptedExposureTotal`,
    teMissingInterestTotal: `${LABEL_PREFIX}.teMissingInterestTotal`,
    teConstantRaters: `${LABEL_PREFIX}.teConstantRaters`,
    teRepeats: `${LABEL_PREFIX}.teRepeats`,
    teAborts: `${LABEL_PREFIX}.teAborts`,
    teRunsDe: `${LABEL_PREFIX}.teRunsDe`,
    teRunsEn: `${LABEL_PREFIX}.teRunsEn`,
    teRunsFr: `${LABEL_PREFIX}.teRunsFr`,
    teRunsEs: `${LABEL_PREFIX}.teRunsEs`,
    teRunsIt: `${LABEL_PREFIX}.teRunsIt`,
    teRunsPt: `${LABEL_PREFIX}.teRunsPt`,
    teRunsEl: `${LABEL_PREFIX}.teRunsEl`,
    teRunsPl: `${LABEL_PREFIX}.teRunsPl`,
    teRunsTr: `${LABEL_PREFIX}.teRunsTr`,
    teRunsZh: `${LABEL_PREFIX}.teRunsZh`,
    teRunsJa: `${LABEL_PREFIX}.teRunsJa`,
    teRunsAr: `${LABEL_PREFIX}.teRunsAr`,
    teRunsFa: `${LABEL_PREFIX}.teRunsFa`,
    teRunsHe: `${LABEL_PREFIX}.teRunsHe`,
    teRunsHu: `${LABEL_PREFIX}.teRunsHu`,
    teItemsTitle: `${LABEL_PREFIX}.teItemsTitle`,
    teItemDifference: `${LABEL_PREFIX}.teItemDifference`,
    teTagTrue: `${LABEL_PREFIX}.teTagTrue`,
    teTagFalse: `${LABEL_PREFIX}.teTagFalse`,
    gcLeft: `${LABEL_PREFIX}.gcLeft`,
    gcRight: `${LABEL_PREFIX}.gcRight`,
    gcTechnical: `${LABEL_PREFIX}.gcTechnical`,
    gcChance: `${LABEL_PREFIX}.gcChance`,
    gcThreshold: `${LABEL_PREFIX}.gcThreshold`,
    gcContrastAxis: `${LABEL_PREFIX}.gcContrastAxis`,
    gcCountsTitle: `${LABEL_PREFIX}.gcCountsTitle`,
    gcCountsValid: `${LABEL_PREFIX}.gcCountsValid`,
    gcCountsTimeouts: `${LABEL_PREFIX}.gcCountsTimeouts`,
    gcCountsTechnical: `${LABEL_PREFIX}.gcCountsTechnical`,
    gcCountsOmissionShare: `${LABEL_PREFIX}.gcCountsOmissionShare`,
    gcReasonSkipped: `${LABEL_PREFIX}.gcReasonSkipped`,
    gcReasonEnded: `${LABEL_PREFIX}.gcReasonEnded`,
    gcReasonTooFew: `${LABEL_PREFIX}.gcReasonTooFew`,
    gcRtTitle: `${LABEL_PREFIX}.gcRtTitle`,
    ampPositive: `${LABEL_PREFIX}.ampPositive`,
    ampNeutral: `${LABEL_PREFIX}.ampNeutral`,
    ampNegative: `${LABEL_PREFIX}.ampNegative`,
    ampTimeouts: `${LABEL_PREFIX}.ampTimeouts`,
    ampAnticipations: `${LABEL_PREFIX}.ampAnticipations`,
    ampTechnical: `${LABEL_PREFIX}.ampTechnical`,
    ampSameResponse: `${LABEL_PREFIX}.ampSameResponse`,
    ampAwareSymbols: `${LABEL_PREFIX}.ampAwareSymbols`,
    ampAwarePictures: `${LABEL_PREFIX}.ampAwarePictures`,
    ampAwareBoth: `${LABEL_PREFIX}.ampAwareBoth`,
    ampAwareUnsure: `${LABEL_PREFIX}.ampAwareUnsure`,
    ampAwareNone: `${LABEL_PREFIX}.ampAwareNone`,
    ampReasonRepeat: `${LABEL_PREFIX}.ampReasonRepeat`,
    ampReasonSkipped: `${LABEL_PREFIX}.ampReasonSkipped`,
    ampReasonPracticeFailed: `${LABEL_PREFIX}.ampReasonPracticeFailed`,
    ampReasonIncomplete: `${LABEL_PREFIX}.ampReasonIncomplete`,
    ampReasonTooFew: `${LABEL_PREFIX}.ampReasonTooFew`,
    ampMethodsTitle: `${LABEL_PREFIX}.ampMethodsTitle`,
    ampValidPersons: `${LABEL_PREFIX}.ampValidPersons`,
    ampCompleteRuns: `${LABEL_PREFIX}.ampCompleteRuns`,
    ampIncompleteRuns: `${LABEL_PREFIX}.ampIncompleteRuns`,
    ampTooFewRuns: `${LABEL_PREFIX}.ampTooFewRuns`,
    ampPracticeFailedRuns: `${LABEL_PREFIX}.ampPracticeFailedRuns`,
    ampSkippedRuns: `${LABEL_PREFIX}.ampSkippedRuns`,
    ampRepeatRuns: `${LABEL_PREFIX}.ampRepeatRuns`,
    ampValidJudgements: `${LABEL_PREFIX}.ampValidJudgements`,
    ampTimeoutsTotal: `${LABEL_PREFIX}.ampTimeoutsTotal`,
    ampAnticipationsTotal: `${LABEL_PREFIX}.ampAnticipationsTotal`,
    ampInterruptionsTotal: `${LABEL_PREFIX}.ampInterruptionsTotal`,
    ampTimingTotal: `${LABEL_PREFIX}.ampTimingTotal`,
    ampEarlyPresses: `${LABEL_PREFIX}.ampEarlyPresses`,
    ampSameTotal: `${LABEL_PREFIX}.ampSameTotal`,
    ampPrimeMs: `${LABEL_PREFIX}.ampPrimeMs`,
    ampBlankMs: `${LABEL_PREFIX}.ampBlankMs`,
    ampSymbolMs: `${LABEL_PREFIX}.ampSymbolMs`,
    drmHit: `${LABEL_PREFIX}.drmHit`,
    drmFalseAlarm: `${LABEL_PREFIX}.drmFalseAlarm`,
    drmLureStudied: `${LABEL_PREFIX}.drmLureStudied`,
    drmLureUnstudied: `${LABEL_PREFIX}.drmLureUnstudied`,
    drmLureStudiedShort: `${LABEL_PREFIX}.drmLureStudiedShort`,
    drmLureUnstudiedShort: `${LABEL_PREFIX}.drmLureUnstudiedShort`,
    drmGroupWords: `${LABEL_PREFIX}.drmGroupWords`,
    drmGroupLures: `${LABEL_PREFIX}.drmGroupLures`,
    drmIncomplete: `${LABEL_PREFIX}.drmIncomplete`,
    drmTimeouts: `${LABEL_PREFIX}.drmTimeouts`,
    drmVoided: `${LABEL_PREFIX}.drmVoided`,
    drmReasonRepeat: `${LABEL_PREFIX}.drmReasonRepeat`,
    drmReasonInterrupted: `${LABEL_PREFIX}.drmReasonInterrupted`,
    drmReasonIncomplete: `${LABEL_PREFIX}.drmReasonIncomplete`,
    drmMethodsTitle: `${LABEL_PREFIX}.drmMethodsTitle`,
    drmValidPersons: `${LABEL_PREFIX}.drmValidPersons`,
    drmCompleteRuns: `${LABEL_PREFIX}.drmCompleteRuns`,
    drmIncompleteRuns: `${LABEL_PREFIX}.drmIncompleteRuns`,
    drmInterruptedRuns: `${LABEL_PREFIX}.drmInterruptedRuns`,
    drmRepeatRuns: `${LABEL_PREFIX}.drmRepeatRuns`,
    drmHitPersons: `${LABEL_PREFIX}.drmHitPersons`,
    drmFaPersons: `${LABEL_PREFIX}.drmFaPersons`,
    drmTimeoutsTotal: `${LABEL_PREFIX}.drmTimeoutsTotal`,
    drmVoidedTotal: `${LABEL_PREFIX}.drmVoidedTotal`,
    drmPausesTotal: `${LABEL_PREFIX}.drmPausesTotal`,
    drmResponseWindow: `${LABEL_PREFIX}.drmResponseWindow`,
    drmWordMs: `${LABEL_PREFIX}.drmWordMs`,
    drmThemesTitle: `${LABEL_PREFIX}.drmThemesTitle`,
    drmThemeWord: `${LABEL_PREFIX}.drmThemeWord`,
    drmThemeDifference: `${LABEL_PREFIX}.drmThemeDifference`,
    drmBalanced: `${LABEL_PREFIX}.drmBalanced`,
    sprImmediate: `${LABEL_PREFIX}.sprImmediate`,
    sprDelayed: `${LABEL_PREFIX}.sprDelayed`,
    sprImmTop: `${LABEL_PREFIX}.sprImmTop`,
    sprImmMiddle: `${LABEL_PREFIX}.sprImmMiddle`,
    sprImmBottom: `${LABEL_PREFIX}.sprImmBottom`,
    sprDelTop: `${LABEL_PREFIX}.sprDelTop`,
    sprDelMiddle: `${LABEL_PREFIX}.sprDelMiddle`,
    sprDelBottom: `${LABEL_PREFIX}.sprDelBottom`,
    sprTechnical: `${LABEL_PREFIX}.sprTechnical`,
    sprBlank: `${LABEL_PREFIX}.sprBlank`,
    sprDeadline: `${LABEL_PREFIX}.sprDeadline`,
    sprEmptySlots: `${LABEL_PREFIX}.sprEmptySlots`,
    sprDontKnow: `${LABEL_PREFIX}.sprDontKnow`,
    sprConfirm: `${LABEL_PREFIX}.sprConfirm`,
    sprCountsTitle: `${LABEL_PREFIX}.sprCountsTitle`,
    sprCountsImmediate: `${LABEL_PREFIX}.sprCountsImmediate`,
    sprCountsDelayed: `${LABEL_PREFIX}.sprCountsDelayed`,
    sprCountsValid: `${LABEL_PREFIX}.sprCountsValid`,
    sprCountsTechnical: `${LABEL_PREFIX}.sprCountsTechnical`,
    sprCountsBlank: `${LABEL_PREFIX}.sprCountsBlank`,
    sprReasonSkipped: `${LABEL_PREFIX}.sprReasonSkipped`,
    sprReasonSlow: `${LABEL_PREFIX}.sprReasonSlow`,
    sprReasonEnded: `${LABEL_PREFIX}.sprReasonEnded`,
    sprReasonTooFew: `${LABEL_PREFIX}.sprReasonTooFew`,
    sprMethodsTitle: `${LABEL_PREFIX}.sprMethodsTitle`,
    sprEvaluable: `${LABEL_PREFIX}.sprEvaluable`,
    sprSkippedRuns: `${LABEL_PREFIX}.sprSkippedRuns`,
    sprSlowRuns: `${LABEL_PREFIX}.sprSlowRuns`,
    sprEndedRuns: `${LABEL_PREFIX}.sprEndedRuns`,
    sprMainTotal: `${LABEL_PREFIX}.sprMainTotal`,
    sprTechnicalTotal: `${LABEL_PREFIX}.sprTechnicalTotal`,
    sprTechnicalShareTotal: `${LABEL_PREFIX}.sprTechnicalShareTotal`,
    sprHiddenTotal: `${LABEL_PREFIX}.sprHiddenTotal`,
    sprGeometryTotal: `${LABEL_PREFIX}.sprGeometryTotal`,
    sprTimingTotal: `${LABEL_PREFIX}.sprTimingTotal`,
    sprValidTotal: `${LABEL_PREFIX}.sprValidTotal`,
    sprLayoutInResponseTotal: `${LABEL_PREFIX}.sprLayoutInResponseTotal`,
    sprBlankTotal: `${LABEL_PREFIX}.sprBlankTotal`,
    sprBlankShareTotal: `${LABEL_PREFIX}.sprBlankShareTotal`,
    sprDeadlineTotal: `${LABEL_PREFIX}.sprDeadlineTotal`,
    sprEmptyShareTotal: `${LABEL_PREFIX}.sprEmptyShareTotal`,
    sprDontKnowShareTotal: `${LABEL_PREFIX}.sprDontKnowShareTotal`,
    sprFieldMs: `${LABEL_PREFIX}.sprFieldMs`,
    sprCueMs: `${LABEL_PREFIX}.sprCueMs`,
    sprRefresh: `${LABEL_PREFIX}.sprRefresh`,
    sprRefusals: `${LABEL_PREFIX}.sprRefusals`,
    tiInnerTitle: `${LABEL_PREFIX}.tiInnerTitle`,
    tiReached: `${LABEL_PREFIX}.tiReached`,
    tiNotReached: `${LABEL_PREFIX}.tiNotReached`,
    tiChance: `${LABEL_PREFIX}.tiChance`,
    tiCriterionShare: `${LABEL_PREFIX}.tiCriterionShare`,
    tiAborts: `${LABEL_PREFIX}.tiAborts`,
    tiInterruptedRuns: `${LABEL_PREFIX}.tiInterruptedRuns`,
    tiPriorExposure: `${LABEL_PREFIX}.tiPriorExposure`,
    tiBlocks: `${LABEL_PREFIX}.tiBlocks`,
    tiBlocksNeeded: `${LABEL_PREFIX}.tiBlocksNeeded`,
    tiFirstReached: `${LABEL_PREFIX}.tiFirstReached`,
    tiFirstNotReached: `${LABEL_PREFIX}.tiFirstNotReached`,
    tiTimeouts: `${LABEL_PREFIX}.tiTimeouts`,
    tiPairTypesTitle: `${LABEL_PREFIX}.tiPairTypesTitle`,
    tiNeighbours: `${LABEL_PREFIX}.tiNeighbours`,
    tiInner: `${LABEL_PREFIX}.tiInner`,
    tiEndpoints: `${LABEL_PREFIX}.tiEndpoints`,
    tiDistanceReachedTitle: `${LABEL_PREFIX}.tiDistanceReachedTitle`,
    tiDistanceNotReachedTitle: `${LABEL_PREFIX}.tiDistanceNotReachedTitle`,
    tiBD: `${LABEL_PREFIX}.tiBD`,
    tiCE: `${LABEL_PREFIX}.tiCE`,
    tiBE: `${LABEL_PREFIX}.tiBE`,
    tiRtReachedTitle: `${LABEL_PREFIX}.tiRtReachedTitle`,
    tiRtNotReachedTitle: `${LABEL_PREFIX}.tiRtNotReachedTitle`,
    tiRtDist2: `${LABEL_PREFIX}.tiRtDist2`,
    tiRtDist3: `${LABEL_PREFIX}.tiRtDist3`,
    tiRtDifference: `${LABEL_PREFIX}.tiRtDifference`,
    tiNotReachedDisclosure: `${LABEL_PREFIX}.tiNotReachedDisclosure`,
    tiReasonRepeat: `${LABEL_PREFIX}.tiReasonRepeat`,
    tiReasonAborted: `${LABEL_PREFIX}.tiReasonAborted`,
    tiReasonInterrupted: `${LABEL_PREFIX}.tiReasonInterrupted`,
    tiReasonTooManyMissing: `${LABEL_PREFIX}.tiReasonTooManyMissing`,
    tiReasonNotReached: `${LABEL_PREFIX}.tiReasonNotReached`,
    tiMethodsTitle: `${LABEL_PREFIX}.tiMethodsTitle`,
    tiCompletedRuns: `${LABEL_PREFIX}.tiCompletedRuns`,
    tiReachedRuns: `${LABEL_PREFIX}.tiReachedRuns`,
    tiNotReachedRuns: `${LABEL_PREFIX}.tiNotReachedRuns`,
    tiShare: `${LABEL_PREFIX}.tiShare`,
    tiBlocksNeededMean: `${LABEL_PREFIX}.tiBlocksNeededMean`,
    tiAbortedRuns: `${LABEL_PREFIX}.tiAbortedRuns`,
    tiAbortedLearning: `${LABEL_PREFIX}.tiAbortedLearning`,
    tiInterruptedTotal: `${LABEL_PREFIX}.tiInterruptedTotal`,
    tiReloads: `${LABEL_PREFIX}.tiReloads`,
    tiRepeats: `${LABEL_PREFIX}.tiRepeats`,
    tiTooManyMissing: `${LABEL_PREFIX}.tiTooManyMissing`,
    tiTestTimeoutsTotal: `${LABEL_PREFIX}.tiTestTimeoutsTotal`,
    tiLearnTimeoutsTotal: `${LABEL_PREFIX}.tiLearnTimeoutsTotal`,
    tiVoidedTotal: `${LABEL_PREFIX}.tiVoidedTotal`,
    tiEarly: `${LABEL_PREFIX}.tiEarly`,
    tiRtPersons: `${LABEL_PREFIX}.tiRtPersons`,
    tiDuration: `${LABEL_PREFIX}.tiDuration`
} as const

// the IAT's reasons for a run outside the main result: a repeat, then the
// reasons for a run without D (iatLogic.ts IAT_REASON_KEYS), in the order
// of the counts line, where every run counts under its first one
const IAT_REASON_DEFINITIONS = [
    // a later run of the same device (repeatMarker.ts): kept apart, the
    // first participation counts
    { id: "repeat", label: "repeated on the same device", labelKey: labels.iatReasonRepeat, matches: (summary: Record<string, unknown>) => summary.repeat === true },
    { id: "stopped", label: "run ended early", labelKey: labels.iatReasonStopped, matches: (summary: Record<string, unknown>) => summary.exStopped === true },
    { id: "technical", label: "too few usable answers after interruptions", labelKey: labels.iatReasonTechnical, matches: (summary: Record<string, unknown>) => summary.exTechnical === true },
    { id: "over10s", label: "too few usable answers because of answers over 10 s", labelKey: labels.iatReasonOver10s, matches: (summary: Record<string, unknown>) => summary.exOver10s === true },
    { id: "fast", label: "more than 10 % of the answers under 300 ms", labelKey: labels.iatReasonFast, matches: (summary: Record<string, unknown>) => summary.exFast === true },
    { id: "tooFew", label: "minimum of usable answers not reached", labelKey: labels.iatReasonTooFew, matches: (summary: Record<string, unknown>) => summary.exTooFew === true },
    { id: "noSpread", label: "no measurable spread of the times", labelKey: labels.iatReasonNoSpread, matches: (summary: Record<string, unknown>) => summary.exNoSpread === true }
]

// degrees on the colour wheel (v0.16.2), as a full message key
const DEGREES_UNIT_KEY = "pages.instructorSession.results.presenter.units.wheelDegrees"
const degreeValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({
    format: "number",
    decimals: 1,
    unitLabel: "°",
    unitLabelKey: DEGREES_UNIT_KEY,
    ...options
})
const COLOR_REPORT_BINS = [
    { id: "b1", label: "0–29°", labelKey: labels.ccrBin1 },
    { id: "b2", label: "30–59°", labelKey: labels.ccrBin2 },
    { id: "b3", label: "60–89°", labelKey: labels.ccrBin3 },
    { id: "b4", label: "90–119°", labelKey: labels.ccrBin4 },
    { id: "b5", label: "120–149°", labelKey: labels.ccrBin5 },
    { id: "b6", label: "150–180°", labelKey: labels.ccrBin6 }
]

// the English names, units and sources of the anchoring items (the German
// ones live in the messages under the design prefix)
const truthRatingValue = (options?: Partial<PresenterValueSpec>): PresenterValueSpec => ({ format: "number", decimals: 2, ...options })
// a valid personal difference for false (the main value) or true statements
const teFalseQualifies = (summary: Record<string, unknown>) => isFiniteNumber(summary.truthEffectFalse)
const teTrueQualifies = (summary: Record<string, unknown>) => isFiniteNumber(summary.truthEffectTrue)
// every run but the repeats (counted on their own line)
const teRunsWithoutRepeats = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
// v0.23: the material language of a truth-effect run (German without a version,
// none for a version this build does not know), the runs per language and the
// languages of the session in the spec's order; the rows per material version
// only in a session with a run of a further language
const teRunLanguage = (summary: Record<string, unknown>) => teMaterialOfSummary(summary)?.language ?? null
const teRunsInLanguage = (runs: PresenterRuns, language: string) => teRunsWithoutRepeats(runs).filter((summary) => teRunLanguage(summary) === language).length
const teLanguagesOf = (runs: PresenterRuns) => {
    const present = new Set(teRunsWithoutRepeats(runs).map(teRunLanguage))
    return TE_LANGUAGES.filter((language) => present.has(language))
}
const teLanguageRow = (language: string) => (runs: PresenterRuns) => teLanguagesOf(runs).some((present) => present !== "de") && teRunsInLanguage(runs, language) > 0
const teSum =(rows: Array<Record<string, unknown>>, key: string) => rows.reduce((sum, summary) => sum + (getNumericValue(summary, key) ?? 0), 0)
// the AMP (v0.16.6): a per-person count only for runs with main trials (a
// skipped run or one ended after the practice saw none), the class sums
// and counts by reason over the counted runs, and the median of the
// persons' measured phase medians with its n
const ampMainValue = (summary: Record<string, unknown>, key: string) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? getNumericValue(summary, key) : null)
const ampSum = (runs: PresenterRuns, key: string) => teSum(runs.counted, key)
// the closing question as 100 (this answer) or 0 (another one) per person;
// a run that did not reach it has no value
const ampAwarenessShare = (summary: Record<string, unknown>, answer: string) => (typeof summary.awareness === "string" && summary.awareness.length > 0 ? (summary.awareness === answer ? 100 : 0) : null)
const ampReasonCount = (runs: PresenterRuns, reason: string) => runs.counted.filter((summary) => summary.effectReason === reason).length
function ampMedianOfMedians(runs: PresenterRuns, key: string): { amount: number | null; count: number } {
    const values = runs.counted.map((summary) => getNumericValue(summary, key)).filter((value): value is number => value !== null).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    const median = values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]
    return { amount: Number(median.toFixed(1)), count: values.length }
}
const teValidOfForm = (runs: PresenterRuns, form: string) => runs.counted.filter((summary) => summary.form === form && teFalseQualifies(summary))
const teFormMean = (runs: PresenterRuns, form: string) => {
    const values = teValidOfForm(runs, form).map((summary) => summary.truthEffectFalse as number)
    return { amount: values.length > 0 ? computeMean(values) : null, count: values.length }
}
// the equal-weighted mean of the two form means, with at least two valid
// persons in each form (a control value; it never replaces the hero)
const teFormBalanced = (runs: PresenterRuns) => {
    const a = teFormMean(runs, "A")
    const b = teFormMean(runs, "B")
    const enough = a.count >= TE_THRESHOLDS.FORM_CONTROL_MIN && b.count >= TE_THRESHOLDS.FORM_CONTROL_MIN && a.amount !== null && b.amount !== null
    return { amount: enough ? ((a.amount as number) + (b.amount as number)) / 2 : null, count: a.count + b.count }
}
// a strong imbalance of the forms: the smaller has under a third of the
// valid persons, with at least six valid
export function truthEffectFormsImbalanced(validA: number, validB: number): boolean {
    const total = validA + validB
    return total >= TE_THRESHOLDS.IMBALANCE_MIN_VALID && Math.min(validA, validB) < total * TE_THRESHOLDS.IMBALANCE_SHARE
}

// the Gabor patches' sentences for one snapshot (v0.16.5): one evaluable
// person, a small group, or from ten the 75 % range where exactly one gap
// between neighbouring levels brackets 75 % (else "no unique range")
const GABOR_ANNOTATION_PREFIX = "pages.instructorSession.results.presenter.annotations"
export function gaborAnnotations(heroCount: number, plot: InstructorPresenterPlot | null): PresenterAnnotation[] {
    if (heroCount <= 0) return []
    if (heroCount === 1) return [{ id: "provisional", key: `${GABOR_ANNOTATION_PREFIX}.gabor_contrast_provisional`, tone: "caution" }]
    if (heroCount < GABOR_THRESHOLDS.SMALL_GROUP_LIMIT) return [{ id: "smallGroup", key: `${GABOR_ANNOTATION_PREFIX}.gabor_contrast_smallGroup`, tone: "caution" }]
    if (heroCount < GABOR_THRESHOLDS.RANGE_MIN_PERSONS) return []
    const gap = bracketingGap(plot ? plot.series.map((item) => item.metric?.mean ?? null) : [])
    if (gap === null) return [{ id: "noRange", key: `${GABOR_ANNOTATION_PREFIX}.gabor_contrast_noRange`, tone: "note" }]
    return [{
        id: "range",
        key: `${GABOR_ANNOTATION_PREFIX}.gabor_contrast_range`,
        params: { low: GABOR_STRUCTURE.LEVEL_PERCENTS[gap], high: GABOR_STRUCTURE.LEVEL_PERCENTS[gap + 1] },
        tone: "note"
    }]
}

// DRM (v0.16.7): the people of the headline (all four theme words valid),
// the people of a hit or false-alarm rate (9 of 12 answered), and the class
// sums over the counted runs without the repeats
const drmQualifies = (summary: Record<string, unknown>) => hasDrmComparison(summary)
const drmRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat !== true)
// a difference of two shares lies between -100 and +100 points: the
// t-interval of a few persons stops there
const drmPointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
// the response window of the session's runs (6000 or 10000 ms; one value per session)
function drmResponseWindow(runs: PresenterRuns): { amount: number | null } {
    const values = [...runs.counted, ...runs.excluded].map((summary) => getNumericValue(summary, "responseWindowMs")).filter((value): value is number => value !== null)
    return { amount: values.length > 0 ? Math.max(...values) : null }
}
function drmMedianWordMs(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = runs.counted.map((summary) => getNumericValue(summary, "wordMsMedian")).filter((value): value is number => value !== null).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    return { amount: Number((values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]).toFixed(1)), count: values.length }
}

// The Sperling partial report (v0.16.8): the people of the comparison (an
// advantage of the immediate cue: at least 12 valid trials per cue time
// and 3 per row), points with the possible range -100 to +100, the class
// sums over the counted runs, and the task's sentences for a snapshot: how
// many persons have a positive, zero or negative advantage (a neutral
// description, never a success message; from two persons), and the warning
// when the class mean of the unanswered positions reaches 20 % (it removes
// no data)
// Serial position (v0.20.9): the two groups of the filler task for half of
// the class, the value of a person in a group (null outside it or in a
// session without the groups) and a mean over the counted runs
const SP_GROUPS = [
    { id: "noFiller", label: "Without filler task", labelKey: labels.spGroupNoFiller, primacy: "Primacy without filler task (positions 1-3 minus 7-9)", recency: "Recency without filler task (positions 13-15 minus 7-9)", primacyKey: labels.spPrimacyNoFiller, recencyKey: labels.spRecencyNoFiller },
    { id: "filler", label: "With filler task", labelKey: labels.spGroupFiller, primacy: "Primacy with filler task (positions 1-3 minus 7-9)", recency: "Recency with filler task (positions 13-15 minus 7-9)", primacyKey: labels.spPrimacyFiller, recencyKey: labels.spRecencyFiller }
] as const
const spPointsValue = () => percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY })
export function spGroupValue(summary: Record<string, unknown>, group: string, key: string): number | null {
    return summary.fillerGroup === group ? getNumericValue(summary, key) : null
}
// the pooled primacy and recency cards: none for a run of the two groups,
// whose comparison the cards per group show (a pooled value would mix the
// manipulation into one number)
const spInGroups = (summary: Record<string, unknown>) => SP_GROUPS.some((group) => group.id === summary.fillerGroup)
export function spPooledValue(summary: Record<string, unknown>, key: string): number | null {
    return spInGroups(summary) ? null : getNumericValue(summary, key)
}
// the filler named under the figure (dashboard and projector) only in a
// session that had it: for half of the class the two groups' runs and that
// the class curve pools them, else the runs that counted backwards; both
// with the numbers entered and the correct steps per list (whole numbers)
export function serialPositionAnnotations(summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    const withFiller = summaries.filter((summary) => summary.hadFiller === true)
    if (withFiller.length === 0) return []
    const entries = spMeanOf(withFiller, "fillerEntries").amount
    const correct = spMeanOf(withFiller, "fillerCorrect").amount
    const numbers = { entries: entries === null ? 0 : Math.round(entries), correct: correct === null ? 0 : Math.round(correct) }
    const grouped = summaries.filter(spInGroups)
    if (grouped.length > 0) {
        return [{
            id: "filler",
            key: `${SP_ANNOTATION_PREFIX}.serial_position_fillerHalf`,
            params: { filler: grouped.filter((summary) => summary.fillerGroup === "filler").length, noFiller: grouped.filter((summary) => summary.fillerGroup === "noFiller").length, ...numbers },
            tone: "note"
        }]
    }
    return [{ id: "filler", key: `${SP_ANNOTATION_PREFIX}.serial_position_fillerAll`, params: { count: withFiller.length, ...numbers }, tone: "note" }]
}
const SP_ANNOTATION_PREFIX = "pages.instructorSession.results.presenter.annotations"
// v0.20.9: the two groups' curves as one overlay (the i-th position of both
// groups at slot i, the group's n in the legend); v0.21.0: with the filler
// task for half of the class the main figure (serialPositionFigures)
const SP_POSITIONS = Array.from({ length: 15 }, (_, index) => index + 1)
function spGroupCurves() {
    return {
        connection: "ordered" as const,
        domain: "percent" as const,
        value: percentValue({ decimals: 0, axisLabelKey: "axes.recall" }),
        series: SP_GROUPS.flatMap((group) => SP_POSITIONS.map((position) => field(`${group.id}${position}`, `pos${position}Pct`, String(position), percentValue({ decimals: 0 }), undefined, { getValue: (summary) => spGroupValue(summary, group.id, `pos${position}Pct`) }))),
        groups: SP_GROUPS.map((group, index) => ({
            id: group.id,
            label: group.label,
            labelKey: group.labelKey,
            seriesIds: SP_POSITIONS.map((position) => `${group.id}${position}`),
            lineStyle: index === 0 ? "solid" as const : "dashed" as const,
            marker: index === 0 ? { shape: "circle" as const } : { shape: "square" as const, fill: "open" as const }
        })),
        overlay: true as const,
        categories: SP_POSITIONS.map((position) => ({ label: String(position) })),
        xAxisLabel: { label: "List position", labelKey: labels.spPositionAxis },
        // the group's n in the legend
        showCounts: true
    }
}
// the class curve: every counted run, one series per list position
function spClassCurve() {
    return {
        connection: "ordered" as const,
        domain: "percent" as const,
        value: percentValue({ decimals: 0, axisLabelKey: "axes.recall" }),
        series: SP_POSITIONS.map((position) => field(`pos${position}`, `pos${position}Pct`, String(position), percentValue({ decimals: 0 })))
    }
}
// v0.21.0 (owner's decision): with the filler task for half of the class
// (Filler Task 2) the two groups' curves are the main figure (with the
// figure's own title and description) and the class curve of both groups
// together the further figure; no projector companion, so the projector
// gives the group figure the whole box. Filler Task 0 or 1: the
// definition's figures (the class curve; the group figure, which then has
// nobody, is left out)
export function serialPositionFigures(config: unknown): PresenterFigures | null {
    if (validateSerialPositionConfig(config).fillerTask !== SP_FILLER.HALF) return null
    return {
        plot: {
            ...spGroupCurves(),
            title: { label: "Curves with and without the filler task", labelKey: labels.spByFillerTitle },
            descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.serial_position_byFiller"
        },
        supplementary: [{
            id: "wholeClass",
            title: "Both groups together",
            titleKey: labels.spWholeClassTitle,
            descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.serial_position_wholeClass",
            plot: { ...spClassCurve(), xAxisLabel: { label: "List position", labelKey: labels.spPositionAxis } }
        }],
        projectorCompanion: undefined
    }
}
// v0.21.0: the methods rows of the filler task only in a session with it
// (Filler Task 1 or 2), or where a counted run had it
function spFillerRowsShown(runs: PresenterRuns, config: unknown): boolean {
    return validateSerialPositionConfig(config).fillerTask !== SP_FILLER.NONE || runs.counted.some((summary) => summary.hadFiller === true)
}
function spMeanOf(rows: Array<Record<string, unknown>>, key: string): { amount: number | null; count: number } {
    const values = rows.map((summary) => getNumericValue(summary, key)).filter((value): value is number => value !== null)
    return { amount: values.length > 0 ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1)) : null, count: values.length }
}

const sprQualifies = (summary: Record<string, unknown>) => hasSperlingAdvantage(summary)
const sprPointsValue = () => percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY, bounds: { min: -100, max: 100 } })
const sprMainValue = (summary: Record<string, unknown>, key: string) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? getNumericValue(summary, key) : null)
const sprValidValue = (summary: Record<string, unknown>, key: string) => (isFiniteNumber(summary.validCount) && summary.validCount > 0 ? getNumericValue(summary, key) : null)
const sprSum = (runs: PresenterRuns, key: string) => teSum(runs.counted, key)
const sprShare = (numerator: number, denominator: number) => ({ amount: denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null })
function sprMedianOf(runs: PresenterRuns, read: (summary: Record<string, unknown>) => number | null): { amount: number | null; count: number } {
    const values = runs.counted.map(read).filter((value): value is number => value !== null && Number.isFinite(value)).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    return { amount: Number((values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]).toFixed(1)), count: values.length }
}
// v0.20.9: the positions a run answered (the letters per row x the valid trials)
const sprPositions = (runs: PresenterRuns) => runs.counted.reduce((sum, summary) => sum + sperlingSettingsOf(summary).rowLength * (getNumericValue(summary, "validCount") ?? 0), 0)
// v0.20.9: the settings of the session as the runs name them: those most
// counted runs share (one session has one configuration, but a run from a
// page loaded before v0.20.9 ran the standard), with the runs that ran
// other settings; null without a run
export function sperlingSessionSettings(summaries: ReadonlyArray<Record<string, unknown>>): (SperlingSettings & { others: number; count: number }) | null {
    if (summaries.length === 0) return null
    const byKey = new Map<string, { settings: SperlingSettings; runs: number }>()
    for (const summary of summaries) {
        const settings = sperlingSettingsOf(summary)
        const key = `${settings.fieldMs}|${settings.answerSeconds}|${settings.rowLength}`
        const entry = byKey.get(key)
        if (entry) entry.runs += 1
        else byKey.set(key, { settings, runs: 1 })
    }
    // the most runs; on a tie the first run's settings
    const top = [...byKey.values()].reduce((best, entry) => (entry.runs > best.runs ? entry : best))
    return { ...top.settings, others: summaries.length - top.runs, count: summaries.length }
}
// v0.21.0: the methods rows of the settings only where the session's
// settings, or those of a counted run, differ from the standard (the
// settings line under the figure stays as it was)
function sprSettingsRowsShown(runs: PresenterRuns, config: unknown): boolean {
    return !isDefaultSperlingSettings(validateSperlingConfig(config)) || runs.counted.some((summary) => !isDefaultSperlingSettings(sperlingSettingsOf(summary)))
}
const SPR_ANNOTATION_PREFIX = "pages.instructorSession.results.presenter.annotations"
export function sperlingAnnotations(summaries: Array<Record<string, unknown>>): PresenterAnnotation[] {
    const annotations: PresenterAnnotation[] = []
    // v0.20.9: settings other than the standard are named under the figure
    // (dashboard and projector), first, because they change what is measured
    // (the clause on iconic memory only for a field longer than the standard)
    const settings = sperlingSessionSettings(summaries)
    if (settings && !isDefaultSperlingSettings(settings)) {
        annotations.push({
            id: "settings",
            key: `${SPR_ANNOTATION_PREFIX}.sperling_partial_report_settings`,
            params: { fieldMs: settings.fieldMs, answerSeconds: settings.answerSeconds, rowLength: settings.rowLength, longField: settings.fieldMs > SPR_DEFAULT_CONFIG.fieldMs ? "yes" : "no" },
            tone: "note"
        })
    }
    // runs with other settings than most (a page loaded before the settings existed)
    if (settings && settings.others > 0) {
        annotations.push({ id: "mixedSettings", key: `${SPR_ANNOTATION_PREFIX}.sperling_partial_report_mixedSettings`, params: { others: settings.others, count: settings.count }, tone: "caution" })
    }
    const direction = directionCounts(summaries)
    if (direction.count >= 2) {
        annotations.push({
            id: "direction",
            key: `${SPR_ANNOTATION_PREFIX}.sperling_partial_report_direction`,
            params: { positive: direction.positive, zero: direction.zero, negative: direction.negative, count: direction.count },
            tone: "note"
        })
    }
    const empty = meanEmptySlotPct(summaries)
    if (empty !== null && empty >= SPR_THRESHOLDS.MANY_EMPTY_SLOTS_PCT) {
        annotations.push({ id: "manyEmpty", key: `${SPR_ANNOTATION_PREFIX}.sperling_partial_report_manyEmpty`, tone: "caution" })
    }
    return annotations
}

// Transitive inference (v0.16.9): the two descriptive groups (a valid
// test of a counted run), the runs a methods row counts and their sums
const tiReached = (summary: Record<string, unknown>) => tiInGroup(summary, "reached")
const tiNotReached = (summary: Record<string, unknown>) => tiInGroup(summary, "notReached")
const tiAllRuns = (runs: PresenterRuns) => [...runs.counted, ...runs.excluded]
// every run but the repeats (counted on their own line)
const tiRunsWithoutRepeats = (runs: PresenterRuns) => tiAllRuns(runs).filter((summary) => summary.repeat !== true)
const tiPercent = () => percentValue({ decimals: 1 })
const TI_CHANCE: PresenterPlotReference = { id: "chance", value: 50, label: "Chance level with two names", labelKey: labels.tiChance }
// a value of a run whose learning ended (the learning statistics include
// runs with too many test timeouts)
const tiLearnedValue = (summary: Record<string, unknown>, key: string) => (summary.learningComplete === true ? getNumericValue(summary, key) : null)
function tiMedianDurationMinutes(runs: PresenterRuns): { amount: number | null; count: number } {
    const values = runs.counted.map((summary) => getNumericValue(summary, "durationSec")).filter((value): value is number => value !== null).sort((a, b) => a - b)
    if (values.length === 0) return { amount: null, count: 0 }
    const middle = Math.floor(values.length / 2)
    const median = values.length % 2 === 0 ? (values[middle - 1] + values[middle]) / 2 : values[middle]
    return { amount: Number((median / 60).toFixed(1)), count: values.length }
}
const tiPairSeries = (group: "reached" | "notReached") => {
    const qualifies = group === "reached" ? tiReached : tiNotReached
    const prefix = group === "reached" ? "r" : "n"
    return [
        field(`${prefix}Neighbour`, "neighbourPct", "Neighbours", tiPercent(), labels.tiNeighbours, { qualifies, getValue: (summary) => tiTestValue(summary, "neighbourPct") }),
        field(`${prefix}Inner`, "innerPct", "Inner", tiPercent(), labels.tiInner, { qualifies, getValue: (summary) => tiTestValue(summary, "innerPct") }),
        field(`${prefix}Endpoint`, "endpointPct", "Endpoint", tiPercent(), labels.tiEndpoints, { qualifies, getValue: (summary) => tiTestValue(summary, "endpointPct") })
    ]
}
const tiDistanceSeries = () => [
    field("bd", "innerBDPct", "B–D (distance 2)", tiPercent(), labels.tiBD, { getValue: (summary) => tiTestValue(summary, "innerBDPct") }),
    field("ce", "innerCEPct", "C–E (distance 2)", tiPercent(), labels.tiCE, { getValue: (summary) => tiTestValue(summary, "innerCEPct") }),
    field("be", "innerBEPct", "B–E (distance 3)", tiPercent(), labels.tiBE, { getValue: (summary) => tiTestValue(summary, "innerBEPct") })
]
const tiRtSeries = () => [
    field("dist2", "rtDist2", "Distance 2 (B–D, C–E)", msValue(), labels.tiRtDist2, { getValue: (summary) => (hasTiRtComparison(summary) ? getNumericValue(summary, "rtDist2") : null) }),
    field("dist3", "rtDist3", "Distance 3 (B–E)", msValue(), labels.tiRtDist3, { getValue: (summary) => (hasTiRtComparison(summary) ? getNumericValue(summary, "rtDist3") : null) })
]
const TI_RT_DIFFERENCE = {
    label: "Distance 2 minus distance 3 (mean of the personal differences)",
    labelKey: labels.tiRtDifference,
    value: msValue({ signed: true }),
    getValue: (summary: Record<string, unknown>) => (hasTiRtComparison(summary) ? getNumericValue(summary, "rtDistanceAdvantage") : null)
}
const TI_NOT_REACHED_DISCLOSURE = { id: "notReached", title: "Learning criterion not reached: rank distance and time", titleKey: labels.tiNotReachedDisclosure }

const ANCHORING_ITEM_LABELS = { A: "Moon: distance from the Earth", B: "Venus: one rotation", C: "Golden Gate Bridge: main span", D: "Eiffel Tower: steps" } as const
const ANCHORING_UNITS = { A: "km", B: "Earth days", C: "m", D: "steps" } as const
const ANCHORING_SOURCES = { A: "NASA/JPL", B: "NASA", C: "the bridge's operator", D: "the tower's operator" } as const

// v0.18.18: the errors per angle of the two mental rotation tasks (wrong or
// missing answers in percent of the angle's trials, one decimal): every
// person with a rate at some angle, every angle with its own n, bars from 0;
// the projector shows it under the RT curve
function mentalRotationErrorsFigure(): NonNullable<PresenterTaskDefinition["supplementary"]>[number] {
    return {
        id: "errors",
        title: "Errors per angle",
        titleKey: labels.mrErrorsTitle,
        descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.mental_rotation_errors",
        qualifies: (summary) => rotationErrorsByAngle(summary).some((value) => value !== null),
        plot: {
            connection: "ordered",
            domain: "zero",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.errorsPercent" }),
            series: [
                field("err0", "errAngle0", "0°", percentValue({ decimals: 1 }), labels.angle0),
                field("err60", "errAngle60", "60°", percentValue({ decimals: 1 }), labels.angle60),
                field("err120", "errAngle120", "120°", percentValue({ decimals: 1 }), labels.angle120),
                field("err180", "errAngle180", "180°", percentValue({ decimals: 1 }), labels.angle180)
            ],
            showCounts: true,
            bars: true
        }
    }
}

// The colour report's parts that name the larger load (v0.33.0): who counts,
// the main figure, the error profile, the cards, the reasons and the empty
// text, for the standard run (6) and for a session with four colours. The
// values of the larger load stand under keys with its number, and the labels
// say it, so a session with four colours never shows "6 colours".
function colorReportParts(larger: CcrLargerLoad): Required<Pick<PresenterTaskDefinition, "qualifies" | "plot" | "profile" | "cards" | "notInMainReasons" | "emptyKey">> {
    const four = larger === 4
    const largerLabel = four ? "4 colours" : "6 colours"
    return {
        qualifies: (summary) => typeof summary.loadEffect === "number" && Number.isFinite(summary.loadEffect)
            && typeof summary.err2 === "number" && Number.isFinite(summary.err2)
            && typeof summary[`err${larger}`] === "number" && Number.isFinite(summary[`err${larger}`]),
        plot: {
            connection: "ordered",
            domain: "fixed",
            range: { min: 0, max: 180 },
            // whole degrees on the axis (the points keep one decimal)
            value: degreeValue({ decimals: 0, axisLabelKey: "axes.wheelError", max: 180 }),
            series: [
                field("load2", "err2", "2 colours", degreeValue({ max: 180 }), labels.ccrLoad2),
                field(`load${larger}`, `err${larger}`, largerLabel, degreeValue({ max: 180 }), four ? labels.ccrLoad4 : labels.ccrLoad6)
            ],
            individualPairs: true,
            paired: { value: degreeValue({ signed: true }) }
        },
        profile: {
            id: "errorProfile",
            title: "Distribution of the deviations in 30-degree bins",
            titleKey: labels.ccrProfile,
            descriptionKey: "pages.instructorSession.results.presenter.profileDescriptions.color_report",
            bins: COLOR_REPORT_BINS,
            value: percentValue({ decimals: 1 }),
            series: [
                { id: "load2", label: "2 colours", labelKey: labels.ccrLoad2, getValues: (summary) => binsOf(summary, 2), getDenominator: (summary) => getNumericValue(summary, "valid2") },
                { id: `load${larger}`, label: largerLabel, labelKey: four ? labels.ccrLoad4 : labels.ccrLoad6, getValues: (summary) => binsOf(summary, larger), getDenominator: (summary) => getNumericValue(summary, `valid${larger}`) }
            ]
        },
        cards: [
            field("confirmed2", "confirmed2Pct", "Confirmed answers, 2 colours", percentValue({ decimals: 1 }), labels.ccrConfirmed2, { everyone: true }),
            field(`confirmed${larger}`, `confirmed${larger}Pct`, `Confirmed answers, ${largerLabel}`, percentValue({ decimals: 1 }), four ? labels.ccrConfirmed4 : labels.ccrConfirmed6, { everyone: true }),
            field("omit2", "omit2", "Omissions, 2 colours (of 24)", countValue({ decimals: 1, max: 24 }), labels.ccrOmit2, { everyone: true }),
            field(`omit${larger}`, `omit${larger}`, `Omissions, ${largerLabel} (of 24)`, countValue({ decimals: 1, max: 24 }), four ? labels.ccrOmit4 : labels.ccrOmit6, { everyone: true }),
            field("tech2", "tech2", "Technically invalid, 2 colours (of 24)", countValue({ decimals: 1, max: 24 }), labels.ccrTech2, { everyone: true }),
            field(`tech${larger}`, `tech${larger}`, `Technically invalid, ${largerLabel} (of 24)`, countValue({ decimals: 1, max: 24 }), four ? labels.ccrTech4 : labels.ccrTech6, { everyone: true }),
            field("rt2", "rt2", "Confirmation time, 2 colours", msValue(), labels.ccrRt2),
            field(`rt${larger}`, `rt${larger}`, `Confirmation time, ${largerLabel}`, msValue(), four ? labels.ccrRt4 : labels.ccrRt6)
        ],
        emptyKey: four ? "pages.instructorSession.results.presenter.emptyStates.color_report_4" : "pages.instructorSession.results.presenter.emptyStates.color_report",
        notInMainReasons: [
            { id: "skipped", label: "task skipped", labelKey: labels.ccrReasonSkipped, matches: (summary) => summary.skipped === true },
            four
                ? { id: "tooFew", label: "fewer than 16 valid answers with 2 or 4 colours", labelKey: labels.ccrReasonTooFew4, matches: (summary) => summary.skipped !== true }
                : { id: "tooFew", label: "fewer than 16 valid answers with 2 or 6 colours", labelKey: labels.ccrReasonTooFew, matches: (summary) => summary.skipped !== true }
        ]
    }
}

const presenterDefinitions: Record<string, PresenterTaskDefinition> = {
    stroop_short: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("congruent", "medCongruent", "Congruent", msValue(), labels.congruent),
                field("incongruent", "medIncongruent", "Incongruent", msValue(), labels.incongruent)
            ]
        },
        cards: [
            field("congruent", "medCongruent", "Congruent", msValue(), labels.congruent),
            field("incongruent", "medIncongruent", "Incongruent", msValue(), labels.incongruent),
            field("errCongruent", "errCongruent", "Congruent Error", percentValue({ decimals: 1 }), labels.congruentError),
            field("errIncongruent", "errIncongruent", "Incongruent Error", percentValue({ decimals: 1 }), labels.incongruentError)
        ]
    },
    flanker: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("congruent", "medCongruent", "Congruent", msValue(), labels.congruent),
                field("incongruent", "medIncongruent", "Incongruent", msValue(), labels.incongruent)
            ]
        },
        cards: [
            field("congruent", "medCongruent", "Congruent", msValue(), labels.congruent),
            field("incongruent", "medIncongruent", "Incongruent", msValue(), labels.incongruent),
            field("errCongruent", "errCongruent", "Congruent Error", percentValue({ decimals: 1 }), labels.congruentError),
            field("errIncongruent", "errIncongruent", "Incongruent Error", percentValue({ decimals: 1 }), labels.incongruentError)
        ]
    },
    simon: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("congruent", "medCongruent", "Congruent", msValue(), labels.congruent),
                field("incongruent", "medIncongruent", "Incongruent", msValue(), labels.incongruent)
            ]
        },
        cards: [
            field("congruent", "medCongruent", "Congruent", msValue(), labels.congruent),
            field("incongruent", "medIncongruent", "Incongruent", msValue(), labels.incongruent),
            field("errCongruent", "errCongruent", "Congruent Error", percentValue({ decimals: 1 }), labels.congruentError),
            field("errIncongruent", "errIncongruent", "Incongruent Error", percentValue({ decimals: 1 }), labels.incongruentError)
        ]
    },
    posner_cueing: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "ordered",
            domain: "tight",
            value: msValue(),
            series: [
                field("valid", "medValid", "Valid", msValue(), labels.valid),
                field("invalid", "medInvalid", "Invalid", msValue(), labels.invalid),
                field("neutral", "medNeutral", "Neutral", msValue(), labels.neutral)
            ]
        },
        // 1.2: the central arrow has no neutral trial, so its figure shows
        // valid and invalid only (no empty Neutral slot); its Neutral card
        // has no value and is left out like every empty card
        figuresFor: (config) => (posnerCueTypeOf(config) === POSNER_CUE_TYPE.CENTRAL
            ? {
                plot: {
                    connection: "ordered",
                    domain: "tight",
                    value: msValue(),
                    series: [
                        field("valid", "medValid", "Valid", msValue(), labels.valid),
                        field("invalid", "medInvalid", "Invalid", msValue(), labels.invalid)
                    ]
                }
            }
            : null),
        cards: [
            field("valid", "medValid", "Valid", msValue(), labels.valid),
            field("invalid", "medInvalid", "Invalid", msValue(), labels.invalid),
            field("neutral", "medNeutral", "Neutral", msValue(), labels.neutral)
        ]
    },
    inhibition_of_return: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("cued", "medRtCued", "Cued", msValue(), labels.cued),
                field("uncued", "medRtUncued", "Uncued", msValue(), labels.uncued)
            ]
        },
        cards: [
            field("cued", "medRtCued", "Cued", msValue(), labels.cued),
            field("uncued", "medRtUncued", "Uncued", msValue(), labels.uncued)
        ]
    },
    negative_priming: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("control", "medRtControl", "Control", msValue()),
                field("negativePriming", "medRtNegativePriming", "Negative Priming", msValue())
            ]
        },
        cards: [
            field("control", "medRtControl", "Control", msValue()),
            field("negativePriming", "medRtNegativePriming", "Negative Priming", msValue()),
            field("overallAccuracy", "accOverall", "Overall Accuracy", percentValue(), labels.overallAccuracy)
        ]
    },
    left_right: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("corresponding", "correspondingRt", "Corresponding", msValue(), labels.corresponding),
                field("nonCorresponding", "nonCorrespondingRt", "Non-corresponding", msValue(), labels.nonCorresponding)
            ]
        },
        cards: [
            field("corresponding", "correspondingRt", "Corresponding", msValue(), labels.corresponding),
            field("nonCorresponding", "nonCorrespondingRt", "Non-corresponding", msValue(), labels.nonCorresponding),
            field("correspondingAcc", "correspondingAcc", "Corresponding Accuracy", percentValue()),
            field("nonCorrespondingAcc", "nonCorrespondingAcc", "Non-corresponding Accuracy", percentValue())
        ]
    },
    stimulus_quality: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("clear", "clearRt", "Clear", msValue(), labels.clear),
                field("degraded", "degradedRt", "Degraded", msValue(), labels.degraded)
            ]
        },
        cards: [
            field("clear", "clearRt", "Clear", msValue(), labels.clear),
            field("degraded", "degradedRt", "Degraded", msValue(), labels.degraded),
            field("clearAcc", "clearAcc", "Clear Accuracy", percentValue()),
            field("degradedAcc", "degradedAcc", "Degraded Accuracy", percentValue())
        ]
    },
    // taskVersion 2.0. The plot keeps exactly the two ms series (AA vs Aa),
    // so the paired panel still contrasts them; differentRt is a card. v1
    // rows have physicalRt/nameRt/nameCost with the same field meaning per
    // stimulus type (AA/aa vs Aa pairs), but v1 came from a cued
    // rule-switching design, so their values are not comparable with v2
    // values. v1 rows have no acc* fields, so the cards count v2 rows only.
    posner_letter_match: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("physical", "physicalRt", "Physical Identity (AA)", msValue(), labels.physicalMatch),
                field("name", "nameRt", "Name Identity (Aa)", msValue(), labels.nameMatch)
            ]
        },
        cards: [
            field("different", "differentRt", "Different Names (AB)", msValue(), labels.differentNames),
            field("accPhysical", "accPhysical", "Physical Identity Accuracy", percentValue(), labels.physicalIdentityAccuracy),
            field("accName", "accName", "Name Identity Accuracy", percentValue(), labels.nameIdentityAccuracy),
            field("accDifferent", "accDifferent", "Different Names Accuracy", percentValue(), labels.differentNamesAccuracy)
        ]
    },
    serial_reaction_time: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("sequence", "sequenceMedianRt", "Sequence", msValue(), labels.sequence),
                field("random", "randomMedianRt", "Random", msValue(), labels.random)
            ]
        },
        cards: [
            field("sequence", "sequenceMedianRt", "Sequence", msValue(), labels.sequence),
            field("random", "randomMedianRt", "Random", msValue(), labels.random),
            field("sequenceAccuracy", "sequenceAccuracy", "Sequence Accuracy", percentValue()),
            field("randomAccuracy", "randomAccuracy", "Random Accuracy", percentValue())
        ]
    },
    task_switching: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("repeat", "medRtRepeat", "Repeat", msValue(), labels.repeat),
                field("switch", "medRtSwitch", "Switch", msValue(), labels.switch)
            ]
        },
        cards: [
            field("repeat", "medRtRepeat", "Repeat", msValue(), labels.repeat),
            field("switch", "medRtSwitch", "Switch", msValue(), labels.switch),
            field("overallAccuracy", "accOverall", "Overall Accuracy", percentValue(), labels.overallAccuracy)
        ]
    },
    donders_response_types: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "ordered",
            domain: "tight",
            value: msValue(),
            series: [
                field("simple", "simpleRt", "Simple", msValue(), labels.simple),
                field("goNoGo", "goNoGoRt", "Go/No-Go", msValue(), labels.goNoGo),
                field("choice", "choiceRt", "Choice", msValue(), labels.choice)
            ]
        },
        cards: [
            field("goNoGoCost", "goNoGoCost", "Go/No-Go Cost", msValue({ signed: true }), labels.goNoGoCost),
            field("choiceCost", "choiceCost", "Choice Cost", msValue({ signed: true }), labels.choiceCost),
            field("noGoAccuracy", "noGoAccuracy", "No-Go Accuracy", percentValue(), labels.noGoAccuracy),
            field("choiceAccuracy", "choiceAccuracy", "Choice Accuracy", percentValue(), labels.choiceAccuracy)
        ]
    },
    hearts_and_flowers: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "ordered",
            domain: "tight",
            value: msValue(),
            series: [
                field("congruent", "congruentRt", "Congruent", msValue(), labels.congruent),
                field("incongruent", "incongruentRt", "Incongruent", msValue(), labels.incongruent),
                field("mixed", "mixedRt", "Mixed", msValue(), labels.mixed)
            ]
        },
        cards: [
            field("congruentAcc", "congruentAcc", "Congruent Accuracy", percentValue()),
            field("incongruentAcc", "incongruentAcc", "Incongruent Accuracy", percentValue()),
            field("mixedAcc", "mixedAcc", "Mixed Accuracy", percentValue()),
            field("incongruentCost", "incongruentCost", "Incongruent Cost", msValue({ signed: true }))
        ]
    },
    attentional_network: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue({ signed: true }),
            series: [
                field("alerting", "alertingBenefit", "Alerting Benefit", msValue({ signed: true }), labels.alerting),
                field("orienting", "orientingBenefit", "Orienting Benefit", msValue({ signed: true }), labels.orienting),
                field("conflict", "conflictCost", "Conflict Cost", msValue({ signed: true }), labels.conflict)
            ]
        },
        cards: [
            field("medianRt", "medRt", "Median RT", msValue(), labels.medianRt),
            field("overallAccuracy", "accOverall", "Overall Accuracy", percentValue(), labels.overallAccuracy)
        ]
    },
    // v0.36.2 (a lecturer's wish): congruent against incongruent as a further
    // figure, on the projector beside the figure of the two levels, with the
    // persons' interference effect under it. Both series read values the
    // summary always had (no new column, no new task version); the cards stay
    navon_global_local: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("global", "medRtGlobal", "Global", msValue(), labels.global),
                field("local", "medRtLocal", "Local", msValue(), labels.local)
            ]
        },
        supplementary: [{
            id: "congruency",
            title: "Response time: congruent vs incongruent",
            titleKey: labels.navonCongruencyTitle,
            descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.navon_congruency",
            plot: {
                connection: "discrete",
                domain: "tight",
                value: msValue(),
                series: [
                    field("rtCongruent", "medRtCongruent", "Congruent", msValue(), labels.congruent),
                    field("rtIncongruent", "medRtIncongruent", "Incongruent", msValue(), labels.incongruent)
                ]
            },
            difference: {
                label: "Interference Effect",
                labelKey: labels.interferenceEffect,
                value: msValue({ signed: true }),
                getValue: (summary) => getNumericValue(summary, "interferenceEffect")
            }
        }],
        projectorCompanion: "congruency",
        projectorCompanionLayout: "beside",
        cards: [
            field("interferenceEffect", "interferenceEffect", "Interference Effect", msValue({ signed: true }), labels.interferenceEffect),
            field("congruent", "medRtCongruent", "Congruent", msValue(), labels.congruent),
            field("incongruent", "medRtIncongruent", "Incongruent", msValue(), labels.incongruent)
        ]
    },
    stop_signal: {
        heroValue: msValue(),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("goMedianRt", "goMedianRt", "Go RT", msValue()),
                field("stopDelay", "meanStopDelay", "Mean Stop Delay", msValue(), labels.stopDelay),
                field("approxSsrt", "approxSsrt", "Approx. SSRT", msValue())
            ]
        },
        cards: [
            field("goAccuracy", "goAccuracy", "Go Accuracy", percentValue(), labels.goAccuracy),
            field("stopSuccessRate", "stopSuccessRate", "Stop Success Rate", percentValue(), labels.stopSuccessRate)
        ]
    },
    change_detection: {
        heroValue: numberValue({ decimals: 2 }),
        plot: {
            connection: "ordered",
            domain: "zero",
            value: numberValue({ decimals: 2 }),
            series: [
                field("setSize2", "k2", "Set Size 2", numberValue({ decimals: 2 }), labels.setSize2),
                field("setSize4", "k4", "Set Size 4", numberValue({ decimals: 2 }), labels.setSize4),
                field("setSize6", "k6", "Set Size 6", numberValue({ decimals: 2 }), labels.setSize6)
            ]
        },
        cards: [
            field("acc2", "acc2", "Accuracy Set Size 2", percentValue()),
            field("acc4", "acc4", "Accuracy Set Size 4", percentValue()),
            field("acc6", "acc6", "Accuracy Set Size 6", percentValue()),
            field("medRt", "medRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    attentional_blink: {
        heroValue: percentValue({ signed: true }),
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue(),
            series: [
                field("lag2", "t2AccLag2", "Lag 2", percentValue(), labels.lag2),
                field("lag4", "t2AccLag4", "Lag 4", percentValue(), labels.lag4),
                field("lag8", "t2AccLag8", "Lag 8", percentValue(), labels.lag8)
            ]
        },
        cards: [
            field("t1Acc", "t1Acc", "T1 Accuracy", percentValue(), labels.t1Accuracy)
        ]
    },
    motion_decision: {
        heroValue: numberValue({ signed: true }),
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue(),
            series: [
                field("coherence5", "acc5", "5% Coherence", percentValue(), labels.coherence5),
                field("coherence15", "acc15", "15% Coherence", percentValue(), labels.coherence15),
                field("coherence30", "acc30", "30% Coherence", percentValue(), labels.coherence30)
            ]
        },
        cards: [
            field("rt5", "rt5", "RT 5% Coherence", msValue()),
            field("rt15", "rt15", "RT 15% Coherence", msValue()),
            field("rt30", "rt30", "RT 30% Coherence", msValue())
        ]
    },
    // v0.18.18: both rotation tasks add the errors per angle as the
    // projector's companion figure under the RT curve (mentalRotationErrorsFigure)
    mental_rotation_letters: {
        heroValue: numberValue({ signed: true, unitLabel: "ms/deg" }),
        plot: {
            connection: "ordered",
            domain: "tight",
            value: msValue(),
            series: [
                field("angle0", "medRt0", "0°", msValue(), labels.angle0),
                field("angle60", "medRt60", "60°", msValue(), labels.angle60),
                field("angle120", "medRt120", "120°", msValue(), labels.angle120),
                field("angle180", "medRt180", "180°", msValue(), labels.angle180)
            ],
            fittedLine: { perLabel: "degree", perLabelKey: "pages.instructorSession.results.presenter.fittedUnits.degree" }
        },
        supplementary: [mentalRotationErrorsFigure()],
        projectorCompanion: "errors",
        cards: [
            field("overallAccuracy", "accOverall", "Overall Accuracy", percentValue(), labels.overallAccuracy)
        ]
    },
    mental_rotation_objects: {
        heroValue: numberValue({ signed: true, unitLabel: "ms/deg" }),
        plot: {
            connection: "ordered",
            domain: "tight",
            value: msValue(),
            series: [
                field("angle0", "medRt0", "0°", msValue(), labels.angle0),
                field("angle60", "medRt60", "60°", msValue(), labels.angle60),
                field("angle120", "medRt120", "120°", msValue(), labels.angle120),
                field("angle180", "medRt180", "180°", msValue(), labels.angle180)
            ],
            fittedLine: { perLabel: "degree", perLabelKey: "pages.instructorSession.results.presenter.fittedUnits.degree" }
        },
        supplementary: [mentalRotationErrorsFigure()],
        projectorCompanion: "errors",
        cards: [
            field("overallAccuracy", "accOverall", "Overall Accuracy", percentValue(), labels.overallAccuracy)
        ]
    },
    spatial_working_memory: {
        heroValue: numberValue({ decimals: 2 }),
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue(),
            series: [
                field("length3", "accLength3", "Length 3", percentValue(), labels.length3),
                field("length4", "accLength4", "Length 4", percentValue(), labels.length4),
                field("length5", "accLength5", "Length 5", percentValue(), labels.length5),
                field("length6", "accLength6", "Length 6", percentValue(), labels.length6),
                field("length7", "accLength7", "Length 7", percentValue(), labels.length7)
            ]
        },
        cards: [
            field("maxSpanReached", "maxSpanReached", "Max Span Reached", numberValue({ decimals: 1 }), labels.maxSpanReached),
            field("overallAccuracy", "accOverall", "Overall Accuracy", percentValue(), labels.overallAccuracy)
        ]
    },
    // v0.31.5 (a lecturer's wish): the main figure is the response time over
    // the number of items on the screen, one line per search type, so the
    // slopes in ms/item can be read from the figure (the textbook figure of
    // Treisman and Gelade, 1980). Every value was in the summary already
    // (VISUAL_SEARCH_RT_KEYS: featureRt8 to conjunctionRt32, the median of
    // the correct trials per number of items). Before: two points, the
    // medians of the two search types over all set sizes. Those two still
    // feed the paired panel (pairedItems), which is unchanged.
    visual_search_2afc: {
        heroValue: numberValue({ signed: true, unitLabel: "ms/item" }),
        plot: {
            connection: "ordered",
            domain: "tight",
            value: msValue(),
            series: [
                field("feature8", "featureRt8", "Feature search, 8 items", msValue(), labels.vsFeature8),
                field("feature16", "featureRt16", "Feature search, 16 items", msValue(), labels.vsFeature16),
                field("feature24", "featureRt24", "Feature search, 24 items", msValue(), labels.vsFeature24),
                field("feature32", "featureRt32", "Feature search, 32 items", msValue(), labels.vsFeature32),
                field("conjunction8", "conjunctionRt8", "Conjunction search, 8 items", msValue(), labels.vsConjunction8),
                field("conjunction16", "conjunctionRt16", "Conjunction search, 16 items", msValue(), labels.vsConjunction16),
                field("conjunction24", "conjunctionRt24", "Conjunction search, 24 items", msValue(), labels.vsConjunction24),
                field("conjunction32", "conjunctionRt32", "Conjunction search, 32 items", msValue(), labels.vsConjunction32)
            ],
            // the platform's default styles: a solid line with filled circles and a
            // dashed line with open squares, so the two differ by more than colour
            groups: [
                { id: "feature", label: "Feature Search", labelKey: labels.featureSearch, seriesIds: ["feature8", "feature16", "feature24", "feature32"] },
                { id: "conjunction", label: "Conjunction Search", labelKey: labels.conjunctionSearch, seriesIds: ["conjunction8", "conjunction16", "conjunction24", "conjunction32"] }
            ],
            overlay: true,
            categories: [{ label: "8" }, { label: "16" }, { label: "24" }, { label: "32" }],
            xAxisLabel: { label: "Items on the screen", labelKey: labels.vsItemsAxis },
            title: { label: "Median response time by number of items", labelKey: labels.vsMainTitle },
            pairedItems: [
                field("feature", "medFeatureRt", "Feature Search", msValue(), labels.featureSearch),
                field("conjunction", "medConjunctionRt", "Conjunction Search", msValue(), labels.conjunctionSearch)
            ]
        },
        cards: [
            field("featureSlope", "featureSlope", "Feature Slope", numberValue({ decimals: 2, unitLabel: "ms/item" }), labels.featureSlope),
            field("conjunctionSlope", "conjunctionSlope", "Conjunction Slope", numberValue({ decimals: 2, unitLabel: "ms/item" }), labels.conjunctionSlope),
            field("errFeature", "errFeature", "Feature Error", percentValue({ decimals: 1 }), labels.featureError),
            field("errConjunction", "errConjunction", "Conjunction Error", percentValue({ decimals: 1 }), labels.conjunctionError)
        ]
    },
    popout_search: {
        heroValue: numberValue({ signed: true, unitLabel: "ms/item" }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("popout", "medRtPopout", "Feature Search", msValue(), labels.featureSearch),
                field("hard", "medRtHard", "Conjunction Search", msValue(), labels.conjunctionSearch)
            ]
        },
        cards: [
            field("slopePopout", "slopePopout", "Feature Slope", numberValue({ decimals: 2, unitLabel: "ms/item" }), labels.featureSlope),
            field("slopeHard", "slopeHard", "Conjunction Slope", numberValue({ decimals: 2, unitLabel: "ms/item" }), labels.conjunctionSlope),
            field("errRate", "errRate", "Error Rate", percentValue({ decimals: 1 }), labels.errorRate)
        ]
    },
    // The hero is the part-1 advantage (a manipulation check that includes
    // repetition priming). The paired panel uses the part-2 pair, whose
    // difference is effectTest: the evidence for learning.
    location_probability: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            pairedSeries: [2, 3],
            series: [
                field("frequentPart1", "rtRichTrain", "Frequent, part 1", msValue(), labels.lplFrequentPart1),
                field("otherPart1", "rtSparseTrain", "Other, part 1", msValue(), labels.lplOtherPart1),
                field("frequentPart2", "rtRichTest", "Frequent, part 2", msValue(), labels.lplFrequentPart2),
                field("otherPart2", "rtSparseTest", "Other, part 2", msValue(), labels.lplOtherPart2)
            ]
        },
        cards: [
            field("effectPart2", "effectTest", "Advantage, part 2 (all quarters equal)", msValue({ signed: true }), labels.lplEffectPart2),
            field("effectNoRep", "effectTrainNoRep", "Part 1 without lag-1 repeats (descriptive)", msValue({ signed: true }), labels.lplEffectNoRep),
            field("effectNoRep2", "effectTrainNoRep2", "Part 1 without lag-1/2 repeats (descriptive)", msValue({ signed: true }), labels.lplEffectNoRep2),
            field("repeatBenefit", "repeatBenefitTest", "Repetition benefit, part 2", msValue({ signed: true }), labels.lplRepeatBenefit),
            field("awareness", "awarenessCorrect", "Named their frequent quarter (chance 25 %)", percentValue({ decimals: 0 }), labels.lplAwareness, { proportion: true }),
            field("accuracy", "accuracy", "Accuracy", percentValue({ decimals: 1 }), labels.accuracy),
            field("medianRt", "medianRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    signal_detection: {
        heroValue: numberValue({ decimals: 2 }),
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue(),
            series: [
                field("hitRate", "hitRate", "Hit Rate", percentValue(), labels.hitRate),
                field("falseAlarmRate", "falseAlarmRate", "False Alarm Rate", percentValue(), labels.falseAlarmRate)
            ]
        },
        cards: [
            field("criterionC", "criterionC", "Criterion c", numberValue({ decimals: 2, signed: true }), labels.criterion),
            field("medRt", "medRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    n_back: {
        heroValue: numberValue({ decimals: 2 }),
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue(),
            series: [
                field("hitRate", "hitRate", "Hit Rate", percentValue(), labels.hitRate),
                field("falseAlarmRate", "falseAlarmRate", "False Alarm Rate", percentValue(), labels.falseAlarmRate)
            ]
        },
        cards: [
            field("accOverall", "accOverall", "Accuracy", percentValue(), labels.accuracy),
            field("medRt", "medRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    rapid_visual_processing: {
        heroValue: numberValue({ decimals: 2 }),
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue(),
            series: [
                field("hitRate", "hitRate", "Hit Rate", percentValue(), labels.hitRate),
                field("falseAlarmRate", "falseAlarmRate", "False Alarm Rate", percentValue(), labels.falseAlarmRate)
            ]
        },
        cards: [
            field("accuracy", "accuracy", "Accuracy", percentValue(), labels.accuracy),
            field("medRt", "medRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    // Both protocols: the two spans side by side. Two sequences per length
    // (2.0): the class values (incomplete directions left out, "below the
    // first length" as that length minus one), the paired panel only for
    // students with both directions complete and inside the scale, the
    // shares at the longest and below the first length. One sequence per
    // length (1.0): the spans as they always were.
    digit_span: {
        heroValue: numberValue({ decimals: 1 }),
        pairedQualifies: (summary) => summary.protocol !== 2 || (
            summary.forwardComplete === true && summary.backwardComplete === true
            && summary.forwardBelowStart !== true && summary.backwardBelowStart !== true
            && summary.forwardCeilingPct === 0 && summary.backwardCeilingPct === 0
        ),
        plot: {
            connection: "discrete",
            domain: "zero",
            value: numberValue({ decimals: 1 }),
            series: [
                field("forwardSpan", "forwardSpan", "Forward Span", numberValue({ decimals: 1 }), labels.forwardSpan, { getValue: (summary) => getNumericValue(summary, summary.protocol === 2 ? "forwardSpanClass" : "forwardSpan") }),
                field("backwardSpan", "backwardSpan", "Backward Span", numberValue({ decimals: 1 }), labels.backwardSpan, { getValue: (summary) => getNumericValue(summary, summary.protocol === 2 ? "backwardSpanClass" : "backwardSpan") })
            ]
        },
        cards: [
            field("accForward", "accForward", "Forward Accuracy", percentValue(), labels.forwardAccuracy),
            field("accBackward", "accBackward", "Backward Accuracy", percentValue(), labels.backwardAccuracy),
            // 2.0: the share of students who mastered the longest length (the
            // span is then a lower bound) and who stayed below the first length
            field("forwardCeiling", "forwardCeilingPct", "Forward: longest length mastered", percentValue({ decimals: 0 }), labels.dsForwardCeiling, { proportion: true }),
            field("backwardCeiling", "backwardCeilingPct", "Backward: longest length mastered", percentValue({ decimals: 0 }), labels.dsBackwardCeiling, { proportion: true }),
            field("forwardBelowStart", "forwardBelowStartPct", "Forward: below 3", percentValue({ decimals: 0 }), labels.dsForwardBelowStart, { proportion: true }),
            field("backwardBelowStart", "backwardBelowStartPct", "Backward: below 2", percentValue({ decimals: 0 }), labels.dsBackwardBelowStart, { proportion: true })
        ]
    },
    trail_making: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("completionA", "completionA", "Part A", msValue(), labels.partA),
                field("completionB", "completionB", "Part B", msValue(), labels.partB)
            ]
        },
        cards: [
            field("meanSegmentA", "meanSegmentA", "Mean Segment A", msValue(), labels.meanSegmentA),
            field("meanSegmentB", "meanSegmentB", "Mean Segment B", msValue(), labels.meanSegmentB),
            field("errorsA", "errorsA", "Errors A", countValue(), labels.errorsA),
            field("errorsB", "errorsB", "Errors B", countValue(), labels.errorsB)
        ]
    },
    symbol_digit_substitution: {
        heroValue: countValue(),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("earlyRt", "earlyRt", "Early Block", msValue(), labels.earlyBlock),
                field("lateRt", "lateRt", "Late Block", msValue(), labels.lateBlock)
            ]
        },
        cards: [
            field("fatigueCost", "fatigueCost", "Fatigue Cost", msValue({ signed: true }), labels.fatigueCost),
            field("accuracy", "accuracy", "Accuracy", percentValue(), labels.accuracy),
            field("medianRt", "medianRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    // Two ms series (one dot, two dots). The hero is the redundancy gain
    // (taskMetadata distribution); the paired panel reports one dot minus two
    // dots, so its difference has the sign of the hero.
    redundant_target: {
        heroValue: msValue({ signed: true }),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            pairedDifference: "firstMinusSecond",
            series: [
                field("single", "rtSingle", "One dot", msValue(), labels.rteSingle),
                field("redundant", "rtRedundant", "Two dots", msValue(), labels.rteRedundant)
            ]
        },
        cards: [
            field("left", "rtLeft", "Dot on the left", msValue(), labels.rteLeft),
            field("right", "rtRight", "Dot on the right", msValue(), labels.rteRight),
            field("gainVsFaster", "gainVsFaster", "Gain against the faster side", msValue({ signed: true }), labels.rteGainVsFaster),
            field("missed", "timeoutRate", "Missed dots", percentValue({ decimals: 1 }), labels.rteMissed),
            field("falseAlarms", "falseAlarmRate", "False Alarm Rate", percentValue({ decimals: 1 }), labels.falseAlarmRate),
            // before the dot (anticipations) or sooner after it than a reaction can be (suspectCount)
            {
                id: "early",
                label: "Early responses",
                labelKey: labels.rteEarly,
                value: countValue({ decimals: 1 }),
                getValue: (summary) => {
                    const beforeTarget = getNumericValue(summary, "anticipations")
                    return beforeTarget === null ? null : beforeTarget + (getNumericValue(summary, "suspectCount") ?? 0)
                }
            }
        ]
    },
    // Between-subjects (v0.14.0): the share of risky choices per wording,
    // the difference loss minus gain in percentage points, and the four
    // cells of wording by programme order as a check. The hero and the
    // cards count everyone who answered; the dashboard shows the group
    // comparison in place of the generic hero.
    framing: {
        heroValue: percentValue({ decimals: 0 }),
        plot: null,
        cards: [
            field("skipped", "skippedPct", "Decision skipped", percentValue({ decimals: 0 }), labels.framingSkipped, { proportion: true, everyone: true })
        ],
        groups: {
            factorKey: "frame",
            levels: [
                { id: "gain", label: "Gain wording", labelKey: `${DESIGN_PREFIX}.framing.levels.gain.name` },
                { id: "loss", label: "Loss wording", labelKey: `${DESIGN_PREFIX}.framing.levels.loss.name` }
            ],
            outcomes: [{
                ...field("risky", "riskyPct", "Risky programme chosen", percentValue({ decimals: 0, axisLabelKey: "axes.shareChosen" }), labels.framingRisky),
                statistic: "proportion",
                difference: {
                    label: "Loss wording minus gain wording",
                    labelKey: labels.framingDifference,
                    value: percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY })
                }
            }],
            differenceBetween: ["gain", "loss"],
            cells: {
                factorKey: "optionOrder",
                levels: [
                    { id: "SR", label: "Safe programme first", labelKey: labels.framingSafeFirst },
                    { id: "RS", label: "Risky programme first", labelKey: labels.framingRiskyFirst }
                ]
            },
            directionKeys: {
                positive: `${DESIGN_PREFIX}.framing.direction.positive`,
                zero: `${DESIGN_PREFIX}.framing.direction.zero`,
                negative: `${DESIGN_PREFIX}.framing.direction.negative`,
                always: `${DESIGN_PREFIX}.framing.direction.always`
            }
        }
    },
    // Between-subjects (v0.14.2): the conjunction part over everyone (the
    // share who chose the conjunction over the single event, the share who
    // chose "equally probable"), then the two base-rate cases compared
    // between the groups with 30 and 70 of 100 by their means (the given
    // shares as lines, full use = 40 points, the mean absolute deviation).
    representativeness: {
        heroValue: countValue({ decimals: 1, max: 4 }),
        plot: null,
        cards: [
            field("k1Violation", "k1ViolationPct", "Lea: conjunction chosen", percentValue({ decimals: 0 }), labels.repK1Violation, { proportion: true, everyone: true }),
            field("k1Equal", "k1EqualPct", "Lea: equally probable", percentValue({ decimals: 0 }), labels.repK1Equal, { proportion: true, everyone: true }),
            field("k2Violation", "k2ViolationPct", "Milan: conjunction chosen", percentValue({ decimals: 0 }), labels.repK2Violation, { proportion: true, everyone: true }),
            field("k2Equal", "k2EqualPct", "Milan: equally probable", percentValue({ decimals: 0 }), labels.repK2Equal, { proportion: true, everyone: true })
        ],
        groups: {
            factorKey: "baseRateGroup",
            levels: [
                { id: "low", label: "Share 30 of 100", labelKey: `${DESIGN_PREFIX}.representativeness.levels.low.name` },
                { id: "high", label: "Share 70 of 100", labelKey: `${DESIGN_PREFIX}.representativeness.levels.high.name` }
            ],
            outcomes: (["B1", "B2"] as const).map((item) => ({
                ...field(`item${item}`, `${item.toLowerCase()}Percent`, item === "B1" ? "Engineers: probability given" : "Musicians: probability given", percentValue({ decimals: 0, axisLabelKey: "axes.probabilityGiven" }), `${DESIGN_PREFIX}.representativeness.items.${item}.name`),
                statistic: "mean" as const,
                dots: true,
                difference: { label: "Share 70 minus share 30", labelKey: labels.repDifference, value: percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }) },
                differenceReference: { value: 40, label: "With full use of the shares", labelKey: `${DESIGN_PREFIX}.representativeness.fullUse` },
                reference: { byGroup: { low: 30, high: 70 }, label: "Share given", labelKey: `${DESIGN_PREFIX}.representativeness.shareGiven` },
                secondary: { label: "Mean absolute deviation from the share given", labelKey: labels.repDeviation, value: percentValue({ decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), getValue: (summary: Record<string, unknown>) => getNumericValue(summary, `${item.toLowerCase()}DeviationPts`) }
            })),
            differenceBetween: ["low", "high"],
            cells: {
                factorKey: "itemOrder",
                levels: ["K1K2B1B2", "K1K2B2B1", "K2K1B1B2", "K2K1B2B1"].map((order) => ({ id: order, label: order.match(/.{2}/g)!.join("–") }))
            },
            directionKeys: {
                positive: `${DESIGN_PREFIX}.representativeness.direction.positive`,
                zero: `${DESIGN_PREFIX}.representativeness.direction.zero`,
                negative: `${DESIGN_PREFIX}.representativeness.direction.negative`,
                always: `${DESIGN_PREFIX}.representativeness.direction.always`
            },
            cardsFirst: {
                cardsTitle: "Part 1: comparing statements (everyone)",
                cardsTitleKey: `${DESIGN_PREFIX}.representativeness.partOne`,
                outcomesTitle: "Part 2: probabilities by the share given",
                outcomesTitleKey: `${DESIGN_PREFIX}.representativeness.partTwo`
            }
        }
    },
    // Between-subjects (v0.14.1): four estimation questions, each compared
    // between the low and the high anchor group by its median (no
    // winsorising, no interval), with the difference high minus low in the
    // item's own unit and the reference value as a line. The hero counts
    // valid estimates per student; the dashboard shows the four items.
    anchoring: {
        heroValue: countValue({ decimals: 1, max: 4 }),
        plot: null,
        cards: [
            field("skippedComparisons", "skippedComparisons", "Comparison skipped (of 4)", countValue({ decimals: 1, max: 4 }), labels.anchoringSkippedComparisons, { everyone: true })
        ],
        groups: {
            factorKey: "anchorGroup",
            levels: [
                { id: "low", label: "Low anchors", labelKey: `${DESIGN_PREFIX}.anchoring.levels.low.name` },
                { id: "high", label: "High anchors", labelKey: `${DESIGN_PREFIX}.anchoring.levels.high.name` }
            ],
            outcomes: ANCHORING_ITEM_IDS.map((item) => {
                const facts = ANCHORING_FACTS[item]
                const unitKey = `${DESIGN_PREFIX}.anchoring.items.${item}.unit`
                const value = numberValue({ decimals: 0, unitLabel: ANCHORING_UNITS[item], unitLabelKey: unitKey, grouping: true })
                return {
                    id: `item${item}`,
                    label: ANCHORING_ITEM_LABELS[item],
                    labelKey: `${DESIGN_PREFIX}.anchoring.items.${item}.name`,
                    value,
                    getValue: (summary: Record<string, unknown>) => getNumericValue(summary, `estimate${item}`),
                    statistic: "median" as const,
                    difference: { label: "High minus low anchors", labelKey: labels.anchoringDifference, value: { ...value, signed: true } },
                    reference: { value: facts.reference.value, label: "Reference value", labelKey: `${DESIGN_PREFIX}.anchoring.referenceLabel`, source: ANCHORING_SOURCES[item], url: facts.reference.url },
                    shown: { label: "Anchor shown", labelKey: `${DESIGN_PREFIX}.anchoring.anchorLabel`, byGroup: { low: facts.anchors.low, high: facts.anchors.high } }
                }
            }),
            differenceBetween: ["low", "high"],
            cells: {
                factorKey: "itemOrder",
                levels: ANCHORING_ITEM_ORDERS.map((order) => ({ id: order, label: order.split("").join("–") }))
            },
            directionKeys: {
                positive: `${DESIGN_PREFIX}.anchoring.direction.positive`,
                zero: `${DESIGN_PREFIX}.anchoring.direction.zero`,
                negative: `${DESIGN_PREFIX}.anchoring.direction.negative`,
                always: `${DESIGN_PREFIX}.anchoring.direction.always`
            }
        }
    },
    // One outcome per student: the step of the delay scale (1 to 32), which
    // the pages show as a span of time (distribution valueFormat
    // "delayStage"). No conditions, so no plot and no paired panel.
    delay_discounting: {
        heroValue: numberValue({ decimals: 1 }),
        plot: null,
        cards: [
            field("laterChoices", "laterChoices", "Later amount chosen (of 5)", countValue({ decimals: 1, max: 5 }), labels.ddLaterChoices),
            field("firstLater", "firstChoiceLaterPct", "Later amount chosen at three weeks", percentValue({ decimals: 0 }), labels.ddFirstLater, { proportion: true }),
            field("atBoundary", "atBoundaryPct", "At a limit of the scale", percentValue({ decimals: 0 }), labels.ddAtBoundary, { proportion: true })
        ]
    },
    // The headline is the class mean of the personal effects (rare minus
    // frequent); the plot pairs the two means per student. The three block
    // effects stand in for the second figure of the specification. The plot,
    // the paired panel, the error rates and the blocks count only students
    // with a personal effect, the same people as the headline; the awareness
    // answers count everyone who gave them.
    contingency_learning: {
        heroValue: msValue({ signed: true }),
        qualifies: (summary) => typeof summary.contingencyEffect === "number" && Number.isFinite(summary.contingencyEffect),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("frequent", "frequentRt", "Frequent pairing", msValue(), labels.clFrequent),
                field("rare", "rareRt", "Rare pairing", msValue(), labels.clRare)
            ]
        },
        cards: [
            field("errFrequent", "errFrequent", "Errors, frequent pairing", percentValue({ decimals: 1 }), labels.clErrFrequent),
            field("errRare", "errRare", "Errors, rare pairing", percentValue({ decimals: 1 }), labels.clErrRare),
            field("block1", "block1Effect", "Effect in block 1", msValue({ signed: true }), labels.clBlock1),
            field("block2", "block2Effect", "Effect in block 2", msValue({ signed: true }), labels.clBlock2),
            field("block3", "block3Effect", "Effect in block 3", msValue({ signed: true }), labels.clBlock3),
            // 1.1: the effect by the words whose dominant colour was named in the questions
            field("namedEffect", "namedEffect", "Effect for words named correctly", msValue({ signed: true }), labels.clNamedEffect),
            field("notNamedEffect", "notNamedEffect", "Effect for words named incorrectly", msValue({ signed: true }), labels.clNotNamedEffect),
            field("noticed", "noticedYesPct", "Noticed a regularity: yes", percentValue({ decimals: 0 }), labels.clNoticed, { proportion: true, everyone: true }),
            field("noticedNo", "noticedNoPct", "Noticed a regularity: no", percentValue({ decimals: 0 }), labels.clNoticedNo, { proportion: true, everyone: true }),
            field("noticedUnsure", "noticedUnsurePct", "Noticed a regularity: unsure", percentValue({ decimals: 0 }), labels.clNoticedUnsure, { proportion: true, everyone: true }),
            field("awarenessCorrect", "awarenessCorrect", "Dominant colours named (of 4; guessing: 1)", countValue({ decimals: 1, max: 4 }), labels.clAwarenessCorrect, { everyone: true }),
            field("confidence", "awarenessConfidence", "Confidence (0 guessed to 3 very sure)", countValue({ decimals: 1, max: 3 }), labels.clConfidence, { everyone: true })
        ]
    },
    // The curve: one series per list position (the labels are the position
    // numbers, the same in every language), each the class mean of the
    // students' 0/50/100. No paired panel: the two differences are cards.
    // v0.20.9: with the filler task for half of the class the two groups'
    // curves as one overlay figure (a further figure that only such a
    // session has, the projector's second row under the main figure), the
    // primacy and recency per group as cards in place of the pooled ones,
    // the headline marked "both groups" (headlineFor) and a line under it
    // that names the filler and says that the class curve pools both
    // groups. The main figure stays the pooled curve: the presenter has no
    // way to swap it by the session's settings (a foundation request). The
    // methods block counts the runs with the filler in every session; the
    // filler's numbers stand in the line, only where it ran.
    // v0.21.0: the presenter can swap it now (figuresFor): with the filler
    // for half of the class the two groups' curves are the main figure and
    // the class curve the further figure, and the projector shows the group
    // figure alone; the methods row of the filler only where it ran.
    serial_position: {
        heroValue: percentValue({ decimals: 0 }),
        plot: spClassCurve(),
        // v0.21.0: with the filler task for half of the class the two
        // groups' curves are the main figure (serialPositionFigures)
        figuresFor: serialPositionFigures,
        cards: [
            // differences of two shares: percentage points, not percent
            field("primacy", "primacyEffect", "Primacy (positions 1-3 minus 7-9)", percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), labels.spPrimacy, { getValue: (summary) => spPooledValue(summary, "primacyEffect") }),
            field("recency", "recencyEffect", "Recency (positions 13-15 minus 7-9)", percentValue({ signed: true, decimals: 0, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), labels.spRecency, { getValue: (summary) => spPooledValue(summary, "recencyEffect") }),
            field("intrusions", "intrusions", "Entries from the other list", countValue({ decimals: 1 }), labels.spIntrusions),
            field("unknown", "unknownEntries", "Unknown entries", countValue({ decimals: 1 }), labels.spUnknown),
            field("fuzzyExtra", "fuzzyExtra", "Extra hits with typo tolerance", countValue({ decimals: 1 }), labels.spFuzzyExtra),
            // v0.20.9: only a session with the filler for half of the class has values here
            ...SP_GROUPS.flatMap((group) => [
                field(`primacy_${group.id}`, "primacyEffect", group.primacy, spPointsValue(), group.primacyKey, { getValue: (summary) => spGroupValue(summary, group.id, "primacyEffect") }),
                field(`recency_${group.id}`, "recencyEffect", group.recency, spPointsValue(), group.recencyKey, { getValue: (summary) => spGroupValue(summary, group.id, "recencyEffect") })
            ])
        ],
        supplementary: [{
            id: "byFiller",
            title: "Curves with and without the filler task",
            titleKey: labels.spByFillerTitle,
            descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.serial_position_byFiller",
            // a run of the "half of the class" setting with its group (in a
            // session of that setting the main figure since v0.21.0; this
            // further figure then stands only for runs whose session has no
            // known settings)
            qualifies: (summary) => summary.fillerGroup === "filler" || summary.fillerGroup === "noFiller",
            plot: spGroupCurves()
        }],
        projectorCompanion: "byFiller",
        annotate: ({ summaries }) => serialPositionAnnotations(summaries),
        methods: {
            title: "Methods and counts",
            titleKey: labels.spMethodsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.serial_position",
            rows: [
                { id: "inCurve", label: "Runs in the curve (every list shown without interruption)", labelKey: labels.spInCurve, value: countValue(), compute: (runs) => ({ amount: runs.counted.length }) },
                { id: "leftOut", label: "Runs left out (a list interrupted or missing)", labelKey: labels.spLeftOut, value: countValue(), compute: (runs) => ({ amount: runs.excluded.length }) },
                // v0.21.0: only in a session with the filler task (or with runs that had it)
                { id: "withFiller", label: "Runs in the curve with the filler task (30 s of counting backwards before each recall)", labelKey: labels.spRunsFiller, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.hadFiller === true).length }), when: spFillerRowsShown }
            ]
        }
    },
    // The headline is the class mean of the personal priming effects
    // (unrelated minus related); the plot pairs the two means per student.
    // The plot, the paired panel and the accuracies of the two word
    // conditions count only students with a personal effect, the same people
    // as the headline; nonwords, overall accuracy and timeouts count everyone.
    semantic_priming: {
        heroValue: msValue({ signed: true }),
        qualifies: (summary) => typeof summary.primingEffect === "number" && Number.isFinite(summary.primingEffect),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("related", "relatedRt", "Related", msValue(), labels.spmRelated),
                field("unrelated", "unrelatedRt", "Unrelated", msValue(), labels.spmUnrelated)
            ]
        },
        cards: [
            field("accRelated", "accRelated", "Accuracy, related", percentValue({ decimals: 1 }), labels.spmAccRelated),
            field("accUnrelated", "accUnrelated", "Accuracy, unrelated", percentValue({ decimals: 1 }), labels.spmAccUnrelated),
            field("accNonword", "accNonword", "Accuracy, nonwords", percentValue({ decimals: 1 }), labels.spmAccNonword, { everyone: true }),
            field("accuracy", "accuracy", "Accuracy, overall", percentValue({ decimals: 1 }), labels.spmAccuracy, { everyone: true }),
            field("timeouts", "timeoutCount", "Timeouts", countValue({ decimals: 1 }), labels.spmTimeouts, { everyone: true })
        ]
    },
    // The headline is the class mean of the personal differences
    // (mismatching minus matching, Δ = I − C from the four cell medians);
    // the plot shows the mean C ("Evaluation matches") and the mean I
    // ("Evaluation does not match") of the same people, so the paired panel
    // reports I − C. Plot and cards count only students with a valid
    // personal difference (all 96 trials, at least 12 usable answers in every
    // cell). With nobody valid yet the result area shows only the
    // specification's empty text; one to four values get the small-group
    // line; finished runs without a difference are counted once.
    affective_priming: {
        heroValue: msValue({ signed: true }),
        qualifies: (summary) => typeof summary.primingEffect === "number" && Number.isFinite(summary.primingEffect),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("match", "matchRt", "Evaluation matches", msValue(), labels.afpMatch),
                field("mismatch", "mismatchRt", "Evaluation does not match", msValue(), labels.afpMismatch)
            ]
        },
        cards: [
            field("ppRt", "ppRt", "Positive → positive", msValue(), labels.afpPP),
            field("nnRt", "nnRt", "Negative → negative", msValue(), labels.afpNN),
            field("pnRt", "pnRt", "Positive → negative", msValue(), labels.afpPN),
            field("npRt", "npRt", "Negative → positive", msValue(), labels.afpNP),
            field("accPP", "accPP", "Accuracy, positive → positive", percentValue({ decimals: 1 }), labels.afpAccPP),
            field("accNN", "accNN", "Accuracy, negative → negative", percentValue({ decimals: 1 }), labels.afpAccNN),
            field("accPN", "accPN", "Accuracy, positive → negative", percentValue({ decimals: 1 }), labels.afpAccPN),
            field("accNP", "accNP", "Accuracy, negative → positive", percentValue({ decimals: 1 }), labels.afpAccNP),
            field("accuracy", "accuracy", "Accuracy, overall", percentValue({ decimals: 1 }), labels.afpAccuracy)
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.affective_priming",
        smallGroupNote: true,
        mainResultCounts: true,
        // Batch 11 (review F1): the runs per word set and the warning, only in a class with two or more
        methods: materialVersionMethods("affective_priming", "materialVersion", AFP_MATERIAL_VERSION)
    },
    // Two paired measures on one 0-100 axis (v0.16.1): the mean judgement
    // of learning for small and large print ("Expected recall") and the
    // exact recall per size ("Actual recall"), of exactly the same people:
    // a complete run (no interruption, no repeat) with at least 10 valid
    // judgements in each size. The header shows both differences large
    // minus small with equal weight and paired t-intervals; the headline
    // (rankings, histogram, student card) is the judgement difference.
    // The recall of all complete runs, those with too few judgements
    // included, is a separate figure with its own n; interrupted and
    // repeated runs are counted, never shown.
    font_size_jol: {
        heroValue: percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }),
        qualifies: (summary) => summary.jolQualifies === true
            && typeof summary.jolDiff === "number" && Number.isFinite(summary.jolDiff)
            && typeof summary.recallDiff === "number" && Number.isFinite(summary.recallDiff),
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.expectedActual" }),
            series: [
                field("jolSmall", "jolSmall", "Small", percentValue({ decimals: 1 }), labels.fsjSmall),
                field("jolLarge", "jolLarge", "Large", percentValue({ decimals: 1 }), labels.fsjLarge),
                field("recallSmall", "recallSmallPct", "Small", percentValue({ decimals: 1 }), labels.fsjSmall),
                field("recallLarge", "recallLargePct", "Large", percentValue({ decimals: 1 }), labels.fsjLarge)
            ],
            groups: [
                { id: "expected", label: "Expected recall (ratings)", labelKey: labels.fsjExpected, seriesIds: ["jolSmall", "jolLarge"] },
                { id: "actual", label: "Actual recall", labelKey: labels.fsjActual, seriesIds: ["recallSmall", "recallLarge"] }
            ]
        },
        pairedMeasures: {
            title: "Large minus small print, in percentage points",
            titleKey: labels.fsjPairTitle,
            measures: [
                { id: "jol", label: "Expected recall: large − small", labelKey: labels.fsjJolDiff, seriesIds: ["jolSmall", "jolLarge"], value: percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), getValue: (summary) => getNumericValue(summary, "jolDiff") },
                { id: "recall", label: "Actual recall: large − small", labelKey: labels.fsjRecallDiff, seriesIds: ["recallSmall", "recallLarge"], value: percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), getValue: (summary) => getNumericValue(summary, "recallDiff") }
            ]
        },
        supplementary: [{
            id: "recallAll",
            title: "Recall of all technically complete runs",
            titleKey: labels.fsjRecallAll,
            // the main figure's people plus the complete runs with too few ratings
            descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.font_size_jol_recallAll",
            qualifies: (summary) => summary.complete === true,
            plot: {
                connection: "ordered",
                domain: "percent",
                value: percentValue({ decimals: 0, axisLabelKey: "axes.recallShare" }),
                series: [
                    field("recallSmall", "recallSmallPct", "Small", percentValue({ decimals: 1 }), labels.fsjSmall),
                    field("recallLarge", "recallLargePct", "Large", percentValue({ decimals: 1 }), labels.fsjLarge)
                ]
            }
        }],
        cards: [
            // differences of shares: percentage points
            field("calibSmall", "calibSmall", "Rating minus recall, small print", percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), labels.fsjCalibSmall),
            field("calibLarge", "calibLarge", "Rating minus recall, large print", percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), labels.fsjCalibLarge),
            field("calibDiff", "calibDiff", "Difference in calibration (large − small)", percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }), labels.fsjCalibDiff),
            field("jolMissing", "jolMissing", "Ratings missing (of 24)", countValue({ decimals: 1, max: 24 }), labels.fsjJolMissing, { everyone: true }),
            field("intrusions", "intrusions", "Practice words typed", countValue({ decimals: 1 }), labels.fsjIntrusions, { everyone: true }),
            field("unknown", "unknownEntries", "Other entries", countValue({ decimals: 1 }), labels.fsjUnknown, { everyone: true }),
            field("fuzzyExtra", "fuzzyExtra", "Extra hits with typo tolerance", countValue({ decimals: 1 }), labels.fsjFuzzyExtra, { everyone: true })
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.font_size_jol",
        allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.font_size_jol_allExcluded",
        smallGroupNote: true,
        smallGroupKey: "pages.instructorSession.results.presenter.smallGroupNotes.font_size_jol",
        mainResultCounts: true,
        notInMainReasons: [
            { id: "repeat", label: "repeated on the same device", labelKey: labels.fsjReasonRepeat, matches: (summary) => summary.repeat === true },
            { id: "interrupted", label: "run interrupted", labelKey: labels.fsjReasonInterrupted, matches: (summary) => summary.interrupted === true || summary.complete !== true },
            { id: "tooFewJol", label: "fewer than 10 ratings in a print size", labelKey: labels.fsjReasonTooFew, matches: (summary) => summary.complete === true && summary.jolQualifies !== true }
        ],
        // Batch 11 (review F1): the runs per word pool and the warning, only in a class with two or more
        methods: materialVersionMethods("font_size_jol", "poolVersion", FSJ_MATERIAL_VERSION)
    },
    // The continuous colour report (v0.16.2): the headline is the class
    // mean of the personal differences (mean absolute error at 6 minus at
    // 2 colours, degrees on the colour wheel), over the people with at least
    // 16 confirmed, technically valid answers at each load; the main figure
    // shows exactly those people's two means on a fixed 0-180 axis, every
    // person's pair as a faint line under the class means (dashboard and
    // projector only), with the paired panel in degrees. The error profile
    // (six 30-degree bins per load) and its data table use the same people;
    // the confirmed shares (a colour confirmed within 8 s, whatever the
    // trial's technical status), omissions and technically invalid trials
    // count everyone. One value is a single observation (the figure shows
    // that person's line, no class means, no profile), the small-group line
    // stands under 10, and a class mean difference under 5 degrees gets the
    // specification's sentence. No guessing rate or capacity is estimated.
    color_report: {
        heroValue: degreeValue({ signed: true }),
        ...colorReportParts(6),
        // v0.33.0 (a lecturer's remark, an owner's decision): a session whose
        // larger load is four colours shows that load, under its own keys
        // (err4, valid4, e4b1Pct ...) and with its own labels
        figuresFor: (config) => (toLargerLoad((config as Record<string, unknown> | null | undefined)?.largerLoad) === 4 ? colorReportParts(4) : null),
        smallGroupNote: true,
        smallGroupLimit: 10,
        singleObservationNote: true,
        smallGroupKey: "pages.instructorSession.results.presenter.smallGroupNotes.color_report",
        heroNote: {
            key: "pages.instructorSession.results.presenter.heroNotes.color_report",
            when: (metric) => metric.mean < CCR_THRESHOLDS.UNCLEAR_EFFECT_DEG
        },
        mainResultCounts: true
    },
    // The flower-insect IAT (v0.16.3): the headline is the class mean of the
    // valid personal D scores with its t-interval, every valid D as a dot
    // with the zero line under it (dashboard and projector), and the mean
    // time to the correct answer under A (flowers + pleasant together) and
    // B (insects + pleasant together) of the same people, so the paired
    // panel reports B − A, which carries the sign of D (descriptive; D is
    // the measure). The two start-order cards show D with its n per order;
    // the first-answer errors are over the same people. With nobody valid
    // the specification's empty text; one to four values get the
    // small-group line; the counts line counts the runs with all 190 trials
    // as finished (a stopped run is not finished) and puts every run
    // without D under its first reason, the reason card counts every
    // reason. A repeated run of a device is kept apart and counted as such.
    iat_flowers_insects: {
        heroValue: numberValue({ signed: true, decimals: 2 }),
        qualifies: (summary) => typeof summary.dScore === "number" && Number.isFinite(summary.dScore),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue({ axisLabelKey: "axes.iatCorrection" }),
            series: [
                field("meanA", "meanA", "A: flowers + pleasant", msValue(), labels.iatA),
                field("meanB", "meanB", "B: insects + pleasant", msValue(), labels.iatB)
            ]
        },
        cards: [
            field("dAFirst", "dAFirst", "D, A first (flowers + pleasant in sections 3 and 4)", numberValue({ signed: true, decimals: 2 }), labels.iatDAFirst),
            field("dBFirst", "dBFirst", "D, B first (insects + pleasant in sections 3 and 4)", numberValue({ signed: true, decimals: 2 }), labels.iatDBFirst),
            field("errA", "errPctA", "First answer wrong, A", percentValue({ decimals: 1 }), labels.iatErrA),
            field("errB", "errPctB", "First answer wrong, B", percentValue({ decimals: 1 }), labels.iatErrB)
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.iat_flowers_insects",
        smallGroupNote: true,
        mainResultCounts: true,
        notInMainReasons: IAT_REASON_DEFINITIONS,
        heroDots: { reference: 0, referenceLabel: "equal speed, D =", referenceLabelKey: labels.iatZero, label: "Personal D scores", labelKey: labels.iatDots },
        reasonCounts: { complete: (summary) => summary.complete === true, completeLabel: "Completed with all 190 trials", completeLabelKey: labels.iatComplete, reasons: IAT_REASON_DEFINITIONS },
        // Batch 11 (review F1): the runs per word set and the warning, only in a class with two or more
        methods: materialVersionMethods("iat_flowers_insects", "materialSet", IAT_MATERIAL_VERSION)
    },
    // The truth effect (v0.16.4): the headline is the class mean of the
    // personal differences for false statements (repeated minus new, in
    // scale points) with its t-interval, over the people with a valid
    // difference (a complete test, at least 4 of 6 valid ratings in both
    // false cells). One figure on the fixed 1-6 axis: false statements
    // first (new, repeated: exactly the hero's people), then true
    // statements with their own people and n. Both differences lead the
    // header, false first; the paired panel in scale points. The cards: the
    // combined value and, over everyone counted, missing ratings and void
    // exposures. A methods block (dashboard) with the class sums and counts,
    // the valid persons and mean difference per form, the equal-weighted
    // form mean and the imbalance warning; an overview per statement
    // (class mean when repeated and when new) on the dashboard after the
    // reveal. Aborted, incomplete and repeated runs are counted apart.
    truth_effect: {
        heroValue: scalePointsValue({ signed: true }),
        qualifies: teFalseQualifies,
        plot: {
            connection: "ordered",
            domain: "scale",
            range: { min: 1, max: 6 },
            value: truthRatingValue({ decimals: 0, axisLabelKey: "axes.truthRating", max: 6 }),
            series: [
                field("falseNew", "falseNewMean", "New", truthRatingValue(), labels.teNew),
                field("falseRepeated", "falseRepeatedMean", "Repeated", truthRatingValue(), labels.teRepeated),
                field("trueNew", "trueNewMean", "New", truthRatingValue(), labels.teNew, { qualifies: teTrueQualifies }),
                field("trueRepeated", "trueRepeatedMean", "Repeated", truthRatingValue(), labels.teRepeated, { qualifies: teTrueQualifies })
            ],
            groups: [
                { id: "false", label: "False statements", labelKey: labels.teFalse, seriesIds: ["falseNew", "falseRepeated"] },
                { id: "true", label: "True statements", labelKey: labels.teTrue, seriesIds: ["trueNew", "trueRepeated"] }
            ],
            showCounts: true
        },
        pairedMeasures: {
            title: "Difference: repeated minus new, in scale points",
            titleKey: labels.tePairTitle,
            emphasis: "first",
            dotStep: 1,
            measures: [
                { id: "false", label: "False statements: repeated − new", labelKey: labels.teFalseDiff, seriesIds: ["falseNew", "falseRepeated"], value: scalePointsValue({ signed: true }), getValue: (summary) => getNumericValue(summary, "truthEffectFalse"), qualifies: teFalseQualifies },
                { id: "true", label: "True statements: repeated − new", labelKey: labels.teTrueDiff, seriesIds: ["trueNew", "trueRepeated"], value: scalePointsValue({ signed: true }), getValue: (summary) => getNumericValue(summary, "truthEffectTrue"), qualifies: teTrueQualifies }
            ]
        },
        cards: [
            field("combined", "truthEffectCombined", "Mean of both differences (false and true)", scalePointsValue({ signed: true }), labels.teCombined, { everyone: true }),
            field("missing", "missingTest", "Ratings without an answer (of 24)", countValue({ decimals: 1, max: 24 }), labels.teMissing, { everyone: true }),
            field("interruptedExposure", "interruptedExposure", "Exposure statements not counted as seen (of 12)", countValue({ decimals: 1, max: 12 }), labels.teInterruptedExposure, { everyone: true })
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.truth_effect",
        allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.truth_effect",
        smallGroupNote: true,
        heroNote: {
            key: "pages.instructorSession.results.presenter.heroNotes.truth_effect",
            // at the displayed precision: a hero shown as +0.10 never gets the note
            when: (metric) => Math.abs(Number(metric.mean.toFixed(2))) < TE_THRESHOLDS.NO_EFFECT_POINTS
        },
        mainResultCounts: true,
        notInMainReasons: [
            { id: "repeat", label: "statements seen before on the same device", labelKey: labels.teReasonRepeat, matches: (summary) => summary.repeat === true },
            { id: "aborted", label: "task ended early", labelKey: labels.teReasonAborted, matches: (summary) => summary.aborted === true || summary.testComplete !== true },
            { id: "tooFew", label: "too few ratings of new or repeated false statements", labelKey: labels.teReasonTooFew, matches: (summary) => summary.testComplete === true }
        ],
        methods: {
            title: "Methods and counts",
            titleKey: labels.teMethodsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.truth_effect",
            rows: [
                { id: "validA", label: "Valid persons, form A", labelKey: labels.teValidA, value: countValue(), compute: (runs) => ({ amount: teValidOfForm(runs, "A").length }) },
                { id: "validB", label: "Valid persons, form B", labelKey: labels.teValidB, value: countValue(), compute: (runs) => ({ amount: teValidOfForm(runs, "B").length }) },
                { id: "formMeanA", label: "Mean difference, form A", labelKey: labels.teFormMeanA, value: scalePointsValue({ signed: true }), compute: (runs) => teFormMean(runs, "A") },
                { id: "formMeanB", label: "Mean difference, form B", labelKey: labels.teFormMeanB, value: scalePointsValue({ signed: true }), compute: (runs) => teFormMean(runs, "B") },
                { id: "formBalanced", label: "Equal-weighted mean of the two forms (control value)", labelKey: labels.teFormBalanced, value: scalePointsValue({ signed: true }), compute: teFormBalanced, missingKey: "pages.instructorSession.results.presenter.methodsMissing.truth_effect_formBalanced" },
                { id: "completedTests", label: "Completed tests", labelKey: labels.teCompletedTests, value: countValue(), compute: (runs) => ({ amount: teRunsWithoutRepeats(runs).filter((summary) => summary.testComplete === true).length }) },
                { id: "missing", label: "Missing ratings (no answer within 12 s)", labelKey: labels.teMissingTotal, value: countValue(), compute: (runs) => ({ amount: teSum(teRunsWithoutRepeats(runs), "missingTest") }) },
                { id: "interruptedTest", label: "Interrupted ratings (hidden page or end dialog)", labelKey: labels.teInterruptedTestTotal, value: countValue(), compute: (runs) => ({ amount: teSum(teRunsWithoutRepeats(runs), "interruptedTest") }) },
                { id: "interruptedExposure", label: "Interrupted exposures (hidden page, window blur or end dialog)", labelKey: labels.teInterruptedExposureTotal, value: countValue(), compute: (runs) => ({ amount: teSum(teRunsWithoutRepeats(runs), "interruptedExposure") }) },
                { id: "missingInterest", label: "Exposures without an interest answer", labelKey: labels.teMissingInterestTotal, value: countValue(), compute: (runs) => ({ amount: teSum(teRunsWithoutRepeats(runs), "missingInterest") }) },
                { id: "constant", label: "Persons with the same rating throughout (low spread)", labelKey: labels.teConstantRaters, value: countValue(), compute: (runs) => ({ amount: teRunsWithoutRepeats(runs).filter((summary) => summary.constantRater === true).length }) },
                { id: "repeats", label: "Repeated runs (statements seen before)", labelKey: labels.teRepeats, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
                { id: "aborts", label: "Tasks ended early", labelKey: labels.teAborts, value: countValue(), compute: (runs) => ({ amount: teRunsWithoutRepeats(runs).filter((summary) => summary.aborted === true).length }) },
                // v0.23: the runs per material version, only in a session with a run of a further language
                ...materialLanguageMethodRows("truth_effect", {
                    de: { id: "runsDe", label: `Runs with the German statements (${TE_MATERIALS.de.version})`, labelKey: labels.teRunsDe, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "de") }), when: teLanguageRow("de") },
                    en: { id: "runsEn", label: `Runs with the English statements (${TE_MATERIALS.en.version})`, labelKey: labels.teRunsEn, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "en") }), when: teLanguageRow("en") },
                    fr: { id: "runsFr", label: `Runs with the French statements (${TE_MATERIALS.fr.version})`, labelKey: labels.teRunsFr, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "fr") }), when: teLanguageRow("fr") },
                    es: { id: "runsEs", label: `Runs with the Spanish statements (${TE_MATERIALS.es.version})`, labelKey: labels.teRunsEs, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "es") }), when: teLanguageRow("es") },
                    it: { id: "runsIt", label: `Runs with the Italian statements (${TE_MATERIALS.it.version})`, labelKey: labels.teRunsIt, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "it") }), when: teLanguageRow("it") },
                    pt: { id: "runsPt", label: `Runs with the Brazilian Portuguese statements (${TE_MATERIALS.pt.version})`, labelKey: labels.teRunsPt, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "pt") }), when: teLanguageRow("pt") },
                    el: { id: "runsEl", label: `Runs with the Greek statements (${TE_MATERIALS.el.version})`, labelKey: labels.teRunsEl, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "el") }), when: teLanguageRow("el") },
                    pl: { id: "runsPl", label: `Runs with the Polish statements (${TE_MATERIALS.pl.version})`, labelKey: labels.teRunsPl, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "pl") }), when: teLanguageRow("pl") },
                    tr: { id: "runsTr", label: `Runs with the Turkish statements (${TE_MATERIALS.tr.version})`, labelKey: labels.teRunsTr, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "tr") }), when: teLanguageRow("tr") },
                    zh: { id: "runsZh", label: `Runs with the Chinese statements (${TE_MATERIALS.zh.version})`, labelKey: labels.teRunsZh, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "zh") }), when: teLanguageRow("zh") },
                    ja: { id: "runsJa", label: `Runs with the Japanese statements (${TE_MATERIALS.ja.version})`, labelKey: labels.teRunsJa, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "ja") }), when: teLanguageRow("ja") },
                    ar: { id: "runsAr", label: `Runs with the Arabic statements (${TE_MATERIALS.ar.version})`, labelKey: labels.teRunsAr, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "ar") }), when: teLanguageRow("ar") },
                    fa: { id: "runsFa", label: `Runs with the Persian statements (${TE_MATERIALS.fa.version})`, labelKey: labels.teRunsFa, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "fa") }), when: teLanguageRow("fa") },
                    he: { id: "runsHe", label: `Runs with the Hebrew statements (${TE_MATERIALS.he.version})`, labelKey: labels.teRunsHe, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "he") }), when: teLanguageRow("he") },
                    hu: { id: "runsHu", label: `Runs with the Hungarian statements (${TE_MATERIALS.hu.version})`, labelKey: labels.teRunsHu, value: countValue(), compute: (runs) => ({ amount: teRunsInLanguage(runs, "hu") }), when: teLanguageRow("hu") }
                })
            ],
            warnings: [
                { id: "imbalance", key: "pages.instructorSession.results.presenter.methodsWarnings.truth_effect_imbalance", when: (runs) => truthEffectFormsImbalanced(teValidOfForm(runs, "A").length, teValidOfForm(runs, "B").length) },
                // v0.23: runs with statements in more than one language (the figures pooled, the statements apart)
                { id: "mixedLanguages", key: "pages.instructorSession.results.presenter.methodsWarnings.truth_effect_mixedLanguages", when: (runs) => teLanguagesOf(runs).length > 1 }
            ]
        },
        itemOverview: {
            title: "Statements in detail",
            titleKey: labels.teItemsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.itemOverviewDescriptions.truth_effect",
            columns: [
                { id: "new", label: "New", labelKey: labels.teNew },
                { id: "repeated", label: "Repeated", labelKey: labels.teRepeated }
            ],
            difference: { label: "Repeated − new", labelKey: labels.teItemDifference },
            value: truthRatingValue(),
            // v0.23: the German rows as before, then the rows of the English (Batch 11), French,
            // Spanish, Italian, Portuguese, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew and Hungarian sets ("fr:ME1"; truthEffectLogic.ts teItemValues), so a
            // French rating never counts under a German sentence; a set's rows appear only
            // while a run of that set rated one of them (group), the German ones also when
            // nobody rated anything, so a German class sees its 24 rows only
            items: [
                ...TE_STATEMENTS.map((statement) => ({ id: statement.id, label: statement.text, lang: "de", group: "de", tag: statement.truth ? "True" : "False", tagKey: statement.truth ? labels.teTagTrue : labels.teTagFalse })),
                ...TE_LANGUAGES.filter((language) => language !== "de").flatMap((language) => TE_MATERIALS[language].statements.map((statement) => ({ id: teItemId(language, statement.id), label: statement.text, lang: teLangTag(language), group: language, tag: statement.truth ? "True" : "False", tagKey: statement.truth ? labels.teTagTrue : labels.teTagFalse })))
            ],
            qualifies: (summary) => summary.testComplete === true && summary.repeat !== true,
            readValues: teItemValues
        }
    },
    // Gabor patches (v0.16.5): six points on the contrast levels 1 % to 32 %
    // (evenly spaced categories: the levels double, so the axis is log2),
    // each the class mean of the personal accuracies at that level of the
    // evaluable persons (at least 8 valid answers at every level), so all
    // six points rest on the same people and every person counts once; the
    // t-interval clamped to 0-100, lines at 50 % (chance with two answer
    // options) and 75 % (orientation value for a contrast threshold). The
    // headline is the mean of the six level accuracies (its count: the
    // evaluable persons, which the device split checks). The sentences:
    // one person = a provisional curve, two to nine = small group, from ten
    // the 75 % range where exactly one gap brackets 75 %, else "no unique
    // range" (never interpolated); per device group the same. Under the
    // figure the class totals per level (valid answers, timeouts, technical
    // failures, and the omissions as a share of the trials per level).
    // Cards: correct answers by the shown direction (a side confusion),
    // technical failures per person over the runs with main trials (a
    // skipped run saw no trial; a run ended early has fewer than 60).
    gabor_contrast: {
        heroValue: percentValue({ decimals: 1 }),
        qualifies: (summary) => summary.evaluable === true && isFiniteNumber(summary.accuracy),
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.gaborCorrect" }),
            series: GABOR_STRUCTURE.LEVEL_PERCENTS.map((percent) => field(`c${percent}`, `acc${percent}`, `${percent} %`, percentValue({ decimals: 1 }))),
            references: [
                { id: "chance", value: GABOR_THRESHOLDS.CHANCE_PERCENT, label: "Chance level with two answer options", labelKey: labels.gcChance },
                { id: "threshold", value: GABOR_THRESHOLDS.TARGET_PERCENT, label: "Reference value for a contrast threshold", labelKey: labels.gcThreshold }
            ],
            xAxisLabel: { label: "Nominal image contrast (log scale)", labelKey: labels.gcContrastAxis }
        },
        cards: [
            field("accLeft", "accLeft", "Correct answers, stripes tilted left (\\)", percentValue({ decimals: 1 }), labels.gcLeft),
            field("accRight", "accRight", "Correct answers, stripes tilted right (/)", percentValue({ decimals: 1 }), labels.gcRight),
            field("technical", "technicalCount", "Technical failures per person (of at most 60 trials)", countValue({ decimals: 1, max: 60 }), labels.gcTechnical, {
                everyone: true,
                getValue: (summary) => (isFiniteNumber(summary.mainTrials) && summary.mainTrials > 0 ? getNumericValue(summary, "technicalCount") : null)
            })
        ],
        // v0.33.0 (a lecturer's wish): the response time of the correct answers
        // per contrast level as a further figure, of the main figure's people,
        // read back from the trial logs (gaborCorrectRtByLevel). Where the
        // accuracy is at the ceiling the time still falls with the contrast
        supplementary: [{
            id: "rt",
            title: "Response time of the correct answers per contrast level",
            titleKey: labels.gcRtTitle,
            descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.gabor_contrast_rt",
            // the main figure's people (a further figure counts every run unless it says so)
            qualifies: (summary) => summary.evaluable === true && isFiniteNumber(summary.accuracy),
            plot: {
                connection: "ordered",
                domain: "tight",
                value: msValue(),
                series: GABOR_STRUCTURE.LEVEL_PERCENTS.map((percent, index) => ({
                    id: `rt${percent}`,
                    label: `${percent} %`,
                    value: msValue(),
                    getValue: (summary: Record<string, unknown>) => gaborCorrectRtByLevel(summary)[index] ?? null
                })),
                showCounts: true,
                xAxisLabel: { label: "Nominal image contrast (log scale)", labelKey: labels.gcContrastAxis }
            }
        }],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.gabor_contrast",
        emptyKeyFor: (summaries) => (hasEnoughAtSomeLevel(summaries)
            ? "pages.instructorSession.results.presenter.emptyStates.gabor_contrast_partial"
            : "pages.instructorSession.results.presenter.emptyStates.gabor_contrast"),
        allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.gabor_contrast",
        singleObservationNote: true,
        annotate: ({ heroCount, plot }) => gaborAnnotations(heroCount, plot),
        levelCounts: {
            title: "Answers per contrast level (class totals)",
            titleKey: labels.gcCountsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.levelCountsDescriptions.gabor_contrast",
            columns: GABOR_STRUCTURE.LEVEL_PERCENTS.map((percent) => ({ id: `c${percent}`, label: `${percent} %` })),
            rows: [
                { id: "valid", label: "Valid answers", labelKey: labels.gcCountsValid, getValues: (summary) => parsePipe(summary.validByLevel) },
                { id: "timeouts", label: "No answer in time", labelKey: labels.gcCountsTimeouts, getValues: (summary) => parsePipe(summary.timeoutsByLevel) },
                { id: "technical", label: "Technical failures", labelKey: labels.gcCountsTechnical, getValues: (summary) => parsePipe(summary.technicalByLevel) }
            ],
            // the omissions per trial of the level (as omissionPct per person)
            shares: [
                { id: "omissionShare", label: "Omissions, share of the trials", labelKey: labels.gcCountsOmissionShare, value: percentValue({ decimals: 1 }), numerator: "timeouts", denominator: ["valid", "timeouts", "technical"] }
            ]
        },
        mainResultCounts: true,
        notInMainReasons: [
            { id: "skipped", label: "task skipped", labelKey: labels.gcReasonSkipped, matches: (summary) => summary.skipped === true },
            { id: "ended", label: "task ended early", labelKey: labels.gcReasonEnded, matches: (summary) => summary.endedEarly === true },
            { id: "tooFew", label: "fewer than 8 valid answers at a contrast level", labelKey: labels.gcReasonTooFew, matches: (summary) => summary.skipped !== true && summary.endedEarly !== true }
        ]
    },
    // The Affect Misattribution Procedure (v0.16.6): three bars, the class
    // means of the personal shares of "rather pleasant" after a positive
    // photo, the grey square and a negative photo, all from the same people
    // (a complete run with at least 12 valid judgements in each condition,
    // so every person counts once and equally); the headline is the mean of
    // the personal differences positive minus negative in points with its
    // t-interval, the paired panel reports the same difference. One to four
    // values get the small-group line (also at one value, as the
    // specification asks; no interval then), none the specification's empty
    // text. The counts line and its reasons (a repeated run of a device is
    // kept apart and counted as such); cards over everyone counted:
    // timeouts, anticipations and technical failures per person, the share
    // with one category throughout (only runs with a personal difference
    // carry it), and the closing question (exploratory).
    // A methods block (dashboard) with the class counts and the measured
    // photo, blank and symbol durations; after the reveal the specification's
    // note on the grey square.
    affect_misattribution: {
        heroValue: percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }),
        qualifies: (summary) => isFiniteNumber(summary.ampDelta),
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.ampPleasant" }),
            series: [
                field("positive", "positivePct", "After a positive photo", percentValue({ decimals: 1 }), labels.ampPositive),
                field("neutral", "neutralPct", "After the grey square", percentValue({ decimals: 1 }), labels.ampNeutral),
                field("negative", "negativePct", "After a negative photo", percentValue({ decimals: 1 }), labels.ampNegative)
            ],
            pairedSeries: [0, 2],
            pairedDifference: "firstMinusSecond",
            paired: { value: percentValue({ signed: true, decimals: 1, unitLabel: "pts", unitLabelKey: POINTS_UNIT_KEY }) },
            // the specification's three bars
            bars: true
        },
        cards: [
            field("timeouts", "timeoutCount", "No answer in time per person (of 60)", countValue({ decimals: 1, max: 60 }), labels.ampTimeouts, { everyone: true, getValue: (summary) => ampMainValue(summary, "timeoutCount") }),
            field("anticipations", "anticipationCount", "Answers under 100 ms per person (of 60)", countValue({ decimals: 1, max: 60 }), labels.ampAnticipations, { everyone: true, getValue: (summary) => ampMainValue(summary, "anticipationCount") }),
            field("technical", "technicalCount", "Technically invalid trials per person (of 60)", countValue({ decimals: 1, max: 60 }), labels.ampTechnical, { everyone: true, getValue: (summary) => ampMainValue(summary, "technicalCount") }),
            field("sameResponse", "allSameResponse", "Same judgement for every symbol", percentValue({ decimals: 0 }), labels.ampSameResponse, { proportion: true, everyone: true, getValue: (summary) => (typeof summary.allSameResponse === "boolean" ? (summary.allSameResponse ? 100 : 0) : null) }),
            field("awareSymbols", "awareness", "Based answers mainly on the symbols", percentValue({ decimals: 0 }), labels.ampAwareSymbols, { proportion: true, everyone: true, getValue: (summary) => ampAwarenessShare(summary, "symbols") }),
            field("awarePictures", "awareness", "Based answers mainly on the preceding pictures", percentValue({ decimals: 0 }), labels.ampAwarePictures, { proportion: true, everyone: true, getValue: (summary) => ampAwarenessShare(summary, "pictures") }),
            field("awareBoth", "awareness", "Based answers on both", percentValue({ decimals: 0 }), labels.ampAwareBoth, { proportion: true, everyone: true, getValue: (summary) => ampAwarenessShare(summary, "both") }),
            field("awareUnsure", "awareness", "Unsure how they answered", percentValue({ decimals: 0 }), labels.ampAwareUnsure, { proportion: true, everyone: true, getValue: (summary) => ampAwarenessShare(summary, "unsure") }),
            // the option "Prefer not to say" (a run that did not reach the question has no value)
            field("awareNone", "awareness", "Closing question: prefer not to say", percentValue({ decimals: 0 }), labels.ampAwareNone, { proportion: true, everyone: true, getValue: (summary) => ampAwarenessShare(summary, "none") })
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.affect_misattribution",
        // the default line is the specification's sentence
        smallGroupNote: true,
        mainResultCounts: true,
        notInMainReasons: [
            // a later run of the same device (repeatMarker.ts): kept apart, the
            // first participation counts
            { id: "repeat", label: "task already started once on the same device", labelKey: labels.ampReasonRepeat, matches: (summary) => summary.repeat === true },
            { id: "skipped", label: "task skipped today", labelKey: labels.ampReasonSkipped, matches: (summary) => summary.effectReason === "skipped" },
            { id: "practiceFailed", label: "fewer than four timely answers in both practice rounds", labelKey: labels.ampReasonPracticeFailed, matches: (summary) => summary.effectReason === "practiceFailed" },
            { id: "incomplete", label: "not all 60 trials completed", labelKey: labels.ampReasonIncomplete, matches: (summary) => summary.effectReason === "incomplete" },
            { id: "tooFew", label: "fewer than 12 valid judgements in a condition", labelKey: labels.ampReasonTooFew, matches: (summary) => summary.effectReason !== "skipped" && summary.effectReason !== "practiceFailed" && summary.effectReason !== "incomplete" }
        ],
        methods: {
            title: "Methods and counts",
            titleKey: labels.ampMethodsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.affect_misattribution",
            rows: [
                { id: "validPersons", label: "Persons in the class figure (complete, at least 12 valid judgements per condition)", labelKey: labels.ampValidPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => isFiniteNumber(summary.ampDelta)).length }) },
                { id: "complete", label: "Runs with all 60 trials", labelKey: labels.ampCompleteRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.complete === true).length }) },
                { id: "incomplete", label: "Runs ended before the 60th trial", labelKey: labels.ampIncompleteRuns, value: countValue(), compute: (runs) => ({ amount: ampReasonCount(runs, "incomplete") }) },
                { id: "tooFew", label: "Runs with fewer than 12 valid judgements in a condition", labelKey: labels.ampTooFewRuns, value: countValue(), compute: (runs) => ({ amount: ampReasonCount(runs, "tooFewValid") }) },
                { id: "practiceFailed", label: "Runs ended after the practice", labelKey: labels.ampPracticeFailedRuns, value: countValue(), compute: (runs) => ({ amount: ampReasonCount(runs, "practiceFailed") }) },
                { id: "skipped", label: "Runs skipped today", labelKey: labels.ampSkippedRuns, value: countValue(), compute: (runs) => ({ amount: ampReasonCount(runs, "skipped") }) },
                { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.ampRepeatRuns, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
                { id: "validJudgements", label: "Valid judgements (100 to 5000 ms after the mask)", labelKey: labels.ampValidJudgements, value: countValue(), compute: (runs) => ({ amount: ampSum(runs, "validCount") }) },
                { id: "timeouts", label: "No answer within 5000 ms", labelKey: labels.ampTimeoutsTotal, value: countValue(), compute: (runs) => ({ amount: ampSum(runs, "timeoutCount") }) },
                { id: "anticipations", label: "Answers under 100 ms (anticipations)", labelKey: labels.ampAnticipationsTotal, value: countValue(), compute: (runs) => ({ amount: ampSum(runs, "anticipationCount") }) },
                { id: "interruptions", label: "Trials voided by an interruption (hidden page, focus, window, zoom)", labelKey: labels.ampInterruptionsTotal, value: countValue(), compute: (runs) => ({ amount: ampSum(runs, "techHidden") + ampSum(runs, "techBlur") + ampSum(runs, "techLayout") }) },
                { id: "timing", label: "Trials with a phase more than 35 ms off its plan", labelKey: labels.ampTimingTotal, value: countValue(), compute: (runs) => ({ amount: ampSum(runs, "techTiming") }) },
                { id: "early", label: "Presses before the mask (ignored)", labelKey: labels.ampEarlyPresses, value: countValue(), compute: (runs) => ({ amount: ampSum(runs, "earlyPresses") }) },
                { id: "same", label: "Persons with the same judgement for every symbol (counted, not excluded)", labelKey: labels.ampSameTotal, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.allSameResponse === true).length }) },
                { id: "primeMs", label: "Measured photo duration, median of the persons' medians (plan 75 ms)", labelKey: labels.ampPrimeMs, value: msValue({ decimals: 1 }), compute: (runs) => ampMedianOfMedians(runs, "primeMsMedian") },
                { id: "blankMs", label: "Measured blank duration, median of the persons' medians (plan 125 ms)", labelKey: labels.ampBlankMs, value: msValue({ decimals: 1 }), compute: (runs) => ampMedianOfMedians(runs, "blankMsMedian") },
                { id: "symbolMs", label: "Measured symbol duration, median of the persons' medians (plan 100 ms)", labelKey: labels.ampSymbolMs, value: msValue({ decimals: 1 }), compute: (runs) => ampMedianOfMedians(runs, "symbolMsMedian") }
            ]
        },
        afterRevealNoteKey: "pages.instructorSession.results.presenter.afterRevealNotes.affect_misattribution"
    },
    // DRM (v0.16.7): the headline is the class mean of the personal
    // differences "theme word judged seen when its theme was studied minus
    // when not" in points with its t-interval, equal weight per person, over
    // the people with all four theme words answered and valid. One figure on
    // the fixed 0-100 axis in the specification's order: studied words
    // judged seen (hit rate) and new control words judged seen (false
    // alarms), each over the people with at least 9 of 12 answered, then the
    // two theme-word shares of the headline's people; n under every bar. The
    // per-theme table (every theme word when its theme was studied and when
    // not, the headline's people) with the theme-balanced control value and
    // the notice for unequal theme cells. With nobody valid the
    // specification's empty text, from one to four values its small-group
    // line; one value is a single observation (the hero and its two bars;
    // the figure stays the class means while the rates rest on more
    // people). The hero's interval stops at -100 and +100. The counts line
    // with its reasons, the methods block on the dashboard. No d', no
    // single memory score, no exclusion for performance.
    drm_false_recognition: {
        heroValue: drmPointsValue(),
        qualifies: drmQualifies,
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.drmSeen" }),
            series: [
                field("hit", "hitRate", "Studied words", percentValue({ decimals: 1 }), labels.drmHit, { qualifies: (summary) => hasDrmRate(summary, "hitRate") }),
                field("falseAlarm", "faRate", "New control words", percentValue({ decimals: 1 }), labels.drmFalseAlarm, { qualifies: (summary) => hasDrmRate(summary, "faRate") }),
                // short labels under the bars (the group names the theme words)
                field("lureStudied", "lureStudiedPct", "Theme studied", percentValue({ decimals: 1 }), labels.drmLureStudiedShort, { qualifies: drmQualifies }),
                field("lureUnstudied", "lureUnstudiedPct", "Theme not studied", percentValue({ decimals: 1 }), labels.drmLureUnstudiedShort, { qualifies: drmQualifies })
            ],
            groups: [
                { id: "words", label: "Words of the lists", labelKey: labels.drmGroupWords, seriesIds: ["hit", "falseAlarm"] },
                { id: "lures", label: "Never-shown theme words", labelKey: labels.drmGroupLures, seriesIds: ["lureStudied", "lureUnstudied"] }
            ],
            showCounts: true,
            bars: true
        },
        cards: [
            field("incomplete", "comparisonComplete", "Theme-word comparison incomplete", percentValue({ decimals: 0 }), labels.drmIncomplete, { proportion: true, everyone: true, getValue: (summary) => (summary.complete === true ? (summary.comparisonComplete === true ? 0 : 100) : null) }),
            field("timeouts", "timeoutCount", "No answer in time per person (of 28)", countValue({ decimals: 1, max: 28 }), labels.drmTimeouts, { everyone: true, getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "timeoutCount") : null) }),
            field("voided", "invalidCount", "Questions voided by an interruption per person (of 28)", countValue({ decimals: 1, max: 28 }), labels.drmVoided, { everyone: true, getValue: (summary) => (summary.complete === true ? getNumericValue(summary, "invalidCount") : null) })
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.drm_false_recognition",
        allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.drm_false_recognition",
        smallGroupNote: true,
        smallGroupLimit: 5,
        singleObservationNote: true,
        smallGroupFromOne: true,
        smallGroupKey: "pages.instructorSession.results.presenter.smallGroupNotes.drm_false_recognition",
        mainResultCounts: true,
        notInMainReasons: [
            // a later run of the same device (repeatMarker.ts): kept apart, the first participation counts
            { id: "repeat", label: "task already started once on the same device", labelKey: labels.drmReasonRepeat, matches: (summary) => summary.repeat === true },
            { id: "interrupted", label: "word lists interrupted (hidden page or another window)", labelKey: labels.drmReasonInterrupted, matches: (summary) => summary.studyInterrupted === true },
            { id: "incomplete", label: "theme-word comparison incomplete (a theme word without a valid answer)", labelKey: labels.drmReasonIncomplete, matches: (summary) => summary.studyInterrupted !== true && summary.repeat !== true }
        ],
        methods: {
            title: "Methods and counts",
            titleKey: labels.drmMethodsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.drm_false_recognition",
            rows: [
                { id: "validPersons", label: "Persons with a complete theme-word comparison (in the headline)", labelKey: labels.drmValidPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(drmQualifies).length }) },
                { id: "complete", label: "Runs with all 28 questions", labelKey: labels.drmCompleteRuns, value: countValue(), compute: (runs) => ({ amount: drmRuns(runs).filter((summary) => summary.complete === true).length }) },
                { id: "incomplete", label: "Runs with an incomplete theme-word comparison", labelKey: labels.drmIncompleteRuns, value: countValue(), compute: (runs) => ({ amount: drmRuns(runs).filter((summary) => summary.complete === true && summary.comparisonComplete !== true).length }) },
                { id: "interrupted", label: "Runs ended during the word lists (hidden page or another window)", labelKey: labels.drmInterruptedRuns, value: countValue(), compute: (runs) => ({ amount: drmRuns(runs).filter((summary) => summary.studyInterrupted === true).length }) },
                { id: "repeats", label: "Repeated runs on the same device (counted apart, in no figure)", labelKey: labels.drmRepeatRuns, value: countValue(), compute: (runs) => ({ amount: [...runs.counted, ...runs.excluded].filter((summary) => summary.repeat === true).length }) },
                { id: "hitPersons", label: "Persons with a hit rate (at least 9 of 12 studied words answered)", labelKey: labels.drmHitPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => hasDrmRate(summary, "hitRate")).length }) },
                { id: "faPersons", label: "Persons with a false-alarm rate (at least 9 of 12 new words answered)", labelKey: labels.drmFaPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => hasDrmRate(summary, "faRate")).length }) },
                { id: "timeouts", label: "Questions without an answer in time", labelKey: labels.drmTimeoutsTotal, value: countValue(), compute: (runs) => ({ amount: teSum(drmRuns(runs), "timeoutCount") }) },
                { id: "voided", label: "Questions voided by an interruption (never shown again)", labelKey: labels.drmVoidedTotal, value: countValue(), compute: (runs) => ({ amount: teSum(drmRuns(runs), "invalidCount") }) },
                { id: "pauses", label: "Pauses in the test that voided nothing", labelKey: labels.drmPausesTotal, value: countValue(), compute: (runs) => ({ amount: teSum(drmRuns(runs), "pauses") }) },
                { id: "responseWindow", label: "Response window per question", labelKey: labels.drmResponseWindow, value: msValue(), compute: drmResponseWindow },
                { id: "wordMs", label: "Measured study word duration, median of the persons' medians (plan 1200 ms)", labelKey: labels.drmWordMs, value: msValue({ decimals: 1 }), compute: drmMedianWordMs }
            ],
            // v0.23: the headline's people ran the word lists of more than one language (never in a
            // class of one language); exactly when the theme-word table shows more than one language
            warnings: [
                { id: "mixedMaterial", key: "pages.instructorSession.results.presenter.methodsWarnings.drm_false_recognition_mixedMaterial", when: (runs) => drmLanguagesOf(runs.counted.filter(drmQualifies)).length > 1 }
            ]
        },
        itemBreakdown: {
            title: "Theme words one by one",
            titleKey: labels.drmThemesTitle,
            descriptionKey: "pages.instructorSession.results.presenter.itemBreakdownDescriptions.drm_false_recognition",
            rowHeader: { label: "Theme word", labelKey: labels.drmThemeWord },
            columns: [
                { id: "studied", label: "Theme studied before", labelKey: labels.drmLureStudied },
                { id: "unstudied", label: "Theme not studied before", labelKey: labels.drmLureUnstudied }
            ],
            difference: { label: "Studied − not studied", labelKey: labels.drmThemeDifference },
            value: percentValue({ decimals: 0 }),
            // the four theme words per material language (the German rows first, ids S, A, F, M as
            // before v0.23); a class sees the rows of the languages its runs used (group)
            rows: DRM_MATERIAL_SPEC.variants.flatMap((variant) => DRM_THEMES.map((theme) => ({ id: drmThemeRowId(theme, variant.language), label: variant.material.themes[theme].lure, lang: materialLangTag(variant.language), group: variant.language }))),
            qualifies: drmQualifies,
            readValues: drmThemeValues,
            balanced: { label: "Theme-balanced control value (mean of the four theme differences)", labelKey: labels.drmBalanced, value: drmPointsValue(), missingKey: "pages.instructorSession.results.presenter.itemBreakdownMissing.drm_false_recognition" },
            imbalanceKey: "pages.instructorSession.results.presenter.itemBreakdownImbalance.drm_false_recognition"
        }
    },
    // The Sperling partial report (v0.16.8): two points on a fixed 0-100 %
    // axis, the class means of the personal accuracies with the immediate
    // cue and with the cue after 1 second (letters at their original
    // position; per person the unweighted mean of the three row rates),
    // from exactly the same people (at least 12 valid trials per cue time
    // and 3 per row), with every person's two values as faint lines
    // (dashboard and projector, never published); the headline is the mean
    // of the personal advantages (immediate minus delayed) in points with
    // its t-interval (bounded to -100 ... +100), the paired panel reports
    // the same difference. One person is a single observation, under 10
    // the specification's small-group line (from one person), with nobody
    // evaluable the specification's empty text. The task's sentences: the
    // persons with a positive, zero and negative advantage, and the warning
    // on many unanswered positions. Under the figure the class totals per
    // cue time with their denominators (valid trials, technical failures,
    // fully blank answers); cards over everyone; the
    // counts line with its reasons; a methods block on the dashboard. No
    // capacity number.
    sperling_partial_report: {
        heroValue: sprPointsValue(),
        qualifies: sprQualifies,
        plot: {
            connection: "ordered",
            domain: "percent",
            value: percentValue({ decimals: 0, axisLabelKey: "axes.sprCorrectPosition" }),
            series: [
                field("immediate", "accImmediatePct", "Cue immediately", percentValue({ decimals: 1 }), labels.sprImmediate),
                field("delayed", "accDelayedPct", "Cue after 1 second", percentValue({ decimals: 1 }), labels.sprDelayed)
            ],
            individualPairs: true,
            pairedDifference: "firstMinusSecond",
            paired: { value: sprPointsValue() }
        },
        cards: [
            field("immTop", "immTopPct", "Cue immediately, top row", percentValue({ decimals: 1 }), labels.sprImmTop),
            field("immMiddle", "immMiddlePct", "Cue immediately, middle row", percentValue({ decimals: 1 }), labels.sprImmMiddle),
            field("immBottom", "immBottomPct", "Cue immediately, bottom row", percentValue({ decimals: 1 }), labels.sprImmBottom),
            field("delTop", "delTopPct", "Cue after 1 second, top row", percentValue({ decimals: 1 }), labels.sprDelTop),
            field("delMiddle", "delMiddlePct", "Cue after 1 second, middle row", percentValue({ decimals: 1 }), labels.sprDelMiddle),
            field("delBottom", "delBottomPct", "Cue after 1 second, bottom row", percentValue({ decimals: 1 }), labels.sprDelBottom),
            // a run ended early shows fewer than 36 main trials (the Gabor precedent)
            field("technical", "invalidCount", "Technical failures per person (of at most 36 trials)", countValue({ decimals: 1, max: 36 }), labels.sprTechnical, { everyone: true, getValue: (summary) => sprMainValue(summary, "invalidCount") }),
            field("blank", "blankCount", "Fully blank answers per person", countValue({ decimals: 1, max: 36 }), labels.sprBlank, { everyone: true, getValue: (summary) => sprValidValue(summary, "blankCount") }),
            field("deadline", "deadlinePct", "Deadline expired (share of the valid trials)", percentValue({ decimals: 1 }), labels.sprDeadline, { everyone: true, getValue: (summary) => sprValidValue(summary, "deadlinePct") }),
            field("emptySlots", "emptySlotPct", "Unanswered positions (share)", percentValue({ decimals: 1 }), labels.sprEmptySlots, { everyone: true, getValue: (summary) => sprValidValue(summary, "emptySlotPct") }),
            field("dontKnow", "dontKnowSlotPct", "“Don’t know” positions (share)", percentValue({ decimals: 1 }), labels.sprDontKnow, { everyone: true, getValue: (summary) => sprValidValue(summary, "dontKnowSlotPct") }),
            field("confirm", "confirmMsMedian", "Confirmation time (median per person)", msValue(), labels.sprConfirm)
        ],
        emptyKey: "pages.instructorSession.results.presenter.emptyStates.sperling_partial_report",
        allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.sperling_partial_report",
        smallGroupNote: true,
        smallGroupLimit: SPR_THRESHOLDS.SMALL_GROUP_LIMIT,
        singleObservationNote: true,
        smallGroupFromOne: true,
        smallGroupKey: "pages.instructorSession.results.presenter.smallGroupNotes.sperling_partial_report",
        annotate: ({ summaries }) => sperlingAnnotations(summaries),
        levelCounts: {
            title: "Trials per cue time (class totals)",
            titleKey: labels.sprCountsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.levelCountsDescriptions.sperling_partial_report",
            // short names: the projector shows the cue times as the table's rows beside the figure
            columns: [
                { id: "immediate", label: "Immediately", labelKey: labels.sprCountsImmediate },
                { id: "delayed", label: "After 1 s", labelKey: labels.sprCountsDelayed }
            ],
            rows: [
                { id: "valid", label: "Technically valid trials", labelKey: labels.sprCountsValid, getValues: (summary) => [getNumericValue(summary, "validImmediate"), getNumericValue(summary, "validDelayed")] },
                { id: "technical", label: "Technical failures", labelKey: labels.sprCountsTechnical, getValues: (summary) => sprParsePipe(summary.technicalByDelay, 2) },
                { id: "blank", label: "Fully blank answers", labelKey: labels.sprCountsBlank, getValues: (summary) => sprParsePipe(summary.blankByDelay, 2) }
            ]
            // no share columns: the projector's side panel holds three
            // numbers per cue time; the shares, the deadlines and the
            // unanswered positions stand in the methods block and the cards
        },
        mainResultCounts: true,
        notInMainReasons: [
            { id: "skipped", label: "task skipped", labelKey: labels.sprReasonSkipped, matches: (summary) => summary.effectReason === "skipped" },
            { id: "displayTooSlow", label: "display below 50 frames per second", labelKey: labels.sprReasonSlow, matches: (summary) => summary.effectReason === "displayTooSlow" },
            { id: "endedEarly", label: "task ended early", labelKey: labels.sprReasonEnded, matches: (summary) => summary.effectReason === "endedEarly" },
            { id: "tooFew", label: "fewer than 12 valid trials per cue time or 3 per row", labelKey: labels.sprReasonTooFew, matches: (summary) => summary.effectReason !== "skipped" && summary.effectReason !== "displayTooSlow" && summary.effectReason !== "endedEarly" }
        ],
        methods: {
            title: "Methods and counts",
            titleKey: labels.sprMethodsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.sperling_partial_report",
            rows: [
                { id: "evaluable", label: "Persons in the comparison (at least 12 valid trials per cue time, 3 per row)", labelKey: labels.sprEvaluable, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter(sprQualifies).length }) },
                { id: "skipped", label: "Tasks skipped before the main part", labelKey: labels.sprSkippedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.effectReason === "skipped").length }) },
                { id: "slow", label: "Runs ended at the display check (below 50 frames per second)", labelKey: labels.sprSlowRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.effectReason === "displayTooSlow").length }) },
                { id: "ended", label: "Tasks ended during the main part", labelKey: labels.sprEndedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.endedEarly === true).length }) },
                { id: "mainTotal", label: "Main trials of all counted runs", labelKey: labels.sprMainTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "mainTrials") }) },
                { id: "technicalTotal", label: "Technical failures (of these main trials)", labelKey: labels.sprTechnicalTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "invalidCount") }) },
                { id: "technicalShare", label: "Technical failures, share of the main trials", labelKey: labels.sprTechnicalShareTotal, value: percentValue({ decimals: 1 }), compute: (runs) => sprShare(sprSum(runs, "invalidCount"), sprSum(runs, "mainTrials")) },
                { id: "hidden", label: "… of them: page in the background", labelKey: labels.sprHiddenTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "invalidHidden") }) },
                { id: "geometry", label: "… of them: window size, zoom or orientation changed", labelKey: labels.sprGeometryTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "invalidGeometry") }) },
                { id: "timing", label: "… of them: irregular frames of the field or the cue", labelKey: labels.sprTimingTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "invalidTiming") }) },
                { id: "validTotal", label: "Technically valid main trials", labelKey: labels.sprValidTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "validCount") }) },
                // validity r / R: kept valid (the field and the arrow were over), only marked
                { id: "layoutInResponse", label: "… of them: window size, zoom or orientation changed during the answer (kept valid)", labelKey: labels.sprLayoutInResponseTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "layoutInResponseCount") }) },
                { id: "blankTotal", label: "Fully blank answers (of the valid trials)", labelKey: labels.sprBlankTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "blankCount") }) },
                { id: "blankShare", label: "Fully blank answers, share of the valid trials", labelKey: labels.sprBlankShareTotal, value: percentValue({ decimals: 1 }), compute: (runs) => sprShare(sprSum(runs, "blankCount"), sprSum(runs, "validCount")) },
                { id: "deadlineTotal", label: "Deadline expired (of the valid trials)", labelKey: labels.sprDeadlineTotal, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "deadlineCount") }) },
                { id: "emptyShare", label: "Unanswered positions, share of all positions of the valid trials", labelKey: labels.sprEmptyShareTotal, value: percentValue({ decimals: 1 }), compute: (runs) => sprShare(sprSum(runs, "emptySlotCount"), sprPositions(runs)) },
                { id: "dontKnowShare", label: "“Don’t know” positions, share of all positions of the valid trials", labelKey: labels.sprDontKnowShareTotal, value: percentValue({ decimals: 1 }), compute: (runs) => sprShare(sprSum(runs, "dontKnowSlotCount"), sprPositions(runs)) },
                // v0.20.9: the session's settings (the median over the runs; one session has one configuration);
                // v0.21.0: only when the session or a counted run ran other settings than the standard
                { id: "settingFieldMs", label: "Setting: planned field duration (ms, in whole frames)", labelKey: labels.sprSettingFieldMs, value: msValue({ decimals: 0 }), compute: (runs) => sprMedianOf(runs, (summary) => sperlingSettingsOf(summary).fieldMs), when: sprSettingsRowsShown },
                { id: "settingAnswer", label: "Setting: time to answer (s)", labelKey: labels.sprSettingAnswer, value: numberValue({ decimals: 0 }), compute: (runs) => sprMedianOf(runs, (summary) => sperlingSettingsOf(summary).answerSeconds), when: sprSettingsRowsShown },
                { id: "settingRowLength", label: "Setting: letters per row (4 = the 3 × 4 field, 3 = 3 × 3)", labelKey: labels.sprSettingRowLength, value: numberValue({ decimals: 0 }), compute: (runs) => sprMedianOf(runs, (summary) => sperlingSettingsOf(summary).rowLength), when: sprSettingsRowsShown },
                { id: "fieldMs", label: "Measured field duration, median of the persons' medians (plan: the setting in whole frames)", labelKey: labels.sprFieldMs, value: msValue({ decimals: 1 }), compute: (runs) => sprMedianOf(runs, (summary) => getNumericValue(summary, "fieldMsMedian")) },
                { id: "cueMs", label: "Measured onset of the delayed cue after the field, median of the persons' medians (plan 1000 ms)", labelKey: labels.sprCueMs, value: msValue({ decimals: 1 }), compute: (runs) => sprMedianOf(runs, (summary) => getNumericValue(summary, "delayedCueMsMedian")) },
                { id: "refresh", label: "Frames per second before block 1, median of the persons", labelKey: labels.sprRefresh, value: numberValue({ decimals: 0 }), compute: (runs) => sprMedianOf(runs, (summary) => {
                    const frameMs = sprParsePipe(summary.frameMs, 4)[1]
                    return typeof frameMs === "number" && frameMs > 0 ? 1000 / frameMs : null
                }) },
                { id: "refusals", label: "Refusals of the display check (below 50 frames per second)", labelKey: labels.sprRefusals, value: countValue(), compute: (runs) => ({ amount: sprSum(runs, "slowDisplayCount") }) }
            ]
        }
    },
    // Transitive inference (v0.16.9): two descriptive groups formed by
    // learning (the criterion reached or not; never a random condition), each
    // with every person's accuracy on the untrained inner pairs as a dot, the
    // equally weighted mean with its t-interval and a 50 % line; no
    // difference between the groups. Beside it the share of the completed
    // runs with the criterion (Wilson) and the runs ended early, interrupted
    // or with prior exposure. The headline (rankings, histogram, the view by
    // device) is the inner-pair accuracy of the criterion group only, so the
    // separate view needs five learners per device group. Further figures:
    // the pair kinds per group on one percent axis, the rank distance and the
    // time comparison of the criterion group, the other group's behind a
    // disclosure. The cards over everyone, the counts line with its reasons,
    // a methods block on the dashboard. Aborted, interrupted and repeated
    // runs stay out of every figure; more than 9 test timeouts keep a person
    // in the learning statistics only.
    transitive_inference: {
        heroValue: tiPercent(),
        qualifies: tiReached,
        plot: null,
        subgroups: {
            title: "Untrained inner pair comparisons",
            titleKey: labels.tiInnerTitle,
            descriptionKey: "pages.instructorSession.results.presenter.subgroupDescriptions.transitive_inference",
            // the projector: the groups formed themselves, the transfer is read for the criterion group
            captionKey: "pages.instructorSession.results.presenter.subgroupCaptions.transitive_inference",
            levelOf: tiCriterionLevel,
            levels: [
                { id: "reached", label: "Learning criterion reached", labelKey: labels.tiReached, emptyKey: "pages.instructorSession.results.presenter.emptyStates.transitive_inference_noLearner" },
                { id: "notReached", label: "Learning criterion not reached", labelKey: labels.tiNotReached }
            ],
            value: percentValue({ decimals: 1, axisLabelKey: "axes.tiInnerCorrect" }),
            getValue: (summary) => tiTestValue(summary, "innerPct"),
            reference: TI_CHANCE,
            smallGroupKey: "pages.instructorSession.results.presenter.smallGroupNotes.transitive_inference",
            share: { levelId: "reached", label: "Reached the learning criterion (of the completed runs)", labelKey: labels.tiCriterionShare },
            counts: [
                { id: "aborted", label: "Runs ended early", labelKey: labels.tiAborts, compute: (runs) => tiRunsWithoutRepeats(runs).filter((summary) => summary.aborted === true).length },
                { id: "interrupted", label: "Interrupted runs", labelKey: labels.tiInterruptedRuns, compute: (runs) => tiRunsWithoutRepeats(runs).filter((summary) => summary.interrupted === true && summary.aborted !== true).length },
                { id: "priorExposure", label: "Prior exposure", labelKey: labels.tiPriorExposure, compute: (runs) => tiAllRuns(runs).filter((summary) => summary.repeat === true).length }
            ]
        },
        cards: [
            field("blocks", "blocksCompleted", "Learning blocks completed (2 to 4)", countValue({ decimals: 1, max: 4 }), labels.tiBlocks, { everyone: true, getValue: (summary) => tiLearnedValue(summary, "blocksCompleted") }),
            field("blocksNeeded", "criterionBlock", "Blocks until the criterion was reached", countValue({ decimals: 1, max: 4 }), labels.tiBlocksNeeded, { everyone: true, getValue: (summary) => (summary.criterionReached === true ? getNumericValue(summary, "criterionBlock") : null) }),
            field("firstReached", "firstEncounterCorrect", "First encounter with each inner pair, correct out of 3 (criterion reached; very few comparisons)", countValue({ decimals: 1, max: 3 }), labels.tiFirstReached, { everyone: true, getValue: (summary) => (tiReached(summary) ? getNumericValue(summary, "firstEncounterCorrect") : null) }),
            field("firstNotReached", "firstEncounterCorrect", "First encounter with each inner pair, correct out of 3 (criterion not reached; very few comparisons)", countValue({ decimals: 1, max: 3 }), labels.tiFirstNotReached, { everyone: true, getValue: (summary) => (tiNotReached(summary) ? getNumericValue(summary, "firstEncounterCorrect") : null) }),
            field("timeouts", "testTimeouts", "Test comparisons without an answer per person (of 48)", countValue({ decimals: 1, max: 48 }), labels.tiTimeouts, { everyone: true, getValue: (summary) => (summary.testComplete === true ? getNumericValue(summary, "testTimeouts") : null) })
        ],
        supplementary: [
            {
                id: "pairTypes",
                title: "Pair types by learning criterion",
                titleKey: labels.tiPairTypesTitle,
                descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.transitive_inference_pairTypes",
                // the specification's names of the pair kinds (the axis keeps short labels)
                legendKey: "pages.instructorSession.results.presenter.supplementaryLegends.transitive_inference_pairTypes",
                qualifies: (summary) => tiReached(summary) || tiNotReached(summary),
                plot: {
                    connection: "discrete",
                    domain: "percent",
                    value: percentValue({ decimals: 0, axisLabelKey: "axes.tiCorrect" }),
                    series: [...tiPairSeries("reached"), ...tiPairSeries("notReached")],
                    groups: [
                        { id: "reached", label: "Learning criterion reached", labelKey: labels.tiReached, seriesIds: ["rNeighbour", "rInner", "rEndpoint"] },
                        { id: "notReached", label: "Learning criterion not reached", labelKey: labels.tiNotReached, seriesIds: ["nNeighbour", "nInner", "nEndpoint"] }
                    ],
                    showCounts: true,
                    references: [TI_CHANCE]
                }
            },
            {
                id: "distanceReached",
                title: "Rank distance of the inner pairs: criterion reached",
                titleKey: labels.tiDistanceReachedTitle,
                descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.transitive_inference_distance",
                qualifies: tiReached,
                plot: { connection: "discrete", domain: "percent", value: percentValue({ decimals: 0, axisLabelKey: "axes.tiCorrect" }), series: tiDistanceSeries(), references: [TI_CHANCE] }
            },
            {
                id: "rtReached",
                title: "Time of the correct answers: criterion reached",
                titleKey: labels.tiRtReachedTitle,
                descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.transitive_inference_rt",
                qualifies: (summary) => tiReached(summary) && hasTiRtComparison(summary),
                plot: { connection: "discrete", domain: "tight", value: msValue({ axisLabelKey: "axes.tiRtCorrect" }), series: tiRtSeries() },
                emptyKey: "pages.instructorSession.results.presenter.emptyStates.transitive_inference_rt",
                keepEmpty: (summaries) => summaries.some(tiReached),
                difference: TI_RT_DIFFERENCE
            },
            {
                id: "distanceNotReached",
                title: "Rank distance of the inner pairs: criterion not reached",
                titleKey: labels.tiDistanceNotReachedTitle,
                descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.transitive_inference_distance",
                qualifies: tiNotReached,
                plot: { connection: "discrete", domain: "percent", value: percentValue({ decimals: 0, axisLabelKey: "axes.tiCorrect" }), series: tiDistanceSeries(), references: [TI_CHANCE] },
                disclosure: TI_NOT_REACHED_DISCLOSURE
            },
            {
                id: "rtNotReached",
                title: "Time of the correct answers: criterion not reached",
                titleKey: labels.tiRtNotReachedTitle,
                descriptionKey: "pages.instructorSession.results.presenter.supplementaryDescriptions.transitive_inference_rt",
                qualifies: (summary) => tiNotReached(summary) && hasTiRtComparison(summary),
                plot: { connection: "discrete", domain: "tight", value: msValue({ axisLabelKey: "axes.tiRtCorrect" }), series: tiRtSeries() },
                emptyKey: "pages.instructorSession.results.presenter.emptyStates.transitive_inference_rt",
                keepEmpty: (summaries) => summaries.some(tiNotReached),
                difference: TI_RT_DIFFERENCE,
                disclosure: TI_NOT_REACHED_DISCLOSURE
            }
        ],
        allExcludedKey: "pages.instructorSession.results.presenter.emptyStates.transitive_inference",
        mainResultCounts: true,
        notInMainReasons: [
            // a later start of the same device (repeatMarker.ts) or after a reload: kept apart
            { id: "repeat", label: "prior exposure (a new start on the same device)", labelKey: labels.tiReasonRepeat, matches: (summary) => summary.repeat === true },
            { id: "aborted", label: "task ended early", labelKey: labels.tiReasonAborted, matches: (summary) => summary.aborted === true },
            { id: "interrupted", label: "run interrupted (hidden page, another window or the end dialog during a comparison)", labelKey: labels.tiReasonInterrupted, matches: (summary) => summary.interrupted === true || summary.testComplete !== true },
            { id: "tooManyMissing", label: "more than 9 test comparisons without an answer", labelKey: labels.tiReasonTooManyMissing, matches: (summary) => summary.testValid !== true },
            { id: "notReached", label: "learning criterion not reached (shown as a separate group)", labelKey: labels.tiReasonNotReached, matches: (summary) => summary.criterionReached !== true }
        ],
        methods: {
            title: "Methods and counts",
            titleKey: labels.tiMethodsTitle,
            descriptionKey: "pages.instructorSession.results.presenter.methodsDescriptions.transitive_inference",
            rows: [
                { id: "completed", label: "Completed runs (all 48 test comparisons; not ended early, not interrupted, no prior exposure)", labelKey: labels.tiCompletedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.length }) },
                { id: "reached", label: "… of them: learning criterion reached", labelKey: labels.tiReachedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => tiCriterionLevel(summary) === "reached").length }) },
                { id: "notReached", label: "… of them: learning criterion not reached after four blocks", labelKey: labels.tiNotReachedRuns, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => tiCriterionLevel(summary) === "notReached").length }) },
                { id: "share", label: "Share reaching the criterion (of the completed runs)", labelKey: labels.tiShare, value: percentValue({ decimals: 1 }), compute: (runs) => ({ amount: runs.counted.length > 0 ? Number(((runs.counted.filter((summary) => tiCriterionLevel(summary) === "reached").length / runs.counted.length) * 100).toFixed(1)) : null }) },
                { id: "blocksNeeded", label: "Blocks until the criterion, mean of those who reached it", labelKey: labels.tiBlocksNeededMean, value: countValue({ decimals: 1 }), compute: (runs) => {
                    const values = runs.counted.filter((summary) => summary.criterionReached === true).map((summary) => getNumericValue(summary, "criterionBlock")).filter((value): value is number => value !== null)
                    return { amount: values.length > 0 ? Number(computeMean(values).toFixed(2)) : null, count: values.length }
                } },
                { id: "tooManyMissing", label: "Persons with more than 9 test timeouts (test values shown individually only, kept in the learning statistics)", labelKey: labels.tiTooManyMissing, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => summary.testComplete === true && summary.testValid !== true).length }) },
                { id: "aborted", label: "Runs ended early with End task", labelKey: labels.tiAbortedRuns, value: countValue(), compute: (runs) => ({ amount: tiRunsWithoutRepeats(runs).filter((summary) => summary.aborted === true).length }) },
                { id: "abortedLearning", label: "… of them before the end of the learning phase", labelKey: labels.tiAbortedLearning, value: countValue(), compute: (runs) => ({ amount: tiRunsWithoutRepeats(runs).filter((summary) => summary.aborted === true && summary.learningComplete !== true).length }) },
                { id: "interrupted", label: "Interrupted runs (hidden page, another window or the end dialog during a comparison; in no figure)", labelKey: labels.tiInterruptedTotal, value: countValue(), compute: (runs) => ({ amount: tiRunsWithoutRepeats(runs).filter((summary) => summary.interrupted === true && summary.aborted !== true).length }) },
                { id: "repeats", label: "Runs with prior exposure (a new start on the same device; counted apart, in no figure)", labelKey: labels.tiRepeats, value: countValue(), compute: (runs) => ({ amount: tiAllRuns(runs).filter((summary) => summary.repeat === true).length }) },
                { id: "reloads", label: "… of them: a new start after a reload of an unfinished run", labelKey: labels.tiReloads, value: countValue(), compute: (runs) => ({ amount: tiAllRuns(runs).filter((summary) => summary.reloadRestart === true).length }) },
                { id: "testTimeouts", label: "Test comparisons without an answer within 4 s (completed runs)", labelKey: labels.tiTestTimeoutsTotal, value: countValue(), compute: (runs) => ({ amount: teSum(runs.counted, "testTimeouts") }) },
                { id: "learnTimeouts", label: "Learning comparisons without an answer within 4 s (completed runs)", labelKey: labels.tiLearnTimeoutsTotal, value: countValue(), compute: (runs) => ({ amount: teSum(runs.counted, "learnTimeouts") }) },
                { id: "voided", label: "Comparisons voided by an interruption (never shown again)", labelKey: labels.tiVoidedTotal, value: countValue(), compute: (runs) => ({ amount: teSum(tiRunsWithoutRepeats(runs), "learnVoided") + teSum(tiRunsWithoutRepeats(runs), "testVoided") }) },
                { id: "early", label: "Presses within 200 ms of the onset or while the other key was still held (ignored)", labelKey: labels.tiEarly, value: countValue(), compute: (runs) => ({ amount: teSum(runs.counted, "earlyPresses") }) },
                { id: "rtPersons", label: "Persons with a time comparison (at least 4 correct answers in each inner pair), criterion reached", labelKey: labels.tiRtPersons, value: countValue(), compute: (runs) => ({ amount: runs.counted.filter((summary) => tiReached(summary) && hasTiRtComparison(summary)).length }) },
                { id: "duration", label: "Duration from the start of learning to the end, median (min)", labelKey: labels.tiDuration, value: numberValue({ decimals: 1 }), compute: tiMedianDurationMinutes }
            ]
        }
    },
    psychomotor_vigilance: {
        heroValue: countValue(),
        plot: {
            connection: "discrete",
            domain: "tight",
            value: msValue(),
            series: [
                field("medianRt", "medianRt", "Median RT", msValue(), labels.medianRt),
                field("rtVariability", "rtVariability", "RT Variability", msValue(), labels.rtVariability)
            ]
        },
        cards: [
            field("lapseCount", "lapseCount", "Lapse Count", countValue(), labels.lapseCount),
            field("slowTrialPct", "slowTrialPct", "Slow Trials", percentValue(), labels.slowTrials),
            field("timeoutRate", "timeoutRate", "Timeout Rate", percentValue(), labels.timeoutRate)
        ]
    },
    mueller_lyer: {
        heroValue: percentValue(),
        plot: {
            connection: "discrete",
            domain: "percent",
            value: percentValue(),
            series: [
                field("equalLengthBiasPct", "equalLengthBiasPct", "Illusion Strength", percentValue(), labels.equalLengthBias),
                field("reversalRatePct", "reversalRatePct", "Illusion vs. Reality", percentValue(), labels.reversalRate)
            ]
        },
        cards: [
            field("medRt", "medRt", "Median RT", msValue(), labels.medianRt)
        ]
    },
    // Card sorting 2.0 (cardSortingLogic.ts). Hero = distribution = mean
    // total errors. Plot: errors in each category, averaged over the students
    // who COMPLETED it (the summary has null otherwise), so a stuck student
    // does not pile up errors in the category the card cap cut off; each
    // point's own n is metric.count. The plot axis has whole-number ticks
    // (count format without decimals); the means themselves keep one decimal.
    card_sorting: {
        heroValue: countValue({ decimals: 1 }),
        plot: {
            connection: "ordered",
            domain: "zero",
            value: countValue(),
            series: [
                field("errorsCategory1", "errorsCategory1", "1 Color", countValue({ decimals: 1 }), labels.cardSortCategory1),
                field("errorsCategory2", "errorsCategory2", "2 Shape", countValue({ decimals: 1 }), labels.cardSortCategory2),
                field("errorsCategory3", "errorsCategory3", "3 Number", countValue({ decimals: 1 }), labels.cardSortCategory3),
                field("errorsCategory4", "errorsCategory4", "4 Color", countValue({ decimals: 1 }), labels.cardSortCategory4),
                field("errorsCategory5", "errorsCategory5", "5 Shape", countValue({ decimals: 1 }), labels.cardSortCategory5),
                field("errorsCategory6", "errorsCategory6", "6 Number", countValue({ decimals: 1 }), labels.cardSortCategory6)
            ]
        },
        cards: [
            field("perseverativeErrors", "perseverativeErrors", "Perseverative Errors", countValue({ decimals: 1 }), labels.perseverativeErrors),
            field("categoriesCompleted", "categoriesCompleted", "Categories Completed", countValue({ decimals: 1 }), labels.categoriesCompleted),
            field("trialsToFirstCategory", "trialsToFirstCategory", "Cards to 1st Category", countValue({ decimals: 1 }), labels.trialsToFirstCategory),
            // same name as the student tile; Heaton's "failures to maintain
            // set" is named in the library's projectorOutput
            field("failuresToMaintainSet", "failuresToMaintainSet", "Lost the Rule", countValue({ decimals: 1 }), labels.failuresToMaintainSet)
        ]
    },
    // >>> b3:21
    false_consensus: falseConsensusPresenter,
    // <<< b3:21
    // >>> b3:22a
    // Allais choices (v0.17.2): allaisChoicesPresenter.ts
    allais_choices: allaisChoicesPresenter,
    // <<< b3:22a
    // >>> b3:22b
    repeated_pair_choices: repeatedPairChoicesPresenter,
    // <<< b3:22b
    // >>> b3:23
    mere_exposure: mereExposurePresenter,
    // <<< b3:23
    // >>> b3:24
    ease_of_retrieval: easeOfRetrievalPresenter,
    // <<< b3:24
    // >>> b3:25
    visual_masking: visualMaskingPresenter,
    // <<< b3:25
    // >>> b3:26
    line_bisection: lineBisectionPresenter,
    // <<< b3:26
    // >>> b3:27
    weather_prediction: weatherPredictionPresenter,
    // <<< b3:27
    // >>> b3:28
    // evaluative conditioning (v0.17.8): evaluativeConditioningPresenter.ts
    evaluative_conditioning: evaluativeConditioningPresenter,
    // <<< b3:28
    // >>> b3:29
    // the schema-guided scene memory task (v0.17.9): schemaSceneMemoryPresenter.ts
    schema_scene_memory: schemaSceneMemoryPresenter,
    // <<< b3:29
    // >>> b3:30
    endowment_hypothetical: endowmentHypotheticalPresenter,
    // <<< b3:30
    // >>> b4:31
    cancellation_task: cancellationTaskPresenter,
    // <<< b4:31
    // >>> b4:32
    emotional_stroop: emotionalStroopPresenter,
    // <<< b4:32
    // >>> b4:33
    emotional_attentional_blink: emotionalAttentionalBlinkPresenter,
    // <<< b4:33
    // >>> b4:34
    valence_contingency: valenceContingencyPresenter,
    // <<< b4:34
    // >>> b4:35
    classical_expectancy: classicalExpectancyPresenter,
    // <<< b4:35
    // >>> b4:36
    operant_fixed_schedules: operantFixedSchedulesPresenter,
    // <<< b4:36
    // >>> b4:37
    approach_avoidance_zoom: approachAvoidanceZoomPresenter,
    // <<< b4:37
    // >>> b4:38
    emotional_word_memory: emotionalWordMemoryPresenter,
    // <<< b4:38
    // >>> b4:39
    emotional_dot_probe: emotionalDotProbePresenter,
    // <<< b4:39
    // >>> b4:40
    emotional_face_search: emotionalFaceSearchPresenter,
    // <<< b4:40
    // >>> b4:41
    four_deck_learning: fourDeckLearningPresenter,
    // <<< b4:41
    // >>> b4:42
    discrimination_generalization: discriminationGeneralizationPresenter,
    // <<< b4:42
    // >>> b5:43
    paired_associate_interference: pairedAssociateInterferencePresenter,
    // <<< b5:43
    // >>> b5:44
    retrieval_induced_forgetting: retrievalInducedForgettingPresenter,
    // <<< b5:44
    // >>> b5:45
    wason_selection: wasonSelectionPresenter,
    // <<< b5:45
    // >>> b5:46
    psychological_refractory_period: psychologicalRefractoryPeriodPresenter,
    // <<< b5:46
    // >>> b5:47
    habituation_sensitisation: habituationSensitisationPresenter,
    // <<< b5:47
    // >>> b6:48
    risky_lotteries: riskyLotteriesPresenter,
    // <<< b6:48
    // >>> b6:49
    mouselab_search: mouselabSearchPresenter,
    // <<< b6:49
    // >>> b6:50
    oddball: oddballPresenter,
    // <<< b6:50
    // >>> b6:51
    response_priming: responsePrimingPresenter,
    // <<< b6:51
    // >>> b6:52
    prior_entry: priorEntryPresenter,
    // <<< b6:52
    // >>> b6:53
    counting_bounces: countingBouncesPresenter,
    // <<< b6:53
    // >>> b6:54
    change_blindness: changeBlindnessPresenter,
    // <<< b6:54
    // >>> b6:55
    snarc: snarcPresenter,
    // <<< b6:55
    visual_foraging: visualForagingPresenter,
}

export const instructorPresenterTaskNames = Object.keys(presenterDefinitions)

// v0.18.0 (Lane P): a registered task's presenter definition, read-only (the
// generic test runs validatePlotOptions over every main and further figure)
export function getPresenterDefinition(taskName: string): PresenterTaskDefinition | undefined {
    return Object.prototype.hasOwnProperty.call(presenterDefinitions, taskName) ? presenterDefinitions[taskName] : undefined
}

// v0.21.0: the definition with the figures the session's settings choose
// (figuresFor): the one place that reads a task's main figure, its further
// figures and its projector companion. The snapshot (dashboard, projector,
// device columns, the compare page and a publication read its figures) and
// the paired panel are built from it; without figuresFor, or when it
// returns nothing, the definition itself
export function resolvePresenterDefinition(definition: PresenterTaskDefinition, config?: unknown): PresenterTaskDefinition {
    const figures = definition.figuresFor?.(config)
    if (!figures) return definition
    return {
        ...definition,
        ...("plot" in figures ? { plot: figures.plot ?? null } : {}),
        ...("supplementary" in figures ? { supplementary: figures.supplementary } : {}),
        ...("projectorCompanion" in figures ? { projectorCompanion: figures.projectorCompanion } : {}),
        ...("qualifies" in figures ? { qualifies: figures.qualifies } : {}),
        ...("profile" in figures ? { profile: figures.profile } : {}),
        ...("cards" in figures && figures.cards ? { cards: figures.cards } : {}),
        ...("notInMainReasons" in figures ? { notInMainReasons: figures.notInMainReasons } : {}),
        ...("emptyKey" in figures ? { emptyKey: figures.emptyKey } : {})
    }
}

// v0.21.0: the main figure of a task for a session's settings (null for a
// task without a presenter or a figure)
export function presenterPlotFor(taskName: string, config?: unknown): PresenterTaskDefinition["plot"] {
    const definition = getPresenterDefinition(taskName)
    return definition ? resolvePresenterDefinition(definition, config).plot : null
}

function computeSampleStandardDeviation(values: number[]) {
    if (values.length <= 1) return 0

    const mean = computeMean(values)
    const variance = values.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / (values.length - 1)
    return Math.sqrt(variance)
}

// v0.34.0: the standard deviation behind a class mean, kept BESIDE the
// metric and never inside it: the usage row stores it per condition
// (expectedDirection.ts, storedConditions), while dashboards, publications
// and the projector receive the metric exactly as before. Known only inside
// the process that built the metric (a metric read back from JSON has none).
const metricSpreads = new WeakMap<PresenterMetric, number>()

export function metricSpread(metric: PresenterMetric | null | undefined): number | null {
    const spread = metric ? metricSpreads.get(metric) : undefined
    return typeof spread === "number" && Number.isFinite(spread) ? spread : null
}

// a copy of a metric (a clamped interval) keeps the spread of its source
function keepSpread<T extends PresenterMetric>(copy: T, source: PresenterMetric): T {
    const spread = metricSpreads.get(source)
    if (typeof spread === "number") metricSpreads.set(copy, spread)
    return copy
}

// exported for expectedDirection.ts: the class mean of a personal value with
// the same interval every card shows
export function buildPresenterMetric(values: number[]): PresenterMetric | null {
    if (values.length === 0) return null

    const mean = computeMean(values)
    if (values.length === 1) {
        return {
            mean,
            ciLow: mean,
            ciHigh: mean,
            count: 1
        }
    }

    const standardDeviation = computeSampleStandardDeviation(values)
    const standardError = standardDeviation / Math.sqrt(values.length)
    const margin = tQuantile975(values.length - 1) * standardError

    const metric: PresenterMetric = {
        mean,
        ciLow: mean - margin,
        ciHigh: mean + margin,
        count: values.length
    }
    metricSpreads.set(metric, standardDeviation)
    return metric
}

// An unsigned percentage (accuracy, error or hit rate) cannot leave 0-100,
// but a t-interval over a few students can ("95% CI -76.8 to 210.1 %").
// Likewise a count (errors, lapses, early responses) cannot be negative
// ("95% CI -45.8 to 87.8"). Signed values are differences and keep their
// interval, unless their spec names the possible range (v0.16.7, DRM's
// difference of two shares: -100 to +100 points).
function clampMetricToRange(metric: PresenterMetric | null, spec: PresenterValueSpec): PresenterMetric | null {
    if (metric && spec.signed && spec.bounds) {
        const { min, max } = spec.bounds
        return keepSpread({
            ...metric,
            ciLow: Math.min(max, Math.max(min, metric.ciLow)),
            ciHigh: Math.min(max, Math.max(min, metric.ciHigh))
        }, metric)
    }
    if (!metric || spec.signed) return metric
    if (spec.format === "percent") {
        return keepSpread({
            ...metric,
            ciLow: Math.min(100, Math.max(0, metric.ciLow)),
            ciHigh: Math.min(100, Math.max(0, metric.ciHigh))
        }, metric)
    }
    if (spec.format === "count") {
        return keepSpread({
            ...metric,
            ciLow: Math.max(0, metric.ciLow),
            ciHigh: typeof spec.max === "number" ? Math.min(spec.max, metric.ciHigh) : metric.ciHigh
        }, metric)
    }
    // a bounded unsigned value (v0.16.2: a mean error of 0 to 180 degrees)
    if (spec.format === "number" && typeof spec.max === "number") {
        return keepSpread({
            ...metric,
            ciLow: Math.min(spec.max, Math.max(0, metric.ciLow)),
            ciHigh: Math.min(spec.max, Math.max(0, metric.ciHigh))
        }, metric)
    }
    return metric
}

const WILSON_Z = 1.959964

// Share of 0/100 values with a Wilson score interval, in percent. A single
// value keeps the point interval every other card shows. Simulated rows are
// jittered off 0/100, so the share is clamped to 0-1.
function buildProportionMetric(values: number[]): PresenterMetric | null {
    if (values.length <= 1) return buildPresenterMetric(values)

    const n = values.length
    const mean = computeMean(values)
    const share = Math.min(1, Math.max(0, mean / 100))
    const z2 = WILSON_Z * WILSON_Z
    const centre = (share + z2 / (2 * n)) / (1 + z2 / n)
    const halfWidth = (WILSON_Z / (1 + z2 / n)) * Math.sqrt((share * (1 - share)) / n + z2 / (4 * n * n))

    // min/max only absorb rounding: at 0 % or 100 % a bound equals the share
    const metric: PresenterMetric = {
        mean,
        ciLow: 100 * Math.max(0, Math.min(share, centre - halfWidth)),
        ciHigh: 100 * Math.min(1, Math.max(share, centre + halfWidth)),
        count: n
    }
    // v0.34.0: the spread of the persons' values, in percentage points
    metricSpreads.set(metric, computeSampleStandardDeviation(values))
    return metric
}

function buildItemMetric(
    summaries: Array<Record<string, unknown>>,
    definition: PresenterItemDefinition
): InstructorPresenterItem {
    const values = summaries
        .map((summary) => definition.getValue(summary))
        .filter((value): value is number => value !== null)

    return {
        id: definition.id,
        label: definition.label,
        labelKey: definition.labelKey,
        value: definition.value,
        metric: definition.proportion
            ? buildProportionMetric(values)
            : clampMetricToRange(buildPresenterMetric(values), definition.value)
    }
}

// Paired within-subject contrast for the dashboard's opt-in Statistics
// panel. Derived, not configured: any task whose presenter plot shows exactly
// two ms-conditions (congruent/incongruent, valid/invalid, ...) already
// declares per-participant summary keys and localized labels for both — so
// the paired analysis comes for free, and tasks with 3+ conditions (ANT
// networks, search set sizes) are skipped because no single pair is canonical.
// A plot with more series opts in by naming its pair in `pairedSeries`
// (location_probability pairs its part-2 series, the evidence for learning),
// or by naming two measures that are not in the figure in `pairedItems`
// (v0.31.5, visual search: the medians of the two search types).
export interface PairedContrastData {
    labelA: string
    labelAKey?: string
    labelB: string
    labelBKey?: string
    // per-participant (conditionA, conditionB) pairs; dashboard-only payload,
    // never part of a publication. Drawing only: above MAX_PAIRED_PARTICIPANTS
    // an evenly spaced sample of the sorted pairs (v0.24.0); stats and means
    // come from every pair
    pairs: Array<[number, number]>
    // v0.24.0: the class means of both conditions over every pair (the
    // plot's bold line and its two numbers), sent only when pairs is a sample
    means?: { a: number; b: number }
    // the difference is B − A, or A − B with differenceOrder "aMinusB".
    // Null only with two paired measures whose first has no variation (the
    // fields here always repeat the first measure, never another one)
    stats: PairedStats | null
    differenceOrder?: "aMinusB"
    // v0.16.1, two paired measures: the pairs and statistics of every
    // measure (the fields above repeat the first), and every person's
    // differences in the measures' order for the dashboard's dot plot
    measures?: PairedMeasureContrast[]
    // v0.16.4: with measures over their own people a row may miss a value (null)
    differences?: { measures: Array<{ id: string; label: string; labelKey?: string }>; values: Array<Array<number | null>> }
    // v0.16.2: the unit of the difference of a plot that is not in ms
    // (without it the difference is in ms)
    value?: PresenterValueSpec
}

export interface PairedMeasureContrast {
    id: string
    label: string
    labelKey?: string
    labelA: string
    labelAKey?: string
    labelB: string
    labelBKey?: string
    // the unit of the difference
    value: PresenterValueSpec
    pairs: Array<[number, number]>
    // null when every person has the same difference (no variation: no
    // interval and no test); noVariation then says so with that difference
    stats: PairedStats | null
    noVariation?: { n: number; meanDiff: number }
}

const MAX_PAIRED_PARTICIPANTS = 200

// v0.24.0 (DATA-2): the pairs a paired panel draws. Its statistics and
// means come from every pair; only the lines are capped, and above the cap
// they are an evenly spaced sample of the sorted pairs, not the first
// finishers. At or below the cap every pair in its order of arrival.
function drawnPairs(pairs: ReadonlyArray<[number, number]>): Array<[number, number]> {
    if (pairs.length <= MAX_PAIRED_PARTICIPANTS) return pairs.map(([a, b]) => [a, b])
    const sorted = [...pairs].sort((left, right) => (left[0] - right[0]) || (left[1] - right[1]))
    return scatterSample(sorted, MAX_PAIRED_PARTICIPANTS)
}

// the means of the pairs with both values finite (computePairedStats' rule)
function pairMeans(pairs: ReadonlyArray<[number, number]>): { a: number; b: number } {
    const finite = pairs.filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b))
    return {
        a: finite.reduce((sum, [a]) => sum + a, 0) / finite.length,
        b: finite.reduce((sum, [, b]) => sum + b, 0) / finite.length
    }
}

// The 2-ms-series heuristic has exactly one false positive: PVT plots the
// median and the SD of the SAME reaction-time stream — two statistics, not
// two conditions, so a paired t of location against dispersion would be
// statistically meaningless. Every other 2-series ms plot is a genuine
// within-subject condition pair.
const PAIRED_CONTRAST_EXCLUDED = new Set(["psychomotor_vigilance"])

export function buildPairedContrast(taskName: string, summaries: Array<Record<string, unknown>>, config?: unknown): PairedContrastData | null {
    if (PAIRED_CONTRAST_EXCLUDED.has(taskName)) return null
    const definition = Object.prototype.hasOwnProperty.call(presenterDefinitions, taskName) ? presenterDefinitions[taskName] : undefined
    // v0.21.0: the figure the session's settings choose (figuresFor)
    return buildPairedContrastForDefinition(definition ? resolvePresenterDefinition(definition, config) : undefined, summaries)
}

// Split from buildPairedContrast so tests can feed a definition directly: no
// registered task has `plot: null` today, but the type allows it.
export function buildPairedContrastForDefinition(
    definition: PresenterTaskDefinition | undefined,
    summaries: Array<Record<string, unknown>>
): PairedContrastData | null {
    if (definition?.pairedMeasures) return buildPairedMeasuresContrast(definition, summaries)
    const plot = definition?.plot
    // an ms plot, or (v0.16.2) a plot that names the unit of its difference
    if (!plot || (plot.value.format !== "ms" && !plot.paired)) return null
    const pair = plot.pairedSeries ?? (plot.series.length === 2 ? ([0, 1] as const) : null)
    if (!pair && !plot.pairedItems) return null
    // v0.31.5: two named measures outside the figure come first
    const first = plot.pairedItems ? plot.pairedItems[0] : pair ? plot.series[pair[0]] : undefined
    const second = plot.pairedItems ? plot.pairedItems[1] : pair ? plot.series[pair[1]] : undefined
    if (!first || !second) return null

    // every qualifying person (v0.24.0: no longer the first 200)
    const pairs: Array<[number, number]> = []
    for (const summary of summaries) {
        if (definition?.qualifies && !definition.qualifies(summary)) continue
        if (definition?.pairedQualifies && !definition.pairedQualifies(summary)) continue
        const a = first.getValue(summary)
        const b = second.getValue(summary)
        if (typeof a === "number" && typeof b === "number") pairs.push([a, b])
    }

    const reversed = plot.pairedDifference === "firstMinusSecond"
    const stats = computePairedStats(reversed ? pairs.map(([a, b]) => [b, a] as const) : pairs)
    if (!stats) return null

    return {
        labelA: first.label,
        labelAKey: first.labelKey,
        labelB: second.label,
        labelBKey: second.labelKey,
        pairs: drawnPairs(pairs),
        // only when the lines are a sample (below the cap the plot's own
        // means of every pair are the same numbers)
        ...(pairs.length > MAX_PAIRED_PARTICIPANTS ? { means: pairMeans(pairs) } : {}),
        stats,
        ...(reversed ? { differenceOrder: "aMinusB" as const } : {}),
        ...(plot.paired ? { value: plot.paired.value } : {})
    }
}

// The two paired measures of a task (v0.16.1): per measure the pairs of its
// two plot series and the paired statistics, from the qualified people
// (capped like the other pairs), and every person's differences. A measure
// whose difference is the same for everyone (uniform ratings are a real
// strategy) stays in its place with a "no variation" line; only a measure
// with fewer than three pairs is left out. The top-level fields always
// repeat the first measure.
const MIN_PAIRED_MEASURE_PAIRS = 3

function buildPairedMeasuresContrast(definition: PresenterTaskDefinition, summaries: Array<Record<string, unknown>>): PairedContrastData | null {
    const plot = definition.plot
    const paired = definition.pairedMeasures
    if (!plot || !paired) return null
    // every qualifying person (v0.24.0: the statistics no longer use the
    // first 200 alone; only the drawn pairs and dots are capped)
    const people = summaries.filter((summary) => !definition.qualifies || definition.qualifies(summary))
    // v0.16.4: a measure with its own people
    const ownPeople = paired.measures.some((measure) => measure.qualifies)
    const peopleOf = (measure: (typeof paired.measures)[number]) => (measure.qualifies ? summaries.filter(measure.qualifies) : people)
    const measures: PairedMeasureContrast[] = paired.measures.flatMap((measure): PairedMeasureContrast[] => {
        const first = plot.series.find((item) => item.id === measure.seriesIds[0])
        const second = plot.series.find((item) => item.id === measure.seriesIds[1])
        if (!first || !second) return []
        const pairs: Array<[number, number]> = []
        for (const summary of peopleOf(measure)) {
            const a = first.getValue(summary)
            const b = second.getValue(summary)
            if (typeof a === "number" && typeof b === "number" && Number.isFinite(a) && Number.isFinite(b)) pairs.push([a, b])
        }
        if (pairs.length < MIN_PAIRED_MEASURE_PAIRS) return []
        const stats = computePairedStats(pairs)
        // the measure's own side names win over the series labels (v0.18.13)
        const sideA = measure.labelA === undefined ? { labelA: first.label, labelAKey: first.labelKey } : { labelA: measure.labelA, labelAKey: measure.labelAKey }
        const sideB = measure.labelB === undefined ? { labelB: second.label, labelBKey: second.labelKey } : { labelB: measure.labelB, labelBKey: measure.labelBKey }
        const base = { id: measure.id, label: measure.label, labelKey: measure.labelKey, ...sideA, ...sideB, value: measure.value, pairs: drawnPairs(pairs) }
        if (stats) return [{ ...base, stats }]
        // every difference the same: no interval, no test, but the measure stays
        const meanDiff = pairs.reduce((sum, [a, b]) => sum + (b - a), 0) / pairs.length
        return [{ ...base, stats: null, noVariation: { n: pairs.length, meanDiff } }]
    })
    const head = measures[0]
    if (!head || head.id !== paired.measures[0]?.id) return null
    // own people (v0.16.4): every person with at least one difference, the
    // other one missing where the person does not count for it
    const values: Array<Array<number | null>> = ownPeople
        ? summaries
            .map((summary) => paired.measures.map((measure) => {
                const counts = measure.qualifies ? measure.qualifies(summary) : (!definition.qualifies || definition.qualifies(summary))
                const value = counts ? measure.getValue(summary) : null
                return typeof value === "number" && Number.isFinite(value) ? value : null
            }))
            .filter((row) => row.some((value) => value !== null))
            .slice(0, MAX_PAIRED_PARTICIPANTS)
        : people
            .map((summary) => paired.measures.map((measure) => measure.getValue(summary)))
            .filter((row): row is number[] => row.every((value) => typeof value === "number" && Number.isFinite(value)))
            // the dot plot's rows only (drawing), capped as before
            .slice(0, MAX_PAIRED_PARTICIPANTS)
    return {
        labelA: head.labelA,
        labelAKey: head.labelAKey,
        labelB: head.labelB,
        labelBKey: head.labelBKey,
        pairs: head.pairs,
        stats: head.stats,
        measures,
        differences: { measures: paired.measures.map((measure) => ({ id: measure.id, label: measure.label, labelKey: measure.labelKey })), values }
    }
}

// an interval inside the steps of a rating scale (v0.16.4: a t-interval
// over a few people can leave 1-6)
function clampMetricToScale(metric: PresenterMetric | null, range: { min: number; max: number }): PresenterMetric | null {
    if (!metric) return metric
    const clampValue = (value: number) => Math.min(range.max, Math.max(range.min, value))
    return keepSpread({ ...metric, ciLow: clampValue(metric.ciLow), ciHigh: clampValue(metric.ciHigh) }, metric)
}

// v0.17.0: the indices of a plot's series per plot group, in the order of
// the series; without groups the whole plot is one group, and a series
// outside every group stands alone. Shared by the builder of the individual
// lines and the figure that draws them
export function plotGroupIndices(seriesIds: readonly string[], groups: ReadonlyArray<{ seriesIds: readonly string[] }> | undefined): number[][] {
    if (!groups || groups.length === 0) return seriesIds.length > 0 ? [seriesIds.map((_, index) => index)] : []
    const blocks = groups.map((group) => seriesIds.flatMap((id, index) => (group.seriesIds.includes(id) ? [index] : [])))
    const grouped = new Set(blocks.flat())
    seriesIds.forEach((_, index) => {
        if (!grouped.has(index)) blocks.push([index])
    })
    return blocks.filter((block) => block.length > 0)
}

// v0.17.0 (individualLines): every person's values over all series of a
// plot, one row per person in the order of the series. A plot group whose
// every series has a value keeps them; any other group of the row is null
// as a whole; a person without one complete group is left out. A series
// over its own people (qualifies) holds only their values. Capped like the
// paired panel (the first persons)
export function buildIndividualLines(
    series: readonly PresenterItemDefinition[],
    groups: readonly PresenterPlotGroup[] | undefined,
    summaries: ReadonlyArray<Record<string, unknown>>
): Array<Array<number | null>> {
    const blocks = plotGroupIndices(series.map((item) => item.id), groups)
    const rows: Array<Array<number | null>> = []
    for (const summary of summaries) {
        if (rows.length >= MAX_PAIRED_PARTICIPANTS) break
        const values = series.map((item) => {
            if (item.qualifies && !item.qualifies(summary)) return null
            const value = item.getValue(summary)
            return typeof value === "number" && Number.isFinite(value) ? value : null
        })
        const row: Array<number | null> = series.map(() => null)
        let complete = false
        for (const block of blocks) {
            if (!block.every((index) => values[index] !== null)) continue
            complete = true
            for (const index of block) row[index] = values[index]
        }
        if (complete) rows.push(row)
    }
    return rows
}

// v0.18.0 (Lane P): one plot definition's options as the builder applies
// them, with every problem named: the overlay (null while invalid), the
// bands that hold, and whether the markerLegend has a marked series
type PlotDefinitionLike = Pick<NonNullable<PresenterTaskDefinition["plot"]>, "series" | "groups" | "bars" | "overlay" | "categories" | "bands" | "markerLegend"> & { individualPairs?: boolean }

interface CheckedPlotOptions {
    problems: string[]
    overlay: { slots: number; categories: PresenterPlotCategory[] } | null
    // the overlay groups' resolved styles (null without a valid overlay)
    groupStyles: Array<{ lineStyle: PresenterLineStyle; marker: PresenterMarker }> | null
    bands: PresenterPlotBand[]
    markerLegend: boolean
}

const isLineStyle = (value: unknown) => (LINE_STYLES as readonly unknown[]).includes(value)
const markerProblem = (marker: unknown): string | null => {
    if (marker === "trained") return null
    if (!marker || typeof marker !== "object") return "is neither a marker nor \"trained\""
    const { shape, fill } = marker as { shape?: unknown; fill?: unknown }
    if (!(MARKER_SHAPES as readonly unknown[]).includes(shape)) return `has an unknown shape ${JSON.stringify(shape)}`
    if (fill !== undefined && !(MARKER_FILLS as readonly unknown[]).includes(fill)) return `has an unknown fill ${JSON.stringify(fill)}`
    return null
}
// a group's own style where it is valid; an unknown style (or "trained" as
// a group marker) falls back to the default of the group's index
const validGroupStyle = (group: PresenterPlotGroup): { lineStyle?: PresenterLineStyle; marker?: PresenterMarker } => ({
    ...(isLineStyle(group.lineStyle) ? { lineStyle: group.lineStyle } : {}),
    ...(group.marker !== undefined && group.marker !== ("trained" as unknown) && markerProblem(group.marker) === null ? { marker: group.marker } : {})
})

function checkPlotOptions(plot: PlotDefinitionLike): CheckedPlotOptions {
    const problems: string[] = []
    const series = plot.series ?? []
    const groups = plot.groups ?? []
    const seriesIds = series.map((item) => item.id)
    for (const item of series) {
        const problem = item.marker === undefined ? null : markerProblem(item.marker)
        if (problem) problems.push(`series ${item.id}: marker ${problem}`)
    }
    for (const group of groups) {
        if (group.lineStyle !== undefined && !isLineStyle(group.lineStyle)) problems.push(`group ${group.id}: unknown lineStyle ${JSON.stringify(group.lineStyle)}`)
        const problem = group.marker === undefined ? null : group.marker === ("trained" as unknown) ? "is \"trained\" (series only)" : markerProblem(group.marker)
        if (problem) problems.push(`group ${group.id}: marker ${problem}`)
    }

    // the overlay: >= 2 groups with the same K >= 2 series, every series in
    // exactly one group, K categories
    let overlay: CheckedPlotOptions["overlay"] = null
    if (plot.overlay === true) {
        const before = problems.length
        if (groups.length < 2) problems.push(`overlay needs at least two groups (has ${groups.length})`)
        const sizes = groups.map((group) => group.seriesIds.length)
        const slots = sizes.length > 0 && sizes.every((size) => size === sizes[0]) ? sizes[0] : null
        if (groups.length > 0 && slots === null) problems.push(`overlay groups need the same number of series (${groups.map((group) => `${group.id}: ${group.seriesIds.length}`).join(", ")})`)
        if (slots !== null && slots < 2) problems.push(`overlay needs at least two series per group (K = ${slots})`)
        for (const id of seriesIds) {
            const memberships = groups.reduce((sum, group) => sum + group.seriesIds.filter((entry) => entry === id).length, 0)
            if (memberships === 0) problems.push(`overlay: series ${id} is in no group`)
            if (memberships > 1) problems.push(`overlay: series ${id} is in more than one group`)
        }
        for (const group of groups) {
            for (const id of group.seriesIds) {
                if (!seriesIds.includes(id)) problems.push(`overlay: group ${group.id} names the unknown series ${id}`)
            }
        }
        if (plot.categories && slots !== null && plot.categories.length !== slots) problems.push(`overlay: ${plot.categories.length} categories for ${slots} slots`)
        if (problems.length === before && slots !== null) {
            const first = groups[0].seriesIds.map((id) => series.find((item) => item.id === id)!)
            const categories = plot.categories
                ? plot.categories.map((category) => ({ label: category.label, ...(category.labelKey ? { labelKey: category.labelKey } : {}) }))
                : first.map((item) => ({ label: item.label, ...(item.labelKey ? { labelKey: item.labelKey } : {}) }))
            overlay = { slots, categories }
        }
        if (plot.bars) problems.push("bars cannot be combined with overlay (the builder ignores them)")
        if (plot.individualPairs) problems.push("individualPairs cannot be combined with overlay (use individualLines)")
    } else if (plot.categories) {
        problems.push("categories need overlay")
    }

    // a special marker must differ from the markers the other points draw
    // (in an overlay every line's, else the filled circle), or its points and
    // its legend entry could not be told apart
    const groupStyles = overlay ? resolveOverlayGroupStyles(groups.map(validGroupStyle)) : null
    const drawnMarkers = groupStyles
        ? groupStyles.map((style, index) => ({ marker: style.marker, owner: `group ${groups[index].id}` }))
        : [{ marker: DEFAULT_MARKER, owner: "the unmarked points" }]
    const clashOf = (marker: PresenterMarker) => drawnMarkers.find((entry) => sameMarker(entry.marker, marker))?.owner
    for (const item of series) {
        if (item.marker === undefined || markerProblem(item.marker) !== null) continue
        const marker = resolveMarker(item.marker)
        const owner = clashOf(marker)
        if (owner) problems.push(`series ${item.id}: marker ${marker.shape}-${marker.fill} is the marker of ${owner} (the special point could not be told apart)`)
    }
    const legendMarker = plot.markerLegend?.marker
    if (legendMarker !== undefined && markerProblem(legendMarker) === null) {
        const marker = resolveMarker(legendMarker)
        const owner = clashOf(marker)
        if (owner) problems.push(`markerLegend: marker ${marker.shape}-${marker.fill} is the marker of ${owner}`)
    }

    // the bands: over the overlay's slots, or the series of a plot without groups
    const bands: PresenterPlotBand[] = []
    if (plot.bands && plot.bands.length > 0) {
        const slots = plot.overlay === true ? overlay?.slots ?? null : groups.length > 0 ? null : series.length
        if (plot.overlay !== true && groups.length > 0) problems.push("bands need an overlay or a plot without groups")
        else if (slots === null) problems.push("bands depend on the invalid overlay")
        else {
            const ids = new Set<string>()
            let lastTo = -1
            for (const band of plot.bands) {
                const integers = Number.isInteger(band.fromIndex) && Number.isInteger(band.toIndex)
                if (ids.has(band.id)) problems.push(`band ${band.id}: duplicate id`)
                else if (!integers || band.fromIndex < 0 || band.toIndex >= slots) problems.push(`band ${band.id}: slots ${band.fromIndex}-${band.toIndex} outside 0-${slots - 1}`)
                else if (band.fromIndex > band.toIndex) problems.push(`band ${band.id}: reversed (${band.fromIndex} > ${band.toIndex})`)
                else if (band.fromIndex <= lastTo) problems.push(`band ${band.id}: overlaps or precedes the band before it`)
                else {
                    bands.push({ id: band.id, fromIndex: band.fromIndex, toIndex: band.toIndex, label: band.label, ...(band.labelKey ? { labelKey: band.labelKey } : {}) })
                    lastTo = band.toIndex
                }
                ids.add(band.id)
            }
        }
    }

    const marked = series.some((item) => item.marker !== undefined && markerProblem(item.marker) === null)
    if (plot.markerLegend) {
        if (!marked) problems.push("markerLegend needs a series with a marker")
        const problem = plot.markerLegend.marker === undefined ? null : plot.markerLegend.marker === ("trained" as unknown) ? null : markerProblem(plot.markerLegend.marker)
        if (problem) problems.push(`markerLegend: marker ${problem}`)
    }
    return { problems, overlay, groupStyles, bands, markerLegend: Boolean(plot.markerLegend) && marked }
}

// v0.18.0 (Lane P): the problems of one plot definition (a task's main plot
// or a further figure's plot); [] = valid. The builder drops what is invalid
// and never throws; the generic test makes every problem a failing test
export function validatePlotOptions(plot: NonNullable<PresenterTaskDefinition["plot"]> | NonNullable<PresenterTaskDefinition["supplementary"]>[number]["plot"]): string[] {
    return checkPlotOptions(plot).problems
}

// summaries: the people of the plot; everyone (v0.16.4): all the
// presenter's summaries, for a series over its own people
function buildPlotSnapshot(
    plot: { connection: PresenterPlotConnection; domain: PresenterPlotDomain; value: PresenterValueSpec; series: PresenterItemDefinition[]; groups?: PresenterPlotGroup[]; range?: { min: number; max: number }; individualPairs?: boolean; individualLines?: true; showCounts?: boolean; references?: PresenterPlotReference[]; xAxisLabel?: { label: string; labelKey?: string }; bars?: true; title?: { label: string; labelKey?: string }; descriptionKey?: string } & PresenterPlotOverlayOptions,
    summaries: Array<Record<string, unknown>>,
    everyone: Array<Record<string, unknown>> = summaries
): InstructorPresenterPlot {
    // v0.18.0 (Lane P): the overlay, bands and markers that hold
    const options = checkPlotOptions(plot)
    const overlay = options.overlay
    // an unknown style falls back to the default of the group's index
    const groupStyles = options.groupStyles
    const markerOf = (item: PresenterItemDefinition) => (item.marker !== undefined && markerProblem(item.marker) === null ? resolveMarker(item.marker) : null)
    const firstMarked = plot.series.map(markerOf).find((marker): marker is PresenterMarker => marker !== null)
    const legendMarker = plot.markerLegend?.marker !== undefined && markerProblem(plot.markerLegend.marker) === null
        ? resolveMarker(plot.markerLegend.marker as PresenterMarker | "trained")
        : firstMarked
    const scaleRange = plot.domain === "scale" && plot.range ? plot.range : null
    // every person's values over all series (v0.17.0), or every person's two
    // values of a two-series plot (v0.16.2), capped like the paired panel
    const individuals: Array<Array<number | null>> | null = plot.individualLines
        ? buildIndividualLines(plot.series, plot.groups, summaries)
        : plot.individualPairs && plot.series.length === 2
        ? summaries.flatMap((summary): Array<[number, number]> => {
            const a = plot.series[0].getValue(summary)
            const b = plot.series[1].getValue(summary)
            return typeof a === "number" && typeof b === "number" && Number.isFinite(a) && Number.isFinite(b) ? [[a, b]] : []
        }).slice(0, MAX_PAIRED_PARTICIPANTS)
        : null
    // a group's style is honoured only in an overlay: there it is resolved
    // (its own, else the default of its index), elsewhere it is left out
    const groupSnapshot = (group: PresenterPlotGroup, index: number): PresenterPlotGroup => {
        const copy: PresenterPlotGroup = { ...group, seriesIds: [...group.seriesIds] }
        delete copy.lineStyle
        delete copy.marker
        return groupStyles ? { ...copy, lineStyle: groupStyles[index].lineStyle, marker: groupStyles[index].marker } : copy
    }
    return {
        connection: plot.connection,
        domain: plot.domain,
        value: plot.value,
        series: plot.series.map((item) => {
            const built = buildItemMetric(item.qualifies ? everyone.filter(item.qualifies) : summaries, item)
            const scaled = scaleRange ? { ...built, metric: clampMetricToScale(built.metric, scaleRange) } : built
            const marker = markerOf(item)
            return marker ? { ...scaled, marker } : scaled
        }),
        ...(plot.groups ? { groups: plot.groups.map(groupSnapshot) } : {}),
        ...(plot.range ? { range: { ...plot.range } } : {}),
        ...(plot.showCounts ? { showCounts: true } : {}),
        ...(individuals && individuals.length > 0 ? { individuals } : {}),
        ...(plot.references && plot.references.length > 0 ? { references: plot.references.map((reference) => ({ ...reference })) } : {}),
        ...(plot.xAxisLabel ? { xAxisLabel: plot.xAxisLabel.label, ...(plot.xAxisLabel.labelKey ? { xAxisLabelKey: plot.xAxisLabel.labelKey } : {}) } : {}),
        // bars are ignored in an overlay (v0.18.0)
        ...(plot.bars && !overlay ? { bars: true as const } : {}),
        ...(plot.title ? { title: plot.title.label, ...(plot.title.labelKey ? { titleKey: plot.title.labelKey } : {}) } : {}),
        ...(plot.descriptionKey ? { descriptionKey: plot.descriptionKey } : {}),
        ...(overlay ? { overlay: true as const, categories: overlay.categories } : {}),
        ...(options.bands.length > 0 ? { bands: options.bands } : {}),
        ...(options.markerLegend && plot.markerLegend && legendMarker
            ? {
                markerLegend: {
                    label: plot.markerLegend.label,
                    ...(plot.markerLegend.labelKey ? { labelKey: plot.markerLegend.labelKey } : {}),
                    marker: legendMarker
                }
            }
            : {})
    }
}

// class totals per category over the counted runs (v0.16.5)
function buildLevelCountsSnapshot(definition: NonNullable<PresenterTaskDefinition["levelCounts"]>, summaries: Array<Record<string, unknown>>, evaluable: number): PresenterLevelCounts {
    const rows = definition.rows.map((row) => {
        const totals = definition.columns.map(() => 0)
        for (const summary of summaries) {
            row.getValues(summary).forEach((value, index) => {
                if (index < totals.length && typeof value === "number" && Number.isFinite(value)) totals[index] += value
            })
        }
        return { id: row.id, label: row.label, ...(row.labelKey ? { labelKey: row.labelKey } : {}), totals }
    })
    const totalsOf = (id: string) => rows.find((row) => row.id === id)?.totals ?? definition.columns.map(() => 0)
    const shares = definition.shares?.map((share) => {
        const numerator = totalsOf(share.numerator)
        const denominators = share.denominator.map(totalsOf)
        return {
            id: share.id,
            label: share.label,
            ...(share.labelKey ? { labelKey: share.labelKey } : {}),
            value: share.value,
            values: definition.columns.map((_, index) => {
                const sum = denominators.reduce((total, values) => total + (values[index] ?? 0), 0)
                return sum > 0 ? Number((((numerator[index] ?? 0) / sum) * 100).toFixed(1)) : null
            })
        }
    })
    // v0.17.0: a cross table: every cell as a share of the grand total
    const crossTable = definition.crossTable ? buildLevelCountsCrossTable(definition.crossTable, rows) : null
    return {
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        columns: definition.columns.map((column) => ({ ...column })),
        rows,
        ...(shares && shares.length > 0 ? { shares } : {}),
        participations: summaries.length,
        evaluable,
        ...(definition.projectorWhenEmpty ? { projectorWhenEmpty: true as const } : {}),
        ...(crossTable ? { crossTable } : {})
    }
}

// the cross table of a levelCounts table (v0.17.0): the grand total of all
// cells and each cell as a percent of it with one decimal (null only while
// the total is 0, so a 0 % cell is a real share)
export function buildLevelCountsCrossTable(
    definition: NonNullable<NonNullable<PresenterTaskDefinition["levelCounts"]>["crossTable"]>,
    rows: ReadonlyArray<{ totals: readonly number[] }>
): PresenterLevelCountsCrossTable {
    const total = rows.reduce((sum, row) => sum + row.totals.reduce((rowSum, value) => rowSum + value, 0), 0)
    return {
        rowTitle: definition.rowTitle,
        ...(definition.rowTitleKey ? { rowTitleKey: definition.rowTitleKey } : {}),
        columnTitle: definition.columnTitle,
        ...(definition.columnTitleKey ? { columnTitleKey: definition.columnTitleKey } : {}),
        total,
        cellShares: rows.map((row) => row.totals.map((value) => (total > 0 ? Number(((value / total) * 100).toFixed(1)) : null)))
    }
}

// v0.21.0 review fix: the main figure's persons per group of series
// (plot.groups) for the minimum per group of a device column
// (deviceColumnFigure), read from the figure itself: the largest n of the
// group's series. A group whose every point rests on one to four persons
// counts under the minimum, which is what the rule guards against (a group
// is never drawn from one to four persons); it needs no field in the
// snapshot, so every snapshot, publication and pinned hash stays as it
// was. Null for a figure without groups (the device column's own minimum
// applies to the whole figure)
export function presenterPlotGroupCounts(plot: InstructorPresenterPlot | null | undefined): Array<{ id: string; count: number }> | null {
    if (!plot?.groups || plot.groups.length === 0) return null
    return plot.groups.map((group) => ({
        id: group.id,
        count: plot.series.reduce((largest, series) => (group.seriesIds.includes(series.id) ? Math.max(largest, series.metric?.count ?? 0) : largest), 0)
    }))
}

// A presenter snapshot without the values of single persons (v0.16.2): the
// individual pairs of a plot leave nothing but class-level statistics, as a
// publication must hold (privacy policy, section 8). The compare page
// applies it too, for snapshots published before.
export function stripPresenterIndividuals<T>(presenter: T): T {
    if (!presenter || typeof presenter !== "object") return presenter
    const snapshot = presenter as unknown as InstructorPresenterSnapshot
    const stripPlot = (plot: InstructorPresenterPlot | null | undefined): InstructorPresenterPlot | null | undefined => {
        if (!plot || typeof plot !== "object" || !("individuals" in plot)) return plot
        const rest = { ...plot }
        delete rest.individuals
        return rest
    }
    const stripped: InstructorPresenterSnapshot = {
        ...snapshot,
        ...(snapshot.plot ? { plot: stripPlot(snapshot.plot) } : {}),
        ...(Array.isArray(snapshot.supplementary) ? { supplementary: snapshot.supplementary.map((item) => ({ ...item, plot: stripPlot(item.plot) as InstructorPresenterPlot })) } : {})
    } as InstructorPresenterSnapshot
    // the hero values as dots (v0.16.3) are single persons' values too
    delete stripped.heroDots
    // the methods block and the item overview (v0.16.4) are the dashboard's
    delete stripped.methods
    delete stripped.itemOverview
    // the breakdown per item (v0.16.7) as well
    delete stripped.itemBreakdown
    // the subgroups' dots (v0.16.9): single persons' values; the means stay
    if (snapshot.subgroups && Array.isArray(snapshot.subgroups.levels)) {
        stripped.subgroups = { ...snapshot.subgroups, levels: snapshot.subgroups.levels.map((level) => ({ ...level, values: [] })) }
    }
    // v0.17.0 (Lane G2): every subgroup set's dots as well; the means stay
    if (Array.isArray(snapshot.subgroupSets)) {
        stripped.subgroupSets = snapshot.subgroupSets.map((set) => ({ ...set, levels: Array.isArray(set.levels) ? set.levels.map((level) => ({ ...level, values: [] })) : set.levels }))
    }
    // v0.18.0 (Lane Q1, Q2): the task panel's class data and the scatters
    // (single persons' pairs) with a companion id that names a scatter
    return withoutCombinedOnlyParts(stripped) as unknown as T
}

// A published entry keeps no mean, share or interval that rests on fewer
// than this many persons (privacy audit 2026-11, the floor of the students'
// class card): a series of one person ("n = 1"), a subgroup of two or a
// criterion group of three would otherwise stand in public as a class value.
export const MIN_PUBLISHED_MEAN_PERSONS = 5

function isPresenterMetric(value: unknown): value is PresenterMetric {
    if (!value || typeof value !== "object") return false
    const candidate = value as Record<string, unknown>
    return typeof candidate.mean === "number" && typeof candidate.count === "number" && "ciLow" in candidate && "ciHigh" in candidate
}

function withoutSmallMeans(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(withoutSmallMeans)
    if (!value || typeof value !== "object") return value
    if (isPresenterMetric(value)) return value.count < MIN_PUBLISHED_MEAN_PERSONS ? null : value
    const result: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value)) result[key] = withoutSmallMeans(item)
    // the difference of two level means goes with either of them
    const difference = result.difference
    if (Array.isArray(result.levels) && difference && typeof difference === "object" && "estimate" in difference) {
        const ends = difference as { minuend?: unknown; subtrahend?: unknown }
        const removed = (result.levels as Array<{ id?: unknown; metric?: unknown }>).some((level) => (level.id === ends.minuend || level.id === ends.subtrahend) && level.metric === null)
        if (removed) result.difference = { ...difference, estimate: null, ciLow: null, ciHigh: null }
    }
    return result
}

// Walks the whole snapshot instead of naming its parts, so a figure added
// later is covered without a change here. Counts of persons stay.
export function stripSmallGroupMeans<T>(presenter: T): T {
    return withoutSmallMeans(presenter) as T
}

// what a publication stores and what the compare page serves
export function publishablePresenter<T>(presenter: T): T {
    return stripSmallGroupMeans(stripPresenterIndividuals(presenter))
}

// v0.18.0 (Lane Q2): the largest panel payload a snapshot carries (the JSON
// text in characters); a task caps its own payload well below it
export const PANEL_DATA_MAX_CHARS = 65_536

// the task panel's class data (PresenterTaskDefinition.panelData): a JSON
// round trip of a non-null plain object of at most PANEL_DATA_MAX_CHARS
// characters, which drops undefined values, functions and non-finite
// numbers (an object key with one is left out; in an array it becomes
// null); anything else, or a value JSON cannot write, is left out
function buildPanelData(read: NonNullable<PresenterTaskDefinition["panelData"]>, runs: PresenterRuns): Record<string, unknown> | null {
    const value: unknown = read(runs)
    if (value === null || typeof value !== "object" || Array.isArray(value)) return null
    const prototype = Object.getPrototypeOf(value)
    if (prototype !== Object.prototype && prototype !== null) return null
    let json: string | undefined
    try {
        json = JSON.stringify(value, (_key, item: unknown) => (typeof item === "number" && !Number.isFinite(item) ? undefined : item))
    } catch {
        // a cycle or a bigint
        return null
    }
    if (typeof json !== "string" || json.length > PANEL_DATA_MAX_CHARS) return null
    return JSON.parse(json) as Record<string, unknown>
}

// v0.18.0 (Lane Q1, Q2): the parts only the combined view has: the task
// panel's class data, the scatters and a projector companion id that names
// a scatter. The device groups (serverStore.buildDeviceGroup) and a
// publication (stripPresenterIndividuals) go through it; a snapshot without
// these parts comes back as it is (the same object)
export function withoutCombinedOnlyParts<T>(presenter: T): T {
    if (!presenter || typeof presenter !== "object") return presenter
    const snapshot = presenter as unknown as InstructorPresenterSnapshot
    const companionIsScatter = typeof snapshot.projectorCompanionId === "string" && Array.isArray(snapshot.scatters) && snapshot.scatters.some((item) => item?.id === snapshot.projectorCompanionId)
    if (!("panelData" in snapshot) && !("scatters" in snapshot) && !companionIsScatter) return presenter
    const rest = { ...snapshot }
    delete rest.panelData
    delete rest.scatters
    if (companionIsScatter) delete rest.projectorCompanionId
    return rest as unknown as T
}

// The main figure of a single observation (v0.16.2): its points and line
// are the one person's values, marked as such where it is drawn; no
// separate individual line is kept
function singleObservationPlot(plot: InstructorPresenterPlot): InstructorPresenterPlot {
    const rest = { ...plot }
    delete rest.individuals
    return { ...rest, singleObservation: true }
}

// A figure of class means with a series of one person's value (v0.16.7):
// that series is marked as a single observation (a line under its "n = 1")
function markSingleSeries(plot: InstructorPresenterPlot): InstructorPresenterPlot {
    return { ...plot, series: plot.series.map((item) => (item.metric?.count === 1 ? { ...item, singleObservation: true } : item)) }
}

// the profile over fixed bins (v0.16.2) of the qualified people
function buildProfileSnapshot(definition: NonNullable<PresenterTaskDefinition["profile"]>, qualified: Array<Record<string, unknown>>): PresenterProfile {
    const series = definition.series.map((item) => {
        const rows = qualified.map((summary) => item.getValues(summary))
        const metrics = definition.bins.map((_, binIndex) => {
            const values = rows.map((row) => row[binIndex]).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
            return clampMetricToRange(buildPresenterMetric(values), definition.value)
        })
        const denominators = item.getDenominator ? qualified.map((summary) => item.getDenominator!(summary)).filter((value): value is number => typeof value === "number" && Number.isFinite(value)) : []
        return {
            id: item.id,
            label: item.label,
            ...(item.labelKey ? { labelKey: item.labelKey } : {}),
            metrics,
            denominator: item.getDenominator ? denominators.reduce((sum, value) => sum + value, 0) : null
        }
    })
    return {
        id: definition.id,
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        bins: definition.bins.map((bin) => ({ ...bin })),
        value: definition.value,
        series,
        count: qualified.filter((summary) => definition.series.some((item) => item.getValues(summary).some((value) => typeof value === "number"))).length
    }
}

// the methods block (v0.16.4): every row over the session's runs, and the
// warnings that hold
// v0.21.0: a row or a warning with a condition only where it holds for the
// runs and the session's settings
function buildMethodsSnapshot(definition: NonNullable<PresenterTaskDefinition["methods"]>, runs: PresenterRuns, config?: unknown): PresenterMethods {
    return {
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        rows: definition.rows.filter((row) => !row.when || row.when(runs, config)).map((row) => {
            const { amount, count } = row.compute(runs)
            const value = typeof amount === "number" && Number.isFinite(amount) ? amount : null
            return {
                id: row.id,
                label: row.label,
                ...(row.labelKey ? { labelKey: row.labelKey } : {}),
                ...(row.labelValues ? { labelValues: row.labelValues } : {}),
                value: row.value,
                amount: value,
                ...(typeof count === "number" ? { count } : {}),
                ...(value === null && row.missingKey ? { missingKey: row.missingKey } : {})
            }
        }),
        warnings: (definition.warnings ?? []).filter((warning) => warning.when(runs, config)).map((warning) => ({ id: warning.id, key: warning.key, ...(warning.tone === "note" ? { tone: "note" as const } : {}) }))
    }
}

// the item overview (v0.16.4): per item and column the class mean with n
function buildItemOverviewSnapshot(definition: NonNullable<PresenterTaskDefinition["itemOverview"]>, summaries: Array<Record<string, unknown>>): PresenterItemOverview {
    const people = definition.qualifies ? summaries.filter(definition.qualifies) : summaries
    const cells = new Map<string, number[]>()
    for (const summary of people) {
        for (const entry of definition.readValues(summary)) {
            if (!Number.isFinite(entry.value)) continue
            const key = `${entry.itemId}|${entry.columnId}`
            const list = cells.get(key)
            if (list) list.push(entry.value)
            else cells.set(key, [entry.value])
        }
    }
    return {
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        ...(definition.itemHeader ? { itemHeader: { ...definition.itemHeader } } : {}),
        columns: definition.columns.map((column) => ({ ...column })),
        ...(definition.difference ? { difference: { ...definition.difference } } : {}),
        value: definition.value,
        ...overviewRows(definition, cells),
        count: people.length
    }
}

// the rows of the overview; with hideEmptyRows the rows without any value
// are left out as long as some row has one (an empty overview keeps every row)
// v0.21.0: a silent row (silentWhenEmpty) without any value is always left
// out and never counted as hidden
function overviewRows(definition: NonNullable<PresenterTaskDefinition["itemOverview"]>, cells: Map<string, number[]>): Pick<PresenterItemOverview, "rows" | "hiddenRows"> {
    const shown = shownGroupRows(definition.items, (item) => definition.columns.some((column) => cells.has(`${item.id}|${column.id}`)))
    const rows = shown
        .map((item) => {
            const { silentWhenEmpty, ...rest } = item
            // the group only chooses the rows; the snapshot's rows stay as before
            delete rest.group
            return { silent: silentWhenEmpty === true, row: { ...rest, cells: definition.columns.map((column) => buildPresenterMetric(cells.get(`${item.id}|${column.id}`) ?? [])) } }
        })
        .filter((entry) => !entry.silent || entry.row.cells.some((cell) => cell !== null))
        .map((entry) => entry.row)
    if (!definition.hideEmptyRows) return { rows }
    const filled = rows.filter((row) => row.cells.some((cell) => cell !== null))
    if (filled.length === 0 || filled.length === rows.length) return { rows }
    return { rows: filled, hiddenRows: rows.length - filled.length }
}

// v0.23: the rows of the groups (material languages) with a value in one of
// their cells; when no group has one, the first group's rows (an empty table
// keeps its shape); rows without a group always stay (the item breakdown and
// the item overview)
function shownGroupRows<R extends { group?: string }>(rows: readonly R[], filled: (row: R) => boolean): R[] {
    const filledGroups = new Set(rows.filter((row) => row.group !== undefined && filled(row)).map((row) => row.group as string))
    const firstGroup = rows.find((row) => row.group !== undefined)?.group
    return rows.filter((row) => row.group === undefined || filledGroups.has(row.group) || (filledGroups.size === 0 && row.group === firstGroup))
}

// the two-column breakdown per item (v0.16.7): per row and column the share
// of 100s with a Wilson interval and n, the row-balanced difference when
// every cell has a value, and whether the cells' n differ
export function buildItemBreakdownSnapshot(definition: NonNullable<PresenterTaskDefinition["itemBreakdown"]>, summaries: Array<Record<string, unknown>>): PresenterItemBreakdown {
    const people = definition.qualifies ? summaries.filter(definition.qualifies) : summaries
    const cells = new Map<string, number[]>()
    // v0.23: the people per group (a person counts in the groups of the rows they have a value in)
    const groupOfRow = new Map(definition.rows.filter((row) => row.group !== undefined).map((row) => [row.id, row.group as string]))
    const peoplePerGroup = new Map<string, number>()
    for (const summary of people) {
        const groups = new Set<string>()
        for (const entry of definition.readValues(summary)) {
            if (!Number.isFinite(entry.value)) continue
            const key = `${entry.itemId}|${entry.columnId}`
            const list = cells.get(key)
            if (list) list.push(entry.value)
            else cells.set(key, [entry.value])
            const group = groupOfRow.get(entry.itemId)
            if (group !== undefined) groups.add(group)
        }
        for (const group of groups) peoplePerGroup.set(group, (peoplePerGroup.get(group) ?? 0) + 1)
    }
    // v0.23: the groups with a value in one of their cells; none at all: the first group (an empty breakdown keeps its shape)
    const shownRows = shownGroupRows(definition.rows, (row) => definition.columns.some((column) => cells.has(`${row.id}|${column.id}`)))
    const rows = shownRows.map((row) => ({
        id: row.id,
        label: row.label,
        ...(row.lang ? { lang: row.lang } : {}),
        cells: definition.columns.map((column) => buildProportionMetric(cells.get(`${row.id}|${column.id}`) ?? []))
    }))
    // v0.23: the balanced value and the imbalance notice over the rows of one group: the shown group
    // with the most people (on a tie the first in the rows' order, German first), so a few runs in
    // another material language never void the class's value; rows without a group always count
    // (with one group or none, every shown row, as before)
    const shownGroups = [...new Set(shownRows.flatMap((row) => (row.group !== undefined ? [row.group] : [])))]
    const headlineGroup = shownGroups.reduce<string | undefined>((best, group) => (best === undefined || (peoplePerGroup.get(group) ?? 0) > (peoplePerGroup.get(best) ?? 0) ? group : best), undefined)
    const balanceRows = rows.filter((_row, index) => shownRows[index].group === undefined || shownRows[index].group === headlineGroup)
    const everyCell = balanceRows.length > 0 && balanceRows.every((row) => row.cells.every((cell) => cell !== null && cell.count >= 1))
    const amount = everyCell ? computeMean(balanceRows.map((row) => (row.cells[0] as PresenterMetric).mean - (row.cells[1] as PresenterMetric).mean)) : null
    const counts = balanceRows.flatMap((row) => row.cells.map((cell) => cell?.count ?? 0))
    return {
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        rowHeader: definition.rowHeader.label,
        ...(definition.rowHeader.labelKey ? { rowHeaderKey: definition.rowHeader.labelKey } : {}),
        columns: definition.columns.map((column) => ({ ...column })),
        ...(definition.difference ? { difference: { ...definition.difference } } : {}),
        value: definition.value,
        rows,
        balanced: {
            label: definition.balanced.label,
            ...(definition.balanced.labelKey ? { labelKey: definition.balanced.labelKey } : {}),
            value: definition.balanced.value,
            amount: amount !== null && Number.isFinite(amount) ? Number(amount.toFixed(3)) : null,
            ...(amount === null ? { missingKey: definition.balanced.missingKey } : {})
        },
        imbalanced: counts.some((count) => count !== counts[0]),
        imbalanceKey: definition.imbalanceKey,
        count: people.length
    }
}

// descriptive subgroups (v0.16.9): per level the people of the counted runs,
// their values as dots, the equally weighted mean with its t-interval; the
// share of one level among everyone with a level; the counts over the runs
export function buildSubgroupsSnapshot(definition: NonNullable<PresenterTaskDefinition["subgroups"]>, runs: PresenterRuns): PresenterSubgroups {
    const summaries = runs.counted
    const limit = definition.smallGroupLimit ?? SMALL_SAMPLE_LIMIT
    const levels = definition.levels.map((level): PresenterSubgroupLevelData => {
        const people = summaries.filter((summary) => definition.levelOf(summary) === level.id)
        const values = people.map((summary) => definition.getValue(summary)).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
        return {
            id: level.id,
            label: level.label,
            ...(level.labelKey ? { labelKey: level.labelKey } : {}),
            metric: clampMetricToRange(buildPresenterMetric(values), definition.value),
            values: evenlySpacedSample(values, MAX_GROUP_VALUES),
            ...(values.length > MAX_GROUP_VALUES ? { sampled: true as const } : {}),
            persons: people.length,
            withoutValue: people.length - values.length,
            smallGroup: values.length > 0 && values.length < limit,
            ...(people.length === 0 && level.emptyKey ? { emptyKey: level.emptyKey } : {})
        }
    })
    const withLevel = summaries.map((summary) => definition.levelOf(summary)).filter((level): level is string => level !== null && definition.levels.some((item) => item.id === level))
    const share = definition.share
        ? {
            levelId: definition.share.levelId,
            label: definition.share.label,
            ...(definition.share.labelKey ? { labelKey: definition.share.labelKey } : {}),
            metric: buildProportionMetric(withLevel.map((level) => (level === definition.share!.levelId ? 100 : 0))),
            count: withLevel.filter((level) => level === definition.share!.levelId).length,
            of: withLevel.length
        }
        : null
    return {
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        ...(definition.captionKey ? { captionKey: definition.captionKey } : {}),
        value: definition.value,
        ...(definition.reference ? { reference: { ...definition.reference } } : {}),
        levels,
        ...(definition.smallGroupKey ? { smallGroupKey: definition.smallGroupKey } : {}),
        ...(share ? { share } : {}),
        ...(definition.counts ? { counts: definition.counts.map((item) => ({ id: item.id, label: item.label, ...(item.labelKey ? { labelKey: item.labelKey } : {}), count: item.compute(runs) })) } : {})
    }
}

// v0.17.0 (Lane G2): one subgroup set over the counted runs: the levels as
// buildSubgroupsSnapshot builds them (dots, mean, t-interval, small-group
// flag), the share of the shareReference level among the persons with a
// level (Wilson), and the difference of the two level means over all their
// values: Welch's interval when both have at least two values, else the
// point only, null while one has none
export function buildSubgroupSetSnapshot(definition: PresenterSubgroupSetDefinition, runs: PresenterRuns): PresenterSubgroupSet {
    const base = buildSubgroupsSnapshot({
        title: definition.title,
        ...(definition.titleKey ? { titleKey: definition.titleKey } : {}),
        ...(definition.descriptionKey ? { descriptionKey: definition.descriptionKey } : {}),
        ...(definition.captionKey ? { captionKey: definition.captionKey } : {}),
        levelOf: definition.levelOf,
        levels: definition.levels,
        value: definition.value,
        getValue: definition.getValue,
        ...(definition.smallGroupKey ? { smallGroupKey: definition.smallGroupKey } : {}),
        ...(typeof definition.smallGroupLimit === "number" ? { smallGroupLimit: definition.smallGroupLimit } : {}),
        ...(definition.shareReference ? { share: definition.shareReference } : {}),
        ...(definition.counts ? { counts: definition.counts } : {})
    }, runs)
    const { share, ...subgroups } = base
    const valuesOf = (levelId: string) => runs.counted
        .filter((summary) => definition.levelOf(summary) === levelId)
        .map((summary) => definition.getValue(summary))
        .filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    let difference: PresenterSubgroupSetDifference | null = null
    if (definition.difference) {
        const { minuend, subtrahend, value } = definition.difference
        const minuendValues = valuesOf(minuend)
        const subtrahendValues = valuesOf(subtrahend)
        let estimate: number | null = null
        let ciLow: number | null = null
        let ciHigh: number | null = null
        if (minuendValues.length > 0 && subtrahendValues.length > 0) {
            const welch = differenceOfMeans(subtrahendValues, minuendValues)
            // float noise of equal means stays a clean 0
            estimate = Number(welch.estimate.toFixed(10)) || 0
            if (minuendValues.length >= 2 && subtrahendValues.length >= 2) {
                const bounds = value.bounds
                ciLow = bounds ? Math.min(bounds.max, Math.max(bounds.min, welch.ciLow)) : welch.ciLow
                ciHigh = bounds ? Math.min(bounds.max, Math.max(bounds.min, welch.ciHigh)) : welch.ciHigh
            }
        }
        difference = {
            label: definition.difference.label,
            ...(definition.difference.labelKey ? { labelKey: definition.difference.labelKey } : {}),
            value,
            minuend,
            subtrahend,
            estimate,
            ciLow,
            ciHigh
        }
    }
    return {
        id: definition.id,
        ...subgroups,
        ...(difference ? { difference } : {}),
        ...(share ? { shareReference: share } : {}),
        ...(definition.emptyKey ? { emptyKey: definition.emptyKey } : {}),
        ...(definition.missingLevelKey ? { missingLevelKey: definition.missingLevelKey } : {}),
        ...(definition.bars ? { bars: true as const } : {}),
        ...(definition.classWaitingKey ? { classWaitingKey: definition.classWaitingKey } : {})
    }
}

// finished runs outside the main result by the task's reasons: the ones
// without a hero value and the ones the quality rule left out, each under
// its first matching reason
function countNotInMainReasons(
    definition: PresenterTaskDefinition,
    withoutValue: Array<Record<string, unknown>>,
    excluded: Array<Record<string, unknown>>
): PresenterNotInMainReason[] | undefined {
    const reasons = definition.notInMainReasons
    if (!reasons || reasons.length === 0) return undefined
    const counts = new Map(reasons.map((reason) => [reason.id, 0]))
    for (const summary of [...withoutValue, ...excluded]) {
        const reason = reasons.find((item) => item.matches(summary))
        if (reason) counts.set(reason.id, (counts.get(reason.id) ?? 0) + 1)
    }
    return reasons.map((reason) => ({ id: reason.id, label: reason.label, labelKey: reason.labelKey, count: counts.get(reason.id) ?? 0 }))
}

// the reason card (v0.16.3): every received run once; a run counts under
// every reason that applies to it
function buildReasonCounts(definition: NonNullable<PresenterTaskDefinition["reasonCounts"]>, runs: Array<Record<string, unknown>>, valid: number): PresenterReasonCounts {
    return {
        received: runs.length,
        complete: runs.filter((summary) => definition.complete(summary)).length,
        ...(definition.completeLabel ? { completeLabel: definition.completeLabel } : {}),
        ...(definition.completeLabelKey ? { completeLabelKey: definition.completeLabelKey } : {}),
        valid,
        reasons: definition.reasons.map((reason) => ({
            id: reason.id,
            label: reason.label,
            ...(reason.labelKey ? { labelKey: reason.labelKey } : {}),
            count: runs.filter((summary) => reason.matches(summary)).length
        }))
    }
}

// v0.17.0: the layout fields of a horizontal hero-dots strip, copied into
// the snapshot only where the task sets them
function heroDotsLayoutOf(layout: PresenterHeroDotsLayout): PresenterHeroDotsLayout {
    return {
        ...(layout.orientation === "horizontal" ? { orientation: "horizontal" as const } : {}),
        ...(typeof layout.axisLabel === "string" ? { axisLabel: layout.axisLabel } : {}),
        ...(layout.axisLabelKey ? { axisLabelKey: layout.axisLabelKey } : {}),
        ...(layout.endLabels ? { endLabels: { ...layout.endLabels } } : {}),
        ...(typeof layout.minSpan === "number" && Number.isFinite(layout.minSpan) && layout.minSpan > 0 ? { minSpan: layout.minSpan } : {})
    }
}

const HERO_STRIP_TICK_STEPS = [1, 2, 2.5, 5]

// v0.17.0: the value axis of the horizontal hero-dots strip, symmetric
// around the reference: the half-range is the task's minSpan, widened (with
// a little room) when a value or the interval lies beyond it; the ticks are
// multiples of a nice step from the reference, one to three per side
export function buildHeroDotsStripAxis(values: readonly number[], reference: number, metric: Pick<PresenterMetric, "mean" | "ciLow" | "ciHigh"> | null, minSpan?: number): PresenterPlotAxis {
    const extremes = [...values, ...(metric ? [metric.mean, metric.ciLow, metric.ciHigh] : [])].filter((value) => Number.isFinite(value))
    const farthest = extremes.reduce((largest, value) => Math.max(largest, Math.abs(value - reference)), 0)
    const floor = typeof minSpan === "number" && Number.isFinite(minSpan) && minSpan > 0 ? minSpan : 0
    const half = farthest > floor ? farthest * 1.08 : floor > 0 ? floor : Math.max(farthest * 1.08, 1)
    let step = half
    search: for (let exponent = Math.floor(Math.log10(half)) - 2; exponent <= Math.floor(Math.log10(half)) + 1; exponent++) {
        for (const mantissa of HERO_STRIP_TICK_STEPS) {
            const candidate = mantissa * (10 ** exponent)
            if (Math.floor((half / candidate) + TICK_EPSILON) <= 3) {
                step = candidate
                break search
            }
        }
    }
    const perSide = Math.max(1, Math.floor((half / step) + TICK_EPSILON))
    const ticks = Array.from({ length: (perSide * 2) + 1 }, (_, index) => Number((reference + ((index - perSide) * step)).toPrecision(12)))
    return { domainMin: reference - half, domainMax: reference + half, ticks }
}

// summaries: the session's runs that count (not quality-excluded, not after
// a closing reveal); excluded (v0.16.1): the runs the quality rule left out,
// used only for the counts of a task that names its reasons
export function buildInstructorPresenterData(taskName: string, summaries: Array<Record<string, unknown>>, config?: unknown, excluded: Array<Record<string, unknown>> = []): InstructorPresenterData {
    const taskMetadata = getTaskMetadata(taskName)
    const definition = Object.prototype.hasOwnProperty.call(presenterDefinitions, taskName) ? presenterDefinitions[taskName] : undefined
    if (!taskMetadata || !definition) {
        return null
    }
    return buildInstructorPresenterDataForDefinition(taskName, taskMetadata, definition, summaries, config, excluded)
}

// v0.17.0: split from buildInstructorPresenterData so tests can feed a
// definition directly (the options no registered task uses yet), like
// buildPairedContrastForDefinition and buildGroupComparisonForDefinition
export function buildInstructorPresenterDataForDefinition(
    taskName: string,
    taskMetadata: Pick<TaskDefinition, "distribution">,
    givenDefinition: PresenterTaskDefinition,
    summaries: Array<Record<string, unknown>>,
    config?: unknown,
    excluded: Array<Record<string, unknown>> = []
): InstructorPresenterData {
    // v0.21.0: the figures the session's settings choose (figuresFor)
    const definition = resolvePresenterDefinition(givenDefinition, config)
    const heroValues = summaries
        .map((summary) => taskMetadata.distribution.getValue(summary))
        .filter((value): value is number => value !== null)
    // the headline of the session's settings (digit span: by protocol)
    const headline = getTaskHeadline(taskMetadata, config)
    const hero: InstructorPresenterItem = {
        id: "hero",
        label: headline?.label ?? taskMetadata.distribution.label,
        labelKey: headline?.labelKey ?? taskMetadata.distribution.labelKey,
        value: definition.heroValue,
        // v0.17.0: a share of 0/100 values with its Wilson interval
        metric: definition.heroProportion
            ? buildProportionMetric(heroValues)
            : clampMetricToRange(buildPresenterMetric(heroValues), definition.heroValue)
    }
    const heroCount = hero.metric?.count ?? 0
    const reasons = definition.mainResultCounts
        ? countNotInMainReasons(definition, summaries.filter((summary) => taskMetadata.distribution.getValue(summary) === null), excluded)
        : undefined
    const mainResult = definition.mainResultCounts
        ? { mainResult: { finished: summaries.length, valid: heroCount, notInMain: Math.max(0, summaries.length - heroCount), ...(reasons ? { reasons } : {}), ...(reasons && definition.projectorHideZeroReasons ? { hideZeroReasons: true as const } : {}) } }
        : {}
    // the reason card over every received run (v0.16.3)
    const reasonCounts = definition.reasonCounts ? { reasonCounts: buildReasonCounts(definition.reasonCounts, [...summaries, ...excluded], heroCount) } : {}

    // the methods block over every run of the session (v0.16.4); Batch 11: a
    // block marked omitWhenEmpty is left out while no row and no warning holds
    const methodsSnapshot = definition.methods ? buildMethodsSnapshot(definition.methods, { counted: summaries, excluded }, config) : null
    const methods = methodsSnapshot && !(definition.methods?.omitWhenEmpty && methodsSnapshot.rows.length === 0 && methodsSnapshot.warnings.length === 0) ? { methods: methodsSnapshot } : {}

    if (summaries.length === 0) {
        // runs received, every one left out by the quality rule (interrupted,
        // repeated): the task's own text and the counts (v0.16.1); nothing
        // received at all stays the waiting state (null)
        if (definition.allExcludedKey && excluded.length > 0) {
            return { kind: "generic", copyKey: taskName, participantCount: 0, hero, plot: null, cards: [], emptyKey: definition.allExcludedKey, ...mainResult, ...reasonCounts, ...methods }
        }
        return null
    }

    const qualified = definition.qualifies ? summaries.filter(definition.qualifies) : summaries
    // one value: a single observation where the task marks it (v0.16.2):
    // the main figure shows that person's line, marked as such (no class
    // means), there is no profile, and the small-group line starts at two
    // values; class means and the profile from two people. v0.16.7: the
    // figure is one person's only when every series holds at most one
    // value; a series may rest on more people than the hero (DRM's hit and
    // false-alarm bars), and then the figure keeps its class-means title
    // and only the series of one value carry the marker
    const singleObservation = Boolean(definition.singleObservationNote && heroCount === 1)
    const builtPlot = definition.plot ? buildPlotSnapshot(definition.plot, qualified, summaries) : null
    const plot = builtPlot && singleObservation
        ? builtPlot.series.every((item) => (item.metric?.count ?? 0) <= 1)
            ? singleObservationPlot(builtPlot)
            : markSingleSeries(builtPlot)
        : builtPlot

    const cards = definition.cards.map((item) => buildItemMetric(item.everyone ? summaries : qualified, item))

    const hasPlotData = plot?.series.some((item) => item.metric !== null) ?? false
    const hasCardData = cards.some((item) => item.metric !== null)
    const smallGroupFrom = definition.smallGroupFromOne ? 0 : singleObservation || definition.singleObservationNote ? 1 : 0
    const smallGroup = Boolean(definition.smallGroupNote && heroCount > smallGroupFrom && heroCount < (definition.smallGroupLimit ?? SMALL_SAMPLE_LIMIT))
    const heroNote = definition.heroNote && hero.metric && definition.heroNote.when(hero.metric) ? definition.heroNote.key : null
    const profile = definition.profile && heroCount > 0 && !singleObservation ? buildProfileSnapshot(definition.profile, qualified) : null
    const itemOverview = definition.itemOverview ? buildItemOverviewSnapshot(definition.itemOverview, summaries) : null
    // v0.16.7: the two-column breakdown per item
    const itemBreakdown = definition.itemBreakdown ? buildItemBreakdownSnapshot(definition.itemBreakdown, summaries) : null
    // v0.16.5: the task's sentences and the class totals per category
    const annotations = definition.annotate ? definition.annotate({ heroCount, plot, summaries }) : []
    const levelCounts = definition.levelCounts ? buildLevelCountsSnapshot(definition.levelCounts, summaries, heroCount) : null
    const supplementary = definition.supplementary?.map((item) => {
        const rows = item.qualifies ? summaries.filter(item.qualifies) : summaries
        const figure = buildPlotSnapshot(item.plot, rows)
        const count = rows.filter((summary) => item.plot.series.some((series) => series.getValue(summary) !== null)).length
        // v0.16.9: the figure's own text while nobody is in it, a disclosure, a difference
        const keep = count > 0 || Boolean(item.emptyKey && item.keepEmpty?.(summaries))
        const differenceValues = item.difference ? rows.map((summary) => item.difference!.getValue(summary)).filter((value): value is number => typeof value === "number" && Number.isFinite(value)) : []
        // the persons with a value per group of series (the minimum per group of a device column)
        const groupCounts = item.plot.groups?.map((group) => {
            const members = item.plot.series.filter((series) => group.seriesIds.includes(series.id))
            return { id: group.id, count: rows.filter((summary) => members.some((series) => (!series.qualifies || series.qualifies(summary)) && series.getValue(summary) !== null)).length }
        })
        return {
            keep,
            snapshot: {
                id: item.id,
                title: item.title,
                ...(item.titleKey ? { titleKey: item.titleKey } : {}),
                ...(item.descriptionKey ? { descriptionKey: item.descriptionKey } : {}),
                count,
                plot: figure,
                ...(item.disclosure ? { disclosure: { ...item.disclosure } } : {}),
                ...(count === 0 && item.emptyKey ? { emptyKey: item.emptyKey } : {}),
                ...(item.difference ? { difference: { label: item.difference.label, ...(item.difference.labelKey ? { labelKey: item.difference.labelKey } : {}), value: item.difference.value, metric: clampMetricToRange(buildPresenterMetric(differenceValues), item.difference.value) } } : {}),
                ...(groupCounts ? { groupCounts } : {}),
                ...(item.legendKey ? { legendKey: item.legendKey } : {})
            } as PresenterSupplementaryPlot
        }
    }).filter((item) => item.keep).map((item) => item.snapshot)
    // v0.16.9: descriptive subgroups over the counted runs (the counts over all runs)
    const subgroups = definition.subgroups ? buildSubgroupsSnapshot(definition.subgroups, { counted: summaries, excluded }) : null
    // v0.17.0 (Lane G2): the per-item subgroup sets, likewise
    const subgroupSets = definition.subgroupSets && definition.subgroupSets.length > 0
        ? definition.subgroupSets.map((set) => buildSubgroupSetSnapshot(set, { counted: summaries, excluded }))
        : null
    // the hero values as dots (v0.16.3), capped like the other individual
    // values: above the cap an evenly spaced sample of the sorted values, so
    // the dots still show the whole distribution (not the first finishers)
    const dotValues = heroValues.filter((value) => Number.isFinite(value))
    const heroDots = definition.heroDots && heroValues.length > 0
        ? {
            heroDots: {
                values: evenlySpacedSample(dotValues, MAX_GROUP_VALUES),
                ...(dotValues.length > MAX_GROUP_VALUES ? { sampled: true as const } : {}),
                reference: definition.heroDots.reference,
                referenceLabel: definition.heroDots.referenceLabel,
                ...(definition.heroDots.referenceLabelKey ? { referenceLabelKey: definition.heroDots.referenceLabelKey } : {}),
                label: definition.heroDots.label,
                ...(definition.heroDots.labelKey ? { labelKey: definition.heroDots.labelKey } : {}),
                // v0.17.0: the horizontal strip and its axis
                ...heroDotsLayoutOf(definition.heroDots)
            }
        }
        : {}
    // v0.18.0 (Lane Q1): the paired-values scatters over the counted runs,
    // each kept while somebody has both values or the task keeps it empty
    const scatters = definition.scatters?.map((item) => buildScatterSnapshot(item, summaries)).filter((item): item is PresenterScatter => item !== null)
    // v0.18.0 (Lane Q2): the class data of the task's own panel
    const panelData = definition.panelData ? buildPanelData(definition.panelData, { counted: summaries, excluded }) : null
    // v0.17.0: the projector's companion figure, while it is in the snapshot;
    // v0.18.0 (Lane Q1): a further figure without a disclosure or a scatter
    const companionId = definition.projectorCompanion && (supplementary?.some((item) => item.id === definition.projectorCompanion && !item.disclosure) || scatters?.some((item) => item.id === definition.projectorCompanion))
        ? definition.projectorCompanion
        : null
    // the Batch 2 additions, only where the task asks for them
    const extras = {
        ...(smallGroup ? { smallGroup: true } : {}),
        ...(smallGroup && definition.smallGroupKey ? { smallGroupKey: definition.smallGroupKey } : {}),
        ...mainResult,
        ...reasonCounts,
        ...heroDots,
        ...(supplementary && supplementary.length > 0 ? { supplementary } : {}),
        ...(singleObservation ? { singleObservation: true } : {}),
        ...(heroNote ? { heroNoteKey: heroNote } : {}),
        ...(profile ? { profile } : {}),
        ...methods,
        ...(itemOverview && itemOverview.count > 0 ? { itemOverview } : {}),
        ...(annotations.length > 0 ? { annotations } : {}),
        ...(levelCounts ? { levelCounts } : {}),
        ...(definition.afterRevealNoteKey ? { afterRevealNoteKey: definition.afterRevealNoteKey } : {}),
        ...(itemBreakdown && itemBreakdown.count > 0 ? { itemBreakdown } : {}),
        ...(subgroups ? { subgroups } : {}),
        ...(subgroupSets ? { subgroupSets } : {}),
        ...(companionId ? { projectorCompanionId: companionId } : {}),
        // v0.21.0: only with a companion on screen
        ...(companionId && definition.projectorCompanionLayout === "beside" ? { projectorCompanionLayout: "beside" as const } : {}),
        ...(companionId && definition.projectorCompanionLayout === "beside" && definition.projectorCompanionNarrow === "alone" ? { projectorCompanionNarrow: "alone" as const } : {}),
        // v0.18.0 (Lane Q1, Q2): combined view only (withoutCombinedOnlyParts)
        ...(scatters && scatters.length > 0 ? { scatters } : {}),
        ...(panelData ? { panelData } : {})
    }
    const pairedMeasures = definition.pairedMeasures
        ? {
            pairedMeasures: {
                title: definition.pairedMeasures.title,
                ...(definition.pairedMeasures.titleKey ? { titleKey: definition.pairedMeasures.titleKey } : {}),
                measures: definition.pairedMeasures.measures.map((measure) => {
                    // v0.16.4: a measure over its own people
                    const people = measure.qualifies ? summaries.filter(measure.qualifies) : qualified
                    const values = people.map((summary) => measure.getValue(summary)).filter((value): value is number => typeof value === "number" && Number.isFinite(value))
                    return { id: measure.id, label: measure.label, ...(measure.labelKey ? { labelKey: measure.labelKey } : {}), value: measure.value, metric: clampMetricToRange(buildPresenterMetric(values), measure.value) }
                }),
                ...(definition.pairedMeasures.emphasis ? { emphasis: definition.pairedMeasures.emphasis } : {}),
                ...(definition.pairedMeasures.measures.some((measure) => measure.qualifies) ? { showCounts: true as const } : {}),
                ...(typeof definition.pairedMeasures.dotStep === "number" ? { dotStep: definition.pairedMeasures.dotStep } : {}),
                // v0.18.0 (Lane Q3): only when the task sets it
                ...(definition.pairedMeasures.followLayout === "stack" ? { followLayout: "stack" as const } : {})
            }
        }
        : {}

    // nobody with a hero value yet: the task's own text, nothing else (a
    // task with such a text shows it even when cards over everyone have values)
    // v0.16.5: a task can choose its empty text by the runs
    const emptyKey = definition.emptyKeyFor ? definition.emptyKeyFor(summaries) : definition.emptyKey
    // v0.16.9: a task with subgroups shows them (and every other figure)
    // also while nobody has a headline value (nobody reached the criterion);
    // v0.17.0 (Lane G2): subgroup sets likewise
    if (!hero.metric && (emptyKey || (!hasPlotData && !hasCardData && !subgroups && !subgroupSets))) {
        if (emptyKey) {
            return {
                kind: "generic",
                copyKey: taskName,
                participantCount: summaries.length,
                hero,
                plot: null,
                cards: [],
                emptyKey,
                ...extras
            }
        }
        return null
    }

    return {
        kind: "generic",
        copyKey: taskName,
        participantCount: summaries.length,
        hero,
        plot,
        cards,
        ...extras,
        ...pairedMeasures
    }
}
