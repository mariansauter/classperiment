"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { AlertCircle, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    applyStudentSessionResolution,
    discardStudentSessionState,
    normalizeSessionCode,
    resolveStudentSession,
    shouldCheckRunBeforeDiscard
} from "@/lib/client/studentSession"
import { keepsComposedText, typeArabicB } from "@/lib/composition"
import { useRouter } from "@/lib/i18nNavigation"
import { hideLandingForwarding, landingForwardCode, showLandingForwarding } from "@/lib/landingForward"
import { cleanTypedCode } from "@/lib/session/typedCode"
import { useExperimentStore } from "@/lib/store"
import { cn } from "@/lib/utils"

// The start page's join band: the one client part of the page. The join
// logic is the one of the former start page, unchanged: /?code=… forwards to
// the consent page, a saved session offers resume and discard, the three
// validation messages. The band is full width on the dark brand colour (owner
// decision 2026-11-15) and sits flush under the header; no autofocus, which
// on a phone would open the keyboard over the page.

// A full-width band out of the 1180-px container (the support page's pattern):
// the colour is a spread shadow clipped back to the band's height, so the page
// never gets a horizontal scrollbar. The negative top margin takes back the
// top padding of <main>.
const BAND = "relative -mt-6 bg-foreground [box-shadow:0_0_0_100vmax_hsl(var(--foreground))] [clip-path:inset(0_-100vmax)] lg:-mt-8"
// on the dark band the focus ring's offset is the band colour, not white
const RING_ON_BAND = "focus-visible:ring-offset-foreground"

// for useSyncExternalStore: the values read below never announce a change
const subscribeToNothing = () => () => {}

export function JoinBand() {
    const t = useTranslations("pages.landing")
    const router = useRouter()
    const baseId = useId()
    const headingId = `${baseId}-heading`
    const subtitleId = `${baseId}-subtitle`
    const errorId = `${baseId}-error`

    const store = useExperimentStore()
    const [error, setError] = useState("")
    // false on the server and while hydrating, true after: the saved session
    // and the query string are read in this browser only
    const isMounted = useSyncExternalStore(subscribeToNothing, () => true, () => false)
    // the code of /?code=…
    const urlCode = useSyncExternalStore(subscribeToNothing, () => landingForwardCode(window.location.search), () => "")
    const [showDiscardDialog, setShowDiscardDialog] = useState(false)
    const hasHandledUrlForward = useRef(false)
    const shouldAutoForward = urlCode.length > 0

    // before paint: a page with a code keeps its content hidden until the
    // forward (the inline script did so on a full load; this covers a
    // client-side navigation), a page without one shows it. Nothing changes
    // before mounting, so the inline script's style holds until then.
    useLayoutEffect(() => {
        if (!isMounted) return
        if (shouldAutoForward) showLandingForwarding()
        else hideLandingForwarding()
    }, [isMounted, shouldAutoForward])

    // the style must not outlive the page (after the forward, or any navigation)
    useEffect(() => hideLandingForwarding, [])

    useEffect(() => {
        // Best-effort fullscreen exit: early exits from a task should not strand fullscreen.
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }, [])

    const landingResolution = resolveStudentSession({
        sessionCode: store.sessionCode,
        consentAgreed: store.consentAgreed,
        resultsLength: store.results.length,
        incomingCode: urlCode
    })

    useEffect(() => {
        if (!isMounted) return

        if (shouldAutoForward) {
            if (hasHandledUrlForward.current) return

            hasHandledUrlForward.current = true
            // A finished phone that re-opens the link of its own session is
            // handed over untouched: the consent page first checks whether the
            // instructor reset the session (new run) and discards only if not.
            const handOverToRunCheck = shouldCheckRunBeforeDiscard(landingResolution, {
                consentAgreed: store.consentAgreed,
                hasActiveConfig: Boolean(store.activeConfig)
            })
            if (!handOverToRunCheck) {
                applyStudentSessionResolution(landingResolution, {
                    resetState: store.resetState,
                    setSessionCode: store.setSessionCode
                })
            }
            router.replace(`/consent?code=${landingResolution.nextSessionCode}`)
            return
        }

        if (!landingResolution.shouldDiscardSavedState) return

        applyStudentSessionResolution(landingResolution, {
            resetState: store.resetState,
            setSessionCode: store.setSessionCode,
            adoptRequestedCode: false
        })
    }, [isMounted, landingResolution, router, shouldAutoForward, store.activeConfig, store.consentAgreed, store.resetState, store.setSessionCode])

    // the saved state is read from this device, so only after mounting (the
    // server and the first render know nothing of it)
    const showResumeBanner =
        isMounted && !shouldAutoForward && !landingResolution.shouldDiscardSavedState && landingResolution.shouldShowResumeBanner

    const validateCode = (val: string) => {
        if (val.length === 0) return t("errors.emptyCode")
        if (val.length !== 6) return t("errors.invalidLength")
        if (!/^[a-zA-Z0-9]+$/.test(val)) return t("errors.invalidCharacters")
        return ""
    }

    const handleJoin = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        // the code is read from the field itself: one typed before the scripts
        // had loaded never passed through onChange
        const field = event.currentTarget.elements.namedItem("code")
        const code = cleanTypedCode(field instanceof HTMLInputElement ? field.value : "")
        if (field instanceof HTMLInputElement && field.value !== code) field.value = code
        const validationError = validateCode(code)
        if (!validationError) {
            const requestedCode = normalizeSessionCode(code)
            const joinResolution = resolveStudentSession({
                sessionCode: store.sessionCode,
                consentAgreed: store.consentAgreed,
                resultsLength: store.results.length,
                incomingCode: requestedCode
            })

            applyStudentSessionResolution(joinResolution, {
                resetState: store.resetState,
                setSessionCode: store.setSessionCode
            })

            router.push(`/consent?code=${joinResolution.nextSessionCode}`)
        } else {
            setError(validationError)
        }
    }

    const handleResume = () => {
        if (landingResolution.resumeHref) {
            router.push(landingResolution.resumeHref)
        }
    }

    const handleCancelResume = () => {
        setShowDiscardDialog(true)
    }

    const handleConfirmDiscard = () => {
        setShowDiscardDialog(false)
        discardStudentSessionState({
            sessionCode: landingResolution.savedSessionCode,
            resetState: store.resetState
        })
    }

    return (
        <section aria-labelledby={headingId} className={cn(BAND, "py-7 text-white sm:py-10")}>
            <div className="flex flex-col gap-5">
                {showResumeBanner && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 px-[18px] py-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                                    <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    {t("resume.badge")}
                                </div>
                                <p className="mt-1 text-[15px] leading-normal text-amber-950">
                                    {t("resume.description", { sessionCode: landingResolution.savedSessionCode })}
                                </p>
                            </div>
                            <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
                                <Button onClick={handleResume} className="h-auto min-h-11 w-full whitespace-normal py-2 text-[15px] font-semibold sm:w-auto">
                                    {t("resume.resumeButton")}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={handleCancelResume}
                                    className="h-auto min-h-11 w-full whitespace-normal border-amber-700 bg-white py-2 text-[15px] font-semibold text-amber-950 hover:bg-amber-100 hover:text-amber-950 sm:w-auto"
                                >
                                    {t("resume.discardButton")}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
                    {/* a paragraph, not a heading: the page's h1 is the claim below */}
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <p
                            id={headingId}
                            className="break-words font-display text-[clamp(1.5rem,2.4vw,1.875rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-white [text-wrap:balance]"
                        >
                            {t("hero.title")}
                        </p>
                        {/* #C3C8D6 on the band: 11:1 */}
                        <p id={subtitleId} className="text-[16.5px] leading-normal text-[#C3C8D6]">
                            {t("hero.subtitle")}
                        </p>
                    </div>

                    <div className="flex w-full min-w-0 max-w-[500px] flex-col gap-3 lg:flex-[0_1_500px]">
                        {/* the button is always enabled (owner decision 2026-11-15): an
                            empty submit shows errors.emptyCode. The form is in the server
                            HTML, and in a full lecture hall the scripts can arrive seconds
                            later, so the field is uncontrolled (React leaves a value typed
                            before hydration alone) and has a name: a submit without scripts
                            loads /?code=…, which forwards like a link with a code */}
                        <form onSubmit={handleJoin} className="flex flex-col gap-2.5 sm:flex-row">
                            <Label htmlFor="code" className="sr-only">
                                {t("join.label")}
                            </Label>
                            <Input
                                id="code"
                                name="code"
                                placeholder="ABC123"
                                onChange={(event) => {
                                    // while a Chinese or Japanese input method composes, a new value
                                    // would break or double its text: the code is cleaned when the
                                    // composition ends, and on submit. Latin text is rewritten at
                                    // once, also where a phone keyboard composes it (composition.ts)
                                    if (!keepsComposedText(event.nativeEvent, event.target.value)) {
                                        const cleaned = cleanTypedCode(event.target.value)
                                        if (cleaned !== event.target.value) event.target.value = cleaned
                                    }
                                    if (error) setError("")
                                }}
                                onCompositionEnd={(event) => {
                                    const cleaned = cleanTypedCode(event.currentTarget.value)
                                    if (cleaned !== event.currentTarget.value) event.currentTarget.value = cleaned
                                }}
                                onKeyDown={typeArabicB}
                                maxLength={6}
                                aria-describedby={error ? `${subtitleId} ${errorId}` : subtitleId}
                                aria-invalid={error ? true : undefined}
                                className={cn(
                                    "h-16 min-w-0 rounded-[14px] border-2 border-transparent bg-white px-2 text-center font-mono text-[30px] font-semibold uppercase tracking-[0.28em] text-foreground shadow-none placeholder:text-muted-foreground/70 sm:flex-[1_1_220px]",
                                    RING_ON_BAND,
                                    error && "border-[#EF4444]"
                                )}
                            />
                            <Button
                                type="submit"
                                className={cn("h-auto min-h-16 whitespace-normal rounded-[14px] px-6 py-2 text-[17px] font-semibold leading-tight sm:flex-[1_1_180px]", RING_ON_BAND)}
                            >
                                {t("join.button")}
                            </Button>
                        </form>
                        {/* role=alert: announced when the validation error mounts; #FCA5A5 on the band: 9:1 */}
                        {error && (
                            <p id={errorId} role="alert" className="flex items-start gap-2 text-[15px] font-semibold leading-snug text-[#FCA5A5]">
                                <AlertCircle className="mt-px h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                                <span className="min-w-0">{error}</span>
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={showDiscardDialog}
                title={t("discardDialog.title")}
                description={t("discardDialog.description", { code: landingResolution.savedSessionCode })}
                confirmLabel={t("discardDialog.confirm")}
                cancelLabel={t("discardDialog.cancel")}
                destructive
                onConfirm={handleConfirmDiscard}
                onCancel={() => setShowDiscardDialog(false)}
            />
        </section>
    )
}
