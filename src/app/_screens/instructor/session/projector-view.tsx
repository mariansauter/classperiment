"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { useLocale, useTranslations } from "next-intl"
import { ArrowLeft } from "lucide-react"

import { ConditionsPlot, formatMetricNumber, formatMetricValue, getMetricUnit, translateMaybe, useFillBox } from "@/components/presenter/ConditionsPlot"
import { AnnotationLines } from "@/components/presenter/AnnotationLines"
import { LevelCountsTable } from "@/components/presenter/LevelCountsTable"
import { ItemBreakdownTable } from "@/components/presenter/ItemBreakdown"
import { describeOutcomeGroups, GroupTable, useGroupDirectionText, useGroupEmptyText } from "@/components/presenter/GroupComparison"
import { formatLabelColon, formatLabelValue } from "@/components/presenter/labelText"
import { GroupDotPlot } from "@/components/presenter/GroupDotPlot"
import { HeroDotsPlot, HeroDotsStrip } from "@/components/presenter/HeroDots"
import { NotInMainReasonsLine, PairedMeasuresHeader, PairedStackGroup } from "@/components/presenter/PairedMeasures"
import { SubgroupDotPlot, useSubgroupCountsLine, useSubgroupSetView, useSubgroupShareLine } from "@/components/presenter/Subgroups"
import { QRCodeSvg } from "@/components/ui/qr-code-svg"
import { compareToBenchmark } from "@/lib/benchmark"
import { buildHistogramBins, buildIntegerHistogramBins, formatStepValue, stepHistogramOptions, type HistogramSteps } from "@/lib/histogram"
import { createDelayFormatter, type DelayFormatter } from "@/lib/delayDisplay"
import { COMPARED_DEVICE_CLASSES } from "@/lib/deviceClass"
import { DEVICE_MIN_PER_GROUP, deviceColumnFigure, type ComparedDevice, type DeviceSplitEvaluation, type DeviceSplitExtents, type PlotExtent } from "@/lib/deviceSplit"
import { DD_HISTOGRAM_OPTIONS } from "@/lib/tasks/delayDiscountingLogic"
import { fitProjectorTable, fitProjectorTitle, projectorTitleMin, projectorTitleOverflow, PROJECTOR_TITLE_MIN, projectorCompanionColumns, projectorCompanionPlacement, projectorFigureFloor, projectorGroupTextSize, PROJECTOR_BESIDE_MIN_WIDTH } from "@/lib/projectorLayout"
import { formatPresenterHistogramBin, formatPresenterHistogramValue, getPresenterDefinition, localisePresenterNumberText, presenterUnitSuffix, deriveMainResultCounts, hasPresenterInterval, mainResultFinished, presenterPlotGroupCounts, type GroupComparisonData, type GroupOutcomeData, type InstructorPresenterData, type InstructorPresenterSnapshot, type PresenterAnnotation, type PresenterScatter, type PresenterSubgroups, type PresenterSubgroupSet, type PresenterSupplementaryPlot } from "@/lib/tasks/instructorPresenter"
import { PairScatter } from "@/components/presenter/PairScatter"
import { scatterCompanionRows, scatterMode } from "@/lib/presenterScatter"
import type { TaskEffectBenchmark } from "@/lib/tasks/taskMetadata"
import { getTaskIcon } from "@/lib/tasks/taskIcons"
import { getTask } from "@/lib/tasks/registry"
import { TaskIconGlyph } from "@/components/ui/task-icon-glyph"
import { cn } from "@/lib/utils"

export interface ProjectorViewProps {
    joinUrl: string
    sessionCode: string
    participantCount: number
    joinedCount: number
    revealStage: "hidden" | "aggregate"
    // rehearsal: watermark every projector frame so simulated data can never
    // pass for a real class result
    isTest?: boolean
    // the task's "experimental" status: a badge next to the task name
    experimental?: boolean
    // delay discounting: the hero is a step of the delay scale, shown as time
    valueFormat?: "delayStage"
    // v0.16.7: a headline of steps (DRM): the distribution rows, one per step
    steps?: HistogramSteps
    // the class distribution: shown in place of the figure when the
    // presenter has no plot (one outcome per student)
    distribution?: { values: number[] } | null
    // canonical-effect benchmark (Core tasks): typical lab range + citation,
    // shown as one line under the header once results are revealed
    benchmark?: TaskEffectBenchmark
    classMedian?: number | null
    // the main-result line (v0.16.0): devices that began the task, and the
    // summaries left out because they arrived after a closing reveal
    startedCount?: number
    afterRevealCount?: number
    // repeated runs kept apart from a device's earlier run (v0.16.1): runs
    // of the main-result line (started and finished), never participants
    repeatRunCount?: number
    presenter: InstructorPresenterData
    // v0.16.2: every person's pair as faint lines in the main figure, as
    // the dashboard's switch says (never published)
    showIndividuals?: boolean
    // a between-subjects session: the group comparison takes the place of
    // the hero and the plot once the results are revealed
    groups?: GroupComparisonData | null
    // the view by device (v0.15.0), when the dashboard has it selected: the
    // same results for laptop/desktop and smartphone side by side
    deviceSplit?: ProjectorDeviceSplit | null
    distributionLabel: string | null
    taskName: string
    taskDisplayName: string
    // the scientific name: shown once the results are revealed; before, the
    // room sees the neutral student name
    taskInstructorName?: string
    // v0.36.3 (interviews with lecturers, 2026-12): the lecturer can start
    // the session from the large QR code instead of leaving it first
    canStart?: boolean
    onStart?: () => void
    onExit: () => void
}

export interface ProjectorDeviceGroup {
    presenter: InstructorPresenterData
    groups: GroupComparisonData | null
}

export interface ProjectorDeviceSplit {
    evaluation: DeviceSplitEvaluation
    // the pooled bounds of both groups' figures: one axis for both columns
    extents?: DeviceSplitExtents | null
    laptop: ProjectorDeviceGroup
    phone: ProjectorDeviceGroup
    // v0.16.2: the individual lines in both columns
    showIndividuals?: boolean
}

// v0.17.0: the text scale of the figures when the figure box holds two rows
const TWO_ROW_TEXT_SCALE = 0.85

// The TEST DATA watermark. In the results view it used to sit in the top
// right corner over the header and covered the participant count and the
// session code; it is now part of that header (see below).
const TEST_BADGE_LOOK = "rounded-full border border-amber-300/70 bg-amber-400/20 px-[1.2em] py-[0.35em] text-[clamp(0.9rem,2vmin,1.4rem)] font-bold uppercase tracking-[0.18em] text-amber-200"

// v0.21.0: the screen's size for the projector's layout rules
// (projectorLayout.ts): "widthxheight", re-read on every resize; empty on
// the server
function subscribeViewport(onChange: () => void) {
    window.addEventListener("resize", onChange)
    return () => window.removeEventListener("resize", onChange)
}
function useViewport(): { width: number; min: number; key: string } | null {
    const snapshot = useSyncExternalStore(subscribeViewport, () => `${window.innerWidth}x${window.innerHeight}`, () => "")
    if (!snapshot) return null
    const [width, height] = snapshot.split("x").map(Number)
    return width > 0 && height > 0 ? { width, min: Math.min(width, height), key: snapshot } : null
}

function getJoinHost(joinUrl: string) {
    try {
        return new URL(joinUrl).host
    } catch {
        return joinUrl.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "")
    }
}

export function ProjectorView({
    joinUrl,
    sessionCode,
    participantCount,
    joinedCount,
    startedCount,
    afterRevealCount = 0,
    repeatRunCount = 0,
    revealStage,
    isTest,
    experimental,
    valueFormat,
    steps,
    distribution,
    benchmark,
    classMedian,
    presenter,
    showIndividuals = false,
    groups = null,
    deviceSplit = null,
    distributionLabel,
    taskName,
    taskDisplayName,
    taskInstructorName,
    canStart = false,
    onStart,
    onExit
}: ProjectorViewProps) {
    const tBenchmark = useTranslations("common.benchmark")
    const tExperimental = useTranslations("common.experimental")
    const t = useTranslations("pages.instructorSession")
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    const delayFormatter = valueFormat === "delayStage" ? createDelayFormatter(translate) : null
    const rootRef = useRef<HTMLDivElement>(null)
    const exitRef = useRef<HTMLButtonElement>(null)
    const openerRef = useRef<HTMLElement | null>(null)
    // a task's own panel after the reveal (v0.16.4, the truth effect: "Check
    // the facts", every statement with its correction, no ratings)
    const taskPanel = getTask(taskName)?.ProjectorPanel ?? null
    const [panelOpen, setPanelOpen] = useState(false)
    // the panel closes when the results are hidden again or the task
    // changes, so a new reveal opens on the class result
    const panelScope = revealStage === "aggregate" ? taskName : null
    const [openedScope, setOpenedScope] = useState(panelScope)
    if (openedScope !== panelScope) {
        setOpenedScope(panelScope)
        setPanelOpen(false)
    }
    const showPanel = Boolean(taskPanel && panelOpen && revealStage === "aggregate")

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onExit()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [onExit])

    // a11y: modal semantics for the full-screen overlay — hide the app behind
    // the portal from assistive tech and move focus inside; both restored on
    // unmount. Skipping already-hidden siblings guards a double mount
    // (StrictMode) from clobbering attributes it did not set.
    useEffect(() => {
        const portalRoot = rootRef.current
        const hidden: Element[] = []
        for (const el of Array.from(document.body.children)) {
            if (el === portalRoot) continue
            if (el.getAttribute("aria-hidden") === "true") continue
            el.setAttribute("aria-hidden", "true")
            // inert makes the hidden background UNFOCUSABLE too — aria-hidden
            // alone leaves every header link in the Tab order behind the overlay
            el.setAttribute("inert", "")
            hidden.push(el)
        }
        openerRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        exitRef.current?.focus()
        return () => {
            for (const el of hidden) {
                el.removeAttribute("aria-hidden")
                el.removeAttribute("inert")
            }
            openerRef.current?.focus()
            openerRef.current = null
        }
    }, [])

    // Only treat the presenter data as "on screen" once the instructor has revealed it.
    const revealedPresenter = revealStage === "aggregate" ? presenter : null
    const revealedGroups = revealStage === "aggregate" ? groups : null
    const revealedDevices = revealStage === "aggregate" ? deviceSplit : null
    const joinHost = getJoinHost(joinUrl)
    const joinNote = presenter && revealStage === "hidden"
        ? t("projector.resultsHidden")
        : !presenter && revealStage === "aggregate"
            ? t("projector.waitingForResults")
            : null

    // rows of the distribution for a presenter without a plot
    const distributionValues = (distribution?.values ?? []).filter((value) => Number.isFinite(value))
    const distributionBins = revealedPresenter && !revealedPresenter.plot && distributionValues.length > 0
        ? (steps ? buildIntegerHistogramBins(distributionValues, stepHistogramOptions(steps)) : delayFormatter ? buildIntegerHistogramBins(distributionValues, DD_HISTOGRAM_OPTIONS) : buildHistogramBins(distributionValues, 10))
        : []
    const distributionPeak = Math.max(...distributionBins.map((bin) => bin.count), 1)
    const distributionRows = distributionBins.map((bin) => ({
        label: steps ? localisePresenterNumberText(formatStepValue(bin.start, steps.signed), locale) : delayFormatter ? delayFormatter.outcomes(bin.start, bin.end - 1) : formatPresenterHistogramBin(bin, locale),
        count: bin.count,
        proportion: bin.count / distributionPeak
    }))
    const projectorCards = revealedPresenter ? revealedPresenter.cards.filter((item) => item.metric) : []
    // started, finished, valid and not in the main result, each counted once;
    // with a reason card "finished" is the runs with all planned trials
    const mainCounts = revealedPresenter?.mainResult
        ? deriveMainResultCounts({ started: (startedCount ?? participantCount) + repeatRunCount, finished: mainResultFinished(revealedPresenter, participantCount + repeatRunCount, afterRevealCount), valid: revealedPresenter.mainResult.valid, afterReveal: afterRevealCount })
        : null
    // v0.17.0, only for tasks that ask for them: the horizontal hero-dots
    // strip as a full-width row above the main figure, and the companion
    // figure as a second row under it
    const heroStrip = revealedPresenter?.heroDots?.orientation === "horizontal" && revealedPresenter.heroDots.values.length > 0 && revealedPresenter.hero.metric
        ? <HeroDotsStrip dots={revealedPresenter.heroDots} value={revealedPresenter.hero.value} metric={revealedPresenter.hero.metric} fill fillScale={revealedPresenter.plot ? TWO_ROW_TEXT_SCALE : 1} />
        : null
    // v0.18.0 (Lane Q1): or a scatter of the same persons' paired values
    const companion: ProjectorCompanion | null = revealedPresenter?.projectorCompanionId
        ? revealedPresenter.supplementary?.find((item) => item.id === revealedPresenter.projectorCompanionId && !item.disclosure)
            ?? revealedPresenter.scatters?.find((item) => item.id === revealedPresenter.projectorCompanionId)
            ?? null
        : null
    // v0.21.0: a task's companion "beside" the main figure on a wide
    // projector (projectorCompanionPlacement); the figure box then takes
    // more of the screen's width
    const viewport = useViewport()
    const companionLayout = companion && !isCompanionScatter(companion) ? revealedPresenter?.projectorCompanionLayout : undefined
    const companionNarrow = companionLayout === "beside" ? revealedPresenter?.projectorCompanionNarrow : undefined
    const besideWide = companionLayout === "beside" && (viewport?.width ?? 0) >= PROJECTOR_BESIDE_MIN_WIDTH
    // review fix: a companion that gives a low screen to the main figure
    // alone (projectorCompanionNarrow) says so once per screen size; the
    // box then has one row again (full-size text, the larger hero), and a
    // changed screen size measures the two rows again
    const [companionAloneAt, setCompanionAloneAt] = useState<string | null>(null)
    const companionAlone = companionNarrow === "alone" && viewport !== null && companionAloneAt === viewport.key
    const viewportKey = viewport?.key ?? null
    const markCompanionAlone = useCallback(() => setCompanionAloneAt(viewportKey), [viewportKey])
    // the main cell already holds a table beside its figure: "beside" gives the figure the larger column
    const mainSideTable = Boolean(revealedPresenter?.levelCounts || revealedPresenter?.itemBreakdown || (revealedPresenter?.heroDots && revealedPresenter.heroDots.orientation !== "horizontal"))
    // two rows in the figure box: the headline gives up some height, and the
    // figures' text is a little smaller (never under 13 px)
    const twoRows = Boolean(revealedPresenter?.plot && (heroStrip || (companion && !companionAlone)))
    const figureScale = twoRows ? TWO_ROW_TEXT_SCALE : undefined
    // the side panel beside the main figure: in a shorter top row it starts at
    // the top and keeps its size, so its title stays in view; v0.17.11: the
    // table fits the panel (ProjectorFitBox) instead of being cut
    const sidePanelClass = twoRows ? "flex min-h-0 flex-col justify-start overflow-hidden pe-[1vmin] [&>*]:shrink-0" : "flex min-h-0 flex-col justify-center overflow-hidden pe-[1vmin]"

    if (typeof document === "undefined") return null

    // portal: a transformed/filtered ancestor must never clip the projector
    return createPortal(
        <div
            ref={rootRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("controls.projector")}
            className="fixed inset-0 z-[70] flex cursor-pointer flex-col overflow-hidden bg-[#10173a] text-indigo-50"
            onClick={onExit}
        >
            {/* join view: the corner is free there, and in the flow the badge
                would end up under the QR code where that view overflows (4:3) */}
            {isTest && !revealedPresenter && (
                <div className={`pointer-events-none absolute end-[2vw] top-[2vh] z-10 ${TEST_BADGE_LOOK}`}>
                    {t("rehearsal.testBadge")}
                </div>
            )}
            {showPanel && taskPanel ? (
                <div className="flex min-h-0 flex-1 flex-col px-[4vw] py-[3vh]" data-projector-task-panel="">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
                        <div className="flex min-w-0 items-center gap-[0.6em] text-[clamp(1.25rem,3vmin,2.25rem)] font-semibold tracking-tight text-white">
                            <TaskIconGlyph icon={getTaskIcon(taskName)} className="h-[1em] w-[1em] shrink-0 opacity-50" />
                            <span className="min-w-0">{translateMaybe(translate, taskPanel.titleKey ?? taskPanel.labelKey, taskPanel.title ?? taskPanel.label)}</span>
                        </div>
                        {/* v0.18.0 (Lane Q2, fixer): a panel can show the class
                            data now (panelData), so in a rehearsal it carries the
                            TEST DATA watermark too, beside the session code, as
                            every other projector view does */}
                        {isTest ? (
                            <span className="flex flex-wrap items-baseline gap-x-8 gap-y-1">
                                <span className="font-mono text-[clamp(1rem,2.2vmin,1.5rem)] tracking-[0.2em] text-indigo-100/60">{sessionCode}</span>
                                <span className={`inline-block shrink-0 whitespace-nowrap ${TEST_BADGE_LOOK}`} data-projector-panel-test-badge="">{t("rehearsal.testBadge")}</span>
                            </span>
                        ) : (
                            <span className="font-mono text-[clamp(1rem,2.2vmin,1.5rem)] tracking-[0.2em] text-indigo-100/60">{sessionCode}</span>
                        )}
                    </div>
                    {/* the panel fits a 1366 x 768 projector; on a smaller one it
                        scrolls inside with a scrollbar that stays visible; a click
                        there never leaves the projector */}
                    <div
                        className="mt-[2vh] min-h-0 flex-1 cursor-auto overflow-y-auto rounded-[2rem] bg-white p-[2vmin] text-left rtl:text-right text-slate-900 shadow-2xl [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-3"
                        onClick={(event) => event.stopPropagation()}
                        data-projector-task-panel-scroll=""
                    >
                        {/* v0.18.0 (Lane Q2): the task's class data, where it has any */}
                        <taskPanel.Component data={revealedPresenter?.panelData} variant="projector" />
                    </div>
                </div>
            ) : revealedDevices && revealedPresenter ? (
                <ProjectorDevices
                    split={revealedDevices}
                    taskName={taskName}
                    title={taskInstructorName ?? taskDisplayName}
                    participantCount={participantCount}
                    sessionCode={sessionCode}
                    experimental={experimental}
                    isTest={isTest}
                    delayFormatter={delayFormatter}
                    afterRevealNoteKey={revealedPresenter.afterRevealNoteKey}
                />
            ) : revealedPresenter?.subgroups ? (
                <ProjectorSubgroups
                    presenter={revealedPresenter}
                    subgroups={revealedPresenter.subgroups}
                    taskName={taskName}
                    title={taskInstructorName ?? taskDisplayName}
                    participantCount={participantCount}
                    sessionCode={sessionCode}
                    experimental={experimental}
                    isTest={isTest}
                />
            ) : revealedPresenter?.subgroupSets && revealedPresenter.subgroupSets.length > 0 ? (
                // v0.17.0 (Lane G2): per-item subgroup sets, a 2 x 2 grid after the reveal
                <ProjectorSubgroupSets
                    sets={revealedPresenter.subgroupSets}
                    taskName={taskName}
                    title={taskInstructorName ?? taskDisplayName}
                    participantCount={participantCount}
                    sessionCode={sessionCode}
                    experimental={experimental}
                    isTest={isTest}
                />
            ) : revealedGroups && revealedPresenter ? (
                <ProjectorGroups
                    groups={revealedGroups}
                    taskName={taskName}
                    title={taskInstructorName ?? taskDisplayName}
                    participantCount={participantCount}
                    sessionCode={sessionCode}
                    experimental={experimental}
                    isTest={isTest}
                    annotations={revealedPresenter.annotations}
                />
            ) : revealedPresenter ? (
                <div className="flex min-h-0 flex-1 flex-col px-[4vw] py-[3vh]">
                    <ProjectorHeader taskName={taskName} title={taskInstructorName ?? taskDisplayName} experimental={experimental} isTest={isTest} participantCount={participantCount} sessionCode={sessionCode} />

                    {/* with a figure on screen the hero number and the gaps give up
                        some height: the plot's axis text has to be readable from
                        the back row, and the number stays the largest element */}
                    <div className={twoRows
                        ? "flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.2vmin] text-center"
                        : revealedPresenter.plot
                        ? "flex min-h-0 flex-1 flex-col items-center justify-center gap-[2vmin] text-center"
                        : "flex min-h-0 flex-1 flex-col items-center justify-center gap-[3vmin] text-center"}
                    >
                        <div className="max-w-[85vw] text-[clamp(1.25rem,3vmin,2.25rem)] font-medium leading-snug text-indigo-100/80">
                            {revealedPresenter.pairedMeasures && revealedPresenter.hero.metric
                                ? translateMaybe(translate, revealedPresenter.pairedMeasures.titleKey, revealedPresenter.pairedMeasures.title)
                                : translateMaybe(translate, revealedPresenter.hero.labelKey, revealedPresenter.hero.label)}
                        </div>
                        {revealedPresenter.emptyKey && !revealedPresenter.hero.metric ? (
                            // nobody with a value yet: the task's own text (v0.16.0)
                            <div className="max-w-[80vw] text-[clamp(1.25rem,3.2vmin,2.5rem)] leading-snug text-indigo-50" data-projector-empty="">
                                {translateMaybe(translate, revealedPresenter.emptyKey, tPresenter("noMetric"))}
                            </div>
                        ) : revealedPresenter.pairedMeasures ? (
                            // two differences with equal weight (v0.16.1)
                            <PairedMeasuresHeader data={revealedPresenter.pairedMeasures} variant="projector" />
                        ) : (
                            <div className={twoRows
                                ? "text-[clamp(2rem,7vmin,7rem)] font-black leading-none tracking-tight text-white"
                                : revealedPresenter.plot
                                ? "text-[clamp(2.5rem,9vmin,9rem)] font-black leading-none tracking-tight text-white"
                                : "text-[clamp(3rem,12vmin,11rem)] font-black leading-none tracking-tight text-white"}
                            >
                                {revealedPresenter.hero.metric
                                    ? delayFormatter
                                        ? delayFormatter.approx(revealedPresenter.hero.metric.mean)
                                        : formatMetricValue(revealedPresenter.hero.metric.mean, revealedPresenter.hero.value, translate, locale)
                                    : tPresenter("noMetric")}
                            </div>
                        )}
                        {(revealedPresenter.smallGroup || revealedPresenter.singleObservation || revealedPresenter.heroNoteKey || (revealedPresenter.annotations && revealedPresenter.annotations.length > 0) || mainCounts) && (
                            <div className="max-w-[85vw] space-y-1 text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-indigo-100/80">
                                {revealedPresenter.singleObservation && <div className="font-semibold text-amber-200" data-projector-single-observation="">{tPresenter("singleObservation")}</div>}
                                {revealedPresenter.smallGroup && <div className="font-semibold text-amber-200" data-projector-small-group="">{translateMaybe(translate, revealedPresenter.smallGroupKey, tPresenter("smallGroupNote"))}</div>}
                                {revealedPresenter.heroNoteKey && <div className="font-semibold text-indigo-50" data-projector-hero-note="">{translateMaybe(translate, revealedPresenter.heroNoteKey, "")}</div>}
                                {/* the task's sentences (v0.16.5) */}
                                <AnnotationLines annotations={revealedPresenter.annotations} variant="projector" />
                                {mainCounts && (
                                    <div className="tabular-nums" data-projector-main-result="">
                                        {tPresenter("mainResultShort", { ...mainCounts })}
                                        {mainCounts.afterReveal > 0 && <span className="whitespace-nowrap" data-projector-after-reveal=""> · {tPresenter("mainResultAfterRevealShort", { count: mainCounts.afterReveal })}</span>}
                                    </div>
                                )}
                                {/* v0.21.0: a task can leave the reasons without a run out (hideZeroReasons) */}
                                {mainCounts && revealedPresenter.mainResult?.reasons && (
                                    <NotInMainReasonsLine reasons={revealedPresenter.mainResult.hideZeroReasons ? revealedPresenter.mainResult.reasons.filter((reason) => reason.count > 0) : revealedPresenter.mainResult.reasons} className="tabular-nums text-indigo-100/70" />
                                )}
                            </div>
                        )}

                        {/* without a figure: the class distribution as rows (one per
                            outcome of a scale, else the dashboard's bins) and the
                            cards as a row of numbers, so the projector shows what
                            the dashboard shows */}
                        {!revealedPresenter.plot && !heroStrip && distributionRows.length > 0 && (
                            <div className="flex max-h-[48vh] min-h-0 w-full max-w-[min(1000px,92vw)] flex-1 flex-col rounded-[2rem] bg-white p-[2vmin] text-left rtl:text-right text-slate-900 shadow-2xl">
                                <div className="text-[clamp(0.9rem,1.8vmin,1.3rem)] font-semibold text-slate-600">{distributionLabel}</div>
                                <div
                                    className="mt-[1vmin] grid min-h-0 flex-1 gap-x-[1.5vmin] gap-y-[0.4vmin]"
                                    style={{ gridTemplateRows: `repeat(${distributionRows.length}, minmax(0, 1fr))`, fontSize: `clamp(0.8rem, min(2.6vmin, ${40 / distributionRows.length}vh), 2.2rem)` }}
                                >
                                    {distributionRows.map((row, index) => (
                                        <div key={index} className="keep-ltr grid min-h-0 grid-cols-[minmax(0,8em)_minmax(0,1fr)_2.5em] items-center gap-[1.5vmin] leading-none">
                                            <span className="truncate font-mono text-slate-600">{row.label}</span>
                                            <div className="h-[0.7em] overflow-hidden rounded-full bg-slate-200">
                                                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.max(row.proportion * 100, 2)}%` }} />
                                            </div>
                                            <span className="text-end font-semibold tabular-nums">{row.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {!revealedPresenter.plot && projectorCards.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-x-[5vmin] gap-y-[1.5vmin]">
                                {projectorCards.map((item) => (
                                    <div key={item.id} className="text-center">
                                        <div className="text-[clamp(0.9rem,1.8vmin,1.3rem)] text-indigo-100/70">{translateMaybe(translate, item.labelKey, item.label)}</div>
                                        <div className="text-[clamp(1.5rem,4vmin,3rem)] font-black leading-tight text-white">{formatMetricValue(item.metric!.mean, item.value, translate, locale)}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* v0.17.2, only for tables that ask for it: the class totals
                            in the empty state too, as on the dashboard (the empty
                            text of Two choices names the table) */}
                        {!revealedPresenter.plot && revealedPresenter.emptyKey && !revealedPresenter.hero.metric && revealedPresenter.levelCounts?.projectorWhenEmpty && (
                            <div className="w-full max-w-[min(760px,88vw)] shrink-0 rounded-[2rem] bg-white p-[2vmin] text-left rtl:text-right shadow-2xl" data-projector-empty-level-counts="">
                                <LevelCountsTable counts={revealedPresenter.levelCounts} variant="projector" />
                            </div>
                        )}

                        {revealedPresenter.plot ? (
                            // takes the remaining height (flex-1, capped at 60vh); the figure
                            // measures that box and draws at pixel scale with room-sized
                            // text: fully visible on short beamer screens, no inner scroll
                            <div className={besideWide
                                // v0.21.0: the companion beside the main figure on a wide projector
                                ? "flex max-h-[72vh] min-h-0 w-full max-w-[min(1800px,94vw)] flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl"
                                : twoRows
                                // v0.17.0: two rows (the strip or the companion) get more of the screen
                                ? "flex max-h-[72vh] min-h-0 w-full max-w-[min(1200px,92vw)] flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl"
                                : "flex max-h-[60vh] min-h-0 w-full max-w-[min(1200px,92vw)] flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl"}
                            >
                                <ProjectorFigureRows strip={heroStrip} companion={companion} companionLayout={companionLayout} companionNarrow={companionNarrow} companionAlone={companionAlone} onCompanionAlone={markCompanionAlone} sideTable={mainSideTable} showIndividuals={showIndividuals}>
                                    {revealedPresenter.levelCounts ? (
                                        // the class totals per category beside the figure (v0.16.5), so the figure keeps its height
                                        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(0,1.25fr)] gap-[2vmin]">
                                            <div className="flex min-h-0 flex-col">
                                                <ConditionsPlot plot={revealedPresenter.plot} fill showIndividuals={showIndividuals} fillScale={figureScale} fittedLine={getPresenterDefinition(taskName)?.plot?.fittedLine ?? null} />
                                            </div>
                                            <ProjectorFitBox className={sidePanelClass}>
                                                <LevelCountsTable counts={revealedPresenter.levelCounts} variant="projector" />
                                            </ProjectorFitBox>
                                        </div>
                                    ) : revealedPresenter.itemBreakdown ? (
                                        // the breakdown per item beside the figure (v0.16.7), so the figure keeps its height
                                        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-[2vmin]">
                                            <div className="flex min-h-0 flex-col">
                                                <ConditionsPlot plot={revealedPresenter.plot} fill showIndividuals={showIndividuals} fillScale={figureScale} fittedLine={getPresenterDefinition(taskName)?.plot?.fittedLine ?? null} />
                                            </div>
                                            <ProjectorFitBox className={sidePanelClass}>
                                                <ItemBreakdownTable breakdown={revealedPresenter.itemBreakdown} variant="projector" />
                                            </ProjectorFitBox>
                                        </div>
                                    ) : revealedPresenter.heroDots && revealedPresenter.heroDots.orientation !== "horizontal" && revealedPresenter.heroDots.values.length > 0 && revealedPresenter.hero.metric ? (
                                        // the personal values with the reference line next to the main figure (v0.16.3)
                                        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-[2vmin]">
                                            <div className="flex min-h-0 flex-col text-slate-900" data-projector-hero-dots="">
                                                <HeroDotsPlot dots={revealedPresenter.heroDots} value={revealedPresenter.hero.value} metric={revealedPresenter.hero.metric} fill width={360} />
                                            </div>
                                            <div className="flex min-h-0 flex-col">
                                                <ConditionsPlot plot={revealedPresenter.plot} fill showIndividuals={showIndividuals} fillScale={figureScale} fittedLine={getPresenterDefinition(taskName)?.plot?.fittedLine ?? null} />
                                            </div>
                                        </div>
                                    ) : (
                                        <ConditionsPlot plot={revealedPresenter.plot} fill showIndividuals={showIndividuals} fillScale={figureScale} fittedLine={getPresenterDefinition(taskName)?.plot?.fittedLine ?? null} />
                                    )}
                                </ProjectorFigureRows>
                            </div>
                        ) : heroStrip ? (
                            // v0.17.0: the strip as the figure of a presenter without a plot
                            <div className="flex max-h-[44vh] min-h-0 w-full max-w-[min(1200px,92vw)] flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right text-slate-900 shadow-2xl" data-projector-hero-strip="">
                                {heroStrip}
                            </div>
                        ) : distributionLabel && distributionLabel !== translateMaybe(translate, revealedPresenter.hero.labelKey, revealedPresenter.hero.label) ? (
                            // without a figure the distribution's label names the number
                            // (unless it is the hero's own label, e.g. delay discounting)
                            <div className="max-w-[80vw] text-[clamp(1.25rem,3vmin,2.25rem)] leading-snug text-indigo-100/70">
                                {distributionLabel}
                            </div>
                        ) : null}

                        {/* the task's note once the results are revealed (v0.16.6) */}
                        {revealedPresenter.afterRevealNoteKey && (
                            <div className="max-w-[85vw] text-[clamp(1rem,2.2vmin,1.5rem)] leading-snug text-indigo-100/80" data-projector-after-reveal-note="">
                                {translateMaybe(translate, revealedPresenter.afterRevealNoteKey, "")}
                            </div>
                        )}

                        {benchmark && typeof classMedian === "number" && Number.isFinite(classMedian) && (
                            <div className="max-w-[85vw] text-[clamp(1rem,2.2vmin,1.5rem)] leading-snug text-indigo-100/75">
                                {tBenchmark(`class.${compareToBenchmark(classMedian, benchmark)}`, { value: formatPresenterHistogramValue(classMedian, locale) })}
                                {" "}
                                <span className="text-indigo-100/55">
                                    {tBenchmark("rangeLine", { label: distributionLabel ?? "", range: `${formatPresenterHistogramValue(benchmark.min, locale)}–${formatPresenterHistogramValue(benchmark.max, locale)}` })} ({benchmark.source})
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 flex-col px-[5vw] py-[4vh]">
                    <div className="flex flex-wrap items-center justify-center gap-[0.6em] text-center text-[clamp(1rem,2.4vmin,1.75rem)] font-medium uppercase tracking-[0.3em] text-indigo-200/70">
                        <TaskIconGlyph icon={getTaskIcon(taskName)} className="h-[1.15em] w-[1.15em] shrink-0 opacity-50" />
                        <span>{taskDisplayName}</span>
                        {experimental && (
                            <span className={`inline-block shrink-0 whitespace-nowrap tracking-[0.18em] ${TEST_BADGE_LOOK}`}>
                                {tExperimental("badge")}
                            </span>
                        )}
                    </div>

                    <div className="flex min-h-0 flex-1 flex-wrap content-center items-center justify-center gap-x-[6vmin] gap-y-[4vmin]">
                        <div className="shrink-0 rounded-[3vmin] bg-white p-[2.5vmin] shadow-2xl">
                            <QRCodeSvg value={joinUrl} title={t("projector.scanHint")} className="h-[40vmin] w-[40vmin]" />
                        </div>

                        <div className="flex min-w-0 max-w-full flex-col gap-[2.5vmin]">
                            <div className="space-y-1">
                                <div className="text-[clamp(1rem,2.6vmin,2rem)] font-medium uppercase tracking-[0.25em] text-indigo-200/70">
                                    {t("projector.joinAt")}
                                </div>
                                <div className="break-all text-[clamp(1.75rem,6vmin,4.5rem)] font-semibold leading-tight text-white">
                                    {joinHost}
                                </div>
                            </div>

                            <div className="font-mono text-[clamp(3.5rem,16vmin,14rem)] font-bold leading-none tracking-[0.12em] text-white">
                                {sessionCode}
                            </div>

                            {joinedCount > 0 && (
                                <div className="text-[clamp(1.5rem,4.2vmin,3.25rem)] font-semibold text-white">
                                    {t("projector.joinedCount", { count: joinedCount })}
                                </div>
                            )}

                            {/* participantCount = submitted summaries; next to "{n} beigetreten"
                                a bare "0 Teilnehmende" read like a contradiction */}
                            {participantCount > 0 && (
                                <div className="text-[clamp(1.25rem,3.2vmin,2.5rem)] font-medium text-indigo-100/80">
                                    {t("projector.finishedCount", { count: participantCount })}
                                </div>
                            )}

                            {joinNote && (
                                <div className="text-[clamp(1rem,2.2vmin,1.5rem)] text-indigo-200/60">
                                    {joinNote}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col items-center gap-2 pb-[2.5vh] pt-2 text-center text-[clamp(0.8rem,1.6vmin,1.1rem)] text-indigo-200/45">
                {/* the task's panel after the reveal (v0.16.4) and back, on one row
                    with the exit, so the figure keeps its height */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                    {taskPanel && revealStage === "aggregate" && (
                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation()
                                setPanelOpen((open) => !open)
                            }}
                            data-projector-panel-toggle={panelOpen ? "on" : "off"}
                            className="rounded-full border border-indigo-200/50 px-4 py-1 font-semibold text-indigo-50 transition-colors hover:border-indigo-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10173a]"
                        >
                            {panelOpen ? t("projector.backToResults") : translateMaybe(translate, taskPanel.labelKey, taskPanel.label)}
                        </button>
                    )}
                    {canStart && onStart && (
                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation()
                                onStart()
                            }}
                            data-projector-start=""
                            className="rounded-full bg-white px-5 py-1 font-semibold text-[#10173a] transition-colors hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10173a]"
                        >
                            {t("projector.startButton")}
                        </button>
                    )}
                    {/* a11y: keyboard/AT-reachable exit — the overlay itself is
                        only dismissable via Esc or a pointer click */}
                    <button
                        ref={exitRef}
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation()
                            onExit()
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-indigo-200/50 px-4 py-1 font-semibold text-indigo-50 transition-colors hover:border-indigo-200/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10173a]"
                    >
                        {/* v0.36.3: the way back, named and easier to see */}
                        <ArrowLeft className="h-[1em] w-[1em]" aria-hidden="true" />
                        {t("projector.exitButton")}
                    </button>
                </div>
                <div className="text-indigo-200/70">{t("projector.exitHint")}</div>
            </div>
        </div>,
        document.body
    )
}

// v0.17.11: the header of every revealed view: the task's icon, its name and
// the EXPERIMENTAL badge on the left; the participant count, the session code
// and (rehearsal) the TEST DATA badge on the right. One row: a long name gets
// smaller (fitProjectorTitle: down to three quarters of its size) and then
// ends with "…" (in a phone-wide window it shrinks further and then goes onto
// further lines, projectorTitleOverflow) before the right group would move to a second row; the count
// and the code never shrink. The name's side claims at least half the row
// (flex-basis 50 %, never more than its natural width), so only a window too
// narrow for that beside the right group puts the right group on a second
// row, as before. While everything fits the header looks exactly as before.
function ProjectorHeader({ taskName, title, experimental, isTest, participantCount, sessionCode }: {
    taskName: string
    title: string
    experimental?: boolean
    isTest?: boolean
    participantCount: number
    sessionCode: string
}) {
    const t = useTranslations("pages.instructorSession")
    const tExperimental = useTranslations("common.experimental")
    const headerRef = useRef<HTMLDivElement>(null)
    const titleRef = useRef<HTMLSpanElement>(null)
    const signatureRef = useRef("")
    const fit = useCallback((force: boolean) => {
        const header = headerRef.current
        const name = titleRef.current
        if (!header || !name) return
        const signature = `${window.innerWidth}x${window.innerHeight}|${header.textContent ?? ""}`
        if (!force && signature === signatureRef.current) return
        const apply = (scale: number) => {
            name.style.fontSize = scale === 1 ? "" : `${scale}em`
        }
        apply(1)
        // the name is clipped (with "…") only while it is too wide: a name
        // that fits keeps its glyphs' edges exactly as before
        name.style.overflow = ""
        name.style.textOverflow = ""
        const group = name.parentElement
        name.style.whiteSpace = ""
        name.style.overflowWrap = ""
        name.style.flex = ""
        name.style.minWidth = ""
        if (group) {
            group.style.flexWrap = ""
            group.style.rowGap = ""
        }
        const estimate = name.clientWidth / Math.max(name.scrollWidth, 1)
        const result = fitProjectorTitle((scale) => {
            apply(scale)
            return name.scrollWidth > name.clientWidth + 1
        }, estimate, projectorTitleMin(window.innerWidth))
        const overflow = projectorTitleOverflow(result.truncated, window.innerWidth)
        const scale = overflow === "wrap" ? PROJECTOR_TITLE_MIN : result.scale
        apply(scale)
        if (overflow === "ellipsis") {
            name.style.overflow = "hidden"
            name.style.textOverflow = "ellipsis"
        }
        if (overflow === "wrap") {
            // the name takes the row beside the icon and wraps word by word;
            // the badge moves under it
            name.style.whiteSpace = "normal"
            name.style.overflowWrap = "break-word"
            name.style.flex = "1 1 0"
            name.style.minWidth = "60%"
            if (group) {
                group.style.flexWrap = "wrap"
                group.style.rowGap = "0.3em"
            }
        }
        name.dataset.projectorTitleScale = String(scale)
        name.dataset.projectorTitleTruncated = String(overflow === "ellipsis")
        name.dataset.projectorTitleWrapped = String(overflow === "wrap")
        signatureRef.current = signature
    }, [])
    // every render: the count or the name may have changed
    useLayoutEffect(() => fit(false))
    useEffect(() => {
        let active = true
        const onResize = () => fit(true)
        window.addEventListener("resize", onResize)
        // the web font changes the name's width once it has loaded
        void document.fonts?.ready.then(() => {
            if (active) fit(true)
        })
        return () => {
            active = false
            window.removeEventListener("resize", onResize)
        }
    }, [fit])
    return (
        <div ref={headerRef} className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2" data-projector-header="">
            <div className="flex min-w-0 max-w-max shrink grow basis-1/2 items-center gap-[0.6em] text-[clamp(1.25rem,3vmin,2.25rem)] font-semibold tracking-tight text-white">
                <TaskIconGlyph icon={getTaskIcon(taskName)} className="h-[1em] w-[1em] shrink-0 opacity-50" />
                <span ref={titleRef} className="min-w-0 whitespace-nowrap" data-projector-title="">{title}</span>
                {experimental && (
                    <span className={`inline-block shrink-0 whitespace-nowrap ${TEST_BADGE_LOOK}`}>
                        {tExperimental("badge")}
                    </span>
                )}
            </div>
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1 text-[clamp(1rem,2.2vmin,1.5rem)] text-indigo-100/75" data-projector-header-meta="">
                <span className="whitespace-nowrap">{t("header.participants", { count: participantCount })}</span>
                <span className="font-mono tracking-[0.2em] text-indigo-100/60">{sessionCode}</span>
                {/* results view: part of the header, so it never lies on the
                    count and the code */}
                {isTest && (
                    <span className={`inline-block shrink-0 whitespace-nowrap ${TEST_BADGE_LOOK}`}>
                        {t("rehearsal.testBadge")}
                    </span>
                )}
            </div>
        </div>
    )
}

// v0.17.11: the box of a table beside (or under) a projector figure. While
// the table fits, nothing changes; else its text gets smaller through the
// variables --projector-fit and --projector-fit-note, which the tables'
// projector variants multiply into their room-sized fonts (fitProjectorTable:
// first until every column is inside the box, then the note under the table,
// then the whole table; then the note gets back what room is left), so no
// value, header or note is cut and the title stays in view. Below the
// smallest text (fitProjectorTable's floor; a portrait tablet, not a
// projector) the box keeps the title in view and cuts at the bottom or the
// right, as before. Measured after every render (cheap while the content and
// the window stay the same), on resize and once the web font has loaded.
function ProjectorFitBox({ className, innerClassName = "flex shrink-0 flex-col", attributes, children }: {
    className: string
    // the inner box takes the table's natural height: shrink-0 in a flex
    // column, my-auto to centre it, "" in a block box
    innerClassName?: string
    attributes?: Record<`data-${string}`, string>
    children: ReactNode
}) {
    const outerRef = useRef<HTMLDivElement>(null)
    const innerRef = useRef<HTMLDivElement>(null)
    const signatureRef = useRef("")
    const fit = useCallback((force: boolean) => {
        const outer = outerRef.current
        const inner = innerRef.current
        if (!outer || !inner) return
        const signature = () => `${window.innerWidth}x${window.innerHeight}|${outer.clientWidth}x${outer.clientHeight}|${inner.textContent ?? ""}`
        if (!force && signature() === signatureRef.current) return
        const apply = (scale: number, note: number) => {
            if (scale === 1 && note === 1) {
                outer.style.removeProperty("--projector-fit")
                outer.style.removeProperty("--projector-fit-note")
            } else {
                outer.style.setProperty("--projector-fit", String(scale))
                outer.style.setProperty("--projector-fit-note", String(note))
            }
        }
        apply(1, 1)
        outer.style.justifyContent = ""
        const style = window.getComputedStyle(outer)
        const room = outer.clientHeight - (parseFloat(style.paddingTop) || 0) - (parseFloat(style.paddingBottom) || 0)
        const result = fitProjectorTable((scale, note) => {
            apply(scale, note)
            return { wide: inner.scrollWidth > inner.clientWidth + 1, tall: inner.getBoundingClientRect().height > room + 1 }
        })
        apply(result.fit, result.note)
        // too large even at the smallest text: the title stays in view
        if (result.overflow) outer.style.justifyContent = "flex-start"
        outer.dataset.projectorFit = String(result.fit)
        outer.dataset.projectorFitNote = String(result.note)
        if (result.overflow) outer.dataset.projectorFitOverflow = ""
        else delete outer.dataset.projectorFitOverflow
        signatureRef.current = signature()
    }, [])
    // every render: the table's numbers may have changed
    useLayoutEffect(() => fit(false))
    useEffect(() => {
        let active = true
        const onResize = () => fit(true)
        window.addEventListener("resize", onResize)
        void document.fonts?.ready.then(() => {
            if (active) fit(true)
        })
        return () => {
            active = false
            window.removeEventListener("resize", onResize)
        }
    }, [fit])
    return (
        <div ref={outerRef} className={className} {...attributes}>
            <div ref={innerRef} className={innerClassName}>{children}</div>
        </div>
    )
}

// v0.18.0 (Lane Q1): the companion figure is a further figure or a scatter
type ProjectorCompanion = PresenterSupplementaryPlot | PresenterScatter

function isCompanionScatter(companion: ProjectorCompanion): companion is PresenterScatter {
    return Array.isArray((companion as PresenterScatter).points)
}

// v0.17.0: the projector's figure box in rows. A horizontal hero-dots strip
// (PresenterHeroDots.orientation) stands as a full-width row above the main
// figure and its side panel; a companion figure (projectorCompanionId) as a
// second row under them: a further figure in 11fr / 9fr rows (the top row
// keeping at least 55 % of the height); a scatter (v0.18.0, Lane Q1) in
// equal rows, except in a short box, where the top row first keeps what the
// conditions figure needs at 13 px text and the scatter at least 38 %
// (scatterCompanionRows). Without either the box holds the main figure
// alone, exactly as before.
function ProjectorFigureRows({ strip, companion, companionLayout, companionNarrow, companionAlone = false, onCompanionAlone, sideTable = false, showIndividuals, children }: { strip: ReactNode | null; companion: ProjectorCompanion | null; companionLayout?: "beside"; companionNarrow?: "alone"; companionAlone?: boolean; onCompanionAlone?: () => void; sideTable?: boolean; showIndividuals: boolean; children: ReactNode }) {
    if (!strip && !companion) return <>{children}</>
    const top = strip
        ? (
            <div className="flex min-h-0 flex-1 flex-col gap-[1.2vmin]">
                <div className="flex min-h-0 flex-[2] flex-col text-slate-900" data-projector-hero-strip="">{strip}</div>
                <div className="flex min-h-0 flex-[3] flex-col">{children}</div>
            </div>
        )
        : children
    if (!companion) return <>{top}</>
    if (isCompanionScatter(companion)) return <ProjectorScatterRows top={top} scatter={companion} />
    if (companionLayout === "beside") return <ProjectorCompanionPlaced top={top} item={companion} narrow={companionNarrow} alone={companionAlone} onAlone={onCompanionAlone} sideTable={sideTable} showIndividuals={showIndividuals} />
    return (
        <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,11fr)_minmax(0,9fr)] gap-[1.2vmin]" data-projector-companion-layout="">
            <div className="flex min-h-0 flex-col">{top}</div>
            <ProjectorCompanionFigure item={companion} showIndividuals={showIndividuals} />
        </div>
    )
}

// v0.21.0: the companion of a task that asks for "beside": beside the main
// figure on a projector at least PROJECTOR_BESIDE_MIN_WIDTH px wide (a main
// cell with a side table keeps the larger column), else under it; only a
// task with narrow "alone" gives a low screen's box to the main figure alone
// (projectorCompanionPlacement), reported once per screen size (onAlone), so
// the view drops the two rows' smaller text. The grid's own height comes
// from the figure box, never from its rows, so the measurement cannot feed
// back.
function ProjectorCompanionPlaced({ top, item, narrow, alone, onAlone, sideTable, showIndividuals }: { top: ReactNode; item: PresenterSupplementaryPlot; narrow?: "alone"; alone: boolean; onAlone?: () => void; sideTable: boolean; showIndividuals: boolean }) {
    const { ref, box } = useFillBox(true)
    const viewport = useViewport()
    const measured = projectorCompanionPlacement({ layout: "beside", narrow, viewportWidth: viewport?.width ?? 0, viewportMin: box?.viewportMin ?? viewport?.min ?? 0, boxHeight: box?.height ?? null })
    const placement = alone && measured !== "beside" ? "alone" : measured
    useEffect(() => {
        if (placement === "alone" && !alone) onAlone?.()
    }, [placement, alone, onAlone])
    const [mainShare, companionShare] = projectorCompanionColumns(sideTable)
    return (
        <div
            ref={ref}
            className={placement === "beside"
                ? "grid min-h-0 flex-1 gap-[2vmin]"
                : placement === "under"
                ? "grid min-h-0 flex-1 grid-rows-[minmax(0,11fr)_minmax(0,9fr)] gap-[1.2vmin]"
                : "flex min-h-0 flex-1 flex-col"}
            style={placement === "beside" ? { gridTemplateColumns: `minmax(0,${mainShare}fr) minmax(0,${companionShare}fr)` } : undefined}
            data-projector-companion-layout={placement}
        >
            <div className="flex min-h-0 flex-1 flex-col">{top}</div>
            {placement !== "alone" && <ProjectorCompanionFigure item={item} showIndividuals={showIndividuals} />}
        </div>
    )
}

// v0.18.0 (Lane Q1): a scatter companion shares the height equally (its
// square needs the height; the conditions figure above needs less). Review
// fix: in a short box (a three-measure header on a 1280 x 720 projector)
// the top row keeps the conditions figure's smallest drawing at 13 px text
// first (scatterCompanionRows). The grid's own height comes from the figure
// box, never from its rows, so the measurement cannot feed back.
function ProjectorScatterRows({ top, scatter }: { top: ReactNode; scatter: PresenterScatter }) {
    const { ref, box } = useFillBox(true)
    const rows = box ? scatterCompanionRows(box.height, box.viewportMin) : null
    return (
        <div
            ref={ref}
            className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-[1.2vmin]"
            style={rows && rows.top !== rows.bottom ? { gridTemplateRows: `minmax(0,${rows.top.toFixed(2)}fr) minmax(0,${rows.bottom.toFixed(2)}fr)` } : undefined}
            data-projector-companion-layout="scatter"
        >
            <div className="flex min-h-0 flex-col">{top}</div>
            <ProjectorCompanionScatter scatter={scatter} />
        </div>
    )
}

// v0.18.0 (Lane Q1): a scatter as the companion: the square sized to the
// row with its title, its n and the sign counts beside it; below the
// task's minimum the anonymous pair table, fitted to the row
// (ProjectorFitBox); while nobody has both values its own text
function ProjectorCompanionScatter({ scatter }: { scatter: PresenterScatter }) {
    const mode = scatterMode(scatter)
    return (
        <div className="flex min-h-0 flex-col" data-projector-companion={scatter.id}>
            {mode === "empty" ? (
                <div className="flex min-h-0 flex-1 flex-col justify-center rounded-3xl border border-slate-200 p-[2vmin] text-center text-slate-900" data-projector-companion-empty="">
                    <PairScatter scatter={scatter} variant="projector" />
                </div>
            ) : mode === "table" ? (
                <ProjectorFitBox className="flex min-h-0 flex-1 flex-col justify-center overflow-hidden rounded-3xl border border-slate-200 px-[2vmin] py-[1vmin]" attributes={{ "data-projector-companion-table": "" }}>
                    <PairScatter scatter={scatter} variant="projector" />
                </ProjectorFitBox>
            ) : (
                <PairScatter scatter={scatter} variant="projector" fillScale={TWO_ROW_TEXT_SCALE} />
            )}
        </div>
    )
}

// the companion figure (v0.17.0): its title with its own n, the figure (or
// its own text while nobody is in it) and the line that names its short
// series labels in full
function ProjectorCompanionFigure({ item, showIndividuals }: { item: PresenterSupplementaryPlot; showIndividuals: boolean }) {
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const title = translateMaybe(translate, item.titleKey, item.title)
    return (
        <div className="flex min-h-0 flex-col" data-projector-companion={item.id}>
            {item.count === 0 ? (
                <div className="flex min-h-0 flex-1 flex-col justify-center rounded-3xl border border-slate-200 p-[2vmin] text-center text-slate-900" data-projector-companion-empty="">
                    <div className="text-[clamp(1rem,2.2vmin,1.6rem)] font-semibold">{title}</div>
                    <div className="mt-[0.6vmin] text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-slate-700">{translateMaybe(translate, item.emptyKey, tPresenter("noMetric"))}</div>
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 flex-col">
                    <ConditionsPlot plot={item.plot} title={`${title} · ${tPresenter("seriesCount", { count: item.count })}`} fill showIndividuals={showIndividuals} fillScale={TWO_ROW_TEXT_SCALE} />
                </div>
            )}
            {item.legendKey && item.count > 0 && (
                <div className="shrink-0 px-[1vmin] pt-[0.6vmin] text-[clamp(0.8rem,1.8vmin,1.35rem)] leading-snug text-slate-700" data-projector-companion-legend="">
                    {translateMaybe(translate, item.legendKey, "")}
                </div>
            )}
        </div>
    )
}

// The revealed view of a between-subjects session: per outcome the
// difference between the groups as the big number, the task's sentence for
// its sign, and the groups as the figure. With several outcomes (the four
// anchoring items) the panels share the screen in a grid. The join view
// before the reveal is the usual one.
function ProjectorGroups({ groups, taskName, title, participantCount, sessionCode, experimental, isTest, annotations }: {
    groups: GroupComparisonData
    taskName: string
    title: string
    participantCount: number
    sessionCode: string
    experimental?: boolean
    isTest?: boolean
    // v0.17.0 (Lane G1): the presenter's sentences, where the task defines them
    annotations?: PresenterAnnotation[]
}) {
    const translate = useTranslations()
    const several = groups.outcomes.length > 1
    // v0.21.0, only for tasks that ask for it: the figure keeps the figure
    // floor and the lines around it the text floor (projectorLayout.ts).
    // The floor holds the white box, not the drawing inside it: a box of
    // the floor plus the plot card's title and paddings (about 278 px at
    // 1280 x 720) pushes the lines under the figure over the annotations
    // there (checked in the review fix); the drawing's own text at that
    // size is module C's (ConditionsPlot), see the round's report
    const viewport = useViewport()
    const floor = groups.projectorFigureFloor && viewport ? projectorFigureFloor(viewport.min) : null
    // v0.17.0 (Lane G1), only for tasks that ask for them: the task's line
    // under the title, the table per version (beside the figure of one
    // outcome, else under the outcomes) and one figure column per outcome
    const table = groups.table && groups.table.projector !== false ? groups.table : null
    const figureColumns = several && groups.projectorFigures === true
    const tableBelow = table && several && !figureColumns ? (
        <ProjectorFitBox className="max-h-[30vh] w-full shrink-0 self-center overflow-hidden rounded-[2rem] bg-white px-[2vmin] py-[1.2vmin] shadow-2xl" innerClassName="" attributes={{ "data-projector-group-table": "" }}>
            <GroupTable groups={groups} table={table} variant="projector" />
        </ProjectorFitBox>
    ) : null

    return (
        <div className="flex min-h-0 flex-1 flex-col px-[4vw] py-[3vh]" data-projector-groups="">
            <ProjectorHeader taskName={taskName} title={title} experimental={experimental} isTest={isTest} participantCount={participantCount} sessionCode={sessionCode} />

            {groups.captionKey && (
                <div className="max-w-[90vw] pt-[1vmin] text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-indigo-100/80" data-projector-group-caption="">
                    {translateMaybe(translate, groups.captionKey, "")}
                </div>
            )}

            {figureColumns ? (
                <div className="grid min-h-0 flex-1 gap-[2vmin] py-[2vmin]" style={{ gridTemplateColumns: `repeat(${groups.outcomes.length}, minmax(0, 1fr))${table ? " minmax(0, 0.9fr)" : ""}` }} data-projector-group-figures="">
                    {groups.outcomes.map((outcome) => (
                        <ProjectorOutcomeColumn key={outcome.id} groups={groups} outcome={outcome} narrow={groups.outcomes.length + (table ? 1 : 0) > 2} floor={floor} />
                    ))}
                    {table && (
                        <ProjectorFitBox className="flex min-h-0 flex-col overflow-hidden rounded-[2rem] bg-white px-[2vmin] py-[1.5vmin] shadow-2xl" innerClassName="my-auto" attributes={{ "data-projector-group-table": "" }}>
                            <GroupTable groups={groups} table={table} variant="projector" />
                        </ProjectorFitBox>
                    )}
                </div>
            ) : several ? (
                <div className="grid min-h-0 flex-1 grid-cols-2 gap-[2vmin] py-[2vmin]">
                    {groups.outcomes.map((outcome) => (
                        <ProjectorOutcome key={outcome.id} groups={groups} outcome={outcome} compact />
                    ))}
                </div>
            ) : (
                <ProjectorOutcome groups={groups} outcome={groups.outcomes[0]} compact={false} side={table ? <GroupTable groups={groups} table={table} variant="projector" /> : undefined} floor={floor} />
            )}
            {tableBelow}
            {annotations && annotations.length > 0 && (
                <AnnotationLines annotations={annotations} variant="projector" className="self-center pt-[1vmin] text-center text-[clamp(0.9rem,2vmin,1.4rem)]" />
            )}
        </div>
    )
}

// The groups' means of descriptive subgroups (v0.16.9) as the projector's
// numbers, each with its n, its interval line and its own sentences
function ProjectorSubgroupNumbers({ subgroups, minCount, compact = false }: { subgroups: PresenterSubgroups; minCount?: number; compact?: boolean }) {
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const tDevices = useTranslations("pages.instructorSession.devices")
    const translate = useTranslations()
    const locale = useLocale()
    const unit = getMetricUnit(subgroups.value, translate)
    return (
        <div className={compact ? "grid w-full grid-cols-2 gap-[1.5vmin]" : "grid w-full max-w-[min(1100px,90vw)] grid-cols-2 gap-[3vmin]"}>
            {subgroups.levels.map((level) => {
                const metric = level.metric
                const tooFew = minCount !== undefined && level.persons > 0 && (metric?.count ?? 0) < minCount
                return (
                    <div key={level.id} className="space-y-[0.6vmin] text-center" data-projector-subgroup={level.id}>
                        <div className={compact ? "text-[clamp(0.8rem,1.7vmin,1.25rem)] font-medium leading-snug text-indigo-100/85" : "text-[clamp(1rem,2.4vmin,1.75rem)] font-medium leading-snug text-indigo-100/85"}>
                            {translateMaybe(translate, level.labelKey, level.label)}
                        </div>
                        {(tooFew || metric) && (
                            <div className={tooFew ? "text-[clamp(0.8rem,1.7vmin,1.25rem)] font-medium leading-snug text-indigo-100/85" : compact ? "text-[clamp(1.5rem,5vmin,4rem)] font-black leading-none tracking-tight text-white" : "text-[clamp(2rem,6vmin,5.5rem)] font-black leading-none tracking-tight text-white"}>
                                {tooFew ? tDevices("tooFew", { min: minCount ?? 0 }) : metric ? formatMetricValue(metric.mean, subgroups.value, translate, locale) : null}
                            </div>
                        )}
                        <div className="text-[clamp(0.75rem,1.5vmin,1.15rem)] tabular-nums text-indigo-100/70">
                            {tooFew
                                ? tDevices("tooFewDetail", { count: metric?.count ?? 0 })
                                : metric
                                ? hasPresenterInterval(metric)
                                    ? tPresenter("subgroups.meanDetail", { count: metric.count, low: formatMetricNumber(metric.ciLow, subgroups.value, locale), high: formatMetricNumber(metric.ciHigh, subgroups.value, locale), unitSuffix: presenterUnitSuffix(unit) })
                                    : tPresenter("subgroups.meanSingle")
                                : null}
                        </div>
                        {level.persons === 0 && (
                            <div className="text-[clamp(0.8rem,1.7vmin,1.25rem)] leading-snug text-indigo-50" data-projector-subgroup-empty={level.id}>
                                {level.emptyKey ? translateMaybe(translate, level.emptyKey, tPresenter("subgroups.emptyLevel")) : tPresenter("subgroups.emptyLevel")}
                            </div>
                        )}
                        {level.persons > 0 && !metric && <div className="text-[clamp(0.8rem,1.7vmin,1.25rem)] leading-snug text-indigo-50">{tPresenter("subgroups.noValues")}</div>}
                        {level.smallGroup && !tooFew && (
                            <div className="text-[clamp(0.8rem,1.7vmin,1.25rem)] font-semibold leading-snug text-amber-200" data-projector-subgroup-small={level.id}>
                                {translateMaybe(translate, subgroups.smallGroupKey, tPresenter("smallGroupNote"))}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

// The revealed view of descriptive subgroups (v0.16.9, transitive
// inference): the two groups' means, the share with the criterion and the
// counts, then the dot figure with the 50 % line beside the figure of the
// pair kinds (the first further figure, with the full names of its short
// labels under it), so the projector shows both; under them the task's
// short caption (the groups formed themselves, what the value is read for)
function ProjectorSubgroups({ presenter, subgroups, taskName, title, participantCount, sessionCode, experimental, isTest }: {
    presenter: InstructorPresenterSnapshot
    subgroups: PresenterSubgroups
    taskName: string
    title: string
    participantCount: number
    sessionCode: string
    experimental?: boolean
    isTest?: boolean
}) {
    const translate = useTranslations()
    const shareLine = useSubgroupShareLine(subgroups)
    const countsLine = useSubgroupCountsLine(subgroups)
    const companion = presenter.supplementary?.find((item) => !item.disclosure && item.count > 0) ?? null
    const anyValue = subgroups.levels.some((level) => level.metric)
    return (
        <div className="flex min-h-0 flex-1 flex-col px-[4vw] py-[3vh]" data-projector-subgroups="">
            <ProjectorHeader taskName={taskName} title={title} experimental={experimental} isTest={isTest} participantCount={participantCount} sessionCode={sessionCode} />
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.2vmin] pt-[1.2vmin] text-center">
                <div className="max-w-[85vw] text-[clamp(1.1rem,2.6vmin,2rem)] font-medium leading-snug text-indigo-100/80">
                    {translateMaybe(translate, subgroups.titleKey, subgroups.title)}
                </div>
                <ProjectorSubgroupNumbers subgroups={subgroups} />
                {(shareLine || countsLine) && (
                    <div className="max-w-[85vw] space-y-1 text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-indigo-100/80">
                        {shareLine && <div className="font-semibold text-indigo-50" data-projector-subgroup-share="">{shareLine}</div>}
                        {countsLine && <div className="tabular-nums text-indigo-100/70" data-projector-subgroup-counts="">{countsLine}</div>}
                    </div>
                )}
                {anyValue && (
                    <div className="flex max-h-[52vh] min-h-0 w-full max-w-[min(1800px,94vw)] flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right text-slate-900 shadow-2xl">
                        {companion ? (
                            <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-[2vmin]">
                                <div className="flex min-h-0 flex-col" data-projector-subgroup-plot="">
                                    <SubgroupDotPlot subgroups={subgroups} fill />
                                </div>
                                <div className="flex min-h-0 flex-col" data-projector-subgroup-companion={companion.id}>
                                    <div className="flex min-h-0 flex-1 flex-col">
                                        <ConditionsPlot plot={companion.plot} title={translateMaybe(translate, companion.titleKey, companion.title)} fill />
                                    </div>
                                    {companion.legendKey && (
                                        <div className="shrink-0 px-[1vmin] pt-[0.6vmin] text-[clamp(0.8rem,1.8vmin,1.35rem)] leading-snug text-slate-700" data-projector-subgroup-legend="">
                                            {translateMaybe(translate, companion.legendKey, "")}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <SubgroupDotPlot subgroups={subgroups} fill />
                        )}
                    </div>
                )}
                {subgroups.captionKey && (
                    <div className="max-w-[92vw] text-[clamp(0.85rem,1.9vmin,1.35rem)] leading-snug text-indigo-100/80" data-projector-subgroup-caption="">
                        {translateMaybe(translate, subgroups.captionKey, "")}
                    </div>
                )}
            </div>
        </div>
    )
}

// v0.17.0 (Lane G2): the revealed view of per-item subgroup sets (entry 21):
// one cell per set in a grid of two columns (four sets: 2 x 2), each with
// the item, the figure (the means as bars or mean lines with their
// intervals, the share as the dashed line, n under every group; class
// values only, no dots) beside the groups' means, the difference with its
// interval, the share line and the set's sentences; under the grid the
// sets' caption lines (each once)
function ProjectorSubgroupSets({ sets, taskName, title, participantCount, sessionCode, experimental, isTest }: {
    sets: PresenterSubgroupSet[]
    taskName: string
    title: string
    participantCount: number
    sessionCode: string
    experimental?: boolean
    isTest?: boolean
}) {
    const translate = useTranslations()
    const columns = sets.length > 1 ? 2 : 1
    const rows = Math.ceil(sets.length / columns)
    const captions = [...new Set(sets.flatMap((set) => (set.captionKey ? [set.captionKey] : [])))]
    return (
        <div className="flex min-h-0 flex-1 flex-col px-[4vw] py-[3vh]" data-projector-subgroup-sets="">
            <ProjectorHeader taskName={taskName} title={title} experimental={experimental} isTest={isTest} participantCount={participantCount} sessionCode={sessionCode} />
            <div
                className="grid min-h-0 flex-1 gap-[1.5vmin] pt-[1.5vmin]"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
                data-projector-subgroup-set-grid=""
            >
                {sets.map((set) => <ProjectorSubgroupSetCell key={set.id} set={set} />)}
            </div>
            {captions.map((key) => (
                <div key={key} className="max-w-[92vw] self-center pt-[1vmin] text-center text-[clamp(0.8rem,1.7vmin,1.25rem)] leading-snug text-indigo-100/80" data-projector-subgroup-set-caption="">
                    {translateMaybe(translate, key, "")}
                </div>
            ))}
        </div>
    )
}

// one set of the projector's grid (v0.17.0, Lane G2)
function ProjectorSubgroupSetCell({ set }: { set: PresenterSubgroupSet }) {
    const translate = useTranslations()
    const locale = useLocale()
    const view = useSubgroupSetView(set)
    return (
        <div className="flex min-h-0 flex-col rounded-[1.5rem] bg-white/[0.06] px-[1.5vmin] py-[1vmin] text-left rtl:text-right" data-projector-subgroup-set={set.id}>
            <div className="line-clamp-2 shrink-0 text-[clamp(0.85rem,1.9vmin,1.4rem)] font-semibold leading-snug text-white">{view.title}</div>
            {/* v0.17.1 (entry 21): the set's own line under the title (both options of the item), only where the set has one */}
            {set.descriptionKey && (
                <div className="line-clamp-1 shrink-0 text-[clamp(0.75rem,1.6vmin,1.15rem)] leading-snug text-indigo-100/85" data-projector-subgroup-set-description={set.id}>{translateMaybe(translate, set.descriptionKey, "")}</div>
            )}
            {view.empty ? (
                <div className="flex min-h-0 flex-1 items-center justify-center px-[2vmin] text-center text-[clamp(0.85rem,1.9vmin,1.4rem)] leading-snug text-indigo-50" data-projector-subgroup-set-empty={set.id}>
                    {view.emptyText}
                </div>
            ) : (
                <div className="mt-[0.8vmin] grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-[1.5vmin]">
                    <div className="flex min-h-0 flex-col rounded-[1.25rem] bg-white p-[0.8vmin] text-slate-900" data-projector-subgroup-set-plot={set.id}>
                        <SubgroupDotPlot subgroups={view.plotSubgroups} fill bars={set.bars === true} dots={false} setCell />
                    </div>
                    {/* v0.17.10: "safe center" keeps a column that overflows its cell (720p, 4:3) readable from the top instead of cutting both ends */}
                    <div className="flex min-h-0 flex-col justify-center gap-[0.8vmin] overflow-hidden" style={{ justifyContent: "safe center" }}>
                        {set.levels.map((level) => (
                            <div key={level.id} className="flex min-w-0 items-baseline gap-[1vmin] leading-none" data-projector-subgroup-set-level={level.id}>
                                <span className="min-w-0 truncate text-[clamp(0.75rem,1.7vmin,1.25rem)] text-indigo-100/80">{translateMaybe(translate, level.labelKey, level.label)}</span>
                                <span className="shrink-0 text-[clamp(1.25rem,3.8vmin,2.9rem)] font-black tracking-tight text-white">
                                    {level.metric ? formatMetricValue(level.metric.mean, set.value, translate, locale) : "–"}
                                </span>
                            </div>
                        ))}
                        {view.differenceText && (
                            <div className="leading-tight" data-projector-subgroup-set-difference={set.id}>
                                <div className="text-[clamp(1.05rem,3vmin,2.25rem)] font-bold tabular-nums text-white">{view.differenceText}</div>
                                {view.differenceDetail && <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] tabular-nums text-indigo-100/70">{view.differenceDetail}</div>}
                            </div>
                        )}
                        {view.missingText && <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-indigo-50" data-projector-subgroup-set-missing={set.id}>{view.missingText}</div>}
                        {view.smallText && <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] font-semibold leading-snug text-amber-200" data-projector-subgroup-set-small={set.id}>{view.smallText}</div>}
                        {view.shareLine && <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-indigo-100/80" data-projector-subgroup-set-share={set.id}>{view.shareLine}</div>}
                    </div>
                </div>
            )}
        </div>
    )
}

// v0.17.0 (Lane G2): the subgroup sets in a device column of the projector:
// per set the item, the groups' means (a group under the minimum: the
// explained empty state) and the difference; the figures stay with the
// combined view
function ProjectorDeviceSubgroupSets({ sets }: { sets: PresenterSubgroupSet[] }) {
    return (
        <div className="grid min-h-0 flex-1 auto-rows-fr gap-[1vmin] py-[1vmin]">
            {sets.map((set) => <ProjectorDeviceSubgroupSet key={set.id} set={set} />)}
        </div>
    )
}

function ProjectorDeviceSubgroupSet({ set }: { set: PresenterSubgroupSet }) {
    const translate = useTranslations()
    const locale = useLocale()
    const tDevices = useTranslations("pages.instructorSession.devices")
    const view = useSubgroupSetView(set, DEVICE_MIN_PER_GROUP)
    return (
        <div className="flex min-h-0 flex-col justify-center rounded-[1.25rem] bg-white/[0.06] px-[1.5vmin] py-[0.8vmin] text-left rtl:text-right" data-projector-subgroup-set={set.id}>
            <div className="line-clamp-2 text-[clamp(0.75rem,1.6vmin,1.15rem)] font-medium leading-snug text-indigo-100/85">{view.title}</div>
            {/* v0.17.1 (entry 21): the set's own line (both options of the item), only where the set has one */}
            {set.descriptionKey && (
                <div className="line-clamp-1 text-[clamp(0.7rem,1.4vmin,1.05rem)] leading-snug text-indigo-100/70" data-projector-subgroup-set-description={set.id}>{translateMaybe(translate, set.descriptionKey, "")}</div>
            )}
            {view.empty ? (
                <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-indigo-50">{view.emptyText}</div>
            ) : (
                <div className="flex flex-wrap items-baseline gap-x-[2.5vmin] gap-y-[0.3vmin]">
                    {set.levels.map((level) => (
                        <span key={level.id} className="whitespace-nowrap">
                            <span className="text-[clamp(0.7rem,1.4vmin,1.05rem)] text-indigo-100/75">{translateMaybe(translate, level.labelKey, level.label)} </span>
                            <span className={view.tooFew(level) ? "text-[clamp(0.7rem,1.4vmin,1.05rem)] text-indigo-100/75" : "text-[clamp(1rem,2.8vmin,2.1rem)] font-black text-white"}>
                                {view.tooFew(level) ? tDevices("tooFew", { min: DEVICE_MIN_PER_GROUP }) : level.metric ? formatMetricValue(level.metric.mean, set.value, translate, locale) : "–"}
                            </span>
                        </span>
                    ))}
                    {view.differenceText && <span className="whitespace-nowrap text-[clamp(0.85rem,2vmin,1.5rem)] font-bold tabular-nums text-white">{view.differenceText}</span>}
                </div>
            )}
        </div>
    )
}

// The view by device (v0.15.0): the same results for laptop/desktop and
// smartphone side by side, each with its evaluable count; the small-groups
// line and the sentence on self-chosen devices under them; the task's note
// after the reveal (v0.16.6) under the two panels, as in the main view.
function ProjectorDevices({ split, taskName, title, participantCount, sessionCode, experimental, isTest, delayFormatter, afterRevealNoteKey }: {
    split: ProjectorDeviceSplit
    taskName: string
    title: string
    participantCount: number
    sessionCode: string
    experimental?: boolean
    isTest?: boolean
    delayFormatter: DelayFormatter | null
    afterRevealNoteKey?: string
}) {
    const tDevices = useTranslations("pages.instructorSession.devices")
    const translate = useTranslations()

    return (
        <div className="flex min-h-0 flex-1 flex-col px-[4vw] py-[3vh]" data-projector-devices="">
            <ProjectorHeader taskName={taskName} title={title} experimental={experimental} isTest={isTest} participantCount={participantCount} sessionCode={sessionCode} />

            {/* the caveat stands above the figures, as on the dashboard */}
            {split.evaluation.smallGroups && (
                <div className="pt-[1.5vmin] text-center text-[clamp(0.9rem,2vmin,1.5rem)] font-medium text-amber-200" data-projector-small-groups="">
                    {tDevices("smallGroups")}
                </div>
            )}

            {/* v0.18.0 (Lane Q3, fixer): stacked paired-measures headers
                (followLayout "stack") of the two columns decide beside/under
                together and share one height (no element of its own) */}
            <PairedStackGroup>
                <div className="grid min-h-0 flex-1 grid-cols-2 gap-[2vmin] py-[2vmin]">
                    {COMPARED_DEVICE_CLASSES.map((device) => (
                        <div key={device} className="flex min-h-0 flex-col rounded-[2rem] bg-white/[0.06] px-[2vmin] py-[1.5vmin] text-center" data-projector-device={device}>
                            <div className="text-[clamp(1rem,2.4vmin,1.75rem)] font-semibold text-indigo-100/90">
                                {tDevices("groupHeading", { label: tDevices(device), count: split.evaluation.evaluableTotal[device] })}
                            </div>
                            <ProjectorDeviceResults device={device} group={split[device]} delayFormatter={delayFormatter} extents={split.extents ?? null} showIndividuals={split.showIndividuals === true} />
                        </div>
                    ))}
                </div>
            </PairedStackGroup>

            {afterRevealNoteKey && (
                <div className="max-w-[90vw] self-center pb-[1vmin] text-center text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-indigo-100/80" data-projector-after-reveal-note="">
                    {translateMaybe(translate, afterRevealNoteKey, "")}
                </div>
            )}

            <div className="max-w-[90vw] self-center text-center text-[clamp(0.85rem,1.7vmin,1.25rem)] leading-snug text-indigo-100/70">
                <span className="text-indigo-100/55">{tDevices("teaching")}</span>
                {split.evaluation.restCount > 0 && <span className="text-indigo-100/55"> {tDevices("restNote", { count: split.evaluation.restCount })}</span>}
            </div>
        </div>
    )
}

// an outcome or a card of the view by device whose values do not all reach
// the minimum: the explained empty state, as on the dashboard
function ProjectorTooFew({ label, counts }: { label: string; counts: string }) {
    const tDevices = useTranslations("pages.instructorSession.devices")
    return (
        <div className="flex min-h-0 flex-col justify-center rounded-[2rem] border border-dashed border-indigo-100/25 px-[2vmin] py-[1.5vmin] text-center" data-projector-too-few="">
            <div className="text-[clamp(0.9rem,2vmin,1.5rem)] font-medium leading-snug text-indigo-100/80">{label}</div>
            <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/70">{tDevices("tooFew", { min: DEVICE_MIN_PER_GROUP })}</div>
            <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] tabular-nums text-indigo-100/55">{counts}</div>
        </div>
    )
}

function ProjectorDeviceResults({ device, group, delayFormatter, extents, showIndividuals = false }: { device: ComparedDevice; group: ProjectorDeviceGroup; delayFormatter: DelayFormatter | null; extents: DeviceSplitExtents | null; showIndividuals?: boolean }) {
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const tDevices = useTranslations("pages.instructorSession.devices")
    const translate = useTranslations()
    const locale = useLocale()

    if (group.groups) {
        const groups = group.groups
        const outcomes = groups.outcomes
        // the minimum per version, as the dashboard applies it
        const tooFew = (outcome: GroupOutcomeData) => outcome.groups.some((item) => item.evaluable < DEVICE_MIN_PER_GROUP)
        const countsLine = (outcome: GroupOutcomeData) => groups.groups.map((level) => `${translateMaybe(translate, level.labelKey, level.label)} n = ${outcome.groups.find((item) => item.id === level.id)?.evaluable ?? 0}`).join(" · ")
        if (outcomes.length > 1) {
            return (
                <div className="grid min-h-0 flex-1 grid-cols-2 gap-[1.5vmin] py-[1vmin]">
                    {outcomes.map((outcome) => (
                        tooFew(outcome)
                            ? <ProjectorTooFew key={`${device}-${outcome.id}`} label={translateMaybe(translate, outcome.labelKey, outcome.label)} counts={countsLine(outcome)} />
                            : <ProjectorOutcome key={`${device}-${outcome.id}`} groups={groups} outcome={outcome} compact />
                    ))}
                </div>
            )
        }
        if (outcomes[0]) {
            return tooFew(outcomes[0])
                ? <ProjectorTooFew label={translateMaybe(translate, outcomes[0].labelKey, outcomes[0].label)} counts={countsLine(outcomes[0])} />
                : <ProjectorDeviceOutcome groups={groups} outcome={outcomes[0]} sharedExtent={extents?.outcomes[outcomes[0].id] ?? null} />
        }
    }

    const presenter = group.presenter
    if (!presenter) {
        return <div className="flex flex-1 items-center justify-center text-[clamp(1rem,2.2vmin,1.5rem)] text-indigo-100/70">{tPresenter("noMetric")}</div>
    }
    if (presenter.emptyKey && !presenter.hero.metric) {
        return <div className="flex flex-1 items-center justify-center px-[2vmin] text-center text-[clamp(1rem,2.2vmin,1.5rem)] leading-snug text-indigo-100/80">{translateMaybe(translate, presenter.emptyKey, tPresenter("noMetric"))}</div>
    }
    // descriptive subgroups (v0.16.9): the groups' means and the figure; a
    // group under the minimum shows the explained empty state
    if (presenter.subgroups) {
        return (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.5vmin] py-[1vmin]">
                <ProjectorSubgroupNumbers subgroups={presenter.subgroups} minCount={DEVICE_MIN_PER_GROUP} compact />
                <div className="flex max-h-[42vh] min-h-0 w-full flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right text-slate-900 shadow-2xl">
                    <SubgroupDotPlot subgroups={presenter.subgroups} fill minCount={DEVICE_MIN_PER_GROUP} />
                </div>
            </div>
        )
    }
    // v0.17.0 (Lane G2): per-item subgroup sets, the numbers per set
    if (presenter.subgroupSets && presenter.subgroupSets.length > 0) {
        return <ProjectorDeviceSubgroupSets sets={presenter.subgroupSets} />
    }
    const metric = presenter.hero.metric
    const unit = delayFormatter ? "" : getMetricUnit(presenter.hero.value, translate)
    const cards = presenter.cards.filter((item) => item.metric)
    // two differences with equal weight (v0.16.1)
    if (presenter.pairedMeasures) {
        return (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.5vmin] py-[1vmin]">
                <PairedMeasuresHeader data={presenter.pairedMeasures} variant="projectorColumn" />
                {presenter.plot && <ProjectorDeviceMainPlot presenter={presenter} plot={presenter.plot} sharedExtent={extents?.hero ?? null} />}
            </div>
        )
    }
    return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.5vmin] py-[1vmin]">
            <div className="text-[clamp(0.9rem,2vmin,1.5rem)] font-medium leading-snug text-indigo-100/80">
                {translateMaybe(translate, presenter.hero.labelKey, presenter.hero.label)}
            </div>
            <div className="text-[clamp(2rem,7vmin,6rem)] font-black leading-none tracking-tight text-white">
                {metric
                    ? delayFormatter ? delayFormatter.approx(metric.mean) : formatMetricValue(metric.mean, presenter.hero.value, translate, locale)
                    : tPresenter("noMetric")}
            </div>
            {metric && (
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] text-indigo-100/70">
                    {presenter.singleObservation
                        ? tPresenter("singleObservation")
                        : hasPresenterInterval(metric)
                        ? tPresenter("heroConfidence", {
                            low: delayFormatter ? delayFormatter.plain(metric.ciLow) : formatMetricNumber(metric.ciLow, presenter.hero.value, locale),
                            high: delayFormatter ? delayFormatter.plain(metric.ciHigh) : formatMetricNumber(metric.ciHigh, presenter.hero.value, locale),
                            unitSuffix: presenterUnitSuffix(unit)
                        })
                        : tPresenter("heroNoInterval", { count: metric.count })}
                </div>
            )}
            {presenter.heroNoteKey && (
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] font-semibold text-indigo-50" data-projector-hero-note="">{translateMaybe(translate, presenter.heroNoteKey, "")}</div>
            )}
            {/* the task's sentences for this device group (v0.16.5) */}
            <AnnotationLines annotations={presenter.annotations} variant="projector" className="text-center text-[clamp(0.8rem,1.6vmin,1.2rem)]" />
            {presenter.plot ? (
                <ProjectorDeviceMainPlot presenter={presenter} plot={presenter.plot} sharedExtent={extents?.hero ?? null} showIndividuals={showIndividuals} />
            ) : cards.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-x-[3vmin] gap-y-[1vmin]">
                    {cards.map((item) => (
                        <div key={item.id} className="text-center">
                            <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] text-indigo-100/70">{translateMaybe(translate, item.labelKey, item.label)}</div>
                            {item.metric!.count < DEVICE_MIN_PER_GROUP ? (
                                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/70" data-projector-too-few="">{tDevices("tooFew", { min: DEVICE_MIN_PER_GROUP })}</div>
                            ) : (
                                <div className="text-[clamp(1.25rem,3.2vmin,2.5rem)] font-black leading-tight text-white">{formatMetricValue(item.metric!.mean, item.value, translate, locale)}</div>
                            )}
                        </div>
                    ))}
                </div>
            ) : null}
        </div>
    )
}

// one outcome of a between-subjects task in a device column: the number
// smaller than on the full screen so the figure keeps its height
// v0.21.0: the main figure of a device column. With groups of series (serial
// position with the filler task for half of the class: the two groups'
// curves) the minimum applies to every group, as for a further figure on
// the dashboard (deviceColumnFigure): a group with one to four persons
// leaves the figure and is named with its count; without any group at the
// minimum only the lines stand
function ProjectorDeviceMainPlot({ presenter, plot, sharedExtent, showIndividuals = false }: { presenter: InstructorPresenterSnapshot; plot: NonNullable<InstructorPresenterSnapshot["plot"]>; sharedExtent: PlotExtent | null; showIndividuals?: boolean }) {
    const tDevices = useTranslations("pages.instructorSession.devices")
    const translate = useTranslations()
    const groupCounts = presenterPlotGroupCounts(plot)
    const column = groupCounts ? deviceColumnFigure({ count: presenter.hero.metric?.count ?? 0, plot, groupCounts }, DEVICE_MIN_PER_GROUP) : null
    const lines = column && column.hiddenGroups.length > 0
        ? (
            <div className="space-y-[0.4vmin] text-center text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/70" data-projector-group-too-few="">
                {column.hiddenGroups.map((group) => (
                    <div key={group.id}>{tDevices("tooFewGroup", { group: translateMaybe(translate, group.labelKey, group.label), min: DEVICE_MIN_PER_GROUP, count: group.count })}</div>
                ))}
            </div>
        )
        : null
    if (column?.tooFew) return lines
    return (
        <>
            <div className="flex max-h-[42vh] min-h-0 w-full flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl">
                <ConditionsPlot plot={column?.plot ?? plot} fill sharedExtent={sharedExtent} showIndividuals={showIndividuals} fittedLine={getPresenterDefinition(presenter.copyKey)?.plot?.fittedLine ?? null} />
            </div>
            {lines}
        </>
    )
}

function ProjectorDeviceOutcome({ groups, outcome, sharedExtent }: { groups: GroupComparisonData; outcome: GroupOutcomeData; sharedExtent: PlotExtent | null }) {
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const translate = useTranslations()
    const locale = useLocale()
    const { direction } = useGroupDirectionText(groups, outcome)
    const emptyText = useGroupEmptyText(outcome)
    const { difference } = outcome
    const hasAnswers = outcome.groups.some((group) => group.evaluable > 0)
    const groupLine = describeOutcomeGroups(groups, outcome, translate, tPresenter("noMetric"), locale)
    // v0.17.0 (Lane G1): an outcome with its own empty text reads "–", says
    // that text and keeps the figure of the version(s) with answers
    const ownEmpty = Boolean(outcome.emptyKey) && difference.estimate === null
    const figure = (
        <div className="flex min-h-[26vh] w-full flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl">
            {outcome.statistic === "median" ? <GroupDotPlot outcome={outcome} levels={groups.groups} wholeTickLabels fill domain={sharedExtent} /> : <ConditionsPlot plot={outcome.plot} fill sharedExtent={sharedExtent} />}
        </div>
    )

    return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[1vmin] py-[1vmin] text-center">
            <div className="text-[clamp(0.9rem,2vmin,1.5rem)] font-medium leading-snug text-indigo-100/80">
                {translateMaybe(translate, difference.labelKey, difference.label)}
            </div>
            <div className="text-[clamp(1.75rem,6vmin,5rem)] font-black leading-none tracking-tight text-white">
                {difference.estimate === null ? (ownEmpty ? "–" : tPresenter("noMetric")) : formatMetricValue(difference.estimate, difference.value, translate, locale)}
            </div>
            {outcome.scopeKey && difference.estimate !== null && (
                <div className="max-w-[40vw] text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-indigo-100/70" data-projector-group-scope="">{translateMaybe(translate, outcome.scopeKey, "")}</div>
            )}
            <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/75">
                {formatLabelValue(translate, translateMaybe(translate, outcome.labelKey, outcome.label), groupLine)}
            </div>
            {difference.estimate === null ? (
                <>
                    <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/70">
                        {emptyText}
                    </div>
                    {ownEmpty && hasAnswers && figure}
                </>
            ) : figure}
            {direction && (
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/75">{direction}</div>
            )}
        </div>
    )
}

function ProjectorOutcome({ groups, outcome, compact, side, floor = null }: { groups: GroupComparisonData; outcome: GroupOutcomeData; compact: boolean; side?: ReactNode; floor?: number | null }) {
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const tDesign = useTranslations("pages.instructorSession.design")
    const translate = useTranslations()
    const locale = useLocale()
    const { direction, always } = useGroupDirectionText(groups, outcome)
    const emptyText = useGroupEmptyText(outcome)
    const { difference } = outcome
    const hasAnswers = outcome.groups.some((group) => group.evaluable > 0)
    const groupLine = describeOutcomeGroups(groups, outcome, translate, tPresenter("noMetric"), locale)
    // v0.17.0 (Lane G1): an outcome with its own empty text reads "–", says
    // that text, keeps the figure of the version(s) with answers and its
    // small-group line; without a direction sentence (none defined, or no
    // difference) the small-group line stands on its own for such outcomes
    // and for tasks without direction sentences
    const ownEmpty = Boolean(outcome.emptyKey) && difference.estimate === null
    const smallLineAlone = !direction && outcome.smallGroups && (Boolean(outcome.emptyKey) || !(outcome.directionKeys ?? groups.directionKeys))
    const scope = outcome.scopeKey && difference.estimate !== null ? translateMaybe(translate, outcome.scopeKey, "") : null

    if (compact) {
        return (
            <div className="flex min-h-0 flex-col justify-center rounded-[2rem] bg-white/[0.06] px-[2vmin] py-[1.5vmin] text-center">
                <div className="text-[clamp(0.9rem,2vmin,1.5rem)] font-medium leading-snug text-indigo-100/80">{translateMaybe(translate, outcome.labelKey, outcome.label)}</div>
                <div className="text-[clamp(1.75rem,5vmin,4.5rem)] font-black leading-none tracking-tight text-white">
                    {difference.estimate === null ? (ownEmpty ? "–" : tPresenter("noMetric")) : formatMetricValue(difference.estimate, difference.value, translate, locale)}
                </div>
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/70">
                    {translateMaybe(translate, difference.labelKey, difference.label)} · {outcome.statistic === "median" ? `${formatLabelColon(translate, tDesign("medianLabel"))} ` : ""}{groupLine}
                </div>
                {scope && <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-indigo-100/60" data-projector-group-scope="">{scope}</div>}
                {direction && <div className="mt-[0.5vmin] text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/85">{direction}</div>}
                {ownEmpty
                    ? <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] text-indigo-100/70">{emptyText}</div>
                    : hasAnswers && outcome.emptyGroup && <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] text-indigo-100/70">{tDesign("emptyGroup")}</div>}
            </div>
        )
    }

    // v0.21.0: with the floor the lines keep the text floor and the figure its height
    const line = (roomSize: string) => (floor ? { fontSize: projectorGroupTextSize(roomSize) } : undefined)
    const figure = (
        <div className="flex max-h-[55vh] min-h-0 w-full max-w-[min(1200px,92vw)] flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl" style={floor ? { minHeight: floor } : undefined} data-projector-figure-floor={floor ?? undefined}>
            {side ? (
                // v0.17.0: the table per version beside the figure, so the figure keeps its height
                <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-[2vmin]">
                    <div className="flex min-h-0 flex-col">
                        {outcome.statistic === "median" ? <GroupDotPlot outcome={outcome} levels={groups.groups} wholeTickLabels fill /> : <ConditionsPlot plot={outcome.plot} fill />}
                    </div>
                    <ProjectorFitBox className="flex min-h-0 flex-col overflow-hidden pe-[1vmin]" innerClassName="my-auto" attributes={{ "data-projector-group-table": "" }}>{side}</ProjectorFitBox>
                </div>
            ) : (
                outcome.statistic === "median" ? <GroupDotPlot outcome={outcome} levels={groups.groups} wholeTickLabels fill /> : <ConditionsPlot plot={outcome.plot} fill />
            )}
        </div>
    )

    // v0.21.0: with the floor the figure's height comes out of the gaps and
    // the number (smaller), and the column never spills over the caption
    // above it (safe centring: what does not fit goes down, not up)
    return (
        <div className={cn("flex min-h-0 flex-1 flex-col items-center justify-center text-center", floor ? "gap-[1.2vmin] [justify-content:safe_center]" : "gap-[2vmin]")} data-projector-outcome="">
            <div className="max-w-[85vw] text-[clamp(1.25rem,3vmin,2.25rem)] font-medium leading-snug text-indigo-100/80">
                {translateMaybe(translate, difference.labelKey, difference.label)}
            </div>
            <div className={cn("font-black leading-none tracking-tight text-white", floor ? "text-[clamp(2rem,7vmin,7rem)]" : "text-[clamp(2.5rem,9vmin,9rem)]")}>
                {difference.estimate === null ? (ownEmpty ? "–" : tPresenter("noMetric")) : formatMetricValue(difference.estimate, difference.value, translate, locale)}
            </div>
            {scope && (
                <div className="max-w-[70vw] text-[clamp(0.9rem,2vmin,1.4rem)] leading-snug text-indigo-100/75" style={line("clamp(0.9rem,2vmin,1.4rem)")} data-projector-group-scope="">{scope}</div>
            )}
            <div className="max-w-[85vw] text-[clamp(1rem,2.2vmin,1.5rem)] leading-snug text-indigo-100/75" style={line("clamp(1rem,2.2vmin,1.5rem)")}>
                {formatLabelValue(translate, translateMaybe(translate, outcome.labelKey, outcome.label), groupLine)}
            </div>
            {difference.estimate === null ? (
                <>
                    <div className="max-w-[80vw] text-[clamp(1rem,2.2vmin,1.5rem)] leading-snug text-indigo-100/70">
                        {emptyText}
                    </div>
                    {ownEmpty && hasAnswers ? figure : side ? (
                        <ProjectorFitBox className="max-h-[40vh] w-full max-w-[min(900px,92vw)] overflow-hidden rounded-[2rem] bg-white px-[2vmin] py-[1.2vmin] text-left rtl:text-right shadow-2xl" innerClassName="" attributes={{ "data-projector-group-table": "" }}>{side}</ProjectorFitBox>
                    ) : null}
                </>
            ) : figure}
            {direction && (
                <div className="max-w-[85vw] text-[clamp(1rem,2.2vmin,1.5rem)] leading-snug text-indigo-100/75">
                    {direction} <span className="text-indigo-100/55">{always}</span>
                    {outcome.smallGroups && <span className="text-indigo-100/55"> {tDesign("smallGroups")}</span>}
                </div>
            )}
            {smallLineAlone && (
                <div className="max-w-[85vw] text-[clamp(1rem,2.2vmin,1.5rem)] font-medium leading-snug text-amber-200" data-projector-group-small="">{tDesign("smallGroups")}</div>
            )}
        </div>
    )
}

// v0.17.0 (Lane G1): one outcome of several in its own column on the
// projector (PresenterGroupsDefinition.projectorFigures): the outcome's
// name, the difference, the group line, the figure, the direction sentence
// (as in the number panels, without the sentence that always follows it)
// and the small-group line; narrow: three or more columns (a smaller
// number, a dot plot drawn for the narrow box)
function ProjectorOutcomeColumn({ groups, outcome, narrow, floor = null }: { groups: GroupComparisonData; outcome: GroupOutcomeData; narrow: boolean; floor?: number | null }) {
    const tPresenter = useTranslations("pages.instructorSession.results.presenter")
    const tDesign = useTranslations("pages.instructorSession.design")
    const translate = useTranslations()
    const locale = useLocale()
    const { direction } = useGroupDirectionText(groups, outcome)
    const emptyText = useGroupEmptyText(outcome)
    const { difference } = outcome
    const hasAnswers = outcome.groups.some((group) => group.evaluable > 0)
    const groupLine = describeOutcomeGroups(groups, outcome, translate, tPresenter("noMetric"), locale)
    const ownEmpty = Boolean(outcome.emptyKey) && difference.estimate === null
    const showFigure = difference.estimate !== null || (ownEmpty && hasAnswers)
    const scope = outcome.scopeKey && difference.estimate !== null ? translateMaybe(translate, outcome.scopeKey, "") : null
    // v0.21.0: with the floor the small lines keep the text floor and the figure its height
    const small = floor ? { fontSize: projectorGroupTextSize("clamp(0.8rem,1.6vmin,1.2rem)") } : undefined

    return (
        <div className="flex min-h-0 flex-col items-center gap-[1vmin] rounded-[2rem] bg-white/[0.06] px-[2vmin] py-[1.5vmin] text-center" data-projector-group-column={outcome.id}>
            <div className="text-[clamp(1rem,2.4vmin,1.75rem)] font-semibold leading-snug text-white">{translateMaybe(translate, outcome.labelKey, outcome.label)}</div>
            <div className="text-[clamp(0.8rem,1.7vmin,1.25rem)] font-medium leading-snug text-indigo-100/75">{translateMaybe(translate, difference.labelKey, difference.label)}</div>
            <div className={narrow ? "text-[clamp(1.5rem,4.5vmin,3.5rem)] font-black leading-none tracking-tight text-white" : "text-[clamp(1.75rem,6vmin,5rem)] font-black leading-none tracking-tight text-white"}>
                {difference.estimate === null ? (ownEmpty ? "–" : tPresenter("noMetric")) : formatMetricValue(difference.estimate, difference.value, translate, locale)}
            </div>
            {scope && <div className="text-[clamp(0.75rem,1.5vmin,1.1rem)] leading-snug text-indigo-100/70" data-projector-group-scope="">{scope}</div>}
            <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/75" style={small}>
                {outcome.statistic === "median" ? `${formatLabelColon(translate, tDesign("medianLabel"))} ` : outcome.statistic === "mean" ? `${formatLabelColon(translate, tDesign("meanLabel"))} ` : ""}{groupLine}
            </div>
            {difference.estimate === null && (
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/70" style={small}>{emptyText}</div>
            )}
            {showFigure && (
                <div className="flex min-h-[24vh] w-full flex-1 flex-col rounded-[2rem] bg-white p-[1.5vmin] text-left rtl:text-right shadow-2xl" style={floor ? { minHeight: floor } : undefined} data-projector-figure-floor={floor ?? undefined}>
                    {outcome.statistic === "median" ? <GroupDotPlot outcome={outcome} levels={groups.groups} wholeTickLabels fill width={narrow ? 320 : 480} /> : <ConditionsPlot plot={outcome.plot} fill />}
                </div>
            )}
            {direction && (
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] leading-snug text-indigo-100/80" style={small}>{direction}</div>
            )}
            {outcome.smallGroups && (
                <div className="text-[clamp(0.8rem,1.6vmin,1.2rem)] font-medium leading-snug text-amber-200" style={small} data-projector-group-small="">{tDesign("smallGroups")}</div>
            )}
        </div>
    )
}
