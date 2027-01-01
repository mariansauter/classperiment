"use client"

import { useEffect, useMemo, useState } from "react"
import { useTranslations } from "next-intl"
import { AlertTriangle, Smartphone } from "lucide-react"

import type { ServerAck } from "@/lib/apiContract"
import { drawAssignment, getAssignmentDesign, hasCondition } from "@/lib/assignment"
import { useExperimentStore } from "@/lib/store"
import { enterTaskFocus } from "@/lib/taskFocus"
import { isWindowTooSmall, windowMinimaFor } from "@/lib/taskRoom"
import { getDeviceClass } from "@/lib/client/deviceClass"
import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { useRouter } from "@/lib/i18nNavigation"
import { getLocalizedResponseButtons, getLocalizedTaskCatalogEntry, orientationBlocks } from "@/lib/tasks/catalog"
import { getTask } from "@/lib/tasks/registry"
import { useRuntimeCopyReady } from "@/lib/tasks/runtimeLocalization"
import { ScreenSuspenseFallback } from "@/components/ui/screen-suspense-boundary"
import { getTaskDefinition } from "@/lib/tasks/taskMetadata"
import { TASK_PROGRESS_EVENT, type TaskProgressDetail } from "@/lib/tasks/taskProgress"
import { isRailLabelsDetail, TASK_RAIL_LABELS_EVENT, type TaskRailLabelsDetail } from "@/lib/tasks/taskRails"
import { reportTaskCovered } from "@/lib/tasks/taskCover"
import { useRailPressGuard } from "@/lib/useRailPressGuard"
import { PRACTICE_SLOT_PADDING_CLASS, PracticeFrameLabel, configHasPractice, usePracticeFrame } from "@/lib/tasks/practice"
import { useSessionStateSync } from "@/lib/client/sessionSync"
import {
    applyFreshJoin,
    applySyncedSessionState,
    claimSessionPing,
    discardStudentSessionState,
    releaseSessionPing
} from "@/lib/client/studentSession"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AppEyebrow } from "@/components/ui/experience"
import { TouchRailButton } from "@/components/ui/touch-rail-button"
import { FocusLostPill } from "@/components/tasks/FocusLostPill"
import { SessionMaterialLanguageProvider } from "@/components/tasks/SessionMaterialLanguage"
import { focusPillText } from "@/lib/taskFocusPill"
import { getSharedFitLabel } from "@/lib/touchRailLabel"
import { cn } from "@/lib/utils"

// How long a phone that learns of reset AND restart in one sync (status
// already "running") sees the reset notice before the task starts again.
const RESET_NOTICE_HOLD_MS = 4000

// The assignment request (v0.14.0) is tried again after these delays; a
// counterbalance-only design (material versions, orders) draws locally
// after the last of them, a design with a condition keeps asking, with a
// button to try at once
const ASSIGN_RETRY_DELAYS_MS = [1000, 2000, 4000, 8000]
const ASSIGN_RETRY_MAX_MS = 15000

export default function TaskPage() {
    const t = useTranslations("pages.task")
    const translateTask = useTranslations()
    const router = useRouter()
    const { sessionCode, consentAgreed, activeConfig, clientId, shareSummary, results, testLane, resetNotice, assignment, recordTrials, resetState, setAssignment, setResetNotice, setSessionCode, startNewRun, updateConfigState } = useExperimentStore()
    // the assignment request: the attempt number drives the retries, and
    // the attempts that failed show the connecting notice with its button
    const [assignAttempt, setAssignAttempt] = useState(0)
    const [assignFailures, setAssignFailures] = useState(0)
    const [isMounted, setIsMounted] = useState(false)
    const [focusLostCount, setFocusLostCount] = useState(0)
    const [isTouchDevice, setIsTouchDevice] = useState(false)
    const [isLandscape, setIsLandscape] = useState(true)
    // too little room for the task (v0.15.1): checked when the runner is
    // about to mount, released when the window has grown
    const [spaceGate, setSpaceGate] = useState(false)
    const [taskProgress, setTaskProgress] = useState<TaskProgressDetail | null>(null)
    // the runner's current categories for the side buttons (v0.16.3)
    const [railLabels, setRailLabels] = useState<TaskRailLabelsDetail | null>(null)
    const [runHasStarted, setRunHasStarted] = useState(false)
    const [isSessionGone, setIsSessionGone] = useState(false)
    const [showInstructions, setShowInstructions] = useState(false)
    // bumped when a sync reports a new run (instructor reset): used as the
    // runner's React key, so a phone that was mid-task restarts from trial one
    const [runGeneration, setRunGeneration] = useState(0)
    // the reset notice was on screen in the waiting room: the student has
    // read it there, so the start that follows is not held back
    const [noticeShownWhileWaiting, setNoticeShownWhileWaiting] = useState(false)

    useEffect(() => {
        setIsMounted(true)
        if (!sessionCode || !consentAgreed || !activeConfig) {
            router.replace("/")
        }
    }, [sessionCode, consentAgreed, activeConfig, router])

    const { connectionLost } = useSessionStateSync(sessionCode, (serverConfig) => {
        // also detects an instructor reset (new run) — see applySyncedSessionState,
        // which forwards the live state including the completion link
        const outcome = applySyncedSessionState({
            sessionCode,
            localConfig: useExperimentStore.getState().activeConfig,
            serverConfig,
            updateConfigState,
            startNewRun,
            resetState
        })
        if (outcome === "otherSession") {
            router.replace("/")
        } else if (outcome === "newRun") {
            // Reset while this phone was on the task page. Usually the status
            // is "created" and the waiting overlay takes over; if reset and
            // start fell between two syncs it is already "running" again:
            // the runner is taken down behind the reset notice for a few
            // seconds (holdForResetNotice below) and mounts under the new key.
            setRunGeneration((generation) => generation + 1)
            setRunHasStarted(serverConfig.status !== "created" && serverConfig.status !== "ended")
            setFocusLostCount(0)
            setTaskProgress(null)
            setRailLabels(null)
        }
    }, { onSessionGone: () => setIsSessionGone(true) })

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setFocusLostCount((previous) => previous + 1)
            }
        }
        document.addEventListener("visibilitychange", handleVisibilityChange)
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
    }, [])

    useEffect(() => {
        if (!isMounted) return

        const syncDeviceState = () => {
            const likelyTouchDevice = typeof window !== "undefined" &&
                (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(any-pointer: coarse)").matches)

            setIsTouchDevice(likelyTouchDevice)
            setIsLandscape(window.innerWidth >= window.innerHeight)
        }

        syncDeviceState()
        window.addEventListener("resize", syncDeviceState)
        // resize can lag rotation on mobile browsers; the orientation media
        // query flips with the viewport, so the gate clears the moment the
        // phone turns instead of lingering until the late resize event
        const orientationQuery = window.matchMedia("(orientation: landscape)")
        orientationQuery.addEventListener("change", syncDeviceState)
        return () => {
            window.removeEventListener("resize", syncDeviceState)
            orientationQuery.removeEventListener("change", syncDeviceState)
        }
    }, [isMounted])

    // Focus mode: while a task is actively running, flag the body so that on
    // short (landscape-phone) viewports the global chrome is hidden via CSS
    // (globals.css) and the runner area keeps a constant height — content
    // centered in a fixed box cannot jump between trial phases. Portrait
    // viewports are unaffected (the CSS is gated on max-height), and the flag
    // is removed when the task ends or the student navigates away.
    const isTaskRunning = Boolean(activeConfig) && activeConfig?.status !== "created" && activeConfig?.status !== "ended"

    // Grace window: a run that already started keeps its runner mounted even if
    // the session ends mid-trial — the server accepts summaries for 10 minutes
    // after end, so the student may finish instead of losing the run.
    useEffect(() => {
        if (isTaskRunning) setRunHasStarted(true)
    }, [isTaskRunning])
    const isRunnerActive = isTaskRunning || (activeConfig?.status === "ended" && runHasStarted)

    // Timing safety: the instructions re-read panel is a waiting-room-only
    // affordance — force-close it the moment the session leaves the waiting
    // room so it can never cover a running task.
    useEffect(() => {
        if (activeConfig?.status !== "created") setShowInstructions(false)
    }, [activeConfig?.status])

    useEffect(() => {
        if (!isRunnerActive) return
        return enterTaskFocus()
    }, [isRunnerActive])

    // Reset notice (set by startNewRun). In the waiting room it stays until
    // the task starts. A phone that learns of reset and restart in one sync
    // never sees the waiting room: it is held behind the notice for a few
    // seconds, then the runner starts. "ended" clears the notice at once (the
    // ended overlay takes over). The timer is cleared on every change and on
    // unmount, so the notice is cleared exactly once.
    const sessionStatus = activeConfig?.status
    useEffect(() => {
        if (!resetNotice) {
            setNoticeShownWhileWaiting(false)
            return
        }
        if (!sessionStatus) return
        if (sessionStatus === "created") {
            setNoticeShownWhileWaiting(true)
            return
        }
        if (sessionStatus === "ended" || noticeShownWhileWaiting) {
            setResetNotice(false)
            return
        }
        const timer = window.setTimeout(() => setResetNotice(false), RESET_NOTICE_HOLD_MS)
        return () => window.clearTimeout(timer)
    }, [noticeShownWhileWaiting, resetNotice, sessionStatus, setResetNotice])

    const hasActiveConfig = Boolean(activeConfig)
    const runId = activeConfig?.runId

    // The versions of this device for the run (v0.14.0): a task with a
    // design gets them from the server when the task starts, before the
    // runner mounts, and keeps them for the run (reload, reconnect). Asked
    // regardless of sharing: every student needs a version. The test lane
    // gets a random draw that the server does not keep.
    const activeTaskName = activeConfig?.taskName
    const activeTaskConfig = activeConfig?.config
    const design = useMemo(() => (activeTaskName ? getAssignmentDesign(getTaskDefinition(activeTaskName), activeTaskConfig) : null), [activeTaskName, activeTaskConfig])
    const storedAssignment = design && assignment && assignment.sessionCode === sessionCode && (assignment.runId ?? "") === (runId ?? "") ? assignment : null
    const needsAssignment = Boolean(design) && !storedAssignment
    useEffect(() => {
        if (!isMounted || !isTaskRunning || !needsAssignment || !sessionCode || !clientId || !design) return
        let cancelled = false
        let timer: number | null = null
        const controller = new AbortController()
        const retryLater = () => {
            if (cancelled) return
            const failures = assignFailures + 1
            setAssignFailures(failures)
            // orders and material versions: a local draw rather than a
            // class that waits; the groups of a condition must come from
            // the server
            if (!hasCondition(design) && failures > ASSIGN_RETRY_DELAYS_MS.length) {
                setAssignment({ sessionCode, runId, factors: drawAssignment(design), source: "local" })
                return
            }
            timer = window.setTimeout(() => setAssignAttempt((attempt) => attempt + 1), ASSIGN_RETRY_DELAYS_MS[Math.min(failures - 1, ASSIGN_RETRY_DELAYS_MS.length - 1)] ?? ASSIGN_RETRY_MAX_MS)
        }
        const request = async () => {
            try {
                const response = await fetch("/api/session", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ intent: "assign", sessionCode, clientId, runId, isTest: testLane || undefined }),
                    signal: controller.signal
                })
                const payload = await response.json() as ServerAck
                if (cancelled) return
                if (response.ok && payload.ok) {
                    setAssignFailures(0)
                    setAssignment({ sessionCode, runId: payload.assignmentRunId ?? runId, factors: payload.assignment ?? {}, source: testLane ? "test" : "server" })
                    return
                }
            } catch (error) {
                if ((error as Error).name === "AbortError") return
            }
            // refused (the task not running yet on the server, a network
            // error): the next sync may change the status; try again later
            retryLater()
        }
        void request()
        return () => {
            cancelled = true
            controller.abort()
            if (timer !== null) window.clearTimeout(timer)
        }
        // assignAttempt re-runs the request after a failure
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isMounted, isTaskRunning, needsAssignment, sessionCode, clientId, design, runId, testLane, assignAttempt, setAssignment])

    // "joined" ping, once per session and run (guard shared with the
    // instructions page, which normally sends it). After a reset a finished
    // phone comes straight from the result page to this waiting room without
    // passing the instructions page, so the ping is sent from here and the
    // dashboard's joined counter, which the reset cleared, refills.
    useEffect(() => {
        if (!isMounted || !sessionCode || !clientId || !consentAgreed || !hasActiveConfig) return
        if (!claimSessionPing("joined", sessionCode, runId)) return
        fetch("/api/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            // isTest: rehearsal dry runs must not move the joined counter;
            // deviceClass: the device class of this participation (v0.15.0)
            body: JSON.stringify({ intent: "joined", sessionCode, clientId, isTest: testLane || undefined, deviceClass: getDeviceClass() })
        }).catch(() => releaseSessionPing("joined", sessionCode, runId))
    }, [isMounted, sessionCode, clientId, consentAgreed, hasActiveConfig, runId, testLane])

    // "started" ping, once per session and run (only with sharing on), so the
    // dashboard can show started vs finished; fire-and-forget, idempotent
    // server-side. Keyed by run: it fires again when the task restarts after
    // a reset.
    useEffect(() => {
        if (!isTaskRunning || !shareSummary || !sessionCode || !clientId) return
        if (!claimSessionPing("taskStarted", sessionCode, runId)) return
        fetch("/api/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            // isTest: rehearsal dry runs must not move the started counter
            body: JSON.stringify({ intent: "taskStarted", sessionCode, clientId, isTest: testLane || undefined, deviceClass: getDeviceClass() })
        }).catch(() => releaseSessionPing("taskStarted", sessionCode, runId))
    }, [isTaskRunning, shareSummary, sessionCode, clientId, runId, testLane])

    // Trial progress reported by the runner (optional — adaptive tasks never
    // report and no bar is shown). Reset whenever the runner mounts or the
    // task changes so a stale bar from a previous run never flashes.
    useEffect(() => {
        setTaskProgress(null)
        setRailLabels(null)
    }, [isRunnerActive, activeConfig?.taskName])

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
    const activeDefinition = activeTaskName ? getTaskDefinition(activeTaskName) : undefined
    const canPressRail = useRailPressGuard(activeDefinition?.railPressGuard === true)

    // A task that stays mounted under the rotate overlay (v0.16.3,
    // keepMountedWhenRotated) hears when it is covered and uncovered
    // (taskCover.ts); every other task is unmounted there as before.
    const keepMountedWhenRotated = activeDefinition?.keepMountedWhenRotated === true
    // v0.21.0: landscape by the session's settings (landscapeRequiredFor)
    const rotateBlocks = orientationBlocks(activeDefinition, activeConfig?.config, { isTouchDevice, isLandscape })
    const runnerCovered = keepMountedWhenRotated && rotateBlocks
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

    // Practice label in the frame (reported by the runner's PracticeBadge).
    // The key changes whenever the runner remounts: new run, waiting room or
    // ended overlay, and a touch phone turned to portrait (orientation gate)
    // unless the task stays mounted there.
    const practiceFrame = usePracticeFrame(
        `${activeConfig?.taskName ?? ""}:${runGeneration}:${isRunnerActive}:${!keepMountedWhenRotated && isTouchDevice && !isLandscape}`,
        configHasPractice(activeConfig?.config)
    )

    // Room for the task (v0.15.1): a window below the minimum shows the hint
    // of the specification instead of the runner; the runner mounts as soon
    // as the window has grown or the device has been turned. Checked once
    // when the runner becomes active, never during a run. A task with its
    // own stimulus area (minStage, v0.16.1) asks for that much more, since
    // v0.21.0 the area of the session's settings (minStageFor). The config
    // is compared by its content: the store hands over a new object with
    // every sync.
    const roomConfigSignature = JSON.stringify(activeConfig?.config ?? null)
    const roomMinimum = useMemo(
        () => windowMinimaFor(activeTaskName ? getTaskDefinition(activeTaskName) : null, JSON.parse(roomConfigSignature) ?? undefined),
        [activeTaskName, roomConfigSignature]
    )
    useEffect(() => {
        if (!isRunnerActive || !isWindowTooSmall(roomMinimum)) {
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
    }, [isRunnerActive, roomMinimum])

    // The page renders nothing until the session state is resolved, so the
    // scroll position of the long instructions page survives the navigation
    // and can hide the top of the runner (and the practice label) on short
    // phones. Start at the top once the page is ready.
    const isPageReady = Boolean(isMounted && sessionCode && consentAgreed && activeConfig)
    useEffect(() => {
        if (isPageReady) window.scrollTo(0, 0)
    }, [isPageReady])

    // the runtime copy of a locale other than en and de is loaded before the instructions
    // or the runner mount (v0.22.0): the shared table and this task's block, at most
    // a few seconds, then English (v0.24.0); en and de are always ready
    const runtimeCopyReady = useRuntimeCopyReady(activeConfig?.taskName)

    if (!isMounted || !sessionCode || !consentAgreed || !activeConfig) return null
    if (!runtimeCopyReady) return <ScreenSuspenseFallback />

    const taskEntry = getLocalizedTaskCatalogEntry(activeConfig.taskName, translateTask)
    const taskRuntime = getTask(activeConfig.taskName)
    if (!taskEntry || !taskRuntime) {
        return <div className="flex flex-1 items-center justify-center p-4">{t("errors.missingTask")}</div>
    }

    const TaskRunner = taskRuntime.Runner
    const TaskInstructions = taskRuntime.Instructions

    const handleTaskComplete = (completedTrials: any[]) => {
        const taggedTrials = completedTrials.map((trial) => ({
            ...trial,
            focusLostCount
        }))
        recordTrials(taggedTrials)
        track(ANALYTICS_EVENTS.taskDone, { task: activeConfig.taskName })
        router.push("/result")
    }

    const isWaitingRoom = activeConfig.status === "created"
    // ended overlay only for students whose run never started (grace window above)
    const isEnded = activeConfig.status === "ended" && !runHasStarted
    // reset and restart arrived together: show the notice first, the runner
    // mounts (once) when the notice is cleared
    const holdForResetNotice = resetNotice && !noticeShownWhileWaiting && !isWaitingRoom && activeConfig.status !== "ended"
    // a task with a design waits for its versions (see the assignment effect)
    const shouldRenderRunner = !isWaitingRoom && !isEnded && !holdForResetNotice && !needsAssignment
    // session-gone overlay only from non-running states — never mid-trial
    const showSessionGone = isSessionGone && (isWaitingRoom || isEnded)
    const showAssigning = !isWaitingRoom && !isEnded && !holdForResetNotice && needsAssignment && !showSessionGone

    const handleSessionGoneExit = () => {
        discardStudentSessionState({ sessionCode, resetState })
        router.push("/")
    }

    const handleJoinSuccessor = (successorCode: string) => {
        const href = applyFreshJoin({
            requestedCode: successorCode,
            sessionCode,
            consentAgreed,
            resultsLength: results.length,
            resetState,
            setSessionCode
        })
        router.push(href)
    }
    const shouldBlockForOrientation = shouldRenderRunner && rotateBlocks
    // the space hint holds only while the window is still too small: when
    // a phone turns, the device state can flip before the gate's own
    // listener releases it, and a runner kept mounted under the rotate
    // cover (the wide cancellation field) must not be taken down for that
    // moment (v0.21.0)
    const shouldBlockForSpace = shouldRenderRunner && !shouldBlockForOrientation && spaceGate && isWindowTooSmall(roomMinimum)
    // the rails follow this device's assignment where a task maps its
    // categories to the sides per student (v0.16.0: the key mapping)
    const responseButtons = getLocalizedResponseButtons(taskEntry, storedAssignment?.factors, translateTask)
    const shouldShowSharedPad = shouldRenderRunner &&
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
        if (!shouldRenderRunner || shouldBlockForOrientation) return
        window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    }

    const overlayCard = (
        title: string,
        description: string,
        actionLabel: string,
        action: () => void,
        eyebrow?: { label: string; destructive?: boolean },
        primaryAction?: { label: string; onClick: () => void }
    ) => (
        <Card className={cn("w-full max-w-md", eyebrow?.destructive && "border-destructive/20")}>
            <CardHeader>
                {eyebrow && (
                    <AppEyebrow
                        icon={eyebrow.destructive ? AlertTriangle : Smartphone}
                        label={eyebrow.label}
                        className={eyebrow.destructive ? "border-destructive/20 bg-destructive/10 text-destructive" : undefined}
                    />
                )}
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col gap-2 border-t border-border/70 pt-5 sm:flex-row">
                {primaryAction && (
                    <Button onClick={primaryAction.onClick} className="w-full sm:w-auto">
                        {primaryAction.label}
                    </Button>
                )}
                <Button variant="outline" onClick={action} className="w-full sm:w-auto">
                    {actionLabel}
                </Button>
            </CardFooter>
        </Card>
    )

    return (
        <div className="relative flex flex-1 flex-col overflow-hidden bg-background text-foreground">
            {/* hidden on short (landscape-phone) viewports so the stimulus area gets the full height */}
            {/* the page's h1 while a task runs: the visible name below is hidden on a low
                landscape phone, this one never is */}
            <h1 className="sr-only">{taskEntry.displayName}</h1>
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pb-4 pt-5 [@media(max-height:480px)]:hidden">
                <div className="min-w-0">
                    <div className="text-sm text-muted-foreground">{t("header.eyebrow")}</div>
                    {/* long German compounds wrap instead of widening the page */}
                    <div aria-hidden="true" className="break-words text-2xl font-semibold tracking-tight text-foreground hyphens-auto">{taskEntry.displayName}</div>
                </div>
                <div className="shrink-0 rounded-full border border-border/80 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm">
                    {t("header.session")} <span className="font-mono">{sessionCode}</span>
                </div>
            </div>

            {/* role=alert: the overlay mounts with its message, so it announces without touching the runner */}
            {showSessionGone && (
                <div role="alert" className="absolute inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
                    {overlayCard(
                        t("sessionGone.title"),
                        t("sessionGone.description"),
                        t("sessionGone.returnButton"),
                        handleSessionGoneExit,
                        { label: t("sessionGone.badge"), destructive: true }
                    )}
                </div>
            )}

            {isWaitingRoom && !showSessionGone && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
                    {showInstructions ? (
                        <Card className="flex max-h-[85dvh] w-full max-w-2xl flex-col">
                            <CardHeader>
                                <AppEyebrow label={t("waiting.badge")} />
                                <CardTitle>{t("instructionsPanel.title")}</CardTitle>
                            </CardHeader>
                            <CardContent className="min-h-0 flex-1 overflow-y-auto">
                                <div className="prose prose-sm max-w-none text-foreground/85">
                                    <SessionMaterialLanguageProvider language={activeConfig.materialLanguage}>
                                        <TaskInstructions config={activeConfig.config} />
                                    </SessionMaterialLanguageProvider>
                                </div>
                            </CardContent>
                            <CardFooter className="border-t border-border/70 pt-5">
                                <Button variant="outline" onClick={() => setShowInstructions(false)} className="w-full sm:w-auto">
                                    {t("instructionsPanel.closeButton")}
                                </Button>
                            </CardFooter>
                        </Card>
                    ) : (
                        <div className="flex w-full max-w-md flex-col items-center gap-3">
                            {/* role=alert: mounts with its text when a reset sends the phone back here, so it is announced */}
                            {resetNotice && (
                                <p role="alert" className="w-full rounded-2xl border border-border/80 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm">
                                    {t("waiting.resetNotice")}
                                </p>
                            )}
                            {/* the syncs get no answer: the start may not reach this
                                phone; the line goes away with the next answer */}
                            {connectionLost && (
                                <p role="status" className="w-full rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm font-medium text-amber-900 shadow-sm">
                                    {t("waiting.connectionLost")}
                                </p>
                            )}
                            {overlayCard(
                                t("waiting.title"),
                                t("waiting.description"),
                                t("waiting.backButton"),
                                () => router.push(`/instructions?code=${sessionCode}`),
                                { label: t("waiting.badge") }
                            )}
                            <button
                                type="button"
                                onClick={() => setShowInstructions(true)}
                                className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                            >
                                {t("instructionsPanel.openButton")}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* role=alert: mounts with its text when reset and restart reach the phone together; the runner starts when it clears */}
            {holdForResetNotice && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
                    <p role="alert" className="w-full max-w-md rounded-2xl border border-border/80 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm">
                        {t("waiting.restartNotice")}
                    </p>
                </div>
            )}

            {/* the versions of this device are on their way (v0.14.0): a
                status, not an alert, so a quick answer is not announced twice;
                after a failed attempt a line says so and offers a retry */}
            {showAssigning && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
                    <div role="status" className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-5 text-center shadow-sm">
                        <p className="text-sm font-medium text-foreground">{t("assigning.title")}</p>
                        {assignFailures > 0 && (
                            <>
                                <p className="text-sm text-muted-foreground">{t("assigning.retrying")}</p>
                                <Button variant="outline" size="sm" onClick={() => setAssignAttempt((attempt) => attempt + 1)}>
                                    {t("assigning.retryButton")}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* role=alert: the session-ended overlay announces on mount (see sessionGone above) */}
            {isEnded && !showSessionGone && (
                <div role="alert" className="absolute inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
                    {overlayCard(
                        t("ended.title"),
                        t("ended.description"),
                        t("ended.returnButton"),
                        () => router.push("/"),
                        { label: t("ended.badge"), destructive: true },
                        activeConfig.successorCode
                            ? {
                                label: t("ended.joinNextButton"),
                                onClick: () => handleJoinSuccessor(activeConfig.successorCode as string)
                            }
                            : undefined
                    )}
                </div>
            )}

            {/* Single instruction only — rotating dismisses it, so extra hints or
                navigation would just be noise (focus-group finding). role=alert:
                announces on mount like the other blocking overlays. */}
            {shouldBlockForOrientation && (
                <div role="alert" className="absolute inset-0 z-50 flex items-center justify-center bg-background/[0.88] p-4 backdrop-blur-sm">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <AppEyebrow icon={Smartphone} label={t("rotate.badge")} />
                            <CardTitle>{t("rotate.title")}</CardTitle>
                            {/* a task kept mounted under the overlay pauses instead of going on by itself */}
                            <CardDescription>{t(keepMountedWhenRotated ? "rotate.keptHint" : "rotate.autoHint")}</CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            )}

            {/* too little room (v0.15.1): the hint of the specification before
                the task starts; role=alert like the other blocking overlays */}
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

            {/* with practice, the top padding is the reserved slot for the label
                under the progress bar, kept for the whole run so nothing moves */}
            <div className={cn(
                "relative flex flex-1 px-4 pb-6 [@media(max-height:480px)]:pb-2",
                practiceFrame.reserveSlot ? PRACTICE_SLOT_PADDING_CLASS : "[@media(max-height:480px)]:pt-2"
            )}>
                {shouldRenderRunner && !shouldBlockForOrientation && (
                    <PracticeFrameLabel active={practiceFrame.active} />
                )}
                {shouldRenderRunner && !shouldBlockForOrientation && taskProgress && (
                    <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={taskProgress.total}
                        aria-valuenow={taskProgress.completed}
                        aria-label={t("progressLabel", { completed: taskProgress.completed, total: taskProgress.total })}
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
                        <TouchRailButton
                            button={touchButtons[0]}
                            fitLabel={railFitLabel}
                            disabled={!shouldRenderRunner}
                            onPress={dispatchResponseKey}
                            canPress={canPressRail}
                        />
                    )}

                    {/* task-stimulus-colors: stimuli keep their colours of before v0.24.0 (globals.css) */}
                    <div className={cn(
                        "task-stimulus-colors flex min-h-[360px] items-center justify-center rounded-[28px] px-3 py-6 [@media(max-height:480px)]:min-h-0 [@media(max-height:480px)]:py-2",
                        shouldShowSharedPad ? "bg-card/55" : "bg-transparent"
                    )}>
                        {/* v0.25 (decision 5): the runner takes its material in the session's language */}
                        {shouldRenderRunner && !shouldBlockForOrientation && !shouldBlockForSpace && !keepMountedWhenRotated && (
                            <SessionMaterialLanguageProvider language={activeConfig.materialLanguage}>
                                <TaskRunner
                                    key={runGeneration}
                                    config={activeConfig.config}
                                    assignment={storedAssignment?.factors}
                                    runContext={{ kind: "session", sessionCode, runId: activeConfig.runId, testLane }}
                                    onComplete={handleTaskComplete}
                                />
                            </SessionMaterialLanguageProvider>
                        )}
                        {/* v0.16.3 (keepMountedWhenRotated): under the rotate
                            overlay the runner stays mounted, hidden and inert,
                            so a turned phone does not restart the run */}
                        {shouldRenderRunner && !shouldBlockForSpace && keepMountedWhenRotated && (
                            <div
                                className={cn("contents", shouldBlockForOrientation && "invisible")}
                                inert={shouldBlockForOrientation || undefined}
                                aria-hidden={shouldBlockForOrientation || undefined}
                                data-runner-covered={shouldBlockForOrientation ? "" : undefined}
                            >
                                <SessionMaterialLanguageProvider language={activeConfig.materialLanguage}>
                                    <TaskRunner
                                        key={runGeneration}
                                        config={activeConfig.config}
                                        assignment={storedAssignment?.factors}
                                        runContext={{ kind: "session", sessionCode, runId: activeConfig.runId, testLane }}
                                        onComplete={handleTaskComplete}
                                    />
                                </SessionMaterialLanguageProvider>
                            </div>
                        )}
                    </div>

                    {shouldShowSharedPad && touchButtons[1] && (
                        <TouchRailButton
                            button={touchButtons[1]}
                            fitLabel={railFitLabel}
                            disabled={!shouldRenderRunner}
                            onPress={dispatchResponseKey}
                            canPress={canPressRail}
                        />
                    )}
                </div>
            </div>

            {/* the focus pill (v0.21.0): hidden or in the task's own words
                where the task says so (TaskDefinition.focusPill) */}
            {focusLostCount > 0 && shouldRenderRunner && !shouldBlockForOrientation && (
                <FocusLostPill
                    text={focusPillText(activeDefinition?.focusPill, t("focusWarning"), (key) => (translateTask.has(key) ? translateTask(key) : undefined))}
                />
            )}
        </div>
    )
}
