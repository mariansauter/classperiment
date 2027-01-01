"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { ArrowLeft, Eye, FlaskConical, Presentation, RotateCcw, ShieldCheck, Smartphone } from "lucide-react"
import { InTestingIcon } from "@/components/ui/in-testing"

import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { designFactors, drawAssignment, getAssignmentDesign, type Assignment } from "@/lib/assignment"
import {
    PREVIEW_SESSION_PARAM,
    PREVIEW_SESSION_PARAM_MAX,
    clearTryProgress,
    describePreviewVersion,
    drawPreviewAssignment,
    normalizePreviewCode,
    previewVersionFactors,
    previewVersionPicked,
    readPreviewSessionState,
    resolveTryConfig,
    type PreviewSessionState,
    type PreviewVersionFactor
} from "@/lib/tryPreview"
import { translateMaybe } from "@/components/presenter/ConditionsPlot"
import type { TaskAssignmentDesign } from "@/lib/tasks/taskMetadata"
import { Link } from "@/lib/i18nNavigation"
import { classLinkPath } from "@/lib/taskLink"
import { getLocalizedResponseButtons, getLocalizedTaskCatalogEntry, orientationBlocks } from "@/lib/tasks/catalog"
import { getTaskDefinition, getTaskHeadline, isExperimentalConfig } from "@/lib/tasks/taskMetadata"
import { getTask } from "@/lib/tasks/registry"
import { useRuntimeCopyReady } from "@/lib/tasks/runtimeLocalization"
import { ScreenSuspenseFallback } from "@/components/ui/screen-suspense-boundary"
import { resultHintText, showsResultHint } from "@/lib/tasks/resultHint"
import { previewConfigFor } from "@/lib/tasks/previewConfig"
import { TASK_PROGRESS_EVENT, type TaskProgressDetail } from "@/lib/tasks/taskProgress"
import { isRailLabelsDetail, TASK_RAIL_LABELS_EVENT, type TaskRailLabelsDetail } from "@/lib/tasks/taskRails"
import { reportTaskCovered } from "@/lib/tasks/taskCover"
import { useRailPressGuard } from "@/lib/useRailPressGuard"
import { PRACTICE_SLOT_PADDING_CLASS, PracticeFrameLabel, configHasPractice, usePracticeFrame } from "@/lib/tasks/practice"
import { getTaskDurationLabel } from "@/lib/tasks/taskDuration"
import { enterTaskFocus } from "@/lib/taskFocus"
import { isWindowTooSmall, windowMinimaFor } from "@/lib/taskRoom"
import { formatDurationLabel } from "@/lib/tasks/durationText"
import { BenchmarkNote } from "@/components/presenter/BenchmarkNote"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AppEyebrow } from "@/components/ui/experience"
import { TouchRailButton } from "@/components/ui/touch-rail-button"
import { getSharedFitLabel } from "@/lib/touchRailLabel"
import { cn } from "@/lib/utils"
import { MaterialCredits } from "@/components/tasks/MaterialCredits"
import { MaterialLanguageBadge } from "@/components/tasks/MaterialLanguageNotice"
import { SessionMaterialLanguageProvider } from "@/components/tasks/SessionMaterialLanguage"

type PlaygroundStage = "intro" | "running" | "done"

// a solo run: no session, no repeat marker
const TRY_RUN_CONTEXT = { kind: "try" } as const

// v0.20.0 (Batch 6 Lane G, piece B): the tasks whose own result already
// shows the result hint on a solo run (their summary view without the
// shared flag); the page adds it for every other task
const TASKS_WITH_OWN_SOLO_HINT: ReadonlySet<string> = new Set(["ease_of_retrieval", "false_consensus"])

// Playground host: runs a task entirely in the browser with its default
// config. No session, no store, no network — trials and the summary live in
// component state and vanish on navigation. The runner pipeline is the same
// one live sessions use (config in, trials out), so what you try here is
// exactly what students get.
export default function TryTaskPage({ taskName }: { taskName: string }) {
    const t = useTranslations("pages.try")
    const tExplore = useTranslations("pages.landing.explore")
    const tDuration = useTranslations("common.duration")
    const tExperimental = useTranslations("common.experimental")
    // the result page's title of the result hint (v0.20.0)
    const tResult = useTranslations("pages.result")
    const translateTask = useTranslations()
    const locale = useLocale()

    const [stage, setStage] = useState<PlaygroundStage>("intro")
    const [runId, setRunId] = useState(1)
    const [summary, setSummary] = useState<any>(null)
    const [isTouchDevice, setIsTouchDevice] = useState(false)
    const [isLandscape, setIsLandscape] = useState(true)
    const [taskProgress, setTaskProgress] = useState<TaskProgressDetail | null>(null)
    // the runner's current categories for the side buttons (v0.16.3)
    const [railLabels, setRailLabels] = useState<TaskRailLabelsDetail | null>(null)
    // too little room for the task (v0.15.1): as on the live task page
    const [spaceGate, setSpaceGate] = useState(false)

    const taskEntry = getLocalizedTaskCatalogEntry(taskName, translateTask)
    const taskRuntime = getTask(taskName)

    // v0.20.9 (a lecturer's wish): ?session=<CODE> previews that session with its
    // settings (tryPreview.ts). The page reads the session state like the
    // student pages and sends nothing back, so the preview never counts.
    const searchParams = useSearchParams()
    const rawSessionParam = searchParams?.get(PREVIEW_SESSION_PARAM) ?? null
    const previewRequested = rawSessionParam !== null && rawSessionParam.trim() !== ""
    const previewCode = normalizePreviewCode(rawSessionParam)
    // the state read of a well-formed code, with the seed of the version
    // drawn for it; a new read starts from a new draw
    const [previewRead, setPreviewRead] = useState<{ state: PreviewSessionState; seed: number } | null>(null)
    // the versions the lecturer picked instead of the drawn ones
    const [chosenLevels, setChosenLevels] = useState<Assignment>({})
    // the draw of the factors the preview does not name, new for every start
    const [previewRunSeed, setPreviewRunSeed] = useState(0)
    // "Load again" after a read without an answer
    const [previewAttempt, setPreviewAttempt] = useState(0)
    useEffect(() => {
        if (!previewCode) return
        const controller = new AbortController()
        readPreviewSessionState(previewCode, fetch, controller.signal)
            .then((state) => {
                const seed = Math.floor(Math.random() * 2 ** 31)
                setChosenLevels({})
                setPreviewRunSeed(seed)
                setPreviewRead({ state, seed })
            })
            .catch(() => {
                // aborted: the code changed or the page closed
            })
        return () => controller.abort()
    }, [previewCode, previewAttempt])
    const previewState = useMemo<PreviewSessionState | null>(() => (!previewRequested
        ? null
        // a malformed code is never sent: no session has it
        : !previewCode
            ? { code: (rawSessionParam ?? "").trim().toUpperCase().slice(0, PREVIEW_SESSION_PARAM_MAX), status: "notFound" }
            : previewRead?.state.code === previewCode ? previewRead.state : null
    ), [previewRequested, previewCode, rawSessionParam, previewRead])
    const previewLoading = previewRequested && previewState === null
    const resolution = useMemo(() => (previewLoading ? null : resolveTryConfig(previewState, taskName)), [previewLoading, previewState, taskName])
    const isPreview = resolution?.source === "session"
    const previewSessionCode = resolution && resolution.source !== "default" ? resolution.sessionCode : previewCode

    const config = useMemo(() => (
        taskRuntime
            ? taskRuntime.validateConfig(resolution?.source === "session" ? resolution.config : (taskEntry?.defaultConfig ?? taskRuntime.defaultConfig))
            : null
    ), [taskEntry, taskRuntime, resolution])
    // a solo run has no server: the versions of a task with a design are
    // drawn at random, afresh for every run (v0.14.0)
    // config is rebuilt on every render (the catalogue entry is); the design
    // keeps its identity while its content stays, so the preview's
    // assignment does too and a runner's callbacks and timers are not reset
    const designSignature = JSON.stringify(getAssignmentDesign(getTaskDefinition(taskName), config))
    const design = useMemo(() => JSON.parse(designSignature) as TaskAssignmentDesign | null, [designSignature])
    const [assignment, setAssignment] = useState<Record<string, string> | undefined>(undefined)
    // the preview draws one version when the session's settings arrive and
    // keeps it (or the lecturer's pick) for every run, so it can say which
    // version it shows; only the factors with the dashboard's names are
    // named and switchable, the others are drawn afresh for every start
    const previewSeed = previewRead?.seed ?? 0
    const previewFactors: PreviewVersionFactor[] = isPreview && design
        ? previewVersionFactors(design, taskName, (key) => translateMaybe(translateTask, key, "") || undefined, t("preview.conditionLabel"))
        : []
    const shownKeysSignature = previewFactors.map((factor) => factor.key).join(",")
    const previewShownKeys = useMemo(() => (shownKeysSignature ? shownKeysSignature.split(",") : []), [shownKeysSignature])
    const previewAssignment = useMemo(() => (
        isPreview && design ? drawPreviewAssignment(design, previewShownKeys, previewSeed, previewRunSeed, chosenLevels) : undefined
    ), [isPreview, design, previewShownKeys, previewSeed, previewRunSeed, chosenLevels])
    const previewPicked = isPreview && design ? previewVersionPicked(design, previewShownKeys, previewSeed, chosenLevels) : false
    const runAssignment = isPreview ? previewAssignment : assignment
    // the playground runs the default settings, the preview the session's
    const durationText = formatDurationLabel(getTaskDurationLabel(taskName, config ?? undefined), locale, tDuration)

    useEffect(() => {
        const syncDeviceState = () => {
            const likelyTouchDevice = typeof window !== "undefined" &&
                (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(any-pointer: coarse)").matches)

            setIsTouchDevice(likelyTouchDevice)
            setIsLandscape(window.innerWidth >= window.innerHeight)
        }

        syncDeviceState()
        window.addEventListener("resize", syncDeviceState)
        return () => window.removeEventListener("resize", syncDeviceState)
    }, [])

    // Same focus mode as live sessions: on short landscape-phone viewports the
    // global chrome hides and the stimulus area keeps a constant height.
    useEffect(() => {
        if (stage !== "running") return
        return enterTaskFocus()
    }, [stage])

    useEffect(() => {
        setTaskProgress(null)
        setRailLabels(null)
    }, [stage, runId])

    // a task with its own stimulus area (minStage, v0.16.1) asks for more
    // room, since v0.21.0 the area of the settings this run uses (the
    // preview's or the defaults, minStageFor); config is rebuilt on every
    // render, so it is compared by its content
    const roomConfigSignature = JSON.stringify(config ?? null)
    const roomMinimum = useMemo(
        () => windowMinimaFor(getTaskDefinition(taskName), JSON.parse(roomConfigSignature) ?? undefined),
        [taskName, roomConfigSignature]
    )
    useEffect(() => {
        if (stage !== "running" || !isWindowTooSmall(roomMinimum)) {
            setSpaceGate(false)
            return
        }
        setSpaceGate(true)
        const release = () => {
            if (!isWindowTooSmall(roomMinimum)) setSpaceGate(false)
        }
        window.addEventListener("resize", release)
        // a turned phone: the orientation media query can fire before the
        // late resize event (v0.21.0)
        const orientationQuery = window.matchMedia("(orientation: landscape)")
        orientationQuery.addEventListener("change", release)
        return () => {
            window.removeEventListener("resize", release)
            orientationQuery.removeEventListener("change", release)
        }
    }, [stage, runId, roomMinimum])

    useEffect(() => {
        const handleTaskProgress = (event: Event) => {
            setTaskProgress((event as CustomEvent<TaskProgressDetail>).detail)
        }
        // a runner whose categories change puts them on the rails (v0.16.3)
        const handleRailLabels = (event: Event) => {
            const detail = (event as CustomEvent<unknown>).detail
            if (isRailLabelsDetail(detail)) setRailLabels(detail.labels ? detail : null)
        }
        window.addEventListener(TASK_PROGRESS_EVENT, handleTaskProgress)
        window.addEventListener(TASK_RAIL_LABELS_EVENT, handleRailLabels)
        return () => {
            window.removeEventListener(TASK_PROGRESS_EVENT, handleTaskProgress)
            window.removeEventListener(TASK_RAIL_LABELS_EVENT, handleRailLabels)
        }
    }, [])

    // parallel touches on the rails (v0.16.3, the task's opt-in)
    const canPressRail = useRailPressGuard(getTaskDefinition(taskName)?.railPressGuard === true)

    // a task that stays mounted under the rotate overlay (v0.16.3), as on
    // the live task page: it hears when it is covered and uncovered
    const keepMountedWhenRotated = getTaskDefinition(taskName)?.keepMountedWhenRotated === true
    // v0.21.0: landscape by the settings this run uses (the wide
    // cancellation field of a previewed session)
    const rotateBlocks = orientationBlocks(taskEntry, config ?? undefined, { isTouchDevice, isLandscape })
    const runnerCovered = keepMountedWhenRotated && stage === "running" && rotateBlocks
    useEffect(() => {
        if (!keepMountedWhenRotated) return
        reportTaskCovered(runnerCovered)
        // leaving the page while covered (v0.25.0): the covered state is also
        // a value now (useCoverPause.ts), which must not stay set for the
        // next runner
        return () => {
            if (runnerCovered) reportTaskCovered(false)
        }
    }, [keepMountedWhenRotated, runnerCovered])

    // Practice label in the frame, as on the live task page; the key changes
    // whenever the runner remounts (stage, try again, orientation gate
    // unless the task stays mounted there).
    const practiceFrame = usePracticeFrame(
        `${taskName}:${stage}:${runId}:${!keepMountedWhenRotated && isTouchDevice && !isLandscape}`,
        configHasPractice(config)
    )

    // the runtime copy of a locale other than en and de is loaded before the instructions
    // or the runner mount (v0.22.0); en and de are always ready
    // (since v0.24.0 the shared table and this task's block only, at most a few seconds, then English)
    const runtimeCopyReady = useRuntimeCopyReady(taskName)

    if (!taskEntry || !taskRuntime || !config) {
        return <div className="flex flex-1 items-center justify-center p-4">{t("errors.missingTask")}</div>
    }
    if (!runtimeCopyReady) return <ScreenSuspenseFallback />

    const TaskInstructions = taskRuntime.Instructions
    const TaskRunner = taskRuntime.Runner
    const TaskSummaryView = taskRuntime.SummaryView
    // v0.29.0: the result hint of these settings (a settings variant may have its own)
    const resultHint = resultHintText(taskEntry, config)
    // v0.29.0: the band of these settings, as on the result page (headlineFor:
    // Posner cueing's central arrow has none); a relabelled headline keeps the
    // task's own band and metric here, as before
    const headline = getTaskHeadline(taskEntry, config)
    const benchmark = headline?.isDefault ? headline.benchmark : taskEntry.distribution.benchmark
    const TaskPreview = taskRuntime.Preview
    // the session's own status where it has one (as the session's pages)
    const experimentalRun = resolution?.source === "session" && typeof resolution.experimental === "boolean"
        ? resolution.experimental
        : isExperimentalConfig(taskEntry, config)
    // the task a session of another task runs, by its instructor name
    const otherTaskEntry = resolution?.source === "fallback" && resolution.sessionTaskName && getTaskDefinition(resolution.sessionTaskName)
        ? getLocalizedTaskCatalogEntry(resolution.sessionTaskName, translateTask)
        : undefined
    const otherTaskName = otherTaskEntry ? (otherTaskEntry.instructorName || otherTaskEntry.displayName) : undefined
    // v0.25 (decision 5): the preview of a session shows the material in the
    // session's language; a plain /try run (and a session in each device's
    // own language) keeps the page's
    const sessionMaterialLanguage = resolution?.source === "session" ? resolution.materialLanguage : undefined

    // Start sits at the bottom of the long intro (Try again at the bottom of
    // the summary): without this the run would open scrolled down, with the
    // practice label under the sticky header and the title row out of view.
    // The live /task page is a router navigation and starts at the top anyway.
    const scrollToTop = () => window.scrollTo(0, 0)

    // A preview run starts clean: the progress an earlier run of this tab
    // left (two runners resume it and ignore the version given) is dropped,
    // and the factors the preview does not name are drawn afresh
    const preparePreviewRun = () => {
        let storage: Storage | null = null
        try {
            storage = window.sessionStorage
        } catch {
            storage = null
        }
        clearTryProgress(taskName, { pathname: window.location.pathname, search: window.location.search }, storage)
        setPreviewRunSeed(Math.floor(Math.random() * 2 ** 31))
    }

    const handleStart = () => {
        // only a plain /try visit is a playground start: a session preview,
        // also one that fell back to the defaults, is not counted
        if (!previewRequested) track(ANALYTICS_EVENTS.tryStart, { task: taskName })
        setSummary(null)
        if (isPreview) preparePreviewRun()
        else setAssignment(design ? drawAssignment(design) : undefined)
        scrollToTop()
        setStage("running")
    }

    const handleTaskComplete = (trials: any[]) => {
        setSummary(taskRuntime.computeSummary(trials, { config }))
        setStage("done")
    }

    const handleTryAgain = () => {
        setSummary(null)
        // the preview keeps the version it shows (or the one picked)
        if (isPreview) preparePreviewRun()
        else setAssignment(design ? drawAssignment(design) : undefined)
        setRunId((current) => current + 1)
        scrollToTop()
        setStage("running")
    }

    const shouldBlockForOrientation = stage === "running" && rotateBlocks
    // the space hint holds only while the window is still too small (a
    // turned phone, as on the live task page)
    const shouldBlockForSpace = stage === "running" && !shouldBlockForOrientation && spaceGate && isWindowTooSmall(roomMinimum)
    // the rails follow the drawn assignment where a task maps its
    // categories to the sides per student (v0.16.0: the key mapping)
    const responseButtons = getLocalizedResponseButtons(taskEntry, runAssignment, translateTask)
    const shouldShowSharedPad = stage === "running" &&
        !shouldBlockForOrientation &&
        isTouchDevice &&
        taskEntry.mobileInputMode === "shared_pad" &&
        Boolean(responseButtons?.length)
    const fixedButtons: Array<{ key: string; label: string; lang?: string }> = responseButtons?.length === 1
        ? [responseButtons[0], responseButtons[0]]
        : (responseButtons?.slice(0, 2) ?? [])
    // the runner's current categories on the same keys (v0.16.3)
    const touchButtons = railLabels?.labels && fixedButtons.length === 2
        ? fixedButtons.map((button, index) => ({ key: button.key, label: railLabels.labels![index], lang: railLabels.lang }))
        : fixedButtons
    const railFitLabel = getSharedFitLabel(touchButtons.map((button) => button.label))

    const dispatchResponseKey = (key: string) => {
        if (stage !== "running" || shouldBlockForOrientation) return
        window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    }

    if (stage === "running") {
        return (
            <div className="relative flex flex-1 flex-col overflow-hidden bg-background text-foreground">
                {/* the page's h1 while a task runs: the visible name below is hidden on a low
                    landscape phone, this one never is */}
                <h1 className="sr-only">{taskEntry.displayName}</h1>
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pb-4 pt-5 [@media(max-height:480px)]:hidden">
                    <div className="min-w-0">
                        <div className="text-sm text-muted-foreground">{isPreview && previewSessionCode ? t("preview.runnerEyebrow", { code: previewSessionCode }) : t("runner.eyebrow")}</div>
                        <div aria-hidden="true" className="break-words text-2xl font-semibold tracking-tight text-foreground hyphens-auto">{taskEntry.displayName}</div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setStage("intro")}
                        className="shrink-0 rounded-full border border-border/80 bg-card px-4 py-2 text-sm font-medium text-muted-foreground shadow-sm transition-colors hover:text-foreground"
                    >
                        {t("runner.exitButton")}
                    </button>
                </div>

                {shouldBlockForOrientation && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/[0.88] p-4 backdrop-blur-sm">
                        <Card className="w-full max-w-md">
                            <CardHeader>
                                <AppEyebrow icon={Smartphone} label={t("rotate.badge")} />
                                <CardTitle>{t("rotate.title")}</CardTitle>
                                <CardDescription>
                                    {taskEntry.mobileTouchHint}
                                    {/* a task kept mounted under the overlay says that its run stays */}
                                    {keepMountedWhenRotated && <> {t("rotate.keptHint")}</>}
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                )}

                {shouldBlockForSpace && (
                    <div role="alert" className="absolute inset-0 z-50 flex items-center justify-center bg-background/[0.88] p-4 backdrop-blur-sm" data-space-gate="">
                        <Card className="w-full max-w-md">
                            <CardHeader>
                                <AppEyebrow icon={Smartphone} label={t("space.badge")} />
                                <CardTitle>{t("space.title")}</CardTitle>
                                <CardDescription>{t("space.description")}</CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                )}

                {/* with practice, the top padding is the reserved slot for the
                    label under the progress bar, kept for the whole run */}
                <div className={cn(
                    "relative flex flex-1 px-4 pb-6 [@media(max-height:480px)]:pb-2",
                    practiceFrame.reserveSlot ? PRACTICE_SLOT_PADDING_CLASS : "[@media(max-height:480px)]:pt-2"
                )}>
                    {!shouldBlockForOrientation && <PracticeFrameLabel active={practiceFrame.active} />}
                    {!shouldBlockForOrientation && taskProgress && (
                        <div
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={taskProgress.total}
                            aria-valuenow={taskProgress.completed}
                            aria-label={t("runner.progressLabel", { completed: taskProgress.completed, total: taskProgress.total })}
                            className="keep-ltr absolute inset-x-0 top-0 z-20 h-1 w-full rounded-none bg-muted"
                        >
                            <div
                                className="h-full bg-primary transition-[width]"
                                style={{ width: `${(taskProgress.completed / taskProgress.total) * 100}%` }}
                            />
                        </div>
                    )}
                    <div className={cn(
                        "keep-ltr mx-auto grid w-full flex-1 gap-4",
                        shouldShowSharedPad
                            ? "max-w-6xl grid-cols-[minmax(88px,11vw)_minmax(0,1fr)_minmax(88px,11vw)] items-stretch lg:grid-cols-[minmax(110px,12vw)_minmax(0,1fr)_minmax(110px,12vw)]"
                            : "max-w-6xl grid-cols-1"
                    )}>
                        {shouldShowSharedPad && touchButtons[0] && (
                            <TouchRailButton button={touchButtons[0]} fitLabel={railFitLabel} disabled={false} onPress={dispatchResponseKey} canPress={canPressRail} />
                        )}

                        {/* task-stimulus-colors: stimuli keep their colours of before v0.24.0 (globals.css) */}
                        <div className={cn(
                            "task-stimulus-colors flex min-h-[360px] items-center justify-center rounded-[28px] px-3 py-6 [@media(max-height:480px)]:min-h-0 [@media(max-height:480px)]:py-2",
                            shouldShowSharedPad ? "bg-card/55" : "bg-transparent"
                        )}>
                            {!shouldBlockForOrientation && !shouldBlockForSpace && !keepMountedWhenRotated && (
                                <SessionMaterialLanguageProvider language={sessionMaterialLanguage}>
                                    <TaskRunner key={runId} config={config} assignment={runAssignment} runContext={TRY_RUN_CONTEXT} onComplete={handleTaskComplete} />
                                </SessionMaterialLanguageProvider>
                            )}
                            {/* v0.16.3 (keepMountedWhenRotated): hidden and inert
                                under the rotate overlay instead of unmounted */}
                            {!shouldBlockForSpace && keepMountedWhenRotated && (
                                <div
                                    className={cn("contents", shouldBlockForOrientation && "invisible")}
                                    inert={shouldBlockForOrientation || undefined}
                                    aria-hidden={shouldBlockForOrientation || undefined}
                                    data-runner-covered={shouldBlockForOrientation ? "" : undefined}
                                >
                                    <SessionMaterialLanguageProvider language={sessionMaterialLanguage}>
                                        <TaskRunner key={runId} config={config} assignment={runAssignment} runContext={TRY_RUN_CONTEXT} onComplete={handleTaskComplete} />
                                    </SessionMaterialLanguageProvider>
                                </div>
                            )}
                        </div>

                        {shouldShowSharedPad && touchButtons[1] && (
                            <TouchRailButton button={touchButtons[1]} fitLabel={railFitLabel} disabled={false} onPress={dispatchResponseKey} canPress={canPressRail} />
                        )}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full max-w-3xl space-y-6">
                <div className="space-y-3">
                    <AppEyebrow icon={isPreview ? Eye : FlaskConical} label={isPreview ? t("preview.eyebrow") : t("eyebrow")} />
                    {/* long German compounds ("Veränderungsentdeckung") must wrap
                        instead of widening the page on phones; the page sets lang */}
                    <h1 className="break-words text-4xl font-semibold tracking-tight text-foreground hyphens-auto sm:text-5xl">
                        {taskEntry.displayName}
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                        {taskEntry.description}
                    </p>
                    {/* v0.16.6: the task's note on its material before the start */}
                    {taskEntry.contentNote && (
                        <p className="max-w-2xl rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm text-foreground/85" data-content-note="">{taskEntry.contentNote}</p>
                    )}
                </div>

                {/* v0.20.9: the preview of a session says so in the same banner */}
                <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/[0.04] px-4 py-3" data-preview-banner={isPreview ? "" : undefined}>
                    {isPreview
                        ? <Eye className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                        : <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />}
                    <p className="text-sm leading-relaxed text-foreground/75">
                        {isPreview && previewSessionCode
                            ? t("preview.banner", { code: previewSessionCode })
                            : previewLoading && previewSessionCode
                                ? t("preview.loading", { code: previewSessionCode })
                                : t("localNote")}
                    </p>
                </div>

                {/* v0.36.3 (interviews with lecturers, 2026-12): from the solo run
                    to a session with this task chosen. Not in a session's preview,
                    whose lecturer has a session already */}
                {!isPreview && !previewSessionCode && (
                    <p className="flex items-start gap-3 px-4 text-sm leading-relaxed text-foreground/75" data-try-class-link="">
                        <Presentation className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                        <span>
                            {tExplore("teachPrompt")}{" "}
                            <Link href={classLinkPath(taskEntry.taskName)} className="font-semibold text-primary underline underline-offset-4 hover:no-underline">
                                {t("classLink")}
                            </Link>
                        </span>
                    </p>
                )}

                {/* a session that cannot be previewed: why, and that the defaults run */}
                {resolution?.source === "fallback" && (
                    <div role="status" className="space-y-1 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900" data-preview-fallback={resolution.reason}>
                        <p>
                            {resolution.reason === "otherTask"
                                ? t("preview.fallback.otherTask", { code: resolution.sessionCode, task: otherTaskName ?? resolution.sessionTaskName ?? "" })
                                : t(`preview.fallback.${resolution.reason}`, { code: resolution.sessionCode })}
                            {" "}{t("preview.fallback.defaults")}
                        </p>
                        {/* no answer (network, rate limit, restart): read the session again */}
                        {resolution.reason === "unavailable" && (
                            <div className="pt-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="min-h-11 bg-card"
                                    onClick={() => {
                                        setPreviewRead(null)
                                        setPreviewAttempt((current) => current + 1)
                                    }}
                                    data-preview-retry=""
                                >
                                    <RotateCcw className="me-2 h-4 w-4" aria-hidden="true" />
                                    {t("preview.fallback.retryButton")}
                                </Button>
                            </div>
                        )}
                        {resolution.reason === "otherTask" && otherTaskName && resolution.sessionTaskName && (
                            <p>
                                <Link
                                    href={`/try/${resolution.sessionTaskName}?${PREVIEW_SESSION_PARAM}=${resolution.sessionCode}`}
                                    className="font-medium underline underline-offset-2"
                                >
                                    {t("preview.fallback.otherTaskLink", { task: otherTaskName })}
                                </Link>
                            </p>
                        )}
                    </div>
                )}

                {/* the version a preview of a session with versions shows, and the switch to the others */}
                {isPreview && previewAssignment && previewFactors.length > 0 && (
                    <PreviewVersionPicker
                        factors={previewFactors}
                        assignment={previewAssignment}
                        picked={previewPicked}
                        hasUnnamedFactors={designFactors(design).length > previewFactors.length}
                        onChoose={(key, level) => {
                            setChosenLevels((current) => ({ ...current, [key]: level }))
                            // the result above was the run of the version before: back to the start
                            if (stage === "done") {
                                setSummary(null)
                                setStage("intro")
                            }
                        }}
                    />
                )}

                {/* a new, not yet class-tested task says so before the start and next to its result */}
                {experimentalRun && (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3">
                        <InTestingIcon className="mt-0.5 h-5 w-5 text-amber-700" />
                        <div className="space-y-1 text-sm leading-relaxed text-amber-900">
                            <div className="font-semibold">{tExperimental("badge")} · {tExperimental("short")}</div>
                            <p>{stage === "done" && summary ? tExperimental("resultNote") : tExperimental("note")}</p>
                        </div>
                    </div>
                )}

                {stage === "done" && summary ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>{isPreview ? t("preview.summaryTitle") : t("summary.title")}</CardTitle>
                            <CardDescription>{isPreview ? t("preview.summaryDescription") : t("summary.description")}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* no padded box: the tiles (SummaryGrid) sit right in the card;
                                the plain div keeps space-y working around the German
                                display: contents wrapper */}
                            <div>
                                <SessionMaterialLanguageProvider language={sessionMaterialLanguage}>
                                    <TaskSummaryView summary={summary} config={config} />
                                </SessionMaterialLanguageProvider>
                            </div>
                            {/* v0.20.0 (Batch 6 Lane G): the result hint as on the result page, at once (no hold on /try);
                                v0.29.0: a settings variant may have a hint of its own (resultHintText) */}
                            {resultHint && !TASKS_WITH_OWN_SOLO_HINT.has(taskEntry.taskName) && showsResultHint(taskRuntime, summary) && (
                                <div className="rounded-2xl border border-border/80 bg-muted/20 px-4 py-3">
                                    <div className="text-sm font-medium text-foreground">{tResult("resultCard.explainTitle")}</div>
                                    <p className="mt-1 text-sm leading-relaxed text-foreground/75">{resultHint}</p>
                                </div>
                            )}
                            {benchmark && (() => {
                                const ownValue = taskEntry.distribution.getValue(summary)
                                return (
                                    <BenchmarkNote
                                        benchmark={benchmark}
                                        value={typeof ownValue === "number" && Number.isFinite(ownValue) ? ownValue : null}
                                        metricLabel={taskEntry.distribution.label}
                                        audience="student"
                                    />
                                )
                            })()}
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Button onClick={handleTryAgain} size="lg" className="w-full sm:w-auto">
                                    <RotateCcw className="me-2 h-4 w-4" aria-hidden="true" />
                                    {t("summary.tryAgainButton")}
                                </Button>
                                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                                    <Link href="/try">
                                        <ArrowLeft className="me-2 h-4 w-4" aria-hidden="true" />
                                        {t("summary.backToCatalogButton")}
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>{t("intro.title")}</CardTitle>
                            {durationText && (
                                <CardDescription title={tDuration("hint")}>
                                    {tDuration("labelColon")} <span className="tabular-nums">{durationText}</span>
                                </CardDescription>
                            )}
                            <MaterialLanguageBadge task={taskName} sessionLanguage={sessionMaterialLanguage} />
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <SessionMaterialLanguageProvider language={sessionMaterialLanguage}>
                            <div className="prose prose-sm max-w-none text-foreground/85">
                                <TaskInstructions config={config} />
                            </div>

                            {TaskPreview && (
                                <div className="rounded-2xl border border-primary/15 bg-primary/[0.03] p-5">
                                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                                        {t("intro.previewTitle")}
                                    </div>
                                    <div className="mt-4 flex items-center justify-center">
                                        {/* v0.29.0: Posner cueing's with the run's settings (its
                                            central arrow shows the arrow); every other task as before */}
                                        <TaskPreview config={previewConfigFor(taskEntry.taskName, config)} />
                                    </div>
                                </div>
                            )}
                            </SessionMaterialLanguageProvider>

                            {/* v0.16.6: the credits of third-party stimulus material */}
                            <MaterialCredits taskName={taskEntry.taskName} />

                            <div className="flex flex-col gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-between">
                                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                                    <Link href="/try">
                                        <ArrowLeft className="me-2 h-4 w-4" aria-hidden="true" />
                                        {t("intro.backButton")}
                                    </Link>
                                </Button>
                                <Button onClick={handleStart} size="lg" className="w-full sm:w-auto" disabled={previewLoading}>
                                    {t("intro.startButton")}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    )
}

// The preview of a session with versions (v0.20.9): which version this
// preview shows (drawn at random when the settings arrived, or the one the
// lecturer chose) and one picker per named factor to switch to another; the
// next start runs the picked version. Lecturer-facing: only the condition
// and the balanced factors with the dashboard's names appear
// (previewVersionFactors), never an internal key.
function PreviewVersionPicker({ factors, assignment, picked, hasUnnamedFactors, onChoose }: {
    factors: PreviewVersionFactor[]
    assignment: Assignment
    picked: boolean
    hasUnnamedFactors: boolean
    onChoose: (key: string, level: string) => void
}) {
    const t = useTranslations("pages.try.preview")
    const shown = describePreviewVersion(factors, assignment)

    return (
        <div className="space-y-3 rounded-2xl border border-border/80 bg-muted/20 px-4 py-3" data-preview-version="">
            <div className="text-sm font-medium text-foreground">{t("versionTitle")}</div>
            <p className="text-sm leading-relaxed text-foreground/80" data-preview-version-shown="" data-preview-version-picked={picked ? "" : undefined}>
                {picked ? t("versionChosenNote", { version: shown }) : t("versionNote", { version: shown })}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
                {t("versionSwitchHint")}
                {hasUnnamedFactors && <> {t("versionRedrawNote")}</>}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
                {factors.map((factor) => (
                    <label key={factor.key} className="block space-y-1 text-sm">
                        <span className="block font-medium text-foreground/80">{factor.label}</span>
                        <select
                            value={assignment[factor.key]}
                            onChange={(event) => onChoose(factor.key, event.target.value)}
                            className="min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                            data-preview-factor={factor.key}
                        >
                            {factor.levels.map((level) => (
                                <option key={level.value} value={level.value}>{level.name}</option>
                            ))}
                        </select>
                    </label>
                ))}
            </div>
        </div>
    )
}
