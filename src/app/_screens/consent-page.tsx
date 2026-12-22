"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { FlaskConical, ShieldCheck, UserRoundCheck } from "lucide-react"

import { SHARE_SUMMARY_DEFAULT, useExperimentStore } from "@/lib/store"
import { AGE_BANDS, type AgeBand, type LanguageMatch } from "@/lib/demographics"
import { ANALYTICS_EVENTS, taskData, track } from "@/lib/analytics"
import { useRouter } from "@/lib/i18nNavigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select } from "@/components/ui/select"
import { getLocalizedTaskCatalogEntry, getTaskCatalogEntry } from "@/lib/tasks/catalog"
import { getTaskDurationLabel } from "@/lib/tasks/taskDuration"
import { storedSessionConfig } from "@/lib/tasks/storedSessionConfig"
import { formatDurationLabel } from "@/lib/tasks/durationText"
import { AppEyebrow, FlowStep, InfoDisclosure, MetaRow } from "@/components/ui/experience"
import {
    applyStudentSessionResolution,
    applySyncedSessionState,
    resolveStudentSession,
    shouldCheckRunBeforeDiscard
} from "@/lib/client/studentSession"

function ConsentContent() {
    const t = useTranslations("pages.consent")
    const tDuration = useTranslations("common.duration")
    const translateTask = useTranslations()
    const locale = useLocale()
    const router = useRouter()
    const searchParams = useSearchParams()
    const urlCode = searchParams ? searchParams.get("code") : null
    const urlTestLane = searchParams ? searchParams.get("test") === "1" : false

    const {
        sessionCode,
        consentAgreed,
        shareSummary,
        setConsentAgreed,
        setShareSummary,
        demographics,
        setDemographics,
        setSessionCode,
        resetState,
        setActiveConfig,
        setTestLane,
        updateConfigState,
        startNewRun,
        activeConfig,
        results
    } = useExperimentStore()
    const [agreed, setAgreed] = useState(false)
    // pre-checked per owner decision (2026-07-04), pending external UGo legal review —
    // CJEU C-673/17 (Planet49) reads pre-ticked boxes as invalid Art. 6(1)(a) GDPR consent,
    // so reverting must stay a one-line flip of SHARE_SUMMARY_DEFAULT in the store
    const [share, setShare] = useState(SHARE_SUMMARY_DEFAULT)
    const [ageBand, setAgeBand] = useState("")
    const [languageMatch, setLanguageMatch] = useState("")
    const [isMounted, setIsMounted] = useState(false)
    const [isLoadingConfig, setIsLoadingConfig] = useState(true)
    const [configError, setConfigError] = useState<string | null>(null)
    const [configErrorCode, setConfigErrorCode] = useState<string | null>(null)
    // Run check for a finished phone that re-opens the join link of its own
    // session (see the discard effect below): started once, settled when the
    // one sync read has been answered or has failed.
    const [isRunCheckSettled, setIsRunCheckSettled] = useState(false)
    const runCheckStartedRef = useRef(false)
    const runCheckAbortRef = useRef<AbortController | null>(null)
    // set when that check found a new run: the phone goes to the waiting room
    // (task page) instead of the instructions page
    const resumedNewRunRef = useRef(false)

    const sessionResolution = resolveStudentSession({
        sessionCode,
        consentAgreed,
        resultsLength: results.length,
        incomingCode: urlCode
    })
    const activeCode = sessionResolution.nextSessionCode
    // also true while the run check below is pending (the saved state is still
    // "to be discarded" then), which keeps the join GET from firing
    const isResolvingSession = isMounted && (sessionResolution.shouldDiscardSavedState || sessionResolution.shouldAdoptRequestedCode)
    const needsRunCheck = shouldCheckRunBeforeDiscard(sessionResolution, {
        consentAgreed,
        hasActiveConfig: Boolean(activeConfig)
    })
    const taskEntry = useMemo(
        () => activeConfig ? getLocalizedTaskCatalogEntry(activeConfig.taskName, translateTask) : null,
        [activeConfig, translateTask]
    )

    // task time with the settings of this session (not a generic "a few minutes"),
    // read as the runner reads them (storedSessionConfig)
    const durationText = activeConfig
        ? formatDurationLabel(getTaskDurationLabel(activeConfig.taskName, storedSessionConfig(activeConfig.taskName, activeConfig.config)), locale, tDuration)
        : null

    const describeJoinError = useCallback((code?: string) => {
        if (code === "session_locked") {
            return t("errors.sessionLocked")
        }
        if (code === "session_ended") {
            return t("errors.sessionEnded")
        }
        if (code === "session_not_found") {
            return t("errors.sessionNotFound")
        }
        return t("errors.sessionLookupFailed")
    }, [t])

    useEffect(() => {
        setIsMounted(true)
    }, [])

    // rehearsal test lane: ?test=1 on the join link (dashboard "test-run as
    // student" button) flags this device's run so the server keeps it out of
    // class results. Applied SYMMETRICALLY: rejoining the same session through
    // a normal link clears a leftover flag, so a podium machine that once ran
    // a test cannot silently divert a real run later. Set only after session
    // resolution so a resolution-driven resetState cannot wipe it again.
    useEffect(() => {
        if (isMounted && !isResolvingSession) setTestLane(urlTestLane)
    }, [isMounted, isResolvingSession, setTestLane, urlTestLane])

    // cancel a pending run check when the page goes away; the guard is
    // released so a re-mount (React strict mode) can start it again
    useEffect(() => {
        return () => {
            runCheckAbortRef.current?.abort()
            runCheckAbortRef.current = null
            runCheckStartedRef.current = false
        }
    }, [])

    useEffect(() => {
        if (!isMounted || (!sessionResolution.shouldDiscardSavedState && !sessionResolution.shouldAdoptRequestedCode)) return

        // A finished phone re-opened the join link (QR code) of the session it
        // already holds. After "Reset Session" the projector shows the code
        // again, and a fresh join would be refused while joining is locked.
        // So ask once, with the sync read that works under lock, whether the
        // instructor started a new run: if so the phone keeps its session
        // (code, consent, sharing choice) and goes to the waiting room.
        // Anything else (same run, error, offline) falls through to the
        // discard below: scanning again means joining afresh, as before.
        if (needsRunCheck && !isRunCheckSettled) {
            if (runCheckStartedRef.current) return
            runCheckStartedRef.current = true

            const controller = new AbortController()
            runCheckAbortRef.current = controller
            const checkedCode = sessionResolution.savedSessionCode

            const checkRun = async () => {
                try {
                    const response = await fetch(`/api/session?code=${checkedCode}&intent=sync`, {
                        signal: controller.signal
                    })
                    const payload = await response.json()
                    if (controller.signal.aborted) return

                    if (response.ok && payload.ok && payload.serverConfig) {
                        const outcome = applySyncedSessionState({
                            sessionCode: checkedCode,
                            localConfig: useExperimentStore.getState().activeConfig,
                            serverConfig: payload.serverConfig,
                            updateConfigState,
                            startNewRun,
                            resetState
                        })
                        if (outcome === "newRun") {
                            resumedNewRunRef.current = true
                            router.replace(`/task?code=${checkedCode}`)
                        }
                    }
                } catch {
                    // network error or aborted: handled like "no new run"
                }
                if (!controller.signal.aborted) setIsRunCheckSettled(true)
            }

            void checkRun()
            return
        }

        applyStudentSessionResolution(sessionResolution, {
            resetState,
            setSessionCode
        })
    }, [isMounted, isRunCheckSettled, needsRunCheck, resetState, router, sessionResolution, setSessionCode, startNewRun, updateConfigState])

    useEffect(() => {
        if (!isMounted || isResolvingSession) return

        if (!activeCode) {
            router.replace("/")
            return
        }

        const fetchConfig = async () => {
            setConfigError(null)
            setConfigErrorCode(null)
            setIsLoadingConfig(true)

            try {
                const response = await fetch(`/api/session?code=${activeCode}`)
                const payload = await response.json()

                if (!response.ok || !payload.ok) {
                    setConfigError(describeJoinError(payload.code))
                    setConfigErrorCode(typeof payload.code === "string" ? payload.code : null)
                    setIsLoadingConfig(false)
                    return
                }

                if (payload.serverConfig) {
                    const supportedTask = getTaskCatalogEntry(payload.serverConfig.taskName)

                    if (!supportedTask) {
                        setConfigError(t("errors.unsupportedTask", { taskName: payload.serverConfig.taskName }))
                        setIsLoadingConfig(false)
                        return
                    }

                    setActiveConfig(payload.serverConfig)
                }

                setIsLoadingConfig(false)
            } catch {
                setConfigError(t("errors.network"))
                setIsLoadingConfig(false)
            }
        }

        if (!activeConfig || activeConfig.sessionCode !== activeCode) {
            void fetchConfig()
        } else {
            setConfigError(null)
            setIsLoadingConfig(false)
        }
    }, [activeCode, activeConfig, describeJoinError, isMounted, isResolvingSession, router, setActiveConfig, t])

    useEffect(() => {
        if (isMounted && !isResolvingSession && !isLoadingConfig && !configError) {
            setAgreed(consentAgreed)
            setShare(shareSummary)
            if (consentAgreed) {
                // a phone brought back by the run check waits on the task page
                router.replace(resumedNewRunRef.current ? `/task?code=${activeCode}` : `/instructions?code=${activeCode}`)
            }
        }
    }, [activeCode, configError, consentAgreed, isLoadingConfig, isMounted, isResolvingSession, router, shareSummary])

    // Prefill from previously-given answers (kept across resetState) so students
    // in multi-task lectures don't retype demographics for every session.
    useEffect(() => {
        if (!isMounted || isResolvingSession) return
        setAgeBand(demographics?.ageBand ?? "")
        setLanguageMatch(demographics?.languageMatch ?? "")
    }, [demographics, isMounted, isResolvingSession])

    if (!isMounted || isResolvingSession || !activeCode || consentAgreed) return null

    if (isLoadingConfig) {
        return (
            <div className="flex flex-1 items-center justify-center p-4">
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <AppEyebrow icon={FlaskConical} label={t("loading.badge")} />
                        <CardTitle as="h1">{t("loading.title")}</CardTitle>
                        <CardDescription>{t("loading.description")}</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    if (configError) {
        return (
            <div className="flex flex-1 items-center justify-center p-4">
                <Card className="w-full max-w-lg border-destructive/30 bg-destructive/5">
                    <CardHeader>
                        <AppEyebrow icon={ShieldCheck} label={t("error.badge")} className="border-destructive/20 bg-destructive/10 text-red-800" />
                        <CardTitle as="h1" className="text-destructive">{t("error.title")}</CardTitle>
                        {/* role=alert: announced when the join error mounts */}
                        <CardDescription role="alert" className="text-destructive">{configError}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button className="w-full" onClick={() => router.push("/")}>
                            {configErrorCode === "session_not_found" ? t("error.tryAnotherCode") : t("error.returnButton")}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        )
    }

    const handleContinue = () => {
        if (agreed) {
            setConsentAgreed(true)
            setShareSummary(share)
            track(ANALYTICS_EVENTS.consentAccept, taskData(activeConfig?.taskName))
            router.push(`/instructions?code=${activeCode}`)
        }
    }

    const handleDemographicsChange = (nextAgeBand: string, nextLanguageMatch: string) => {
        setAgeBand(nextAgeBand)
        setLanguageMatch(nextLanguageMatch)

        if (!nextAgeBand && !nextLanguageMatch) {
            setDemographics(null)
            return
        }

        setDemographics({
            ...(nextAgeBand ? { ageBand: nextAgeBand as AgeBand } : {}),
            ...(nextLanguageMatch ? { languageMatch: nextLanguageMatch as LanguageMatch } : {})
        })
    }

    return (
        <div className="page-transition flex flex-1 justify-center py-4 sm:py-8">
            <div className="w-full max-w-3xl space-y-6">
                <div className="space-y-3">
                    <FlowStep step={1} total={3} label={t("flowStep")} icon={UserRoundCheck} />
                    <AppEyebrow icon={ShieldCheck} label={t("eyebrow")} />
                    <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                        {t("hero.title")}
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                        {t("hero.subtitle")}
                    </p>
                </div>

                <MetaRow
                    className="sm:grid-cols-3 lg:grid-cols-3"
                    items={[
                        { label: t("meta.sessionCode"), value: activeCode, valueClassName: "font-mono tracking-[0.18em]" },
                        { label: t("meta.task"), value: taskEntry?.displayName || t("meta.loadingTask") },
                        durationText
                            ? { label: tDuration("label"), value: durationText }
                            : { label: t("meta.duration"), value: t("meta.durationValue") }
                    ]}
                />

                <Card>
                    <CardHeader>
                        <CardTitle>{t("card.title")}</CardTitle>
                        <CardDescription>
                            {t("card.description")}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <div className="rounded-2xl border border-border/80 bg-muted/20 p-4 text-sm leading-relaxed text-foreground/80">
                            {t("card.notice")}
                        </div>

                        <div className="space-y-3">
                            <label className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                                <Checkbox
                                    id="consent"
                                    checked={agreed}
                                    onCheckedChange={(checked) => setAgreed(checked as boolean)}
                                    className="mt-0.5"
                                />
                                <span className="text-sm leading-relaxed text-foreground/85">
                                    {t("card.consentLabel")}
                                </span>
                            </label>

                            <label className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-4">
                                <Checkbox
                                    id="share-summary"
                                    checked={share}
                                    onCheckedChange={(checked) => setShare(checked as boolean)}
                                    className="mt-0.5"
                                />
                                <span className="text-sm leading-relaxed text-foreground/85">
                                    {t("card.shareLabel")}
                                    <span className="mt-1 block text-xs text-muted-foreground">
                                        {t("card.shareDetail")}
                                    </span>
                                </span>
                            </label>

                            {/* online samples: the result page shows the completion link
                                only after an accepted summary, so say so before the choice */}
                            {activeConfig?.hasCompletionLink && (
                                <p className="rounded-2xl border border-border/80 bg-muted/20 px-4 py-3 text-sm leading-relaxed text-foreground/80">
                                    {t("card.completionNote")}
                                </p>
                            )}
                        </div>

                        {activeConfig?.collectDemographics === true && (
                            <div className="space-y-4 rounded-2xl border border-border/80 bg-muted/20 p-4">
                                <div>
                                    <p className="text-sm font-medium leading-relaxed text-foreground/85">{t("demographics.title")}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">{t("demographics.hint")}</p>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="flex flex-col gap-1.5 text-xs text-muted-foreground" htmlFor="demographics-age">
                                        {t("demographics.ageLabel")}
                                        <Select
                                            id="demographics-age"
                                            value={ageBand}
                                            onChange={(event) => handleDemographicsChange(event.target.value, languageMatch)}
                                        >
                                            <option value="">{t("demographics.noAnswer")}</option>
                                            {AGE_BANDS.filter((band) => band !== "na").map((band) => (
                                                <option key={band} value={band}>{translateTask(`common.demographics.age.${band}`)}</option>
                                            ))}
                                        </Select>
                                    </label>
                                    <label className="flex flex-col gap-1.5 text-xs text-muted-foreground" htmlFor="demographics-language">
                                        {t("demographics.languageLabel")}
                                        <Select
                                            id="demographics-language"
                                            value={languageMatch}
                                            onChange={(event) => handleDemographicsChange(ageBand, event.target.value)}
                                        >
                                            <option value="">{t("demographics.noAnswer")}</option>
                                            <option value="yes">{translateTask("common.demographics.language.yes")}</option>
                                            <option value="no">{translateTask("common.demographics.language.no")}</option>
                                        </Select>
                                    </label>
                                </div>
                            </div>
                        )}
                    </CardContent>

                    <CardFooter className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-between">
                        <Button variant="outline" onClick={() => router.push("/")} className="w-full sm:w-auto">
                            {t("card.cancelButton")}
                        </Button>
                        <Button onClick={handleContinue} disabled={!agreed} size="lg" className="w-full sm:w-auto">
                            {t("card.continueButton")}
                        </Button>
                    </CardFooter>
                </Card>

                <InfoDisclosure>
                    <div className="space-y-4">
                        <p>{t("moreInfo.noIdentity")}</p>
                        <p>{t("moreInfo.summaryPrivacy")}</p>
                        <p>{t("moreInfo.classValues")}</p>
                        <p>{t("moreInfo.localResult")}</p>
                        <p>{t("moreInfo.analytics")}</p>
                    </div>
                </InfoDisclosure>
            </div>
        </div>
    )
}

export default function ConsentPage() {
    const t = useTranslations("pages.consent")

    return (
        <Suspense fallback={<div className="flex flex-1 items-center justify-center p-4">{t("loading.fallback")}</div>}>
            <ConsentContent />
        </Suspense>
    )
}
