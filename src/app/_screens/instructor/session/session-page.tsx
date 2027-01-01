"use client"

import { type ComponentType, type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"
import { BarChart3, BookOpen, Copy, Download, ExternalLink, Eye, FlaskConical, Link2, MonitorUp, RotateCcw, Settings2, Timer, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { InTestingIcon } from "@/components/ui/in-testing"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { FeedbackDialog } from "@/components/feedback/FeedbackDialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { QRCodeSvg } from "@/components/ui/qr-code-svg"
import { AppEyebrow, AppMetricCard, InfoDisclosure, MetaRow } from "@/components/ui/experience"
import { BenchmarkNote } from "@/components/presenter/BenchmarkNote"
import { ConditionsPlot, formatMetricNumber, formatMetricValue, getMetricUnit, translateMaybe } from "@/components/presenter/ConditionsPlot"
import { DemographicsCard } from "@/components/presenter/DemographicsCard"
import { DesignSection } from "@/components/presenter/DesignSection"
import { GroupComparisonSection } from "@/components/presenter/GroupComparison"
import { DeviceSplitView, DeviceViewToggle, type ResultsView } from "@/components/presenter/DeviceSplit"
import { TeachingNote } from "@/components/presenter/TeachingNote"
import { PairedLinesPlot } from "@/components/presenter/PairedLinesPlot"
import { DifferenceDotPlot, NotInMainReasonsLine, PairedMeasuresHeader } from "@/components/presenter/PairedMeasures"
import { PairScatter } from "@/components/presenter/PairScatter"
import { ProfilePlot } from "@/components/presenter/ProfilePlot"
import { HeroDotsCard } from "@/components/presenter/HeroDots"
import { ReasonCountsCard } from "@/components/presenter/ReasonCountsCard"
import { MethodsCard } from "@/components/presenter/MethodsCard"
import { SubgroupSetsPanel, SubgroupsPanel } from "@/components/presenter/Subgroups"
import { ItemOverviewCard } from "@/components/presenter/ItemOverview"
import { AnnotationLines } from "@/components/presenter/AnnotationLines"
import { LevelCountsTable } from "@/components/presenter/LevelCountsTable"
import { ItemBreakdownTable } from "@/components/presenter/ItemBreakdown"
import { formatLabelColon, formatLabelValue } from "@/components/presenter/labelText"
import { ACK_SERVER_FULL, ACK_TOO_MANY_OPEN_SESSIONS, INSTRUCTOR_TOKEN_HEADER } from "@/lib/apiContract"
import { forgetInstructorToken, instructorTokenRemovedByStorageEvent, readStoredInstructorToken, rememberInstructorSessionDetails, rememberInstructorToken } from "@/lib/client/instructorToken"
import { publicationStorageKey } from "@/lib/client/publicationRecords"
import { safeLocalStorage } from "@/lib/client/safeStorage"
import { COUNTRIES } from "@/lib/countries"
import type { DemographicsSummary } from "@/lib/demographics"
import { buildHistogramBins, buildIntegerHistogramBins, computeMedian, formatStepValue, stepHistogramOptions, type HistogramBin, type HistogramSteps } from "@/lib/histogram"
import { createDelayFormatter, type DelayFormatter } from "@/lib/delayDisplay"
import { getTaskDefinition, instructorNameForConfig, isExperimentalConfig } from "@/lib/tasks/taskMetadata"
import { teachingNoteText } from "@/lib/tasks/resultHint"
import { getAssignmentDesign, hasCondition, type AssignmentCounts } from "@/lib/assignment"
import type { DeviceClass } from "@/lib/deviceClass"
import { DEVICE_MIN_PER_GROUP, deviceColumnFigure, evaluateDeviceSplit, sharedDeviceExtents, type DeviceSplitExtents, type PlotExtent } from "@/lib/deviceSplit"
import { DD_HISTOGRAM_OPTIONS } from "@/lib/tasks/delayDiscountingLogic"
import { encodeLessonPreset } from "@/lib/presetLink"
import { shareLocale } from "@/lib/shareLinks"
import { participantPreviewPath } from "@/lib/tryPreview"
import { canOfferReveal, runsLeftOutByReveal } from "@/lib/session/revealPolicy"
import { cleanedFieldHandlers, typeArabicB } from "@/lib/composition"
import { displayTag } from "@/lib/locale"
import { cleanTypedCode } from "@/lib/session/typedCode"
import { ENDED_RETENTION_HOURS, sessionDeletionAtMs } from "@/lib/sessionLifetimes"
import { MIN_DEMOGRAPHICS_CELL, MIN_DEMOGRAPHICS_RESPONDENTS, MIN_PUBLISH_PARTICIPANTS, publishableParticipantCount } from "@/lib/publishPolicy"
import { hasTrialFile } from "@/lib/tasks/trialFiles"
import { ANALYTICS_EVENTS, taskData, track } from "@/lib/analytics"
import { useRouter } from "@/lib/i18nNavigation"
import { getLocalizedTaskCatalogEntry, getLocalizedHeadline } from "@/lib/tasks/catalog"
import { getTaskDurationLabel } from "@/lib/tasks/taskDuration"
import { storedSessionConfig } from "@/lib/tasks/storedSessionConfig"
import { formatDurationLabel } from "@/lib/tasks/durationText"
import { formatPresenterHistogramBin, formatPresenterHistogramValue, formatPresenterNumber, getPresenterDefinition, localisePresenterNumberText, presenterUnitSuffix, deriveMainResultCounts, hasPresenterInterval, mainResultFinished, presenterPlotGroupCounts, type GroupComparisonData, type InstructorPresenterData, type InstructorPresenterSnapshot, type PairedContrastData, type PresenterScatter, type PresenterValueSpec } from "@/lib/tasks/instructorPresenter"
import { dzMagnitude, formatPValue } from "@/lib/pairedStats"
import type { TaskEffectBenchmark } from "@/lib/tasks/taskMetadata"
import type { MaterialLanguageCount } from "@/lib/tasks/material/sessionLanguage"
import { MaterialLanguageLine } from "@/components/instructor/MaterialLanguageLine"
import { SessionMaterialLanguageProvider } from "@/components/tasks/SessionMaterialLanguage"
import { getTask, type TaskNode } from "@/lib/tasks/registry"
import { getTaskIcon } from "@/lib/tasks/taskIcons"
import { TaskIconGlyph } from "@/components/ui/task-icon-glyph"
import { generateUuid } from "@/lib/uid"
import { cn } from "@/lib/utils"
import { TutorialInlineLink } from "@/components/teach/TutorialInlineLink"

import { NewsCard } from "@/components/news/NewsCard"
import { SupportCard } from "@/components/support/SupportCard"
import { ProjectorView } from "./projector-view"

type LiveStatus = "created" | "running" | "ended" | "locked"
type RevealStage = "hidden" | "aggregate"
type SessionAction = "start" | "end" | "lock" | "unlock" | "reset" | "clone" | "purge" | "simulate"
type PendingAction = SessionAction | "reveal" | "publish" | "unpublish" | "autoPublishOff" | "exportCsv" | "exportTrialCsv" | "linkSuccessor" | null
type PublishNote = "published" | "updated" | "unpublished" | "nothing" | "tooFew" | "outdated" | "variantNotRanked" | "notRanked" | "designNotRanked" | "taskNotRanked" | "unavailable" | "error" | null

interface PublicationRecord {
    publicationId: string
    manageToken: string
    country: string
    institution: string
    sessionLabel?: string
    // COIL pairing state, kept locally so the code survives a page reload
    // (the server would answer "already_linked" on a second create)
    coilLinkCode?: string
    coilCompare?: { a: string; b: string }
    // v0.24.0: for the list of this browser's publications on the rankings page
    taskName?: string
    publishedAtIso?: string
}

interface LiveMeta {
    sessionCode: string
    taskName: string
    taskVersion: string
    config: Record<string, unknown>
    createdAtIso: string
    status: LiveStatus
    revealStage: RevealStage
    allowJoin: boolean
    collectDemographics?: boolean
    // the task was "experimental" when the session was created
    experimental?: boolean
    startedAtIso?: string
    endedAtIso?: string
    // the first reveal after Start: a closing task's collection ended there
    revealedAtIso?: string
    feedbackUrl?: string
    // v0.25 (decision 5): the material language of every run; absent: each device's own
    materialLanguage?: string
    // only with the instructor token; a read without it carries only
    // hasCompletionLink
    completionUrl?: string
    hasCompletionLink?: boolean
    successorCode?: string
    // rehearsal: simulated test data — watermarked, publishing blocked
    isTest?: boolean
}

interface DiagnosticsSnapshot {
    highSuspectCount: number
    highTimeoutCount: number
    lowPrecisionCount: number
    highFocusLostCount: number
    medianViewportWidth: number
}

interface DistributionSnapshot {
    label: string
    values: number[]
    // usable values before the server's cap of 200
    valueCount?: number
}

// the session's counts behind the main-result line (v0.16.0)
interface SessionCounts {
    started: number
    finished: number
    afterReveal: number
}

// one device group of the view by device (v0.15.0): the class results
// computed over that group's summaries
interface DeviceGroupLive {
    count: number
    aggregate: Record<string, unknown> | null
    distribution: DistributionSnapshot | null
    presenter: InstructorPresenterData
    paired?: PairedContrastData | null
    groups: GroupComparisonData | null
}

interface LiveData {
    meta: LiveMeta
    startedCount?: number
    joinedCount?: number
    excludedCount?: number
    // a task whose reveal closes the data collection: summaries that arrived
    // after the reveal, outside the class results (v0.16.0); v0.16.7: also
    // the excluded ones and the repeats, which afterRevealRepeatCount counts
    afterRevealCount?: number
    afterRevealRepeatCount?: number
    // rehearsal test lane: dry runs received (outside all class results)
    testSummaryCount?: number
    // repeated runs kept apart from a device's earlier run (v0.16.1): never
    // in the class results, counted in the main-result line as runs
    repeatRunCount?: number
    participantCount: number
    aggregate: Record<string, unknown> | null
    distribution: DistributionSnapshot | null
    presenter: InstructorPresenterData
    paired?: PairedContrastData | null
    // a between-subjects session: the groups with their counts and
    // comparison (v0.14.0); only with the instructor token
    groups?: GroupComparisonData | null
    // a counterbalance-only design: the levels handed out and the blocks
    // (v0.16.1); only with the instructor token
    assignmentCounts?: AssignmentCounts | null
    // the same results per device class (v0.15.0); only with the instructor token
    devices?: {
        // quality-filtered summaries per class (the view by device)
        counts: Record<DeviceClass, number>
        // every received summary per class (the diagnostics panel)
        allCounts: Record<DeviceClass, number>
        laptop: DeviceGroupLive
        phone: DeviceGroupLive
    } | null
    diagnostics: DiagnosticsSnapshot | null
    demographics: DemographicsSummary | null
    // v0.25: the received runs per material language (a task with
    // language-dependent material; null otherwise and without the token)
    materialLanguages?: MaterialLanguageCount[] | null
    // set by the server when this device sent no valid instructor token:
    // the payload then carries session state and counters, no class results
    restricted?: boolean
    // v0.24.0 (REL-M1): false when the running app no longer accepts the
    // session's task version (created before an update): every summary
    // would be refused
    taskVersionAccepted?: boolean
    // v0.34.0: the option "Publish the class result anonymously" of this
    // session with its manage token; only with the instructor token, null
    // for a session created without the option
    autoPublication?: {
        manageToken: string
        enabled: boolean
        outcome?: "published" | "held" | "too_few" | "not_listed" | "unavailable"
        publicationId?: string
    } | null
}

// histogram math lives in @/lib/histogram, shared with the student
// "you vs the class" card so both surfaces bin identically; every label
// comes from the caller in the page's notation (v0.21.3: no English fallback)
function buildHistogram(values: number[], options: { integer?: { group?: number; min?: number; max?: number }; formatBin: (bin: HistogramBin) => string }) {
    const histogramBins = options.integer ? buildIntegerHistogramBins(values, options.integer) : buildHistogramBins(values, 10)
    const peak = Math.max(...histogramBins.map((bin) => bin.count), 1)

    return histogramBins.map((bin) => ({
        label: options.formatBin(bin),
        count: bin.count,
        proportion: bin.count / peak
    }))
}

function DistributionCard({
    distribution,
    label,
    benchmark,
    delayFormatter,
    steps
}: {
    distribution: DistributionSnapshot
    label: string
    benchmark?: TaskEffectBenchmark
    // delay discounting: values are steps of the delay scale, shown as time
    delayFormatter?: DelayFormatter | null
    // v0.16.7: a headline of steps (DRM): one row per step
    steps?: HistogramSteps
}) {
    const t = useTranslations("pages.instructorSession.results.distribution")
    const locale = useLocale()
    const values = distribution.values.filter((value) => Number.isFinite(value))
    // delay discounting: rows of whole outcomes over the whole scale, labelled by their two delays
    const histogram = buildHistogram(values, steps
        ? { integer: stepHistogramOptions(steps), formatBin: (bin) => localisePresenterNumberText(formatStepValue(bin.start, steps.signed), locale) }
        : delayFormatter ? { integer: DD_HISTOGRAM_OPTIONS, formatBin: (bin) => delayFormatter.outcomes(bin.start, bin.end - 1) } : { formatBin: (bin) => formatPresenterHistogramBin(bin, locale) })
    const median = computeMedian(values)
    const formatValue = steps ? (value: number) => localisePresenterNumberText(formatStepValue(value, steps.signed), locale) : delayFormatter ? delayFormatter.plain : (value: number) => formatPresenterHistogramValue(value, locale)

    if (values.length === 0) {
        return (
            <div className="rounded-2xl border border-border/80 bg-card p-5">
                <p className="text-sm text-muted-foreground">{t("notEnoughData")}</p>
            </div>
        )
    }

    return (
        <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">{label}</h3>
                    <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
                </div>
                <div className="rounded-2xl border border-primary/15 bg-primary/5 px-3 py-2 text-end">
                    <div className="text-xs font-medium text-primary">{t("median")}</div>
                    <div className="text-xl font-semibold text-primary">{median === null ? t("na") : formatValue(median)}</div>
                </div>
            </div>

            <div className="space-y-3">
                {histogram.map((bin, index) => (
                    <div key={index} className="keep-ltr grid grid-cols-[112px_minmax(0,1fr)_36px] items-center gap-3 text-sm">
                        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{bin.label}</span>
                        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(bin.proportion * 100, 4)}%` }} />
                        </div>
                        <span className="text-end font-medium text-foreground">{bin.count}</span>
                    </div>
                ))}
            </div>

            {benchmark && (
                <BenchmarkNote benchmark={benchmark} value={median} metricLabel={label} audience="class" />
            )}
        </div>
    )
}

function ResultsFallback({
    aggregate,
    distribution,
    distributionLabel,
    benchmark,
    TaskSummaryView
}: {
    aggregate: Record<string, unknown>
    distribution: DistributionSnapshot | null
    distributionLabel: string
    benchmark?: TaskEffectBenchmark
    TaskSummaryView: ComponentType<{ summary: Record<string, unknown> }> | undefined
}) {
    const t = useTranslations("pages.instructorSession.results.presenter")

    return (
        <div className="space-y-5">
            {/* no padded box around the tiles (SummaryGrid); the plain div keeps
                space-y working around the German display: contents wrapper */}
            <div>
                {TaskSummaryView ? (
                    <TaskSummaryView summary={aggregate} />
                ) : (
                    <pre className="overflow-x-auto rounded-xl bg-muted/20 p-4 text-xs">{JSON.stringify(aggregate, null, 2)}</pre>
                )}
            </div>

            {distribution ? (
                <InfoDisclosure title={t("distributionTitle")}>
                    <div className="space-y-4">
                        <p>{t("distributionDescription")}</p>
                        <DistributionCard distribution={distribution} label={distributionLabel} benchmark={benchmark} />
                    </div>
                </InfoDisclosure>
            ) : (
                <div className="rounded-2xl border border-border/80 bg-card p-5 text-sm text-muted-foreground">
                    {t("noDistribution")}
                </div>
            )}
        </div>
    )
}

// v0.18.0 (Lane Q2): a task's panel as the dashboard shows it (ProjectorPanel.dashboard)
type DashboardTaskPanel = NonNullable<TaskNode["ProjectorPanel"]>

function GenericPresenterSection({
    presenter,
    distribution,
    distributionLabel,
    benchmark,
    paired,
    valueFormat,
    experimental,
    teachingNote,
    discussionQuestions,
    compact,
    minCount,
    sharedExtent,
    sharedSupplementaryExtents,
    sessionCounts,
    showIndividuals = false,
    revealed = false,
    steps,
    taskPanel = null
}: {
    presenter: NonNullable<InstructorPresenterData>
    distribution: DistributionSnapshot | null
    distributionLabel: string
    benchmark?: TaskEffectBenchmark
    paired?: PairedContrastData | null
    valueFormat?: "delayStage"
    // v0.16.7: a headline of steps (DRM): the distribution has one row per step
    steps?: HistogramSteps
    experimental?: boolean
    // instructors only: shown under the graph here, never on the projector
    teachingNote?: string
    discussionQuestions?: string[]
    // one device group of the view by device (v0.15.0): hero, figure and
    // cards only; the teaching note, the distribution and the paired
    // statistics stay with the combined view
    compact?: boolean
    // a card with fewer values shows an explained empty state instead
    minCount?: number
    // the view by device: the bounds of the other device's figure, so both
    // columns use the same axis
    sharedExtent?: PlotExtent | null
    // v0.18.13: the same for every further figure, by figure id (a further
    // figure may use another unit than the main figure)
    sharedSupplementaryExtents?: Record<string, PlotExtent>
    // the session's counts for the main-result line (v0.16.0): devices that
    // began the task, summaries received, and those after a closing reveal
    sessionCounts?: SessionCounts
    // v0.16.2: every person's pair as faint lines in the main figure (the
    // dashboard's switch; the projector follows it)
    showIndividuals?: boolean
    // v0.16.4: the session's results are revealed (the item overview waits for it)
    revealed?: boolean
    // v0.18.0 (Lane Q2): the task's panel that is also shown on the
    // dashboard (ProjectorPanel.dashboard), passed only for the combined view
    taskPanel?: DashboardTaskPanel | null
}) {
    const t = useTranslations("pages.instructorSession.results.presenter")
    const tDevices = useTranslations("pages.instructorSession.devices")
    const tExperimental = useTranslations("common.experimental")
    const translate = useTranslations()
    const locale = useLocale()
    const cards = presenter.cards.filter((item) => item.metric)
    const heroTitle = translateMaybe(translate, presenter.hero.labelKey, presenter.hero.label)
    const heroMetric = presenter.hero.metric
    // delay discounting: the hero and the distribution are steps of the delay
    // scale and read as spans of time
    const delayFormatter = valueFormat === "delayStage" ? createDelayFormatter(translate) : null
    const heroUnit = delayFormatter ? "" : getMetricUnit(presenter.hero.value, translate)
    // started, finished, valid and not in the main result, each counted once;
    // with a reason card "finished" is the runs with all planned trials
    const mainCounts = presenter.mainResult && !compact
        ? deriveMainResultCounts({
            started: sessionCounts?.started ?? presenter.mainResult.finished,
            finished: mainResultFinished(presenter, sessionCounts?.finished ?? presenter.mainResult.finished, sessionCounts?.afterReveal ?? 0),
            valid: presenter.mainResult.valid,
            afterReveal: sessionCounts?.afterReveal ?? 0
        })
        : null
    const mainResultLine = mainCounts
        ? (
            <div className="space-y-1">
                <p className="text-sm text-muted-foreground tabular-nums" data-presenter-main-result="">
                    {t("mainResultLine", { ...mainCounts })}
                    {mainCounts.afterReveal > 0 && <span className="whitespace-nowrap" data-presenter-after-reveal=""> · {t("mainResultAfterReveal", { count: mainCounts.afterReveal })}</span>}
                </p>
                {/* the task's reasons for the finished runs outside the main result (v0.16.1) */}
                {presenter.mainResult?.reasons && <NotInMainReasonsLine reasons={presenter.mainResult.reasons} />}
            </div>
        )
        : null
    // v0.21.0: a device column applies the minimum to every group of the main
    // figure too (serial position with the filler task for half of the
    // class: the two groups' curves): a group with one to four persons
    // leaves the figure and is named with its count (deviceColumnFigure)
    const mainGroupCounts = minCount !== undefined ? presenterPlotGroupCounts(presenter.plot) : null
    const mainColumn = minCount !== undefined && presenter.plot && mainGroupCounts
        ? deviceColumnFigure({ count: heroMetric?.count ?? 0, plot: presenter.plot, groupCounts: mainGroupCounts }, minCount)
        : null
    const mainGroupTooFewLines = mainColumn && mainColumn.hiddenGroups.length > 0
        ? mainColumn.hiddenGroups.map((group) => (
            <p key={group.id} className="text-sm text-muted-foreground" data-presenter-main-group-too-few-line={group.id}>
                {tDevices("tooFewGroup", { group: translateMaybe(translate, group.labelKey, group.label), min: minCount ?? 0, count: group.count })}
            </p>
        ))
        : null
    // further figures over another set of runs, each with its own n (v0.16.1);
    // v0.16.9: a figure's own text while nobody is in it, the class mean of
    // a personal difference under it, and figures of one disclosure together
    const supplementaryFigure = (item: NonNullable<typeof presenter.supplementary>[number]) => {
        // a device column (v0.16.9): the minimum for the figure and, in a
        // figure with groups of series, for every group (deviceColumnFigure)
        const column = minCount !== undefined ? deviceColumnFigure(item, minCount) : null
        const tooFew = column?.tooFew === true
        // a group under the minimum: its explained line, never a figure of one to four persons
        const groupTooFewLines = column && column.hiddenGroups.length > 0
            ? column.hiddenGroups.map((group) => (
                <p key={group.id} className="text-sm text-muted-foreground" data-presenter-supplementary-group-too-few={group.id}>
                    {tDevices("tooFewGroup", { group: translateMaybe(translate, group.labelKey, group.label), min: minCount ?? 0, count: group.count })}
                </p>
            ))
            : null
        return (
            <div key={item.id} className="space-y-2" data-presenter-supplementary={item.id}>
                {tooFew ? (
                    // a figure of too few persons shows the explained empty state
                    <div className="rounded-3xl border border-dashed border-border/80 bg-muted/15 p-5" data-presenter-supplementary-too-few={item.id}>
                        <div className="text-base font-semibold tracking-tight text-foreground">{translateMaybe(translate, item.titleKey, item.title)}</div>
                        {groupTooFewLines ? <div className="mt-2 space-y-1">{groupTooFewLines}</div> : (
                            <>
                                <p className="mt-2 text-sm text-muted-foreground">{tDevices("tooFew", { min: minCount ?? 0 })}</p>
                                <p className="mt-1 text-xs tabular-nums text-muted-foreground">{tDevices("tooFewDetail", { count: item.count })}</p>
                            </>
                        )}
                    </div>
                ) : item.count === 0 && item.emptyKey ? (
                    <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm" data-presenter-supplementary-empty={item.id}>
                        <div className="text-lg font-semibold tracking-tight text-foreground">{translateMaybe(translate, item.titleKey, item.title)}</div>
                        <p className="mt-2 text-sm leading-relaxed text-foreground/80">{translateMaybe(translate, item.emptyKey, t("noMetric"))}</p>
                    </div>
                ) : (
                    <ConditionsPlot
                        plot={column?.plot ?? item.plot}
                        title={translateMaybe(translate, item.titleKey, item.title)}
                        description={item.descriptionKey && translate.has(item.descriptionKey as never)
                            ? translate(item.descriptionKey as never, { count: item.count } as never)
                            : t("supplementaryDescription", { count: item.count })}
                        sharedExtent={sharedSupplementaryExtents?.[item.id] ?? null}
                        // v0.17.0: a further figure with individual lines draws them too
                        showIndividuals={showIndividuals}
                    />
                )}
                {!tooFew && groupTooFewLines && <div className="space-y-1 px-2">{groupTooFewLines}</div>}
                {/* the series' full names (v0.16.9) */}
                {!tooFew && item.legendKey && item.count > 0 && (
                    <p className="px-2 text-sm text-foreground/80" data-presenter-supplementary-legend={item.id}>{translateMaybe(translate, item.legendKey, "")}</p>
                )}
                {item.difference && item.difference.metric && item.count > 0 && !tooFew && (
                    <p className="px-2 text-sm text-foreground/80" data-presenter-supplementary-difference={item.id}>
                        {formatLabelColon(translate, translateMaybe(translate, item.difference.labelKey, item.difference.label))} <span className="font-semibold tabular-nums">{formatMetricValue(item.difference.metric.mean, item.difference.value, translate, locale)}</span>
                        {" "}
                        <span className="text-muted-foreground">
                            {hasPresenterInterval(item.difference.metric)
                                ? t("metricDetail", {
                                    count: item.difference.metric.count,
                                    low: formatMetricNumber(item.difference.metric.ciLow, item.difference.value, locale),
                                    high: formatMetricNumber(item.difference.metric.ciHigh, item.difference.value, locale),
                                    unitSuffix: presenterUnitSuffix(getMetricUnit(item.difference.value, translate))
                                })
                                : t("metricDetailNoInterval", { count: item.difference.metric.count })}
                        </span>
                    </p>
                )}
            </div>
        )
    }
    // v0.18.0 (Lane Q1): the scatters of the combined view (a device group
    // carries none), after the further figures; a scatter with a disclosure
    // joins the further figures' disclosure of the same id (after its
    // figures) or gets its own
    const scatters = !compact ? presenter.scatters ?? [] : []
    const scatterFigure = (scatter: PresenterScatter) => <PairScatter key={`scatter-${scatter.id}`} scatter={scatter} variant="dashboard" />
    const disclosureIds = [...new Set((presenter.supplementary ?? []).flatMap((item) => (item.disclosure ? [item.disclosure.id] : [])))]
    const scatterOnlyDisclosureIds = [...new Set(scatters.flatMap((item) => (item.disclosure && !disclosureIds.includes(item.disclosure.id) ? [item.disclosure.id] : [])))]
    const supplementaryPlots = presenter.supplementary || scatters.length > 0
        ? [
            ...(presenter.supplementary ?? []).filter((item) => !item.disclosure).map(supplementaryFigure),
            ...disclosureIds.map((id) => {
                const items = presenter.supplementary!.filter((item) => item.disclosure?.id === id)
                const disclosure = items[0].disclosure!
                const joined = scatters.filter((item) => item.disclosure?.id === id)
                return (
                    <div key={`disclosure-${id}`} data-presenter-supplementary-disclosure={id}>
                        <InfoDisclosure title={translateMaybe(translate, disclosure.titleKey, disclosure.title)}>
                            <div className="space-y-4">{items.map(supplementaryFigure)}{joined.map(scatterFigure)}</div>
                        </InfoDisclosure>
                    </div>
                )
            }),
            ...scatters.filter((item) => !item.disclosure).map(scatterFigure),
            ...scatterOnlyDisclosureIds.map((id) => {
                const items = scatters.filter((item) => item.disclosure?.id === id)
                const disclosure = items[0].disclosure!
                return (
                    <div key={`disclosure-${id}`} data-presenter-supplementary-disclosure={id}>
                        <InfoDisclosure title={translateMaybe(translate, disclosure.titleKey, disclosure.title)}>
                            <div className="space-y-4">{items.map(scatterFigure)}</div>
                        </InfoDisclosure>
                    </div>
                )
            })
        ]
        : undefined
    // v0.18.0 (Lane Q2): the task's panel with the class data (a task whose
    // panel is marked for the dashboard), combined view, after the reveal
    const taskPanelDisclosure = !compact && revealed && taskPanel ? (
        <div data-presenter-task-panel="">
            <InfoDisclosure title={translateMaybe(translate, taskPanel.labelKey, taskPanel.label)}>
                <taskPanel.Component data={presenter.panelData} variant="dashboard" />
            </InfoDisclosure>
        </div>
    ) : null

    // every received run once, and every reason a run has no value (v0.16.3)
    const reasonCard = !compact && presenter.reasonCounts
        ? <ReasonCountsCard data={presenter.reasonCounts} started={sessionCounts?.started} />
        : null
    // the methods block (v0.16.4, dashboard only)
    const methodsCard = !compact && presenter.methods ? <MethodsCard methods={presenter.methods} /> : null
    // class totals per category of the figure (v0.16.5), also in each device group
    const levelCountsTable = presenter.levelCounts ? <LevelCountsTable counts={presenter.levelCounts} variant={compact ? "compact" : "dashboard"} /> : null
    // the two-column breakdown per item (v0.16.7), also in each device group
    const itemBreakdownTable = presenter.itemBreakdown ? <ItemBreakdownTable breakdown={presenter.itemBreakdown} variant={compact ? "compact" : "dashboard"} /> : null

    // nobody with a value yet: the task's own text and nothing else (v0.16.0);
    // a figure over another set of runs with its own n may follow (v0.16.1)
    if (presenter.emptyKey && !heroMetric) {
        return (
            <div className="space-y-3" data-presenter-empty="">
                <div className={cn("rounded-2xl border border-dashed border-border/80 bg-muted/15 text-sm leading-relaxed text-foreground/80", compact ? "p-4" : "p-6")}>
                    {translateMaybe(translate, presenter.emptyKey, t("noMetric"))}
                </div>
                {mainResultLine}
                {levelCountsTable}
                {reasonCard}
                {methodsCard}
                {supplementaryPlots}
                {taskPanelDisclosure}
            </div>
        )
    }

    return (
        <div className="space-y-5">
            {/* descriptive subgroups (v0.16.9) take the hero box's place;
                v0.17.0 (Lane G2): per-item subgroup sets likewise, as a grid */}
            {presenter.subgroups || (presenter.subgroupSets && presenter.subgroupSets.length > 0) ? (
                <>
                    {presenter.subgroups && <SubgroupsPanel subgroups={presenter.subgroups} compact={compact} minCount={minCount} experimental={experimental} />}
                    {presenter.subgroupSets && presenter.subgroupSets.length > 0 && <SubgroupSetsPanel sets={presenter.subgroupSets} compact={compact} minCount={minCount} experimental={experimental && !presenter.subgroups} />}
                </>
            ) : (
            <div className={cn("rounded-[28px] border border-primary/20 bg-primary/[0.06] shadow-sm", compact ? "p-5" : "p-6")}>
                <div className="space-y-2">
                    {!compact && <AppEyebrow label={t("heroEyebrow")} />}
                    <div className="text-lg font-semibold tracking-tight text-foreground">
                        {presenter.pairedMeasures ? translateMaybe(translate, presenter.pairedMeasures.titleKey, presenter.pairedMeasures.title) : heroTitle}
                    </div>
                    <p className="max-w-3xl text-sm leading-relaxed text-foreground/70">
                        {/* the number of values in the hero mean: summaries with an
                            empty condition carry no value and are left out */}
                        {t(presenter.mainResult ? "heroDescriptionValid" : "heroDescription", { count: heroMetric ? heroMetric.count : 0 })}
                    </p>
                    {experimental && !compact && (
                        <p className="max-w-3xl text-sm font-medium text-amber-900">{tExperimental("resultNote")}</p>
                    )}
                </div>

                {presenter.pairedMeasures ? (
                    <div className="mt-6">
                        <PairedMeasuresHeader data={presenter.pairedMeasures} variant={compact ? "compact" : "dashboard"} />
                    </div>
                ) : (
                <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    {/* break-words (accessibility finding 14): a number wider than its card (a phone
                        with the reader's own text spacing) goes onto a second line, the page stays
                        as wide as the window */}
                    <div className={cn("break-words font-black tracking-tight text-primary", compact ? "text-4xl" : "text-5xl sm:text-6xl")}>
                        {heroMetric
                            ? delayFormatter ? delayFormatter.approx(heroMetric.mean) : formatMetricValue(heroMetric.mean, presenter.hero.value, translate, locale)
                            : t("noMetric")}
                    </div>
                    <div className="text-sm font-medium text-foreground/75">
                        {heroMetric
                            ? presenter.singleObservation
                                // one value (v0.16.2): marked as such, no interval, no class mean
                                ? <span className="font-semibold text-amber-900" data-presenter-single-observation="">{t("singleObservation")}</span>
                                : hasPresenterInterval(heroMetric)
                                ? t("heroConfidence", {
                                    low: delayFormatter ? delayFormatter.plain(heroMetric.ciLow) : formatMetricNumber(heroMetric.ciLow, presenter.hero.value, locale),
                                    high: delayFormatter ? delayFormatter.plain(heroMetric.ciHigh) : formatMetricNumber(heroMetric.ciHigh, presenter.hero.value, locale),
                                    unitSuffix: presenterUnitSuffix(heroUnit)
                                })
                                : t("heroNoInterval", { count: heroMetric.count })
                            : t("noMetric")}
                    </div>
                </div>
                )}
                {presenter.smallGroup && (
                    <p className="mt-3 text-sm font-medium text-amber-900" data-presenter-small-group="">{translateMaybe(translate, presenter.smallGroupKey, t("smallGroupNote"))}</p>
                )}
                {/* the task's conditional sentence under the hero (v0.16.2) */}
                {presenter.heroNoteKey && (
                    <p className="mt-3 text-sm font-medium text-foreground/80" data-presenter-hero-note="">{translateMaybe(translate, presenter.heroNoteKey, "")}</p>
                )}
                {/* the task's sentences for this snapshot (v0.16.5) */}
                <AnnotationLines annotations={presenter.annotations} className="mt-3" />
            </div>
            )}

            {mainResultLine}

            {/* every valid hero value as a dot with the reference line (v0.16.3) */}
            {presenter.heroDots && <HeroDotsCard dots={presenter.heroDots} value={presenter.hero.value} metric={heroMetric} />}

            {presenter.plot && (mainColumn?.tooFew ? (
                // v0.21.0: a device column where no group of the main figure
                // reaches the minimum: the groups' lines, never a figure of one to four persons
                <div className="rounded-3xl border border-dashed border-border/80 bg-muted/15 p-5" data-presenter-main-too-few="">
                    <div className="text-base font-semibold tracking-tight text-foreground">{presenter.plot.title ? translateMaybe(translate, presenter.plot.titleKey, presenter.plot.title) : t("plotTitle")}</div>
                    <div className="mt-2 space-y-1">{mainGroupTooFewLines}</div>
                </div>
            ) : (
                <>
                    <ConditionsPlot
                        plot={mainColumn?.plot ?? presenter.plot}
                        sharedExtent={sharedExtent}
                        showIndividuals={showIndividuals}
                        fittedLine={getPresenterDefinition(presenter.copyKey)?.plot?.fittedLine ?? null}
                        description={showIndividuals && presenter.plot.individuals
                            ? t("individualsDescription", { count: presenter.plot.individuals.length })
                            // v0.21.0: the task's own line under a main figure chosen by the settings
                            : presenter.plot.descriptionKey ? translateMaybe(translate, presenter.plot.descriptionKey, "") || undefined : undefined}
                    />
                    {mainGroupTooFewLines && <div className="space-y-1 px-2" data-presenter-main-group-too-few="">{mainGroupTooFewLines}</div>}
                </>
            ))}

            {levelCountsTable}

            {itemBreakdownTable}

            {/* a profile over fixed bins with its data table (v0.16.2, dashboard only) */}
            {!compact && presenter.profile && <ProfilePlot profile={presenter.profile} />}

            {supplementaryPlots}

            {/* every person's two differences, without names (dashboard only, v0.16.1) */}
            {!compact && presenter.pairedMeasures && paired?.differences && paired.differences.values.length > 0 && (
                <DifferenceDotPlot measures={paired.differences.measures} values={paired.differences.values} value={presenter.pairedMeasures.measures[0]?.value ?? presenter.hero.value} step={presenter.pairedMeasures.dotStep} />
            )}

            {reasonCard}

            {methodsCard}

            {/* the overview per item (v0.16.4): dashboard only, after the reveal */}
            {!compact && revealed && presenter.itemOverview && <ItemOverviewCard overview={presenter.itemOverview} />}

            {taskPanelDisclosure}

            {!compact && <TeachingNote teachingNote={teachingNote} discussionQuestions={discussionQuestions} afterRevealNote={revealed && presenter.afterRevealNoteKey ? translateMaybe(translate, presenter.afterRevealNoteKey, "") : undefined} />}

            {cards.length > 0 && (
                <div className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-4 xl:grid-cols-3"}>
                    {cards.map((item) => (
                        <AppMetricCard
                            key={item.id}
                            label={translateMaybe(translate, item.labelKey, item.label)}
                            value={item.metric
                                ? minCount !== undefined && item.metric.count < minCount
                                    ? tDevices("tooFew", { min: minCount })
                                    : formatMetricValue(item.metric.mean, item.value, translate, locale)
                                : t("noMetric")}
                            detail={item.metric && minCount !== undefined && item.metric.count < minCount
                                ? tDevices("tooFewDetail", { count: item.metric.count })
                                : item.metric
                                ? hasPresenterInterval(item.metric)
                                    ? t("metricDetail", {
                                        count: item.metric.count,
                                        low: formatMetricNumber(item.metric.ciLow, item.value, locale),
                                        high: formatMetricNumber(item.metric.ciHigh, item.value, locale),
                                        unitSuffix: presenterUnitSuffix(getMetricUnit(item.value, translate))
                                    })
                                    : t("metricDetailNoInterval", { count: item.metric.count })
                                : t("noMetric")}
                        />
                    ))}
                </div>
            )}

            {compact ? null : distribution ? (
                <InfoDisclosure title={t("distributionTitle")}>
                    <div className="space-y-4">
                        <p>{t("distributionDescription")}</p>
                        <DistributionCard distribution={distribution} label={distributionLabel} benchmark={benchmark} delayFormatter={delayFormatter} steps={steps} />
                    </div>
                </InfoDisclosure>
            ) : (
                <div className="rounded-2xl border border-border/80 bg-card p-5 text-sm text-muted-foreground">
                    {t("noDistribution")}
                </div>
            )}

            {!compact && paired && <PairedStatsPanel paired={paired} />}
        </div>
    )
}

// v0.17.0 (Lane G1): the presenter's own additions of a between-subjects
// task, where the task defines them, under its group comparison (the
// generic presenter view is not shown for such a task): the task's text
// while nobody has a headline value, the small-group line, the task's
// sentences, the class totals per category and (dashboard only) the
// methods block. A task without any of them gets nothing, as before
function hasGroupPresenterExtras(presenter: InstructorPresenterSnapshot, compact: boolean): boolean {
    return Boolean((presenter.emptyKey && !presenter.hero.metric) || presenter.smallGroup || (presenter.annotations && presenter.annotations.length > 0) || presenter.levelCounts || (!compact && presenter.methods))
}

function GroupPresenterExtras({ presenter, compact }: { presenter: InstructorPresenterSnapshot; compact: boolean }) {
    const translate = useTranslations()
    const t = useTranslations("pages.instructorSession.results.presenter")
    return (
        <>
            {presenter.emptyKey && !presenter.hero.metric && (
                <div className={cn("rounded-2xl border border-dashed border-border/80 bg-muted/15 text-sm leading-relaxed text-foreground/80", compact ? "p-4" : "p-6")} data-presenter-empty="">
                    {translateMaybe(translate, presenter.emptyKey, t("noMetric"))}
                </div>
            )}
            {presenter.smallGroup && (
                <p className="text-sm font-medium text-amber-900" data-presenter-small-group="">{translateMaybe(translate, presenter.smallGroupKey, t("smallGroupNote"))}</p>
            )}
            <AnnotationLines annotations={presenter.annotations} />
            {presenter.levelCounts && <LevelCountsTable counts={presenter.levelCounts} variant={compact ? "compact" : "dashboard"} />}
            {!compact && presenter.methods && <MethodsCard methods={presenter.methods} />}
        </>
    )
}

// The class results of one set of summaries: the group comparison of a
// between-subjects session, else the presenter, else the plain aggregate.
// Once for the whole class and, in the view by device (v0.15.0), once per
// device group in the compact form.
function ResultsSection({ data, compact, experimental, taskEntry, distributionLabel, benchmark, TaskSummaryView, extents, sessionCounts, showIndividuals, revealed, taskPanel = null }: {
    data: {
        aggregate: Record<string, unknown> | null
        distribution: DistributionSnapshot | null
        presenter: InstructorPresenterData
        paired?: PairedContrastData | null
        groups?: GroupComparisonData | null
    }
    compact: boolean
    experimental: boolean
    taskEntry: ReturnType<typeof getLocalizedTaskCatalogEntry>
    distributionLabel: string
    benchmark?: TaskEffectBenchmark
    TaskSummaryView: ComponentType<{ summary: Record<string, unknown> }> | undefined
    // the view by device: the pooled bounds of both device groups' figures
    extents?: DeviceSplitExtents | null
    // the session's counts (the main-result line of the combined view)
    sessionCounts?: SessionCounts
    // the individual lines of the main figure (v0.16.2)
    showIndividuals?: boolean
    // the results are revealed (v0.16.4: the item overview)
    revealed?: boolean
    // v0.18.0 (Lane Q2): the task's dashboard panel (combined view only)
    taskPanel?: DashboardTaskPanel | null
}) {
    const translateTask = useTranslations()
    const locale = useLocale()
    const minCount = compact ? DEVICE_MIN_PER_GROUP : undefined
    const cards = data.presenter?.cards.filter((item) => item.metric).map((item) => ({
        id: item.id,
        label: item.label,
        labelKey: item.labelKey,
        value: minCount !== undefined && item.metric!.count < minCount
            ? translateTask("pages.instructorSession.devices.tooFew", { min: minCount })
            : formatMetricValue(item.metric!.mean, item.value, translateTask, locale),
        detail: minCount !== undefined && item.metric!.count < minCount
            ? translateTask("pages.instructorSession.devices.tooFewDetail", { count: item.metric!.count })
            : !hasPresenterInterval(item.metric)
                ? translateTask("pages.instructorSession.results.presenter.metricDetailNoInterval", { count: item.metric!.count })
                : translateTask("pages.instructorSession.results.presenter.metricDetail", {
                    count: item.metric!.count,
                    low: formatMetricNumber(item.metric!.ciLow, item.value, locale),
                    high: formatMetricNumber(item.metric!.ciHigh, item.value, locale),
                    unitSuffix: presenterUnitSuffix(getMetricUnit(item.value, translateTask))
                })
    }))

    if (data.groups) {
        return (
            <GroupComparisonSection
                groups={data.groups}
                compact={compact}
                minCount={minCount}
                experimental={experimental}
                teachingNote={taskEntry?.teachingNote}
                discussionQuestions={taskEntry?.discussionQuestions}
                cards={cards}
                sharedExtents={extents?.outcomes}
                extras={data.presenter && hasGroupPresenterExtras(data.presenter, compact) ? <GroupPresenterExtras presenter={data.presenter} compact={compact} /> : undefined}
            />
        )
    }
    if (data.presenter) {
        return (
            <GenericPresenterSection
                presenter={data.presenter}
                compact={compact}
                minCount={minCount}
                distribution={data.distribution}
                distributionLabel={distributionLabel}
                benchmark={benchmark}
                paired={data.paired ?? null}
                valueFormat={taskEntry?.distribution.valueFormat}
                steps={taskEntry?.distribution.steps}
                experimental={experimental}
                teachingNote={taskEntry?.teachingNote}
                discussionQuestions={taskEntry?.discussionQuestions}
                sharedExtent={extents?.hero ?? null}
                sharedSupplementaryExtents={extents?.supplementary}
                sessionCounts={sessionCounts}
                showIndividuals={showIndividuals}
                revealed={revealed}
                taskPanel={compact ? null : taskPanel}
            />
        )
    }
    if (!data.aggregate) return null
    return (
        <ResultsFallback
            aggregate={data.aggregate}
            distribution={data.distribution}
            distributionLabel={distributionLabel}
            benchmark={benchmark}
            TaskSummaryView={TaskSummaryView}
        />
    )
}

// Opt-in paired analysis (closed by default so intro lectures never see it):
// effect size first, then the CI, then t and p — deliberately in that order —
// plus the within-subject spaghetti plot once enough participants shared.
// dz and t: two decimals in the page's notation with a real minus sign
// ("dz = −1,30"; v0.21.3), p the page's way (formatPValue)
const PAIRED_STAT_SPEC: PresenterValueSpec = { format: "number", decimals: 2 }

function PairedStatsPanel({ paired }: { paired: PairedContrastData }) {
    const t = useTranslations("pages.instructorSession.results.stats")
    const translate = useTranslations()
    const locale = useLocale()

    const labelA = translateMaybe(translate, paired.labelAKey, paired.labelA)
    const labelB = translateMaybe(translate, paired.labelBKey, paired.labelB)
    const { stats } = paired
    // the unit of the difference: ms unless the contrast names its own (v0.16.2)
    const diffUnit = paired.value ? getMetricUnit(paired.value, translate) : "ms"
    // the message reads "{labelB} − {labelA}"
    const [minuend, subtrahend] = paired.differenceOrder === "aMinusB" ? [labelA, labelB] : [labelB, labelA]

    // two paired measures (v0.16.1): the lines of every measure under its
    // name; a measure whose difference is the same for everyone keeps its
    // place with a "no variation" line (no interval, no test)
    if (paired.measures && paired.measures.length > 0) {
        return (
            <InfoDisclosure title={t("title")}>
                <div className="space-y-4" data-paired-panel-measures="">
                    {paired.measures.map((measure) => {
                        const a = translateMaybe(translate, measure.labelAKey, measure.labelA)
                        const b = translateMaybe(translate, measure.labelBKey, measure.labelB)
                        const unit = getMetricUnit(measure.value, translate)
                        return (
                            <div key={measure.id} className="space-y-2 text-sm leading-relaxed text-foreground/85" data-paired-panel-measure={measure.id}>
                                <p className="font-semibold text-foreground">{translateMaybe(translate, measure.labelKey, measure.label)}</p>
                                {measure.stats ? (
                                    <>
                                        <p className="font-medium text-foreground">{t("dzLine", { dz: formatPresenterNumber(measure.stats.dz, PAIRED_STAT_SPEC, locale), magnitude: t(`magnitude.${dzMagnitude(measure.stats.dz)}`) })}</p>
                                        <p>{t("diffLineUnit", { labelB: b, labelA: a, diff: formatPresenterHistogramValue(measure.stats.meanDiff, locale), low: formatPresenterHistogramValue(measure.stats.ciLow, locale), high: formatPresenterHistogramValue(measure.stats.ciHigh, locale), unit })}</p>
                                        <p className="text-foreground/70">{t("testLine", { df: measure.stats.df, t: formatPresenterNumber(measure.stats.t, PAIRED_STAT_SPEC, locale), p: formatPValue(measure.stats.p, locale), n: measure.stats.n })}</p>
                                    </>
                                ) : measure.noVariation ? (
                                    <p data-paired-no-variation="">{t("noVariationLine", { labelB: b, labelA: a, diff: formatPresenterHistogramValue(measure.noVariation.meanDiff, locale), unit, n: measure.noVariation.n })}</p>
                                ) : null}
                            </div>
                        )
                    })}
                    <p className="text-xs leading-relaxed text-muted-foreground">{t("caution")}</p>
                </div>
            </InfoDisclosure>
        )
    }

    // a single measure always has its statistics (buildPairedContrast)
    if (!stats) return null

    return (
        <InfoDisclosure title={t("title")}>
            <div className="space-y-4">
                <div className="space-y-2 text-sm leading-relaxed text-foreground/85">
                    <p className="font-medium text-foreground">
                        {t("dzLine", {
                            dz: formatPresenterNumber(stats.dz, PAIRED_STAT_SPEC, locale),
                            magnitude: t(`magnitude.${dzMagnitude(stats.dz)}`)
                        })}
                    </p>
                    <p data-paired-diff-line="">
                        {t("diffLineUnit", {
                            labelB: minuend,
                            labelA: subtrahend,
                            diff: formatPresenterHistogramValue(stats.meanDiff, locale),
                            low: formatPresenterHistogramValue(stats.ciLow, locale),
                            high: formatPresenterHistogramValue(stats.ciHigh, locale),
                            unit: diffUnit
                        })}
                    </p>
                    <p className="text-foreground/70">
                        {t("testLine", {
                            df: stats.df,
                            t: formatPresenterNumber(stats.t, PAIRED_STAT_SPEC, locale),
                            p: formatPValue(stats.p, locale),
                            n: stats.n
                        })}
                    </p>
                </div>

                {paired.pairs.length >= MIN_PUBLISH_PARTICIPANTS && (
                    <div className="rounded-2xl border border-border/80 bg-card p-4">
                        <PairedLinesPlot
                            labelA={labelA}
                            labelB={labelB}
                            pairs={paired.pairs}
                            means={paired.means}
                            ariaLabel={t("plotAria", { labelA, labelB, count: stats.n })}
                        />
                        <p className="mt-2 text-xs text-muted-foreground">{t("plotCaption", { count: paired.pairs.length })}</p>
                    </div>
                )}

                <p className="text-xs leading-relaxed text-muted-foreground">{t("caution")}</p>
            </div>
        </InfoDisclosure>
    )
}

function DiagnosticsMetric({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-4">
            <div className="text-xs font-medium text-muted-foreground">{label}</div>
            <div className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{value}</div>
        </div>
    )
}

export default function InstructorSessionPage() {
    const t = useTranslations("pages.instructorSession")
    const tDuration = useTranslations("common.duration")
    const tExperimental = useTranslations("common.experimental")
    const translateTask = useTranslations()
    const locale = useLocale()
    const router = useRouter()
    const params = useParams<{ code: string }>()
    const rawCode = params?.code
    const sessionCode = (Array.isArray(rawCode) ? rawCode[0] : rawCode || "").toUpperCase()

    const [liveData, setLiveData] = useState<LiveData | null>(null)
    const [loading, setLoading] = useState(true)
    const [missing, setMissing] = useState(false)
    const [error, setError] = useState("")
    const [copyMessage, setCopyMessage] = useState("")
    const [pendingAction, setPendingAction] = useState<PendingAction>(null)
    const [showDiagnostics, setShowDiagnostics] = useState(false)
    const [pageOrigin, setPageOrigin] = useState("")
    const [instructorToken, setInstructorToken] = useState<string | null>(null)
    const [publication, setPublication] = useState<PublicationRecord | null>(null)
    const [publishCountry, setPublishCountry] = useState("")
    const [publishInstitution, setPublishInstitution] = useState("")
    const [publishLabel, setPublishLabel] = useState("")
    const [publishNote, setPublishNote] = useState<PublishNote>(null)
    // v0.34.0: "Add institution" was pressed: the line that explains the form
    const [addInstitutionHint, setAddInstitutionHint] = useState(false)
    const [coilPending, setCoilPending] = useState<"create" | "redeem" | null>(null)
    const [coilError, setCoilError] = useState("")
    const [coilInput, setCoilInput] = useState("")
    const [confirmAction, setConfirmAction] = useState<"purge" | "reset" | "end" | "simulate" | "reveal" | "forget" | null>(null)
    const [showProjector, setShowProjector] = useState(false)
    // v1.0.1: the class file was downloaded in this visit (the support line follows it)
    const [classFileDownloaded, setClassFileDownloaded] = useState(false)
    // results combined or by device (v0.15.0): combined when the dashboard
    // opens; the view returns to combined with a note when a device group
    // no longer reaches the minimum
    const [resultsView, setResultsView] = useState<ResultsView>("combined")
    // v0.16.2: every person's pair in the main figure (the colour report);
    // shown by default, the projector follows the switch
    const [showIndividuals, setShowIndividuals] = useState(true)
    const [deviceNotice, setDeviceNotice] = useState<string | null>(null)
    const [tokenInput, setTokenInput] = useState("")
    const [tokenError, setTokenError] = useState("")
    // v0.24.0 (LEC-4): the backup code stays masked until asked for (the
    // dashboard is often mirrored to the projector)
    const [showTokenBackup, setShowTokenBackup] = useState(false)
    const [successorInput, setSuccessorInput] = useState("")
    const [successorError, setSuccessorError] = useState("")

    const socketRef = useRef<WebSocket | null>(null)
    const clientIdRef = useRef(generateUuid())

    const taskEntry = useMemo(
        () => liveData ? getLocalizedTaskCatalogEntry(liveData.meta.taskName, translateTask) : undefined,
        [liveData, translateTask]
    )
    // v0.33.0 (an owner's decision): the scientific name follows the session's
    // settings where they give it one of its own (the colour report with four
    // colours: "... two or four colours"), in the header and on the projector
    const sessionInstructorName = useMemo(() => {
        if (!liveData) return undefined
        const own = instructorNameForConfig(getTaskDefinition(liveData.meta.taskName), liveData.meta.config)
        return own ? translateMaybe(translateTask, own.nameKey, own.name) : taskEntry?.instructorName
    }, [liveData, taskEntry, translateTask])
    // v0.33.0: and so does the teaching note under the graph (resultHint.ts teachingNoteText)
    const resultsTaskEntry = useMemo(() => {
        if (!taskEntry || !liveData) return taskEntry
        const teachingNote = teachingNoteText(taskEntry, liveData.meta.config)
        return teachingNote === taskEntry.teachingNote ? taskEntry : { ...taskEntry, teachingNote }
    }, [taskEntry, liveData])
    const deviceEvaluation = useMemo(() => evaluateDeviceSplit(liveData?.devices ?? null), [liveData])
    const deviceSplitAvailable = deviceEvaluation.available
    const hasDeviceData = Boolean(liveData?.devices)
    // one axis for both device columns
    const deviceExtents = useMemo(
        () => liveData?.devices ? sharedDeviceExtents(liveData.devices.laptop, liveData.devices.phone, { individuals: showIndividuals }) : null,
        [liveData, showIndividuals]
    )
    useEffect(() => {
        if (resultsView === "device" && !deviceSplitAvailable) {
            setResultsView("combined")
            // a reset or no results yet: the toggle is not shown, no note
            if (hasDeviceData) setDeviceNotice(t("devices.switchedBack"))
        } else if (deviceSplitAvailable || !hasDeviceData) {
            // the split is back, or the run is over: the note would be stale
            setDeviceNotice(null)
        }
    }, [resultsView, deviceSplitAvailable, hasDeviceData, t])
    // task time with the settings of this session: how long to wait after "Start"
    // (read as the runner reads them: storedSessionConfig)
    const durationText = liveData
        ? formatDurationLabel(getTaskDurationLabel(liveData.meta.taskName, storedSessionConfig(liveData.meta.taskName, liveData.meta.config)), locale, tDuration, "detail")
        : null
    // stable string for the analytics phase events (liveData itself changes every poll)
    const liveTaskName = liveData?.meta.taskName

    const statusLabels: Record<LiveStatus, string> = useMemo(() => ({
        created: t("status.created"),
        running: t("status.running"),
        ended: t("status.ended"),
        locked: t("status.locked")
    }), [t])

    const formatTimestamp = useCallback((value?: string) => {
        if (!value) return t("overview.access.notYet")
        return new Intl.DateTimeFormat(displayTag(locale), {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(new Date(value))
    }, [locale, t])

    const describeLoadError = useCallback((code?: string, fallback?: string) => {
        switch (code) {
            case "session_not_found":
                return t("errors.sessionNotFound")
            case "missing_code":
                return t("errors.missingCode")
            case "internal_error":
                return t("errors.internal")
            default:
                return t("errors.loadFailed")
        }
    }, [t])

    const describeActionError = useCallback((action: SessionAction | "reveal", code?: string, fallback?: string) => {
        switch (code) {
            case "session_not_found":
                return t("errors.sessionNotFound")
            case "missing_session_code":
            case "missing_code":
                return t("errors.missingCode")
            case "invalid_action":
                return t("errors.invalidAction")
            case "invalid_instructor_token":
                return t("readOnly.tokenError")
            case "internal_error":
                return t("errors.internal")
            case "task_version_outdated":
                // v0.24.0 (REL-M1): Start of a session of an earlier task version
                return t("versionOutdated.startRefused")
            // a clone creates a session: the create page's brake and cap apply
            case ACK_TOO_MANY_OPEN_SESSIONS:
                return translateTask("pages.instructor.errors.tooManyOpenSessions")
            case ACK_SERVER_FULL:
                return translateTask("pages.instructor.errors.serverFull")
            default:
                // one whole sentence per action (v0.23): a verb fragment inside a
                // frame gave broken German and English ("konnte nicht starten werden")
                return t(`errors.actionFailedBy.${action}`)
        }
    }, [t, translateTask])

    // Read straight from storage (not from state) so the very first request
    // and the one right after pasting a backup code already carry the token.
    // Where the browser blocks site data, the key the create page or the
    // paste kept in this page's memory is found the same way.
    const readStoredToken = useCallback(() => {
        if (!sessionCode) return null
        return readStoredInstructorToken(sessionCode)
    }, [sessionCode])

    const fetchLiveHttp = useCallback(async () => {
        if (!sessionCode) return

        try {
            const token = readStoredToken()
            const response = await fetch(`/api/instructor/session?code=${sessionCode}`, {
                cache: "no-store",
                // header, not query string: the token must stay out of URLs and logs
                headers: token ? { [INSTRUCTOR_TOKEN_HEADER]: token } : undefined
            })
            const payload = await response.json()

            if (!response.ok || !payload.ok) {
                if (response.status === 404 || payload.code === "session_not_found") {
                    setMissing(true)
                } else {
                    setError(describeLoadError(payload.code, payload.message))
                }
                setLoading(false)
                return
            }

            setLiveData(payload.data as LiveData)
            setMissing(false)
            setError("")
            setLoading(false)
        } catch {
            setError(t("errors.networkLoad"))
            setLoading(false)
        }
    }, [describeLoadError, readStoredToken, sessionCode, t])

    useEffect(() => {
        void fetchLiveHttp()
    }, [fetchLiveHttp])

    useEffect(() => {
        setPageOrigin(window.location.origin)
    }, [])

    useEffect(() => {
        if (!sessionCode) return

        setInstructorToken(readStoredToken())

        try {
            const stored = safeLocalStorage.getItem(publicationStorageKey(sessionCode))
            if (stored) {
                const record = JSON.parse(stored) as PublicationRecord
                setPublication(record)
                setPublishCountry(record.country || "")
                setPublishInstitution(record.institution || "")
                setPublishLabel(record.sessionLabel || "")
            }
        } catch {
            // Ignore corrupted publication records.
        }
    }, [readStoredToken, sessionCode])

    useEffect(() => {
        if (!sessionCode) return

        let cancelled = false
        const pollHandle = window.setInterval(() => {
            void fetchLiveHttp()
        }, 7000)

        const connect = async () => {
            try {
                await fetch("/api/socket")
            } catch {
                // Polling is the fallback path.
            }

            if (cancelled) return

            try {
                const protocol = window.location.protocol === "https:" ? "wss" : "ws"
                // /api/ws is deliberately NOT a real route: next start's router
                // FIN-closes upgrade requests on any matched path (including the
                // proxy/middleware matcher, which excludes /api). The raw upgrade
                // handler (installed by the /api/socket fetch above) accepts
                // upgrades regardless of path.
                const socket = new WebSocket(`${protocol}://${window.location.host}/api/ws`)
                socketRef.current = socket

                socket.onopen = () => {
                    socket.send(JSON.stringify({
                        type: "subscribe",
                        sessionCode,
                        clientId: clientIdRef.current,
                        // without it the server pushes counters only
                        instructorToken: readStoredToken()
                    }))
                }

                socket.onmessage = (event) => {
                    try {
                        const message = JSON.parse(event.data)
                        if (message.type !== "aggregateUpdate") return

                        if (!message.payload) {
                            setMissing(true)
                            setLoading(false)
                            return
                        }

                        setLiveData(message.payload as LiveData)
                        setMissing(false)
                        setError("")
                        setLoading(false)
                    } catch {
                        // Ignore malformed payloads.
                    }
                }
            } catch {
                // Socket setup failed; polling continues.
            }
        }

        void connect()

        return () => {
            cancelled = true
            window.clearInterval(pollHandle)
            socketRef.current?.close()
            socketRef.current = null
        }
    }, [fetchLiveHttp, readStoredToken, sessionCode])

    // v0.26 (LEC-6): the task and creation time of this session, for the list
    // of this browser's sessions on the create page; only once the server
    // accepted this browser's key, and only on this device
    const unlockedTaskName = instructorToken !== null && liveData && liveData.restricted !== true ? liveData.meta.taskName : null
    const unlockedCreatedAtIso = instructorToken !== null && liveData && liveData.restricted !== true ? liveData.meta.createdAtIso : null
    useEffect(() => {
        if (!sessionCode || !unlockedTaskName || !unlockedCreatedAtIso) return
        rememberInstructorSessionDetails(sessionCode, { taskName: unlockedTaskName, createdAtIso: unlockedCreatedAtIso })
    }, [sessionCode, unlockedCreatedAtIso, unlockedTaskName])

    const executeAction = useCallback(async (action: SessionAction, extras?: Record<string, unknown>) => {
        if (!sessionCode) return

        setPendingAction(action)
        setError("")

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action,
                    sessionCode,
                    instructorToken,
                    // v0.31.3: this page's language; the server keeps it only in the
                    // anonymous usage record of a session that "clone" creates
                    uiLocale: locale,
                    ...extras
                })
            })

            const payload = await response.json()
            if (!response.ok || !payload.ok) {
                setError(describeActionError(action, payload.code, payload.message))
                return
            }

            if (action === "clone" && payload.sessionCode) {
                if (typeof payload.instructorToken === "string") {
                    rememberInstructorToken(payload.sessionCode, payload.instructorToken)
                }
                router.push(`/instructor/session/${payload.sessionCode}`)
                return
            }

            if (action === "purge") {
                router.push("/instructor")
                return
            }

            if (action === "start") {
                track(ANALYTICS_EVENTS.sessionStart, taskData(liveTaskName))
            }

            await fetchLiveHttp()
        } catch {
            setError(t(`errors.networkActionBy.${action}`))
        } finally {
            setPendingAction(null)
        }
    }, [describeActionError, fetchLiveHttp, instructorToken, liveTaskName, locale, router, sessionCode, t])

    const executeRevealStage = useCallback(async (revealStage: RevealStage) => {
        if (!sessionCode) return

        setPendingAction("reveal")
        setError("")

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "reveal",
                    sessionCode,
                    instructorToken,
                    revealStage
                })
            })

            const payload = await response.json()
            if (!response.ok || !payload.ok) {
                setError(describeActionError("reveal", payload.code, payload.message))
                return
            }

            await fetchLiveHttp()
        } catch {
            setError(t("errors.networkReveal"))
        } finally {
            setPendingAction(null)
        }
    }, [describeActionError, fetchLiveHttp, instructorToken, sessionCode, t])

    const executePublish = useCallback(async () => {
        if (!sessionCode || !instructorToken) return

        setPendingAction("publish")
        setError("")
        setPublishNote(null)

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "publish",
                    sessionCode,
                    instructorToken,
                    country: publishCountry,
                    institution: publishInstitution.trim(),
                    sessionLabel: publishLabel.trim() || undefined,
                    manageToken: publication?.manageToken
                })
            })

            const payload = await response.json()
            if (response.ok && payload.ok) {
                const record: PublicationRecord = {
                    publicationId: payload.publicationId,
                    manageToken: payload.manageToken,
                    country: publishCountry,
                    institution: publishInstitution.trim(),
                    sessionLabel: publishLabel.trim() || undefined,
                    // republish keeps the same publication row, so an existing
                    // COIL pairing stays valid and must survive the rewrite
                    coilLinkCode: publication?.coilLinkCode,
                    coilCompare: publication?.coilCompare,
                    taskName: liveTaskName,
                    publishedAtIso: new Date().toISOString()
                }
                // the entry is live: show it even where the record cannot be stored
                setPublication(record)
                safeLocalStorage.setItem(publicationStorageKey(sessionCode), JSON.stringify(record))
                setPublishNote(payload.updated ? "updated" : "published")
                setAddInstitutionHint(false)
                track(ANALYTICS_EVENTS.sessionPublish, taskData(liveTaskName))
                // v0.34.0: the lecturer's own publication ends the automatic one
                void fetchLiveHttp()
                return
            }

            if (payload.code === "invalid_instructor_token") {
                setError(t("readOnly.tokenError"))
                return
            }

            setPublishNote(payload.code === "nothing_to_publish"
                ? "nothing"
                : payload.code === "too_few_participants"
                    ? "tooFew"
                    : payload.code === "task_version_outdated"
                        ? "outdated"
                    : payload.code === "variant_not_ranked"
                        ? "variantNotRanked"
                        : payload.code === "headline_not_ranked"
                            ? "notRanked"
                        : payload.code === "design_not_ranked"
                            ? "designNotRanked"
                        : payload.code === "task_not_ranked"
                            ? "taskNotRanked"
                        : payload.code === "publishing_unavailable" || payload.code === "db_error"
                            ? "unavailable"
                            : "error")
        } catch {
            setPublishNote("error")
        } finally {
            setPendingAction(null)
        }
    }, [fetchLiveHttp, instructorToken, liveTaskName, publication, publishCountry, publishInstitution, publishLabel, sessionCode, t])

    const executeUnpublish = useCallback(async () => {
        if (!sessionCode || !instructorToken || !publication) return

        setPendingAction("unpublish")
        setError("")
        setPublishNote(null)

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "unpublish",
                    sessionCode,
                    instructorToken,
                    manageToken: publication.manageToken
                })
            })

            const payload = await response.json()
            if (response.ok && payload.ok) {
                setPublication(null)
                safeLocalStorage.removeItem(publicationStorageKey(sessionCode))
                setPublishNote("unpublished")
                void fetchLiveHttp()
                return
            }

            if (payload.code === "invalid_instructor_token") {
                setError(t("readOnly.tokenError"))
                return
            }

            setPublishNote("error")
        } catch {
            setPublishNote("error")
        } finally {
            setPendingAction(null)
        }
    }, [fetchLiveHttp, instructorToken, publication, sessionCode, t])

    // v0.34.0: the option "Publish the class result anonymously" is switched
    // off for this session (one way; the form below still publishes by hand)
    const executeAutoPublishOff = useCallback(async () => {
        if (!sessionCode || !instructorToken) return

        setPendingAction("autoPublishOff")
        setError("")
        setPublishNote(null)

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "autoPublishOff", sessionCode, instructorToken })
            })
            const payload = await response.json()
            if (response.ok && payload.ok) {
                await fetchLiveHttp()
                return
            }
            if (payload.code === "invalid_instructor_token") {
                setError(t("readOnly.tokenError"))
                return
            }
            setPublishNote("error")
        } catch {
            setPublishNote("error")
        } finally {
            setPendingAction(null)
        }
    }, [fetchLiveHttp, instructorToken, sessionCode, t])

    // v0.34.0: the automatic entry is taken off the rankings; the server ends
    // the option with it, so the session's expiry does not write it again
    const executeAutoUnpublish = useCallback(async (manageToken: string) => {
        if (!sessionCode || !instructorToken) return

        setPendingAction("unpublish")
        setError("")
        setPublishNote(null)

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "unpublish", sessionCode, instructorToken, manageToken })
            })
            const payload = await response.json()
            if (response.ok && payload.ok) {
                setPublishNote("unpublished")
                await fetchLiveHttp()
                return
            }
            if (payload.code === "invalid_instructor_token") {
                setError(t("readOnly.tokenError"))
                return
            }
            setPublishNote("error")
        } catch {
            setPublishNote("error")
        } finally {
            setPendingAction(null)
        }
    }, [fetchLiveHttp, instructorToken, sessionCode, t])

    // v0.34.0: "Add institution" leads to the form below: it opens, and the
    // country field takes the focus. Publishing from it puts the institution
    // on the automatic entry (the server keeps the one row).
    const openPublishForm = useCallback(() => {
        setAddInstitutionHint(true)
        const field = document.getElementById("publish-country")
        const disclosure = field?.closest("details")
        if (disclosure) disclosure.open = true
        window.requestAnimationFrame(() => {
            field?.scrollIntoView({ block: "center" })
            field?.focus()
        })
    }, [])

    const persistPublication = useCallback((record: PublicationRecord) => {
        setPublication(record)
        safeLocalStorage.setItem(publicationStorageKey(sessionCode), JSON.stringify(record))
    }, [sessionCode])

    // maps the /api/rankings/coil contract error codes to inline copy
    const describeCoilError = useCallback((code?: string) => {
        switch (code) {
            case "already_linked":
                return t("publish.coil.errors.alreadyLinked")
            case "self_link":
                return t("publish.coil.errors.selfLink")
            case "task_mismatch":
                return t("publish.coil.errors.taskMismatch")
            case "task_version_mismatch":
                return t("publish.coil.errors.taskVersionMismatch")
            case "invalid_manage_token":
                return t("publish.coil.errors.invalidManageToken")
            case "unknown_publication":
                return t("publish.coil.errors.unknownPublication")
            case "unknown_link_code":
                return t("publish.coil.errors.unknownLinkCode")
            case "already_redeemed":
                return t("publish.coil.errors.alreadyRedeemed")
            case "publishing_unavailable":
            case "db_error":
                return t("publish.coil.errors.unavailable")
            default:
                return t("publish.coil.errors.generic")
        }
    }, [t])

    const executeCoilCreate = useCallback(async () => {
        if (!publication) return

        setCoilPending("create")
        setCoilError("")

        try {
            const response = await fetch("/api/rankings/coil", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "create",
                    publicationId: publication.publicationId,
                    manageToken: publication.manageToken
                })
            })

            const payload = await response.json()
            if (response.ok && payload.ok && typeof payload.linkCode === "string") {
                persistPublication({ ...publication, coilLinkCode: payload.linkCode })
                track(ANALYTICS_EVENTS.coilLinkCreate, taskData(liveTaskName))
                return
            }

            setCoilError(describeCoilError(payload.code))
        } catch {
            setCoilError(t("publish.coil.errors.network"))
        } finally {
            setCoilPending(null)
        }
    }, [describeCoilError, liveTaskName, persistPublication, publication, t])

    const executeCoilRedeem = useCallback(async () => {
        if (!publication) return

        const linkCode = cleanTypedCode(coilInput)
        if (linkCode.length !== 8) return

        setCoilPending("redeem")
        setCoilError("")

        try {
            const response = await fetch("/api/rankings/coil", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "redeem",
                    linkCode,
                    publicationId: publication.publicationId,
                    manageToken: publication.manageToken
                })
            })

            const payload = await response.json()
            if (response.ok && payload.ok && typeof payload.compareA === "string" && typeof payload.compareB === "string") {
                persistPublication({ ...publication, coilCompare: { a: payload.compareA, b: payload.compareB } })
                setCoilInput("")
                return
            }

            setCoilError(describeCoilError(payload.code))
        } catch {
            setCoilError(t("publish.coil.errors.network"))
        } finally {
            setCoilPending(null)
        }
    }, [coilInput, describeCoilError, persistPublication, publication, t])

    const copyText = useCallback(async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text)
            setCopyMessage(t("overview.utilities.copySuccess", { label }))
        } catch {
            setCopyMessage(t("overview.utilities.copyFailed", { label }))
        } finally {
            window.setTimeout(() => setCopyMessage(""), 1800)
        }
    }, [t])

    // v0.32.0: "exportTrialCsv" is the second file of a task that has one
    // (tasks/trialFiles.ts): one row per person and main trial
    const executeExportCsv = useCallback(async (kind: "exportCsv" | "exportTrialCsv" = "exportCsv") => {
        if (!sessionCode) return

        setPendingAction(kind)
        setError("")

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: kind,
                    sessionCode,
                    instructorToken,
                    // German Excel needs semicolon/comma-decimal CSV
                    locale
                })
            })

            if (response.ok && (response.headers.get("Content-Type") || "").includes("text/csv")) {
                const blob = await response.blob()
                const url = URL.createObjectURL(blob)
                const anchor = document.createElement("a")
                anchor.href = url
                // v0.24.0 (LEC-8): the server's name (TESTDATA_ for a rehearsal, the date)
                const serverName = /filename="([^"]+)"/.exec(response.headers.get("Content-Disposition") || "")?.[1]
                anchor.download = serverName || `classperiment_${liveData?.meta.taskName ?? "session"}_${sessionCode}${kind === "exportTrialCsv" ? "_trials" : ""}.csv`
                anchor.click()
                URL.revokeObjectURL(url)
                // the event counts the class CSV, as before; the trial file sends none
                if (kind === "exportCsv") track(ANALYTICS_EVENTS.sessionCsv, taskData(liveData?.meta.taskName))
                if (kind === "exportCsv") setClassFileDownloaded(true)
                return
            }

            // v0.24.0 (LEC-8): in the error alert, which stays until the next action
            const payload = await response.json().catch(() => null)
            setError(payload?.code === "nothing_to_export"
                ? t("overview.utilities.exportCsvEmpty")
                : t("overview.utilities.exportCsvFailed"))
        } catch {
            setError(t("overview.utilities.exportCsvFailed"))
        } finally {
            setPendingAction(null)
        }
    }, [instructorToken, liveData, sessionCode, t])

    const executeLinkSuccessor = useCallback(async (event: FormEvent) => {
        event.preventDefault()
        const successorCode = cleanTypedCode(successorInput)
        if (!sessionCode || successorCode.length !== 6) return

        setPendingAction("linkSuccessor")
        setSuccessorError("")

        try {
            const response = await fetch("/api/instructor/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "linkSuccessor",
                    sessionCode,
                    successorCode,
                    instructorToken
                })
            })

            const payload = await response.json()
            if (response.ok && payload.ok) {
                setSuccessorInput("")
                await fetchLiveHttp()
                return
            }

            setSuccessorError(payload.code === "invalid_successor_code"
                ? t("successor.errors.invalidCode")
                : payload.code === "successor_not_found"
                    ? t("successor.errors.notFound")
                    : payload.code === "session_not_found"
                        ? t("errors.sessionNotFound")
                        : payload.code === "invalid_instructor_token"
                            ? t("readOnly.tokenError")
                            : t("successor.errors.failed"))
        } catch {
            setSuccessorError(t("successor.errors.failed"))
        } finally {
            setPendingAction(null)
        }
    }, [fetchLiveHttp, instructorToken, sessionCode, successorInput, t])

    const handleTokenSubmit = useCallback(async (event: FormEvent) => {
        event.preventDefault()
        const token = tokenInput.trim()
        if (!token || !sessionCode) return

        // v0.24.0 (LEC-10): a code the server does not accept is not kept;
        // a network failure keeps the earlier behaviour (the next read decides)
        try {
            const response = await fetch(`/api/instructor/session?code=${sessionCode}`, {
                cache: "no-store",
                headers: { [INSTRUCTOR_TOKEN_HEADER]: token }
            })
            const payload = await response.json()
            if (response.ok && payload.ok && payload.data?.restricted === true) {
                setTokenError(t("readOnly.tokenMismatch"))
                return
            }
        } catch {
            // checked again by the next read
        }
        setTokenError("")
        // kept in memory where the browser blocks site data: the dashboard
        // then works for this tab, and a reload asks for the code again
        rememberInstructorToken(sessionCode, token)
        setInstructorToken(token)
        setTokenInput("")
        void fetchLiveHttp()
        // upgrade the live subscription too, otherwise pushes stay restricted
        const socket = socketRef.current
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "subscribe", sessionCode, clientId: clientIdRef.current, instructorToken: token }))
        }
    }, [fetchLiveHttp, sessionCode, t, tokenInput])

    // v0.26 (LEC-4): "Forget the key on this device" (after the confirmation):
    // the key leaves this browser, the dashboard turns read-only and asks for
    // the backup code again, and the live subscription no longer receives results
    const handleForgetKey = useCallback(() => {
        if (!sessionCode) return
        forgetInstructorToken(sessionCode)
        setInstructorToken(null)
        setShowTokenBackup(false)
        void fetchLiveHttp()
        const socket = socketRef.current
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "subscribe", sessionCode, clientId: clientIdRef.current, instructorToken: null }))
        }
        setCopyMessage(t("tokenBackup.forgotten"))
        window.setTimeout(() => setCopyMessage(""), 4000)
    }, [fetchLiveHttp, sessionCode, t])

    // v0.26 (LEC-4): "Forget the key" in another tab of this browser (the
    // dashboard open twice on the lecture-hall PC) locks this tab the same
    // way: token state null, live subscription without the key, a fresh read
    useEffect(() => {
        if (!sessionCode || instructorToken === null) return
        const handleStorage = (event: StorageEvent) => {
            if (instructorTokenRemovedByStorageEvent(event, sessionCode)) handleForgetKey()
        }
        window.addEventListener("storage", handleStorage)
        return () => window.removeEventListener("storage", handleStorage)
    }, [handleForgetKey, instructorToken, sessionCode])

    if (loading && !liveData && !missing) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <Card className="w-full max-w-xl">
                    <CardHeader>
                        <AppEyebrow icon={MonitorUp} label={t("loading.badge")} />
                        <CardTitle as="h1">{t("loading.title")}</CardTitle>
                        <CardDescription>{t("loading.description")}</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    if (missing || !liveData) {
        return (
            <div className="flex flex-1 items-center justify-center p-4">
                <Card className="w-full max-w-xl">
                    <CardHeader className="text-center">
                        <AppEyebrow icon={FlaskConical} label={t("missing.badge")} className="mx-auto" />
                        <CardTitle as="h1">{t("missing.title")}</CardTitle>
                        <CardDescription>
                            {t("missing.description")}
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center">
                        <Button onClick={() => router.push("/instructor")}>{t("missing.returnButton")}</Button>
                    </CardFooter>
                </Card>
            </div>
        )
    }

    const { meta, participantCount, aggregate, distribution, diagnostics } = liveData
    // students who began the task with sharing on; finished = received summaries
    const startedCount = Math.max(liveData.startedCount ?? 0, participantCount)
    const joinedCount = liveData.joinedCount ?? 0
    const excludedCount = liveData.excludedCount ?? 0
    const afterRevealCount = liveData.afterRevealCount ?? 0
    // repeated runs kept apart from a device's earlier run: runs in the
    // main-result line, never participants
    const repeatRunCount = liveData.repeatRunCount ?? 0
    // the participants a publication would speak for (the server's floor)
    const publishableCount = publishableParticipantCount({ participantCount, excludedCount, afterRevealCount, afterRevealRepeatCount: liveData.afterRevealRepeatCount ?? 0, distribution: liveData.distribution })
    // still on the task screen: started minus received summaries
    const midTaskCount = Math.max(0, startedCount - participantCount)
    // v0.24.0 (LEC-1): a task whose reveal closes the data collection; the
    // collection is closed once the server stamped the first reveal after Start
    const closesAtReveal = getTaskDefinition(meta.taskName)?.closesAtReveal === true
    const collectionClosed = closesAtReveal && Boolean(meta.revealedAtIso)
    const revealOffered = canOfferReveal(meta.status)
    const revealLeavesOut = runsLeftOutByReveal({ closesAtReveal, alreadyClosed: collectionClosed, status: meta.status, startedCount, finishedCount: participantCount })
    // v0.24.0 (REL-M1): a session of a task version the running app no
    // longer accepts (created before an update) collects nothing
    const versionOutdated = liveData.taskVersionAccepted === false && (meta.status === "created" || meta.status === "running")
    // v0.25 (LEC-2): when the server deletes this session unless it is
    // started (created) or ended (running), in the viewer's zone and language
    const formatDeadline = (atMs: number | null) => (atMs !== null && Number.isFinite(atMs)
        ? new Intl.DateTimeFormat(displayTag(locale), { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(new Date(atMs))
        : null)
    const deletionDeadline = formatDeadline(meta.status === "created" || meta.status === "running" ? sessionDeletionAtMs(meta) : null)
    // an ended session: the time its data are really deleted (the retention
    // counted from the end), in place of a fixed "about 12 hours"
    const endedDeadline = formatDeadline(meta.status === "ended" ? sessionDeletionAtMs(meta) : null)
    const taskRuntime = getTask(meta.taskName)
    const TaskSummaryView = taskRuntime?.SummaryView
    // the dashboard's language when this build routes it (production: the live locales), else English
    const joinPath = `/${shareLocale(locale)}/consent?code=${sessionCode}`
    const joinUrl = pageOrigin ? `${pageOrigin}${joinPath}` : joinPath
    const resultsHidden = meta.revealStage === "hidden"
    const revealHint = resultsHidden
        ? [
            revealOffered ? "" : t("controls.revealAfterStartHint"),
            closesAtReveal && !collectionClosed ? t("controls.revealClosesHint") : ""
        ].filter(Boolean).join(" ")
        : ""
    // Reveal asks first when it would leave runs of students still working out
    const requestReveal = () => {
        if (revealLeavesOut > 0) setConfirmAction("reveal")
        else void executeRevealStage("aggregate")
    }
    // the headline of the session's settings (digit span: by protocol)
    const headline = getLocalizedHeadline(taskEntry, meta.config, translateTask)
    const distributionLabel = headline?.label || taskEntry?.distribution.label || distribution?.label || meta.taskName
    // no token on this device, or the server did not accept the stored one
    const isReadOnly = instructorToken === null || liveData.restricted === true
    // v0.36.3: the sentence under the buttons while Start is still to come
    const showStartHint = meta.status === "created" && !isReadOnly && !versionOutdated
    const hasResults = participantCount > 0 && aggregate !== null
    const experimental = meta.experimental ?? isExperimentalConfig(taskEntry, meta.config)
    // what the session assigns at random (v0.14.0); a session with a
    // condition compares its groups and is never published
    const design = getAssignmentDesign(getTaskDefinition(meta.taskName), meta.config)
    const hasDesignCondition = hasCondition(design)
    // v0.16.5: a task the rankings never list (the Gabor patches)
    const taskNotRanked = getTaskDefinition(meta.taskName)?.notRanked === true
    // v0.34.0: the state of the option "Publish the class result anonymously".
    // Nothing is shown once the lecturer published by hand from this browser
    // (the lines of that publication stand below), nor without the key.
    const autoPublication = isReadOnly || publication ? null : liveData.autoPublication ?? null
    const autoState: "pending" | "published" | "held" | "tooFew" | "off" | null = !autoPublication
        ? null
        : autoPublication.outcome === "published"
            ? "published"
            : autoPublication.outcome === "held" || autoPublication.outcome === "unavailable"
                ? "held"
                : autoPublication.outcome === "too_few"
                    ? "tooFew"
                    : autoPublication.enabled && autoPublication.outcome === undefined
                        ? "pending"
                        : "off"
    // the link that manages the entry once the session is gone: the token
    // sits behind the "#", which no server and no statistics request receives
    const autoManageUrl = autoPublication && pageOrigin ? `${pageOrigin}/${shareLocale(locale)}/rankings#manage=${autoPublication.manageToken}` : ""
    const publishNoteText = publishNote === "published"
        ? t("publish.publishedNote")
        : publishNote === "updated"
            ? t("publish.updatedNote")
            : publishNote === "unpublished"
                ? t("publish.unpublishedNote")
                : publishNote === "nothing"
                    ? t("publish.nothingNote")
                    : publishNote === "tooFew"
                        ? t("publish.minNote", { min: MIN_PUBLISH_PARTICIPANTS, count: publishableCount })
                        : publishNote === "outdated"
                            ? t("publish.outdatedNote")
                        : publishNote === "variantNotRanked"
                            ? t("publish.variantNotRankedNote")
                            : publishNote === "notRanked"
                                ? t("publish.notRankedNote")
                            : publishNote === "designNotRanked"
                                ? t("publish.designNotRankedNote")
                            : publishNote === "taskNotRanked"
                                ? t("publish.taskNotRankedNote")
                            : publishNote === "unavailable"
                                ? t("publish.unavailableNote")
                                : publishNote === "error"
                                    ? t("publish.errorNote")
                                    : ""
    const publishNoteClassName = publishNote === "nothing" || publishNote === "outdated" || publishNote === "variantNotRanked" || publishNote === "notRanked" || publishNote === "designNotRanked" || publishNote === "taskNotRanked"
        ? "text-muted-foreground"
        : publishNote === "unavailable" || publishNote === "error"
            ? "text-destructive"
            : "text-emerald-700"

    // unpinned on purpose: results and figures flow with the page and the page
    // itself scrolls (focus-group 1, part 2). The control card stays at the
    // top, so primary controls remain visible without scrolling.
    return (
        <div className="page-transition flex w-full flex-1 justify-center">
            <div className="flex w-full max-w-6xl flex-1 flex-col gap-4">
                {isReadOnly && (
                    <div className="space-y-3 rounded-2xl border border-amber-300/70 bg-amber-50/80 px-4 py-3">
                        <p className="text-sm font-medium text-amber-900">{t("readOnly.banner")}</p>
                        <p className="text-xs text-amber-900/80">{t("readOnly.tokenPrompt")}</p>
                        <form onSubmit={(event) => void handleTokenSubmit(event)} className="flex flex-col gap-2 sm:flex-row">
                            <Input
                                value={tokenInput}
                                onChange={(event) => {
                                    setTokenInput(event.target.value)
                                    setTokenError("")
                                }}
                                placeholder={t("readOnly.tokenPlaceholder")}
                                autoComplete="off"
                                spellCheck={false}
                                aria-label={t("readOnly.tokenPrompt")}
                                aria-invalid={tokenError ? true : undefined}
                                aria-describedby={tokenError ? "token-error" : undefined}
                                className="flex-1 bg-white font-mono"
                            />
                            <Button type="submit" variant="outline" disabled={tokenInput.trim().length === 0}>
                                {t("readOnly.tokenSubmit")}
                            </Button>
                        </form>
                        {tokenError && (
                            <p id="token-error" role="alert" className="text-sm font-medium text-destructive">{tokenError}</p>
                        )}
                        <p>
                            <TutorialInlineLink slug="beamer" className="text-amber-900/80 hover:text-amber-950" />
                        </p>
                    </div>
                )}

                {/* role=alert: announced when a dashboard action error mounts */}
                {error && (
                    <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                        {error}
                    </div>
                )}

                {/* v0.24.0 (REL-M1): the task got a new version after this session was
                    created; phones compute in the new one and the session refuses it */}
                {versionOutdated && (
                    <div role="alert" className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3" data-version-outdated="">
                        <p className="text-sm font-semibold text-destructive">{t("versionOutdated.title")}</p>
                        <p className="text-sm text-foreground/80">{t("versionOutdated.description")}</p>
                        <Button size="sm" disabled={isReadOnly || pendingAction !== null} onClick={() => void executeAction("clone")}>
                            {t("versionOutdated.cloneButton")}
                        </Button>
                    </div>
                )}

                <Card className="shrink-0">
                    <CardContent className="space-y-3 p-4 sm:p-5">
                        {/* the only navigable screen without a visible h1: an sr-only
                            heading gives the route-change focus manager (template.tsx)
                            and screen-reader users an anchor without changing layout */}
                        <h1 className="sr-only">{t("header.badge")} {sessionCode}</h1>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <TaskIconGlyph icon={getTaskIcon(meta.taskName)} className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <CardTitle className="text-lg sm:text-xl">
                                    {sessionInstructorName || meta.taskName}
                                </CardTitle>
                                {/* the scientific name above; what students see (use projector mode for the room) */}
                                {taskEntry && taskEntry.instructorName !== taskEntry.displayName && (
                                    <p className="mt-0.5 text-xs text-muted-foreground">{t("header.studentsSee", { name: taskEntry.displayName })}</p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 sm:ms-auto">
                                {durationText && (
                                    <Badge variant="outline" title={tDuration("hint")} className="gap-1">
                                        <Timer className="h-3 w-3" aria-hidden="true" />
                                        {tDuration("labelColon")} <span className="tabular-nums">{durationText}</span>
                                    </Badge>
                                )}
                                {meta.isTest && (
                                    <Badge className="border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-100">
                                        {t("rehearsal.testBadge")}
                                    </Badge>
                                )}
                                {/* the status the session was created with; older sessions fall back to the task's current status */}
                                {(meta.experimental ?? isExperimentalConfig(taskEntry, meta.config)) && (
                                    <Badge title={tExperimental("note")} className="gap-1 border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-50">
                                        <InTestingIcon className="h-3 w-3" />
                                        {tExperimental("badge")}
                                    </Badge>
                                )}
                                <Badge variant={meta.status === "ended" ? "destructive" : meta.status === "running" ? "default" : "secondary"}>
                                    {statusLabels[meta.status]}
                                </Badge>
                                <Badge variant="outline">
                                    {formatLabelValue(translateTask, t("header.meta.joining"), meta.allowJoin ? t("header.values.joiningOpen") : t("header.values.joiningLocked"))}
                                </Badge>
                                {/* role=status: polling re-renders leave the DOM untouched unless the
                                    counts actually changed, so only meaningful updates are announced */}
                                <Badge variant="outline" role="status">
                                    {joinedCount > 0
                                        ? t("header.joinedProgressCounts", { joined: joinedCount, started: startedCount, finished: participantCount })
                                        : startedCount > 0
                                            ? t("header.progressCounts", { started: startedCount, finished: participantCount })
                                            : t("header.participants", { count: participantCount })}
                                </Badge>
                            </div>
                        </div>

                        <div className="grid gap-3 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
                            <div className="flex items-stretch overflow-hidden rounded-2xl border border-primary/25 bg-primary/5 shadow-sm">
                                <button
                                    type="button"
                                    onClick={() => setShowProjector(true)}
                                    title={t("overview.access.qrProjectorLabel")}
                                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 p-3 text-left rtl:text-right transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                >
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                                            {t("overview.access.joinCode")}
                                        </div>
                                        <div className="font-mono text-3xl font-semibold tracking-[0.22em] text-primary sm:text-4xl">
                                            {sessionCode}
                                        </div>
                                        <p className="text-xs leading-snug text-muted-foreground">
                                            {t("overview.access.qrProjectorHint")}
                                        </p>
                                    </div>
                                    {pageOrigin ? (
                                        <span className="block shrink-0 rounded-xl border border-border/70 bg-white p-1.5 shadow-sm">
                                            <QRCodeSvg value={joinUrl} title={t("overview.access.scanTitle")} className="h-24 w-24" />
                                        </span>
                                    ) : (
                                        <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-white p-2 text-center text-[10px] leading-snug text-muted-foreground">
                                            {t("overview.access.scanFallback")}
                                        </span>
                                    )}
                                </button>
                                <div className="flex flex-col items-center justify-center gap-1 border-s border-primary/15 px-1.5">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-primary/80 hover:text-primary"
                                        aria-label={t("overview.utilities.copyCode")}
                                        title={t("overview.utilities.copyCode")}
                                        onClick={() => void copyText(sessionCode, t("overview.utilities.codeLabel"))}
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-primary/80 hover:text-primary"
                                        aria-label={t("overview.utilities.copyJoinLink")}
                                        title={t("overview.utilities.copyJoinLink")}
                                        onClick={() => void copyText(joinUrl, t("overview.utilities.joinLinkLabel"))}
                                    >
                                        <Link2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="flex min-w-0 flex-col justify-center gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Button
                                        size="sm"
                                        disabled={isReadOnly || pendingAction !== null || meta.status !== "created" || versionOutdated}
                                        aria-describedby={showStartHint ? "start-hint" : undefined}
                                        onClick={() => void executeAction("start")}
                                    >
                                        {t("controls.start")}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        disabled={isReadOnly || pendingAction !== null || meta.status === "created" || meta.status === "ended"}
                                        onClick={() => setConfirmAction("end")}
                                    >
                                        {t("controls.end")}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={isReadOnly || pendingAction !== null}
                                        onClick={() => void executeAction(meta.allowJoin ? "lock" : "unlock")}
                                    >
                                        {meta.allowJoin ? t("controls.lock") : t("controls.unlock")}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={isReadOnly || pendingAction !== null || (resultsHidden && !revealOffered)}
                                        aria-describedby={revealHint ? "reveal-hint" : undefined}
                                        onClick={() => resultsHidden ? requestReveal() : void executeRevealStage("hidden")}
                                    >
                                        {resultsHidden ? (closesAtReveal && !collectionClosed ? t("controls.revealCloses") : t("controls.reveal")) : t("controls.hide")}
                                    </Button>
                                    {/* a label wider than the row wraps (accessibility finding 14): behind the
                                        open projector the long "exit" label made the page wider than a phone */}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-auto min-h-9 whitespace-normal py-1.5"
                                        onClick={() => setShowProjector((previous) => !previous)}
                                    >
                                        <MonitorUp className="me-2 h-4 w-4 shrink-0" />
                                        {showProjector ? t("controls.exitProjector") : t("controls.projector")}
                                    </Button>
                                </div>
                                {/* v0.36.3 (interviews with lecturers, 2026-12): what Start does,
                                    before the click: it was not clear whether the task begins at once */}
                                {showStartHint && (
                                    <p id="start-hint" className="text-xs leading-snug text-muted-foreground" data-start-hint="">
                                        {t("controls.startHint")}
                                    </p>
                                )}
                                {/* v0.24.0 (LEC-1): why Reveal waits for Start, and what it does in a
                                    closing task, before it happens */}
                                {revealHint && (
                                    <p id="reveal-hint" className="text-xs leading-snug text-muted-foreground" data-reveal-hint="">
                                        {revealHint}
                                    </p>
                                )}
                                {/* v0.20.9 (a lecturer's wish): the task as participants run it, with
                                    this session's settings, in a new tab; /try sends nothing,
                                    so it never counts */}
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <Button asChild size="sm" variant="outline" className="h-auto min-h-9 whitespace-normal py-2 text-balance [&_svg]:shrink-0">
                                        <a
                                            href={participantPreviewPath(locale, meta.taskName, sessionCode)}
                                            target="_blank"
                                            rel="noopener"
                                            aria-describedby="participant-preview-hint"
                                            data-participant-preview=""
                                        >
                                            <Eye className="me-2 h-4 w-4" aria-hidden="true" />
                                            {t("participantPreview.button")}
                                        </a>
                                    </Button>
                                    <p id="participant-preview-hint" className="text-xs leading-snug text-muted-foreground">
                                        {t("participantPreview.hint")}
                                    </p>
                                </div>
                                {/* persistent sr-only live region: a region that mounts together with
                                    its text is unreliable across screen readers, so the visible note
                                    stays presentational and this region does the announcing */}
                                <p role="status" className="sr-only">{copyMessage}</p>
                                {copyMessage && (
                                    <p className="text-xs font-medium text-primary">{copyMessage}</p>
                                )}
                            </div>
                        </div>

                        {design && <DesignSection taskName={meta.taskName} design={design} groups={liveData.groups ?? null} counts={liveData.assignmentCounts ?? null} />}

                        <InfoDisclosure title={t("overview.utilities.title")}>
                            <div className="space-y-4">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" onClick={() => window.open(joinUrl, "_blank", "noopener")}>
                                        <ExternalLink className="me-2 h-4 w-4" aria-hidden="true" />
                                        {/* v0.36.3 (interviews with lecturers): that a new tab opens */}
                                        <span className="flex min-w-0 flex-col items-start text-left rtl:text-right">
                                            <span>{translateTask("pages.instructor.selected.previewButton")}</span>
                                            <span className="text-xs font-normal text-muted-foreground">{t("overview.utilities.opensNewTab")}</span>
                                        </span>
                                    </Button>
                                    <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" disabled={isReadOnly || pendingAction !== null || participantCount === 0} onClick={() => void executeExportCsv()}>
                                        <Download className="me-2 h-4 w-4" />
                                        {t("overview.utilities.exportCsv")}
                                    </Button>
                                    {/* v0.32.0: the trial file, for a task that has one */}
                                    {hasTrialFile(meta.taskName) && (
                                        <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" disabled={isReadOnly || pendingAction !== null || participantCount === 0} onClick={() => void executeExportCsv("exportTrialCsv")} data-export-trials="">
                                            <Download className="me-2 h-4 w-4" />
                                            {t("overview.utilities.exportTrialCsv")}
                                        </Button>
                                    )}
                                    {/* v0.25.0: the codebook of this task's class CSV, a public page */}
                                    <Button asChild variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0">
                                        <a href={`/${locale}/codebook/${encodeURIComponent(meta.taskName)}`} target="_blank" rel="noopener" data-codebook-link="">
                                            <BookOpen className="me-2 h-4 w-4" aria-hidden="true" />
                                            {t("overview.utilities.codebook")}
                                        </a>
                                    </Button>
                                    <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" disabled={isReadOnly || pendingAction !== null} onClick={() => void executeAction("clone")}>
                                        {t("overview.utilities.clone")}
                                    </Button>
                                    <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" disabled={isReadOnly || pendingAction !== null} onClick={() => setConfirmAction("reset")}>
                                        <RotateCcw className="me-2 h-4 w-4" />
                                        {t("overview.utilities.reset")}
                                    </Button>
                                    {/* prefills the create form for a tweaked rerun ("again,
                                        but with 20 trials") — unlike Clone, nothing is created
                                        until the instructor presses Start */}
                                    <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" onClick={() => router.push(`/instructor?template=${sessionCode}`)}>
                                        <Settings2 className="me-2 h-4 w-4" />
                                        {t("overview.utilities.rerunTweaked")}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0"
                                        onClick={() => void copyText(
                                            `${pageOrigin}/${shareLocale(locale)}/instructor?preset=${encodeLessonPreset({ taskName: meta.taskName, config: meta.config as Record<string, number>, feedbackUrl: meta.feedbackUrl, collectDemographics: meta.collectDemographics || undefined })}`,
                                            t("overview.utilities.lessonLinkLabel")
                                        )}
                                    >
                                        <Link2 className="me-2 h-4 w-4" />
                                        {t("overview.utilities.copyLessonLink")}
                                    </Button>
                                    <FeedbackDialog trigger="button" audience="instructor" className="h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" />
                                </div>

                                <div className="space-y-2 border-t border-border/70 pt-4">
                                    <div className="text-sm font-medium text-foreground/80">{t("rehearsal.title")}</div>
                                    <p className="text-xs leading-relaxed text-muted-foreground">{t("rehearsal.hint")}</p>
                                    <p>
                                        <TutorialInlineLink slug="generalprobe" />
                                    </p>
                                    {(liveData.testSummaryCount ?? 0) > 0 && (
                                        <p className="text-sm font-medium text-emerald-700" role="status">
                                            {t("rehearsal.pipelineOk", { count: liveData.testSummaryCount ?? 0 })}
                                        </p>
                                    )}
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <Button variant="outline" className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0" onClick={() => window.open(`${joinUrl}&test=1`, "_blank", "noopener")}>
                                            <ExternalLink className="me-2 h-4 w-4" />
                                            {t("rehearsal.testRunButton")}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0"
                                            disabled={isReadOnly || pendingAction !== null || meta.status === "ended" || ((liveData.testSummaryCount ?? 0) === 0 && participantCount === 0)}
                                            onClick={() => setConfirmAction("simulate")}
                                        >
                                            <FlaskConical className="me-2 h-4 w-4" />
                                            {t("rehearsal.simulateButton", { count: 25 })}
                                        </Button>
                                    </div>
                                    {(liveData.testSummaryCount ?? 0) === 0 && participantCount === 0 && (
                                        <p className="text-xs text-muted-foreground">{t("rehearsal.seedHint")}</p>
                                    )}
                                </div>

                                <div className="space-y-2 border-t border-border/70 pt-4">
                                    <Label htmlFor="successor-code" className="text-sm font-medium text-foreground/80">
                                        {t("successor.label")}
                                    </Label>
                                    {meta.successorCode ? (
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            {t("successor.linkedNote", { code: meta.successorCode })}
                                        </p>
                                    ) : (
                                        <>
                                            <form onSubmit={(event) => void executeLinkSuccessor(event)} className="flex gap-2">
                                                <Input
                                                    id="successor-code"
                                                    maxLength={6}
                                                    value={successorInput}
                                                    disabled={isReadOnly}
                                                    {...cleanedFieldHandlers(cleanTypedCode, setSuccessorInput)}
                                                    onKeyDown={typeArabicB}
                                                    placeholder={t("successor.placeholder")}
                                                    className="flex-1 font-mono uppercase tracking-[0.18em]"
                                                />
                                                <Button
                                                    type="submit"
                                                    variant="outline"
                                                    disabled={isReadOnly || pendingAction !== null || successorInput.trim().length !== 6}
                                                >
                                                    <Link2 className="me-2 h-4 w-4" />
                                                    {t("successor.button")}
                                                </Button>
                                            </form>
                                            <p className="text-xs text-muted-foreground">{t("successor.hint")}</p>
                                            {successorError && <p className="text-sm text-destructive">{successorError}</p>}
                                        </>
                                    )}
                                </div>

                                {/* v0.24.0: only with a key the server accepted (LEC-10), masked until
                                    asked for, since the dashboard is often mirrored to the projector;
                                    copying works without showing it (LEC-4) */}
                                {instructorToken && !isReadOnly && (
                                    <div className="space-y-2 border-t border-border/70 pt-4">
                                        <div className="text-sm font-medium text-foreground/80">{t("tokenBackup.entryTitle")}</div>
                                        <p className="text-sm leading-relaxed text-muted-foreground">{t("tokenBackup.instruction")}</p>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <code className="min-w-[8rem] flex-1 break-all rounded-xl border border-border/70 bg-muted/20 px-3 py-2 font-mono text-xs text-foreground" data-token-backup={showTokenBackup ? "shown" : "masked"}>
                                                {showTokenBackup ? instructorToken : `${"\u2022".repeat(12)}${instructorToken.slice(-4)}`}
                                            </code>
                                            <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal py-1.5" aria-pressed={showTokenBackup} onClick={() => setShowTokenBackup((shown) => !shown)}>
                                                {showTokenBackup ? t("tokenBackup.hideButton") : t("tokenBackup.showButton")}
                                            </Button>
                                            <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal py-1.5" onClick={() => void copyText(instructorToken, t("tokenBackup.copyLabel"))}>
                                                {t("tokenBackup.copyButton")}
                                            </Button>
                                        </div>
                                        {/* v0.26 (LEC-4): a shared lecture-hall PC keeps the key until it is
                                            forgotten here; also after End, as long as the session exists */}
                                        <p className="text-xs leading-relaxed text-muted-foreground">{t("tokenBackup.forgetHint")}</p>
                                        <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal py-1.5" disabled={pendingAction !== null} onClick={() => setConfirmAction("forget")} data-forget-key="">
                                            {t("tokenBackup.forgetButton")}
                                        </Button>
                                    </div>
                                )}

                                <div className="space-y-2 border-t border-border/70 pt-4">
                                    <div className="text-sm font-medium text-foreground/80">{t("publish.title")}</div>
                                    <p className="text-sm leading-relaxed text-muted-foreground">{t("publish.description")}</p>
                                    <p>
                                        <TutorialInlineLink slug="daten" />
                                    </p>
                                    {publication && (
                                        <p className="text-sm font-medium text-success">{t("publish.publishedNote")}</p>
                                    )}
                                    {autoPublication && autoState && (
                                        <div className="space-y-3 rounded-2xl border border-border/80 bg-muted/20 p-4" data-auto-publication={autoState}>
                                            <p className={cn("text-sm leading-relaxed", autoState === "published" ? "font-medium text-success" : "text-foreground/80")}>
                                                {autoState === "pending"
                                                    ? t("publish.auto.pending")
                                                    : autoState === "published"
                                                        ? t("publish.auto.published")
                                                        : autoState === "held"
                                                            ? t("publish.auto.held")
                                                            : autoState === "tooFew"
                                                                ? t("publish.auto.tooFew", { min: MIN_PUBLISH_PARTICIPANTS })
                                                                : t("publish.auto.offNote")}
                                            </p>
                                            {autoState === "pending" && (
                                                <Button
                                                    variant="outline"
                                                    className="h-auto min-h-11 whitespace-normal"
                                                    disabled={pendingAction !== null}
                                                    onClick={() => void executeAutoPublishOff()}
                                                >
                                                    {t("publish.auto.offButton")}
                                                </Button>
                                            )}
                                            {autoState === "published" && (
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <a
                                                        href={`/${locale}/rankings?task=${encodeURIComponent(meta.taskName)}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                                                    >
                                                        {t("publish.auto.viewButton")}
                                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                    </a>
                                                    <Button
                                                        variant="outline"
                                                        className="h-auto min-h-11 whitespace-normal"
                                                        disabled={pendingAction !== null}
                                                        onClick={() => void executeAutoUnpublish(autoPublication.manageToken)}
                                                    >
                                                        {t("publish.auto.unpublishButton")}
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="h-auto min-h-11 whitespace-normal"
                                                        disabled={pendingAction !== null}
                                                        onClick={openPublishForm}
                                                    >
                                                        {t("publish.auto.addInstitutionButton")}
                                                    </Button>
                                                </div>
                                            )}
                                            {autoState === "published" && addInstitutionHint && (
                                                <p className="text-sm text-muted-foreground">{t("publish.auto.addInstitutionHint")}</p>
                                            )}
                                            {(autoState === "pending" || autoState === "published") && autoManageUrl && (
                                                <div className="space-y-2 border-t border-border/60 pt-3">
                                                    <Label htmlFor="auto-manage-link" className="text-sm font-medium text-foreground/80">
                                                        {t("publish.auto.linkLabel")}
                                                    </Label>
                                                    <div className="flex flex-col gap-2 sm:flex-row">
                                                        <Input
                                                            id="auto-manage-link"
                                                            readOnly
                                                            value={autoManageUrl}
                                                            aria-describedby="auto-manage-link-hint"
                                                            onFocus={(event) => event.currentTarget.select()}
                                                            className="font-mono text-xs"
                                                        />
                                                        <Button
                                                            variant="outline"
                                                            className="h-auto min-h-11 shrink-0 whitespace-normal"
                                                            onClick={() => void copyText(autoManageUrl, t("publish.auto.linkLabel"))}
                                                        >
                                                            {t("publish.auto.copyLinkButton")}
                                                        </Button>
                                                    </div>
                                                    <p id="auto-manage-link-hint" className="text-xs leading-relaxed text-muted-foreground">{t("publish.auto.linkHint")}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <InfoDisclosure title={t("publish.disclosureTitle")} defaultOpen={Boolean(publication)}>
                                        <div className="space-y-5">
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="publish-country" className="text-sm font-medium text-foreground/80">
                                                        {t("publish.countryLabel")}
                                                    </Label>
                                                    <select
                                                        id="publish-country"
                                                        value={publishCountry}
                                                        onChange={(event) => setPublishCountry(event.target.value)}
                                                        disabled={isReadOnly}
                                                        className="flex h-12 w-full rounded-2xl border border-input bg-white/90 px-4 py-2 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                                                    >
                                                        <option value="" disabled>{t("publish.countryPlaceholder")}</option>
                                                        {COUNTRIES.map((country) => (
                                                            <option key={country.code} value={country.code}>{country.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="publish-institution" className="text-sm font-medium text-foreground/80">
                                                        {t("publish.institutionLabel")}
                                                    </Label>
                                                    <Input
                                                        id="publish-institution"
                                                        value={publishInstitution}
                                                        maxLength={120}
                                                        disabled={isReadOnly}
                                                        onChange={(event) => setPublishInstitution(event.target.value)}
                                                        placeholder={t("publish.institutionPlaceholder")}
                                                    />
                                                </div>
                                                <div className="space-y-2 sm:col-span-2">
                                                    <Label htmlFor="publish-label" className="text-sm font-medium text-foreground/80">
                                                        {t("publish.labelLabel")}
                                                    </Label>
                                                    <Input
                                                        id="publish-label"
                                                        value={publishLabel}
                                                        maxLength={120}
                                                        disabled={isReadOnly}
                                                        onChange={(event) => setPublishLabel(event.target.value)}
                                                        placeholder={t("publish.labelPlaceholder")}
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-3">
                                                <Button
                                                    className="h-auto min-h-11 whitespace-normal"
                                                    disabled={isReadOnly || pendingAction !== null || publishableCount < MIN_PUBLISH_PARTICIPANTS || meta.isTest === true || hasDesignCondition || taskNotRanked}
                                                    onClick={() => void executePublish()}
                                                >
                                                    {publication ? t("publish.republishButton") : t("publish.publishButton")}
                                                </Button>
                                                {publication && (
                                                    <Button
                                                        variant="outline"
                                                        className="h-auto min-h-11 whitespace-normal"
                                                        disabled={isReadOnly || pendingAction !== null}
                                                        onClick={() => void executeUnpublish()}
                                                    >
                                                        {t("publish.unpublishButton")}
                                                    </Button>
                                                )}
                                            </div>

                                            {/* v0.24.0 (A11Y-4): always mounted, so the outcome of Publish and
                                                Unpublish is announced; the visible line below stays presentational */}
                                            <p role="status" className="sr-only">{publishNoteText}</p>
                                            {meta.isTest === true ? (
                                                <p className="text-sm font-medium text-amber-800">{t("publish.testDataNote")}</p>
                                            ) : taskNotRanked ? (
                                                <p className="text-sm text-muted-foreground" data-publish-task-not-ranked="">{t("publish.taskNotRankedNote")}</p>
                                            ) : hasDesignCondition ? (
                                                <p className="text-sm text-muted-foreground">{t("publish.designNotRankedNote")}</p>
                                            ) : publishNote ? (
                                                <p className={cn("text-sm font-medium", publishNoteClassName)}>{publishNoteText}</p>
                                            ) : publishableCount < MIN_PUBLISH_PARTICIPANTS ? (
                                                <p className="text-sm text-muted-foreground">
                                                    {t("publish.minNote", { min: MIN_PUBLISH_PARTICIPANTS, count: publishableCount })}
                                                </p>
                                            ) : null}

                                            {meta.collectDemographics === true && (
                                                <p className="text-xs text-muted-foreground">
                                                    {t("publish.demographicsMinNote", { min: MIN_DEMOGRAPHICS_RESPONDENTS, cell: MIN_DEMOGRAPHICS_CELL })}
                                                    {" "}
                                                    {t("publish.demographicsStepNote", { min: MIN_DEMOGRAPHICS_RESPONDENTS })}
                                                </p>
                                            )}

                                            {publication && (
                                                <div className="space-y-3 rounded-2xl border border-border/80 bg-muted/20 p-4">
                                                    <div className="text-sm font-medium text-foreground/80">{t("publish.coil.title")}</div>
                                                    <p className="text-sm leading-relaxed text-muted-foreground">{t("publish.coil.description")}</p>

                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <a
                                                            href={`/${locale}/rankings?task=${encodeURIComponent(meta.taskName)}&a=${publication.publicationId}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                                                        >
                                                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                            {t("publish.coil.viewEntry")}
                                                        </a>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => void copyText(
                                                                `${pageOrigin}/${shareLocale(locale)}/rankings?task=${encodeURIComponent(meta.taskName)}&a=${publication.publicationId}`,
                                                                t("publish.coil.compareLinkLabel")
                                                            )}
                                                        >
                                                            <Copy className="me-2 h-3.5 w-3.5" />
                                                            {t("publish.coil.copyCompareLink")}
                                                        </Button>
                                                    </div>

                                                    {publication.coilCompare ? (
                                                        <div className="space-y-1">
                                                            <p className="text-sm font-medium text-success">{t("publish.coil.linkedNote")}</p>
                                                            <a
                                                                href={`/${locale}/rankings/compare?a=${publication.coilCompare.a}&b=${publication.coilCompare.b}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                                                            >
                                                                {t("publish.coil.openCompare")}
                                                            </a>
                                                        </div>
                                                    ) : publication.coilLinkCode ? (
                                                        <div className="space-y-2">
                                                            <div className="text-xs font-medium text-muted-foreground">{t("publish.coil.codeLabel")}</div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <code className="rounded-xl border border-border/70 bg-card px-3 py-2 font-mono text-lg font-semibold tracking-[0.3em] text-foreground">
                                                                    {publication.coilLinkCode}
                                                                </code>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => void copyText(publication.coilLinkCode ?? "", t("publish.coil.codeCopyLabel"))}
                                                                >
                                                                    <Copy className="me-2 h-3.5 w-3.5" />
                                                                    {t("publish.coil.copyCode")}
                                                                </Button>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">{t("publish.coil.createdHint")}</p>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-3">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                disabled={coilPending !== null}
                                                                onClick={() => void executeCoilCreate()}
                                                            >
                                                                <Link2 className="me-2 h-3.5 w-3.5" />
                                                                {t("publish.coil.createButton")}
                                                            </Button>
                                                            <div className="space-y-2">
                                                                <Label htmlFor="coil-code" className="text-xs font-medium text-muted-foreground">
                                                                    {t("publish.coil.redeemLabel")}
                                                                </Label>
                                                                <div className="flex gap-2">
                                                                    <Input
                                                                        id="coil-code"
                                                                        maxLength={8}
                                                                        value={coilInput}
                                                                        {...cleanedFieldHandlers(cleanTypedCode, setCoilInput)}
                                                                        onKeyDown={typeArabicB}
                                                                        placeholder={t("publish.coil.redeemPlaceholder")}
                                                                        className="flex-1 font-mono uppercase tracking-[0.18em]"
                                                                    />
                                                                    <Button
                                                                        variant="outline"
                                                                        disabled={coilPending !== null || coilInput.trim().length !== 8}
                                                                        onClick={() => void executeCoilRedeem()}
                                                                    >
                                                                        {t("publish.coil.redeemButton")}
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {coilError && <p className="text-sm font-medium text-destructive">{coilError}</p>}
                                                </div>
                                            )}
                                        </div>
                                    </InfoDisclosure>
                                </div>

                                <div className="border-t border-border/70 pt-4">
                                    <InfoDisclosure title={t("tools.detailsTitle")}>
                                        <div className="space-y-4">
                                            <MetaRow
                                                items={[
                                                    { label: t("overview.access.created"), value: formatTimestamp(meta.createdAtIso) },
                                                    { label: t("overview.access.started"), value: formatTimestamp(meta.startedAtIso) },
                                                    { label: t("overview.access.ended"), value: formatTimestamp(meta.endedAtIso) },
                                                    { label: t("header.meta.taskVersion"), value: meta.taskVersion }
                                                ]}
                                                className="sm:grid-cols-2"
                                            />
                                            {taskEntry && (
                                                <div className="rounded-2xl border border-border/80 bg-muted/20 p-4">
                                                    <div className="text-sm font-medium text-foreground">{t("overview.access.projectorOutput")}</div>
                                                    <p className="mt-1 text-sm leading-relaxed text-foreground/75">{taskEntry.projectorOutput}</p>
                                                </div>
                                            )}
                                            {taskEntry && (
                                                <div className="space-y-2 rounded-2xl border border-border/80 bg-muted/20 p-4">
                                                    <div className="text-sm font-medium text-foreground">{t("overview.utilities.taskNote")}</div>
                                                    <p>{taskEntry.studentAction}</p>
                                                    <p>{taskEntry.principle}</p>
                                                </div>
                                            )}
                                        </div>
                                    </InfoDisclosure>
                                </div>

                                <div className="border-t border-border/70 pt-4">
                                    <Button
                                        variant="outline"
                                        className="w-full h-auto min-h-11 whitespace-normal text-balance [&_svg]:shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        disabled={isReadOnly || pendingAction !== null}
                                        onClick={() => setConfirmAction("purge")}
                                    >
                                        <Trash2 className="me-2 h-4 w-4" />
                                        {t("overview.utilities.purge")}
                                    </Button>
                                </div>
                            </div>
                        </InfoDisclosure>
                    </CardContent>
                </Card>

                {/* v0.25 (LEC-2): the deletion deadline before the start and while the session runs */}
                {deletionDeadline && (
                    <p className="rounded-2xl border border-border/80 bg-muted/30 px-4 py-3 text-sm text-foreground/80" data-session-deadline={meta.status}>
                        {meta.status === "created"
                            ? t("sessionDeadline.created", { deadline: deletionDeadline })
                            : t("sessionDeadline.running", { deadline: deletionDeadline, hours: ENDED_RETENTION_HOURS })}
                    </p>
                )}

                {meta.status === "ended" && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/80 px-4 py-3">
                        <p className="text-sm font-medium text-amber-900" data-export-deadline={endedDeadline ? "known" : "unknown"}>
                            {endedDeadline ? t("exportDeadline.note", { deadline: endedDeadline }) : t("sessionDeadline.running", { deadline: "–", hours: ENDED_RETENTION_HOURS })}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <a
                                href={`/${locale}/codebook/${encodeURIComponent(meta.taskName)}`}
                                target="_blank"
                                rel="noopener"
                                className="text-sm font-medium text-amber-900 underline underline-offset-4 hover:text-amber-950"
                            >
                                {t("overview.utilities.codebook")}
                            </a>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={isReadOnly || pendingAction !== null || participantCount === 0}
                                onClick={() => void executeExportCsv()}
                            >
                                <Download className="me-2 h-4 w-4" />
                                {t("overview.utilities.exportCsv")}
                            </Button>
                        </div>
                    </div>
                )}

                {/* v1.0.1: the support card (src/lib/supportCard.ts), under the export row of an ended
                    session that has results: never while students work, never under the projector
                    overlay, on a read-only dashboard or in a rehearsal; no analytics event */}
                {meta.status === "ended" && !showProjector && !isReadOnly && !meta.isTest && participantCount > 0 && (
                    <SupportCard locale={locale} sessionCode={sessionCode} participantCount={participantCount} downloaded={classFileDownloaded} />
                )}

                {/* v0.21.1: the news card, only before the start and after the end, never while
                    students work, never under the projector overlay and not on a read-only dashboard
                    (the lecture-hall PC); it links to /news in a new tab */}
                {(meta.status === "created" || meta.status === "ended") && !showProjector && !isReadOnly && (
                    <NewsCard placement={meta.status === "ended" ? "ended" : "created"} locale={locale} />
                )}

                <Card className="flex flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-2 border-b border-border/70 px-4 py-2.5 sm:px-5">
                        {showDiagnostics ? (
                            <Settings2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : (
                            <BarChart3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        )}
                        <h2 className="text-sm font-semibold tracking-tight text-foreground">
                            {showDiagnostics ? t("diagnostics.title") : t("results.title")}
                        </h2>
                        {!showDiagnostics && hasResults && (resultsHidden ? (
                            <Badge variant="secondary">{t("results.hiddenBadge")}</Badge>
                        ) : (
                            <Badge className="border-transparent bg-success/15 text-success hover:bg-success/15">{t("results.visibleBadge")}</Badge>
                        ))}
                        <button
                            type="button"
                            onClick={() => setShowDiagnostics((previous) => !previous)}
                            aria-pressed={showDiagnostics}
                            className={cn(
                                "ms-auto rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                                showDiagnostics
                                    ? "border-primary/40 bg-primary/10 text-primary"
                                    : "border-border/80 bg-card text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {t("panels.diagnostics")}
                        </button>
                    </div>

                    <div className="p-4 sm:p-5">
                        {showDiagnostics ? (
                            <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">{t("diagnostics.description")}</p>
                                {participantCount === 0 || !diagnostics ? (
                                    <p className="text-sm text-muted-foreground">{t("diagnostics.empty")}</p>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        <DiagnosticsMetric label={t("diagnostics.metrics.highSuspect")} value={String(diagnostics.highSuspectCount)} />
                                        <DiagnosticsMetric label={t("diagnostics.metrics.highTimeout")} value={String(diagnostics.highTimeoutCount)} />
                                        <DiagnosticsMetric label={t("diagnostics.metrics.lowPrecision")} value={String(diagnostics.lowPrecisionCount)} />
                                        <DiagnosticsMetric label={t("diagnostics.metrics.focusLost")} value={String(diagnostics.highFocusLostCount)} />
                                        <DiagnosticsMetric label={t("diagnostics.metrics.medianWidth")} value={t("diagnostics.metrics.medianWidthValue", { width: String(diagnostics.medianViewportWidth) })} />
                                        {liveData.devices && (
                                            <DiagnosticsMetric
                                                label={t("diagnostics.metrics.devices")}
                                                value={(["laptop", "phone", "tablet", "unknown"] as const).map((device) => t(`diagnostics.deviceCounts.${device}`, { count: (liveData.devices!.allCounts ?? liveData.devices!.counts)[device] })).join(" · ")}
                                            />
                                        )}
                                    </div>
                                )}
                                {excludedCount > 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        {t("excludedNote", { count: excludedCount })}
                                    </p>
                                )}
                                {afterRevealCount > 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        {t("afterRevealNote", { count: afterRevealCount })}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {liveData.restricted ? (
                                    <div className="rounded-2xl border border-dashed border-border/80 bg-muted/15 px-6 py-10 text-center">
                                        <div className="text-lg font-semibold text-foreground">{t("results.lockedTitle")}</div>
                                        <p className="mt-2 text-sm text-muted-foreground">{t("results.lockedDescription")}</p>
                                    </div>
                                ) : participantCount === 0 || (!aggregate && !liveData.presenter) ? (
                                    meta.status === "created" ? (
                                        <div className="rounded-2xl border border-dashed border-border/80 bg-muted/15 px-6 py-10 text-center">
                                            <div className="text-lg font-semibold text-foreground">{t("results.waitingJoinTitle")}</div>
                                            <p className="mt-2 text-sm text-muted-foreground">{t("results.waitingJoinDescription")}</p>
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl border border-dashed border-border/80 bg-muted/15 px-6 py-10 text-center">
                                            <div className="text-lg font-semibold text-foreground">{t("results.waitingTitle")}</div>
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                {startedCount > 0
                                                    ? t("results.finishedOfStarted", { finished: participantCount, started: startedCount })
                                                    : t("results.waitingDescription")}
                                            </p>
                                        </div>
                                    )
                                ) : (
                                    <>
                                    {/* results combined or by device (v0.15.0): the switch
                                        stays visible, disabled with its reason until both
                                        device groups reach the minimum; outside the hidden
                                        block, so the view can be chosen before the reveal */}
                                    {liveData.devices && (
                                        <DeviceViewToggle
                                            view={resultsView}
                                            evaluation={deviceEvaluation}
                                            notice={deviceNotice}
                                            requirementKey={getTaskDefinition(meta.taskName)?.deviceSplitUnavailableKey}
                                            onChange={(view) => {
                                                setDeviceNotice(null)
                                                setResultsView(view)
                                            }}
                                        />
                                    )}
                                    {/* the individual lines of the main figure (v0.16.2): dashboard
                                        and projector only, never published; v0.17.0: also of a
                                        further figure */}
                                    {(liveData.presenter?.plot?.individuals || liveData.presenter?.supplementary?.some((item) => item.plot.individuals)) && (
                                        <button
                                            type="button"
                                            aria-pressed={showIndividuals}
                                            onClick={() => setShowIndividuals((shown) => !shown)}
                                            data-individuals-toggle={showIndividuals ? "on" : "off"}
                                            className={cn(
                                                "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2",
                                                showIndividuals ? "border-primary bg-primary/10 text-primary" : "border-border/80 bg-card text-foreground hover:bg-muted/40"
                                            )}
                                        >
                                            {t("results.presenter.individualsToggle")}
                                        </button>
                                    )}
                                    <div className="relative">
                                        <div className={cn("space-y-6 transition-all", resultsHidden && "select-none blur-md")} inert={resultsHidden || undefined}>
                                            {/* v0.25: a task's views and panel show the session's material language */}
                                            <SessionMaterialLanguageProvider language={meta.materialLanguage}>
                                            {resultsView === "device" && liveData.devices && deviceEvaluation.available ? (
                                                <DeviceSplitView
                                                    evaluation={deviceEvaluation}
                                                    experimental={experimental}
                                                    renderGroup={(device) => (
                                                        <ResultsSection
                                                            data={liveData.devices![device]}
                                                            compact
                                                            experimental={experimental}
                                                            taskEntry={resultsTaskEntry}
                                                            distributionLabel={distributionLabel}
                                                            benchmark={headline?.benchmark}
                                                            TaskSummaryView={TaskSummaryView}
                                                            extents={deviceExtents}
                                                            showIndividuals={showIndividuals}
                                                        />
                                                    )}
                                                >
                                                    <TeachingNote
                                                        teachingNote={resultsTaskEntry?.teachingNote}
                                                        discussionQuestions={taskEntry?.discussionQuestions}
                                                        afterRevealNote={!resultsHidden && liveData.presenter?.afterRevealNoteKey ? translateMaybe(translateTask, liveData.presenter.afterRevealNoteKey, "") : undefined}
                                                    />
                                                </DeviceSplitView>
                                            ) : (
                                                <ResultsSection
                                                    data={{ aggregate, distribution, presenter: liveData.presenter, paired: liveData.paired, groups: liveData.groups }}
                                                    compact={false}
                                                    sessionCounts={{ started: startedCount + repeatRunCount, finished: participantCount + repeatRunCount, afterReveal: afterRevealCount }}
                                                    experimental={experimental}
                                                    taskEntry={resultsTaskEntry}
                                                    distributionLabel={distributionLabel}
                                                    benchmark={headline?.benchmark}
                                                    TaskSummaryView={TaskSummaryView}
                                                    showIndividuals={showIndividuals}
                                                    revealed={!resultsHidden}
                                                    taskPanel={taskRuntime?.ProjectorPanel?.dashboard ? taskRuntime.ProjectorPanel : null}
                                                />
                                            )}
                                            </SessionMaterialLanguageProvider>
                                        </div>

                                        {resultsHidden && (
                                            <div className="absolute inset-0 rounded-2xl bg-background/80 backdrop-blur-sm">
                                                {/* sticky: the reveal CTA stays visible even when the blurred content scrolls */}
                                                <div className="sticky top-6 mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-8 text-center">
                                                    <div className="text-lg font-semibold tracking-tight text-foreground">{t("results.hiddenOverlayTitle")}</div>
                                                    <p className="text-sm font-medium text-foreground/80">
                                                        {t("results.finishedOfStarted", { finished: participantCount, started: startedCount })}
                                                    </p>
                                                    {/* v0.24.0 (LEC-1): a closing task says what the reveal does, or that it already did */}
                                                    <p className="text-sm text-muted-foreground" data-hidden-overlay-description="">
                                                        {collectionClosed
                                                            ? t("results.hiddenOverlayClosedDescription")
                                                            : closesAtReveal
                                                                ? t("results.hiddenOverlayClosingDescription")
                                                                : t("results.hiddenOverlayDescription")}
                                                    </p>
                                                    <Button
                                                        size="sm"
                                                        disabled={isReadOnly || pendingAction !== null || !revealOffered}
                                                        onClick={requestReveal}
                                                    >
                                                        {closesAtReveal && !collectionClosed ? t("controls.revealCloses") : t("controls.reveal")}
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    </>
                                )}

                                {excludedCount > 0 && (
                                    <p className="text-xs text-muted-foreground">
                                        {t("excludedNote", { count: excludedCount })}
                                    </p>
                                )}
                                {afterRevealCount > 0 && (
                                    <p className="text-xs text-muted-foreground" data-after-reveal-note="">
                                        {t("afterRevealNote", { count: afterRevealCount })}
                                    </p>
                                )}
                                {/* v0.25 (decision 5): the material language of the runs */}
                                {!liveData.restricted && (
                                    <MaterialLanguageLine taskName={meta.taskName} sessionLanguage={meta.materialLanguage} counts={liveData.materialLanguages} />
                                )}

                                {/* the server sends the counts only under the publication
                                    rule and in steps of ten answers (toDashboardDemographics),
                                    so below it there is nothing to show but the rule; a
                                    dashboard without the key never gets them */}
                                {!liveData.restricted && (meta.collectDemographics || liveData.demographics) ? (
                                    <div className="space-y-3">
                                        <h3 className="text-lg font-semibold tracking-tight text-foreground">{t("results.demographics.title")}</h3>
                                        {liveData.demographics && (
                                            <DemographicsCard
                                                demographics={liveData.demographics}
                                                respondedNote={t("results.demographics.responded", { count: liveData.demographics.respondedCount, total: participantCount })}
                                            />
                                        )}
                                        <p className="text-sm text-muted-foreground">
                                            {t("results.demographics.threshold", { min: MIN_DEMOGRAPHICS_RESPONDENTS, cell: MIN_DEMOGRAPHICS_CELL })}
                                        </p>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                </Card>

                <ConfirmDialog
                    open={confirmAction === "purge"}
                    title={t("confirmDialogs.purgeTitle")}
                    description={t("confirmDialogs.purgeDescription", { code: sessionCode })}
                    confirmLabel={translateTask("common.actions.confirm")}
                    cancelLabel={translateTask("common.actions.cancel")}
                    destructive
                    onConfirm={() => {
                        setConfirmAction(null)
                        void executeAction("purge")
                    }}
                    onCancel={() => setConfirmAction(null)}
                />
                <ConfirmDialog
                    open={confirmAction === "end"}
                    title={t("confirmDialogs.endTitle")}
                    description={t("confirmDialogs.endDescription", { count: midTaskCount })}
                    confirmLabel={translateTask("common.actions.confirm")}
                    cancelLabel={translateTask("common.actions.cancel")}
                    destructive
                    onConfirm={() => {
                        setConfirmAction(null)
                        void executeAction("end")
                    }}
                    onCancel={() => setConfirmAction(null)}
                />
                <ConfirmDialog
                    open={confirmAction === "reset"}
                    title={t("confirmDialogs.resetTitle")}
                    description={t("confirmDialogs.resetDescription")}
                    confirmLabel={translateTask("common.actions.confirm")}
                    cancelLabel={translateTask("common.actions.cancel")}
                    onConfirm={() => {
                        setConfirmAction(null)
                        void executeAction("reset")
                    }}
                    onCancel={() => setConfirmAction(null)}
                />
                {/* v0.24.0 (LEC-1): a closing reveal while students are still working */}
                <ConfirmDialog
                    open={confirmAction === "reveal"}
                    title={t("confirmDialogs.revealTitle")}
                    description={t("confirmDialogs.revealDescription", { count: revealLeavesOut })}
                    confirmLabel={t("confirmDialogs.revealConfirm")}
                    cancelLabel={translateTask("common.actions.cancel")}
                    destructive
                    onConfirm={() => {
                        setConfirmAction(null)
                        void executeRevealStage("aggregate")
                    }}
                    onCancel={() => setConfirmAction(null)}
                />
                <ConfirmDialog
                    open={confirmAction === "simulate"}
                    title={t("confirmDialogs.simulateTitle")}
                    description={t("confirmDialogs.simulateDescription")}
                    confirmLabel={translateTask("common.actions.confirm")}
                    cancelLabel={translateTask("common.actions.cancel")}
                    onConfirm={() => {
                        setConfirmAction(null)
                        void executeAction("simulate", { count: 25 })
                    }}
                    onCancel={() => setConfirmAction(null)}
                />
                {/* v0.26 (LEC-4): forgetting the key needs the backup code to undo */}
                <ConfirmDialog
                    open={confirmAction === "forget"}
                    title={t("confirmDialogs.forgetTitle")}
                    description={t("confirmDialogs.forgetDescription", { code: sessionCode })}
                    confirmLabel={t("confirmDialogs.forgetConfirm")}
                    cancelLabel={translateTask("common.actions.cancel")}
                    destructive
                    onConfirm={() => {
                        setConfirmAction(null)
                        handleForgetKey()
                    }}
                    onCancel={() => setConfirmAction(null)}
                />

                {showProjector && (
                    // v0.25: the task's panel on the projector in the session's material language
                    <SessionMaterialLanguageProvider language={meta.materialLanguage}>
                    <ProjectorView
                        joinUrl={joinUrl}
                        sessionCode={sessionCode}
                        participantCount={participantCount}
                        joinedCount={joinedCount}
                        startedCount={startedCount}
                        afterRevealCount={afterRevealCount}
                        repeatRunCount={repeatRunCount}
                        revealStage={meta.revealStage}
                        isTest={meta.isTest === true}
                        experimental={meta.experimental ?? isExperimentalConfig(taskEntry, meta.config)}
                        valueFormat={taskEntry?.distribution.valueFormat}
                        steps={taskEntry?.distribution.steps}
                        benchmark={headline?.benchmark}
                        classMedian={distribution ? computeMedian(distribution.values.filter((value) => Number.isFinite(value))) : null}
                        distribution={distribution}
                        presenter={liveData.presenter}
                        showIndividuals={showIndividuals}
                        groups={liveData.groups ?? null}
                        deviceSplit={resultsView === "device" && liveData.devices && deviceEvaluation.available
                            ? {
                                evaluation: deviceEvaluation,
                                extents: deviceExtents,
                                laptop: { presenter: liveData.devices.laptop.presenter, groups: liveData.devices.laptop.groups },
                                phone: { presenter: liveData.devices.phone.presenter, groups: liveData.devices.phone.groups },
                                showIndividuals
                            }
                            : null}
                        distributionLabel={distributionLabel}
                        taskName={meta.taskName}
                        taskDisplayName={taskEntry?.displayName || meta.taskName}
                        taskInstructorName={sessionInstructorName || taskEntry?.displayName || meta.taskName}
                        canStart={!isReadOnly && pendingAction === null && meta.status === "created" && !versionOutdated}
                        onStart={() => void executeAction("start")}
                        onExit={() => setShowProjector(false)}
                    />
                    </SessionMaterialLanguageProvider>
                )}
            </div>
        </div>
    )
}
