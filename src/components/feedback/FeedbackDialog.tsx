"use client"

// Feedback dialog (bug / idea / other) shared by the public footer, the
// student result page and the instructor dashboard. Same approach as
// ConfirmDialog: body portal, Escape/backdrop dismissal, Tab trap, focus
// returned to the trigger on close. Privacy: only the URL path is sent
// (never the query string) and the instructor session code is scrubbed
// before it leaves the browser.
import { type FormEvent, type RefObject, useCallback, useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useLocale, useTranslations } from "next-intl"
import { CheckCircle2, MessageSquare } from "lucide-react"

import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { type FeedbackType, seedOnOpen } from "@/components/feedback/feedbackSeed"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"
import { isComposingKey } from "@/lib/composition"

export type { FeedbackType }
type ErrorCode = "invalid" | "rate_limited" | "database_unavailable" | "network"
type DialogStatus = "idle" | "sending" | "success" | "error"

const FEEDBACK_TYPES: FeedbackType[] = ["bug", "idea", "other"]
const TYPE_LABEL_KEYS = { bug: "typeBug", idea: "typeIdea", other: "typeOther" } as const
const ERROR_KEYS = {
    invalid: "errorInvalid",
    rate_limited: "errorRateLimited",
    database_unavailable: "errorUnavailable",
    network: "errorNetwork"
} as const

// mirrors the server-side limits so the "invalid" path is rarely reached
const MESSAGE_MIN = 10
const MESSAGE_MAX = 2000
const EMAIL_MAX = 200
const PAGE_MAX = 200
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// a hung connection must not leave the dialog stuck in "sending"
const REQUEST_TIMEOUT_MS = 15000

// Same substitution the server re-applies: the instructor URL carries the
// session code as a path segment and it must never reach the feedback table.
function scrubPagePath(pathname: string): string {
    return pathname.replace(/\/instructor\/session\/[^/?#]+/g, "/instructor/session/_code_").slice(0, PAGE_MAX)
}

function toErrorCode(status: number, code: unknown): ErrorCode {
    if (code === "invalid" || code === "rate_limited" || code === "database_unavailable") return code
    if (status === 400) return "invalid"
    if (status === 429) return "rate_limited"
    if (status === 503) return "database_unavailable"
    return "network"
}

export function FeedbackDialog({
    trigger,
    className,
    open: openProp,
    onOpenChange,
    returnFocusRef,
    initialType,
    initialMessage
}: {
    // "none": no own trigger; the caller opens the dialog through open /
    // onOpenChange (the header menu) and names where focus returns
    trigger: "link" | "button" | "none"
    // accepted for call-site clarity; the copy is deliberately neutral so one
    // wording serves students, instructors and visitors alike
    audience?: "student" | "instructor" | "public"
    className?: string
    open?: boolean
    onOpenChange?: (open: boolean) => void
    returnFocusRef?: RefObject<HTMLElement | null>
    // v0.29 (the wishlist's "Submit a wish"): seeds for the fields, applied
    // each time the dialog opens; the user can change both. Without them the
    // dialog opens as before (type "bug", the message as it was left).
    // initialMessage replaces the message only while it is empty or still the
    // previous seed, so a draft the user typed is never overwritten; "" clears
    // an earlier seed (the rule: seedOnOpen in feedbackSeed.ts).
    initialType?: FeedbackType
    initialMessage?: string
}) {
    const t = useTranslations("common.feedback")
    const locale = useLocale()
    const baseId = useId()
    const titleId = `${baseId}-title`
    const descriptionId = `${baseId}-description`
    const typeLabelId = `${baseId}-type`
    const messageId = `${baseId}-message`
    const emailId = `${baseId}-email`
    const emailHintId = `${baseId}-email-hint`
    const successId = `${baseId}-success`

    const [internalOpen, setInternalOpen] = useState(false)
    const isControlled = openProp !== undefined
    const open = isControlled ? openProp : internalOpen
    // kept in a ref so setOpen (and close, and the key handler effect keyed on
    // it) stay stable when the caller passes a new callback on every render
    const onOpenChangeRef = useRef(onOpenChange)
    useEffect(() => {
        onOpenChangeRef.current = onOpenChange
    }, [onOpenChange])
    const setOpen = useCallback((next: boolean) => {
        if (!isControlled) setInternalOpen(next)
        onOpenChangeRef.current?.(next)
    }, [isControlled])
    const [status, setStatus] = useState<DialogStatus>("idle")
    const [errorCode, setErrorCode] = useState<ErrorCode | null>(null)
    const [type, setType] = useState<FeedbackType>("bug")
    const [message, setMessage] = useState("")
    const [email, setEmail] = useState("")
    const [website, setWebsite] = useState("")

    // the seeds go in when the dialog opens: state adjusted during render on
    // the change of `open` (no effect, so the first frame already shows them)
    const [seededOpen, setSeededOpen] = useState(false)
    const [lastSeed, setLastSeed] = useState<string | null>(null)
    if (open !== seededOpen) {
        setSeededOpen(open)
        if (open) {
            const seeded = seedOnOpen({ type, message, lastSeed }, { initialType, initialMessage })
            if (seeded.type !== type) setType(seeded.type)
            if (seeded.message !== message) setMessage(seeded.message)
            if (seeded.lastSeed !== lastSeed) setLastSeed(seeded.lastSeed)
        }
    }
    // focus lands on the type the dialog opens with (the first, "bug", unless seeded)
    const focusType: FeedbackType = initialType ?? FEEDBACK_TYPES[0]

    const triggerRef = useRef<HTMLButtonElement>(null)
    const dialogRef = useRef<HTMLDivElement>(null)
    const firstRadioRef = useRef<HTMLButtonElement>(null)
    const closeButtonRef = useRef<HTMLButtonElement>(null)
    // keeps the key handler effect keyed on [open] alone (see ConfirmDialog)
    const statusRef = useRef(status)
    useEffect(() => {
        statusRef.current = status
    }, [status])

    const trimmedMessage = message.trim()
    const trimmedEmail = email.trim()
    const messageValid = trimmedMessage.length >= MESSAGE_MIN && trimmedMessage.length <= MESSAGE_MAX
    const emailValid = trimmedEmail.length === 0 || (trimmedEmail.length <= EMAIL_MAX && EMAIL_PATTERN.test(trimmedEmail))
    const sending = status === "sending"

    const close = useCallback(() => {
        // an in-flight request must not lose its result view
        if (statusRef.current === "sending") return
        if (statusRef.current === "success") {
            setType("bug")
            setMessage("")
            setEmail("")
            setWebsite("")
        }
        setStatus("idle")
        setErrorCode(null)
        setOpen(false)
    }, [setOpen])

    useEffect(() => {
        if (!open) return
        firstRadioRef.current?.focus()
        const onKeyDown = (event: KeyboardEvent) => {
            // Escape also cancels the text an input method composes: the dialog stays
            if (event.key === "Escape" && !isComposingKey(event)) close()
            // a11y (WCAG 2.1.2): contain Tab inside the dialog — the backdrop
            // only blocks pointer events, not sequential focus.
            if (event.key === "Tab") {
                const dialog = dialogRef.current
                if (!dialog) return
                // the tabIndex filter drops the honeypot (tabindex -1), which the
                // input selector would otherwise hand focus to
                const tabbables = Array.from(
                    dialog.querySelectorAll<HTMLElement>(
                        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                    )
                ).filter((element) => element.tabIndex >= 0)
                // while sending every control is disabled: keep focus inside anyway
                if (tabbables.length === 0) {
                    event.preventDefault()
                    return
                }
                const first = tabbables[0]
                const last = tabbables[tabbables.length - 1]
                const active = document.activeElement
                if (event.shiftKey) {
                    if (active === first || !dialog.contains(active)) {
                        event.preventDefault()
                        last.focus()
                    }
                } else if (active === last || !dialog.contains(active)) {
                    event.preventDefault()
                    first.focus()
                }
            }
        }
        document.addEventListener("keydown", onKeyDown)
        // captured now: the ref may point elsewhere by the time the cleanup runs
        const trigger = triggerRef.current ?? returnFocusRef?.current ?? null
        return () => {
            document.removeEventListener("keydown", onKeyDown)
            // a11y (WCAG 2.4.3): focus goes back to the element that opened us
            trigger?.focus()
        }
    }, [open, close, returnFocusRef])

    // the submit button disappears with the form; focus must land somewhere
    useEffect(() => {
        if (status === "success") closeButtonRef.current?.focus()
    }, [status])

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!messageValid || !emailValid) {
            setErrorCode("invalid")
            setStatus("error")
            return
        }
        setStatus("sending")
        setErrorCode(null)
        const controller = new AbortController()
        const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        try {
            const response = await fetch("/api/feedback", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: controller.signal,
                body: JSON.stringify({
                    type,
                    message: trimmedMessage,
                    email: trimmedEmail || undefined,
                    page: scrubPagePath(window.location.pathname),
                    locale,
                    viewport: `${window.innerWidth}x${window.innerHeight}`,
                    touch: window.matchMedia("(pointer: coarse)").matches,
                    website
                })
            })
            const payload = (await response.json().catch(() => null)) as { ok?: boolean; code?: unknown } | null
            if (!response.ok || !payload?.ok) {
                setErrorCode(toErrorCode(response.status, payload?.code))
                setStatus("error")
                return
            }
            setStatus("success")
            track(ANALYTICS_EVENTS.feedbackSent, { type })
        } catch {
            setErrorCode("network")
            setStatus("error")
        } finally {
            window.clearTimeout(timer)
        }
    }

    const triggerLabel = t("triggerLabel")

    return (
        <>
            {trigger === "none" ? null : trigger === "button" ? (
                <Button
                    ref={triggerRef}
                    type="button"
                    variant="outline"
                    className={cn("w-full", className)}
                    aria-haspopup="dialog"
                    onClick={() => setOpen(true)}
                >
                    <MessageSquare className="me-2 h-4 w-4" aria-hidden="true" />
                    {triggerLabel}
                </Button>
            ) : (
                <button
                    ref={triggerRef}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setOpen(true)}
                    className={cn(
                        "inline-flex min-h-6 items-center gap-1.5 rounded-sm text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        className
                    )}
                >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    {triggerLabel}
                </button>
            )}

            {open && typeof document !== "undefined" && createPortal(
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/25 p-4 backdrop-blur-sm"
                    onClick={close}
                >
                    <div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={titleId}
                        aria-describedby={status === "success" ? successId : descriptionId}
                        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-[24px] border border-border/80 bg-card p-6 shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)]"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <h2 id={titleId} className="font-sans text-lg font-semibold tracking-tight text-foreground">
                            {t("title")}
                        </h2>

                        {status === "success" ? (
                            <>
                                <div id={successId} role="status" className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">{t("successTitle")}</p>
                                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("successBody")}</p>
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <Button ref={closeButtonRef} type="button" onClick={close}>
                                        {t("close")}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                    {t("description")}
                                </p>
                                {/* noValidate: validation errors are shown as one translated line
                                    below instead of the browser's own tooltips */}
                                <form className="mt-5 space-y-5" noValidate aria-busy={sending} onSubmit={(event) => void handleSubmit(event)}>
                                    <div className="space-y-2">
                                        <div id={typeLabelId} className="text-sm font-medium leading-none text-foreground">
                                            {t("typeLabel")}
                                        </div>
                                        <RadioGroup
                                            value={type}
                                            onValueChange={(value) => setType(value as FeedbackType)}
                                            aria-labelledby={typeLabelId}
                                            className="grid gap-2 sm:grid-cols-3"
                                        >
                                            {FEEDBACK_TYPES.map((option) => {
                                                const optionId = `${baseId}-type-${option}`
                                                return (
                                                    <div
                                                        key={option}
                                                        className={cn(
                                                            "flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors",
                                                            type === option ? "border-primary/40 bg-primary/5" : "border-border/80 bg-card hover:bg-muted/30"
                                                        )}
                                                    >
                                                        <RadioGroupItem
                                                            ref={option === focusType ? firstRadioRef : undefined}
                                                            id={optionId}
                                                            value={option}
                                                            disabled={sending}
                                                        />
                                                        <Label htmlFor={optionId} className="cursor-pointer text-foreground">
                                                            {t(TYPE_LABEL_KEYS[option])}
                                                        </Label>
                                                    </div>
                                                )
                                            })}
                                        </RadioGroup>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={messageId} className="text-foreground">
                                            {t("messageLabel")}
                                        </Label>
                                        {/* native textarea styled like Input (no textarea primitive exists yet) */}
                                        <textarea
                                            id={messageId}
                                            name="message"
                                            value={message}
                                            onChange={(event) => setMessage(event.target.value)}
                                            required
                                            maxLength={MESSAGE_MAX}
                                            rows={5}
                                            disabled={sending}
                                            placeholder={t("messagePlaceholder")}
                                            aria-invalid={errorCode === "invalid" && !messageValid ? true : undefined}
                                            className="flex min-h-[7.5rem] w-full resize-y rounded-2xl border border-input bg-white/90 px-4 py-3 text-base shadow-sm ring-offset-background transition-all placeholder:text-muted-foreground/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={emailId} className="text-foreground">
                                            {t("emailLabel")}
                                        </Label>
                                        <Input
                                            id={emailId}
                                            name="email"
                                            type="email"
                                            inputMode="email"
                                            autoComplete="email"
                                            maxLength={EMAIL_MAX}
                                            value={email}
                                            disabled={sending}
                                            onChange={(event) => setEmail(event.target.value)}
                                            aria-describedby={emailHintId}
                                            aria-invalid={errorCode === "invalid" && !emailValid ? true : undefined}
                                            className="h-10 text-sm"
                                        />
                                        <p id={emailHintId} className="text-xs leading-relaxed text-muted-foreground">
                                            {t("emailHint")}
                                        </p>
                                    </div>

                                    {/* honeypot: bots fill every field, humans never see or reach this
                                        one — sr-only keeps it in the DOM, unlike display:none */}
                                    <input
                                        type="text"
                                        name="website"
                                        value={website}
                                        onChange={(event) => setWebsite(event.target.value)}
                                        tabIndex={-1}
                                        aria-hidden="true"
                                        autoComplete="off"
                                        data-1p-ignore=""
                                        data-lpignore="true"
                                        data-form-type="other"
                                        className="sr-only"
                                    />

                                    {status === "error" && errorCode && (
                                        <p role="alert" className="text-sm text-destructive">
                                            {t(ERROR_KEYS[errorCode])}
                                        </p>
                                    )}

                                    <div className="flex justify-end gap-3">
                                        <Button type="button" variant="outline" disabled={sending} onClick={close}>
                                            {t("cancel")}
                                        </Button>
                                        <Button type="submit" disabled={sending}>
                                            {sending ? t("sending") : t("submit")}
                                        </Button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>,
                document.body
            )}
        </>
    )
}
