"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { AlertTriangle, ArrowRight, Keyboard, PlayCircle, Smartphone, Sparkles } from "lucide-react"

import { useExperimentStore } from "@/lib/store"
import { useRouter } from "@/lib/i18nNavigation"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AppEyebrow, FlowStep, InfoDisclosure, MetaRow } from "@/components/ui/experience"
import { getLocalizedTaskCatalogEntry, instructionsInputMode, landscapeRequiredFor } from "@/lib/tasks/catalog"
import { getTask } from "@/lib/tasks/registry"
import { getTaskLibraryInfo } from "@/lib/tasks/taskLibrary"
import { MaterialCredits } from "@/components/tasks/MaterialCredits"
import { getAssignmentDesign, hasCondition } from "@/lib/assignment"
import { useSessionStateSync } from "@/lib/client/sessionSync"
import { canUseLocalStorage } from "@/lib/client/safeStorage"
import { getDeviceClass } from "@/lib/client/deviceClass"
import { useRuntimeCopyReady } from "@/lib/tasks/runtimeLocalization"
import { ScreenSuspenseFallback } from "@/components/ui/screen-suspense-boundary"
import {
    applyFreshJoin,
    applySyncedSessionState,
    claimSessionPing,
    discardStudentSessionState,
    releaseSessionPing
} from "@/lib/client/studentSession"
import { MaterialLanguageBadge } from "@/components/tasks/MaterialLanguageNotice"
import { SessionMaterialLanguageProvider } from "@/components/tasks/SessionMaterialLanguage"
import { keyLabel } from "@/lib/keys"
import { previewConfigFor } from "@/lib/tasks/previewConfig"

export default function InstructionsPage() {
    const t = useTranslations("pages.instructions")
    const translateTask = useTranslations()
    const router = useRouter()
    const { sessionCode, consentAgreed, activeConfig, clientId, results, testLane, resetState, setSessionCode, startNewRun, updateConfigState } = useExperimentStore()
    const [isMounted, setIsMounted] = useState(false)
    const [isTouchDevice, setIsTouchDevice] = useState(false)
    const [isLandscape, setIsLandscape] = useState(true)
    const [isSessionGone, setIsSessionGone] = useState(false)

    useEffect(() => {
        setIsMounted(true)
        if (!sessionCode || !consentAgreed || !activeConfig) {
            router.replace("/")
        }
    }, [sessionCode, consentAgreed, activeConfig, router])

    useEffect(() => {
        if (!isMounted) return

        const syncDeviceState = () => {
            const touchCapable = typeof window !== "undefined" &&
                (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(any-pointer: coarse)").matches)

            setIsTouchDevice(touchCapable)
            setIsLandscape(window.innerWidth >= window.innerHeight)
        }

        syncDeviceState()
        window.addEventListener("resize", syncDeviceState)
        return () => window.removeEventListener("resize", syncDeviceState)
    }, [isMounted])

    // a browser that blocks site data: the student can still take part in
    // this tab, and is told before the task that a reload loses the run
    // (read once; the page renders nothing before it is mounted, so the
    // server's answer is never shown)
    const [storageBlocked] = useState(() => typeof window !== "undefined" && !canUseLocalStorage())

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
        if (outcome === "otherSession") router.replace("/")
    }, { onSessionGone: () => setIsSessionGone(true) })

    // One-time "joined" ping per session and run so the dashboard can count
    // arrivals; it fires again after a reset, which cleared the counters.
    // Deliberately independent of shareSummary — joining is not result-sharing.
    const hasActiveConfig = Boolean(activeConfig)
    const runId = activeConfig?.runId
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

    // a further locale's runtime copy (fr, es, it, pt-BR, ...) must be loaded before the instructions show (no-op for en/de, see B1)
    // since v0.24.0 the shared table and this task's block only, at most a few seconds, then English
    const runtimeCopyReady = useRuntimeCopyReady(activeConfig?.taskName)

    if (!isMounted || !sessionCode || !consentAgreed || !activeConfig) return null
    if (!runtimeCopyReady) return <ScreenSuspenseFallback />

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

    if (isSessionGone) {
        return (
            <div className="flex flex-1 items-center justify-center p-4">
                <Card className="w-full max-w-lg border-destructive/30 bg-destructive/5">
                    <CardHeader>
                        <AppEyebrow icon={AlertTriangle} label={t("sessionGone.badge")} className="border-destructive/20 bg-destructive/10 text-destructive" />
                        <CardTitle as="h1" className="text-destructive">{t("sessionGone.title")}</CardTitle>
                        {/* role=alert: announced when the session-gone card replaces the screen */}
                        <CardDescription role="alert" className="text-destructive">{t("sessionGone.description")}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button className="w-full" onClick={handleSessionGoneExit}>{t("sessionGone.returnButton")}</Button>
                    </CardFooter>
                </Card>
            </div>
        )
    }

    const taskEntry = getLocalizedTaskCatalogEntry(activeConfig.taskName, translateTask)
    const taskRuntime = getTask(activeConfig.taskName)
    if (!taskEntry || !taskRuntime) return <div className="p-4">{t("errors.missingTask")}</div>

    const TaskInstructions = taskRuntime.Instructions
    const TaskPreview = taskRuntime.Preview

    const handleStart = () => {
        if (isTouchDevice) {
            // Best-effort fullscreen for touch devices; unsupported browsers (iPhone Safari) fail silently.
            try {
                document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {})
            } catch {
                // ignore
            }
        }
        router.push("/task")
    }

    // v0.21.0: landscape by the session's settings (the wide cancellation field)
    const needsLandscape = landscapeRequiredFor(taskEntry, activeConfig.config)
    const inputMode = instructionsInputMode(taskEntry, activeConfig.config, { isTouchDevice, isLandscape })
    const inputModeLabel = inputMode === "rotate"
        ? t("meta.inputRotate")
        : inputMode === "sharedPad" ? t("meta.inputSharedPad") : inputMode === "taskUi" ? t("meta.inputTaskUi") : t("meta.inputKeyboard")

    const sessionStateLabel = activeConfig.status === "created"
        ? t("meta.statusWaiting")
        : activeConfig.status === "ended"
            ? t("meta.statusEnded")
            : t("meta.statusReady")

    const statusMessage = activeConfig.status === "created"
        ? t("status.waiting")
        : activeConfig.status === "ended"
            ? t("status.ended")
            : t("status.ready")
    // before a time-critical task (v0.15.1) the sentence of the
    // specification; the question tasks (judgement and decision) do without
    const readyNote = activeConfig.status !== "created" && activeConfig.status !== "ended"
        && getTaskLibraryInfo(activeConfig.taskName)?.categoryId !== "judgement_decision"
        ? t("status.readyDevice")
        : null

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            {/* with an example trial the page uses the width of a laptop
                screen (v0.15.1): text column and example side by side */}
            <div className={cn("w-full space-y-6", TaskPreview ? "max-w-6xl" : "max-w-4xl")}>
                <div className="space-y-3">
                    <FlowStep step={2} total={3} label={t("flowStep")} icon={PlayCircle} />
                    <AppEyebrow icon={Sparkles} label={t("eyebrow")} />
                    {/* long German compounds must wrap, not widen the page on phones */}
                    <h1 className="break-words text-4xl font-semibold tracking-tight text-foreground hyphens-auto sm:text-5xl">
                        {taskEntry.displayName}
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                        {taskEntry.principle}
                    </p>
                    {/* v0.16.6: the task's note on its material before the start */}
                    {taskEntry.contentNote && (
                        <p className="max-w-2xl rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm text-foreground/85" data-content-note="">{taskEntry.contentNote}</p>
                    )}
                    {/* a between-subjects task: the neutral sentence of the specification, nothing more */}
                    {hasCondition(getAssignmentDesign(taskEntry, activeConfig.config)) && (
                        <p className="max-w-2xl text-sm text-muted-foreground">{t("versionsNote")}</p>
                    )}
                </div>

                <MetaRow
                    items={[
                        { label: t("meta.session"), value: sessionCode, valueClassName: "font-mono tracking-[0.18em]" },
                        { label: t("meta.input"), value: inputModeLabel },
                        { label: t("meta.status"), value: sessionStateLabel }
                    ]}
                    className="sm:grid-cols-3 lg:grid-cols-3"
                />

                <Card>
                    <CardHeader>
                        <CardTitle>{t("card.title")}</CardTitle>
                        <CardDescription>
                            {t("card.description")}
                        </CardDescription>
                        {/* v0.25: names the session's material language where it is not this page's */}
                        <MaterialLanguageBadge task={activeConfig.taskName} sessionLanguage={activeConfig.materialLanguage} />
                    </CardHeader>

                    <CardContent className="space-y-5">
                        {/* a readable text column (about 60 to 75 characters per
                            line); on a laptop the example trial sits beside it,
                            on phones and without an example everything stacks */}
                        {/* v0.25 (decision 5): examples and notices in the session's material language */}
                        <SessionMaterialLanguageProvider language={activeConfig.materialLanguage}>
                        <div className={cn("grid gap-5", TaskPreview && "lg:grid-cols-[minmax(0,1fr)_minmax(300px,38%)] lg:items-start")}>
                            <div className="rounded-2xl border border-border/80 bg-card p-5">
                                <div className="prose prose-sm max-w-[72ch] text-foreground/85">
                                    <TaskInstructions config={activeConfig.config} />
                                </div>
                            </div>

                            {TaskPreview && (
                                <div className="rounded-2xl border border-primary/15 bg-primary/[0.03] p-5">
                                    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                                        {t("preview.title")}
                                    </div>
                                    <div className="mt-4 flex items-center justify-center">
                                        {/* v0.29.0: Posner cueing's with the session's settings (its
                                            central arrow shows the arrow); every other task as before */}
                                        <TaskPreview config={previewConfigFor(activeConfig.taskName, activeConfig.config)} />
                                    </div>
                                    <p className="mt-4 text-center text-xs text-muted-foreground">{t("preview.hint")}</p>
                                </div>
                            )}
                        </div>
                        </SessionMaterialLanguageProvider>

                        <div className={`rounded-2xl border p-4 text-sm leading-relaxed ${activeConfig.status === "created"
                            ? "border-amber-200/80 bg-amber-50/80 text-amber-900"
                            : activeConfig.status === "ended"
                                ? "border-destructive/20 bg-destructive/5 text-destructive"
                                : "border-emerald-200/80 bg-emerald-50/80 text-emerald-900"
                            }`}>
                            {/* role=status: announces the waiting → ready transition when the
                                instructor opens the session (text swap in a persistent live region) */}
                            <span role="status">{statusMessage}{readyNote ? ` ${readyNote}` : ""}</span>
                            {/* the syncs get no answer: the status above may be out of
                                date; the line goes away with the next answer */}
                            {connectionLost && activeConfig.status !== "ended" && (
                                <p role="status" className="mt-2 font-medium">{t("status.connectionLost")}</p>
                            )}
                            {activeConfig.status === "ended" && activeConfig.successorCode && (
                                <Button
                                    size="lg"
                                    className="mt-3 w-full sm:w-auto"
                                    onClick={() => handleJoinSuccessor(activeConfig.successorCode as string)}
                                >
                                    {t("status.joinNextButton")}
                                    <ArrowRight className="ms-2 h-4 w-4" />
                                </Button>
                            )}
                        </div>

                        {/* storage blocked: the run lives in this tab's memory only */}
                        {storageBlocked && (
                            <p className="rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-900">
                                {t("status.storageNote")}
                            </p>
                        )}
                    </CardContent>

                    <CardFooter className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-between">
                        <Button variant="outline" onClick={() => router.push(`/consent?code=${sessionCode}`)} className="w-full sm:w-auto">
                            {t("card.backButton")}
                        </Button>
                        <Button
                            onClick={handleStart}
                            size="lg"
                            className="w-full sm:w-auto"
                            disabled={activeConfig.status === "created" || activeConfig.status === "ended"}
                        >
                            {activeConfig.status === "created" ? t("card.waitingButton") : activeConfig.status === "ended" ? t("card.unavailableButton") : t("card.beginButton")}
                            <ArrowRight className="ms-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                </Card>

                {/* v0.16.6: the credits of third-party stimulus material (the AMP's photos) */}
                <MaterialCredits taskName={activeConfig.taskName} />

                <InfoDisclosure>
                    <div className="space-y-4">
                        {/* a mapping that follows the assignment (v0.16.0) is shown at the start of the task instead */}
                        {taskEntry.responseButtons && taskEntry.responseButtons.length > 0 && !taskEntry.responseButtonsFor && (
                            <div className="space-y-2">
                                <div className="text-sm font-medium text-foreground">{t("moreInfo.responseMapping")}</div>
                                <div className="flex flex-wrap gap-2 rtl:flex-row-reverse rtl:justify-end">
                                    {taskEntry.responseButtons.map((button) => (
                                        <div
                                            key={`${taskEntry.taskName}_${button.key}`}
                                            className="rounded-full border border-border/80 bg-muted/20 px-3 py-1 text-sm font-medium text-foreground"
                                        >
                                            {keyLabel(button.key, translateTask)}: {button.label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {isTouchDevice && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                    <Smartphone className="h-4 w-4 text-primary" />
                                    {t("moreInfo.mobileInput")}
                                </div>
                                <p>{taskEntry.mobileTouchHint}</p>
                            </div>
                        )}

                        {needsLandscape && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                    {isTouchDevice ? <Smartphone className="h-4 w-4 text-primary" /> : <Keyboard className="h-4 w-4 text-primary" />}
                                    {t("moreInfo.landscapeNote")}
                                </div>
                                <p>
                                    {t("moreInfo.landscapeBody")}
                                    {!isLandscape && isTouchDevice ? ` ${t("moreInfo.landscapeRotate")}` : ""}
                                </p>
                            </div>
                        )}
                    </div>
                </InfoDisclosure>
            </div>
        </div>
    )
}
