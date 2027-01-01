"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import { useLocale, useTranslations } from "next-intl"

import { CountryMark } from "@/components/rankings/CountryMark"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { INTERNATIONAL_COUNTRY_CODE } from "@/lib/autoPublishRules"
import { COUNTRIES } from "@/lib/countries"
import { displayTag, intlTag } from "@/lib/locale"

// the link the dashboard shows: /rankings#manage=<manage token>. The token
// sits behind the "#": the browser sends it to no server with the page
// request, and the statistics script leaves the hash out.
const MANAGE_HASH = /^#manage=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i

interface ManagedEntry {
    manageToken: string
    id: string
    taskName: string
    country: string
    institution: string
    sessionLabel: string | null
    participantCount: number
    publishedAt: string
    auto: boolean
}

type Load =
    | { state: "loading" }
    | { state: "none" }
    | { state: "live"; entry: ManagedEntry }
    | { state: "failed" }

type Note = "retracted" | "gone" | "retractUnavailable" | "retractError" | "completed" | "invalid" | "error" | null

function subscribeToHash(listener: () => void) {
    window.addEventListener("hashchange", listener)
    return () => window.removeEventListener("hashchange", listener)
}

function hashSnapshot(): string {
    return window.location.hash
}

function serverHashSnapshot(): string {
    return ""
}

// v0.34.0: a lecturer manages the automatic entry of a session ("Anonymous
// class") with the link from the dashboard, also after the session is gone:
// retract it (/api/rankings/retract) or add the institution
// (/api/rankings/manage). Nothing renders without such a link.
export function AutoEntryManager() {
    const t = useTranslations("pages.rankings")
    const translate = useTranslations()
    const locale = useLocale()
    const hash = useSyncExternalStore(subscribeToHash, hashSnapshot, serverHashSnapshot)
    const token = MANAGE_HASH.exec(hash)?.[1]?.toLowerCase() ?? null

    const [loaded, setLoaded] = useState<{ token: string; load: Load } | null>(null)
    const [note, setNote] = useState<Note>(null)
    const [pending, setPending] = useState(false)
    const [confirming, setConfirming] = useState(false)
    const [formOpen, setFormOpen] = useState(false)
    const [country, setCountry] = useState("")
    const [institution, setInstitution] = useState("")
    const [sessionLabel, setSessionLabel] = useState("")

    useEffect(() => {
        if (!token) return
        let cancelled = false
        const read = async () => {
            let load: Load = { state: "failed" }
            try {
                const response = await fetch("/api/rankings/manage", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "status", manageTokens: [token] })
                })
                const payload = await response.json().catch(() => null)
                if (response.ok && payload?.ok && Array.isArray(payload.entries)) {
                    const entry = (payload.entries as ManagedEntry[])[0]
                    load = entry ? { state: "live", entry } : { state: "none" }
                }
            } catch {
                // the line below says that it did not work
            }
            if (!cancelled) setLoaded({ token, load })
        }
        void read()
        return () => {
            cancelled = true
        }
    }, [token])

    const load: Load = token && loaded?.token === token ? loaded.load : { state: "loading" }
    const entry = load.state === "live" ? load.entry : null

    const retract = useCallback(async () => {
        if (!token) return
        setPending(true)
        setNote(null)
        try {
            const response = await fetch("/api/rankings/retract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ manageToken: token })
            })
            const payload = await response.json().catch(() => null)
            if (response.ok && payload?.ok) {
                setLoaded({ token, load: { state: "none" } })
                setFormOpen(false)
                setNote("retracted")
            } else if (payload?.code === "unknown_publication") {
                setLoaded({ token, load: { state: "none" } })
                setFormOpen(false)
                setNote("gone")
            } else if (payload?.code === "publishing_unavailable") {
                setNote("retractUnavailable")
            } else {
                setNote("retractError")
            }
        } catch {
            setNote("retractError")
        } finally {
            setPending(false)
        }
    }, [token])

    const complete = useCallback(async () => {
        if (!token || !entry) return
        const name = institution.trim()
        if (!country || name.length < 2) {
            setNote("invalid")
            return
        }
        setPending(true)
        setNote(null)
        try {
            const label = sessionLabel.trim()
            const response = await fetch("/api/rankings/manage", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "complete", manageToken: token, country, institution: name, sessionLabel: label || undefined })
            })
            const payload = await response.json().catch(() => null)
            if (response.ok && payload?.ok) {
                setLoaded({ token, load: { state: "live", entry: { ...entry, auto: false, country, institution: name, sessionLabel: label || null } } })
                setFormOpen(false)
                setNote("completed")
            } else if (payload?.code === "invalid_country" || payload?.code === "invalid_institution") {
                setNote("invalid")
            } else if (payload?.code === "unknown_publication") {
                setLoaded({ token, load: { state: "none" } })
                setFormOpen(false)
                setNote("gone")
            } else {
                setNote("error")
            }
        } catch {
            setNote("error")
        } finally {
            setPending(false)
        }
    }, [country, entry, institution, sessionLabel, token])

    if (!token || load.state === "loading") return null

    const noteText = note === "retracted"
        ? t("yours.retractedNote")
        : note === "gone"
            ? t("yours.goneNote")
            : note === "retractUnavailable"
                ? t("yours.unavailableNote")
                : note === "retractError"
                    ? t("yours.errorNote")
                    : note === "completed"
                        ? t("manage.completedNote")
                        : note === "invalid"
                            ? t("manage.invalidNote")
                            : note === "error"
                                ? t("manage.errorNote")
                                : ""
    const noteIsGood = note === "retracted" || note === "completed"

    const taskTitle = (taskName: string) => {
        for (const key of [`tasks.meta.${taskName}.instructorName`, `tasks.meta.${taskName}.displayName`]) {
            try {
                if (translate.has(key as never)) return translate(key as never)
            } catch {
                // a task this app no longer has: its technical name
            }
        }
        return taskName
    }
    const entryName = entry ? (entry.auto ? t("auto.name") : entry.institution) : ""
    const entryDate = entry
        ? new Intl.DateTimeFormat(displayTag(intlTag(locale)), entry.auto ? { month: "long", year: "numeric", timeZone: "UTC" } : { dateStyle: "medium" }).format(new Date(entry.publishedAt))
        : ""
    const countryName = (code: string) => {
        if (code === INTERNATIONAL_COUNTRY_CODE) return t("auto.international")
        try {
            return new Intl.DisplayNames([intlTag(locale)], { type: "region" }).of(code) ?? code
        } catch {
            return code
        }
    }
    const fieldClass = "flex h-12 w-full rounded-2xl border border-input bg-white/90 px-4 py-2 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

    return (
        <section aria-labelledby="auto-entry-title" className="space-y-3 rounded-[24px] border border-border/80 bg-card p-4 shadow-sm sm:p-5" data-auto-entry-manager={load.state}>
            <div className="space-y-1">
                <h2 id="auto-entry-title" className="text-lg font-semibold tracking-tight text-foreground">{t("manage.title")}</h2>
                {entry?.auto && <p className="text-sm leading-relaxed text-muted-foreground">{t("manage.description")}</p>}
                {load.state === "none" && !note && <p className="text-sm leading-relaxed text-muted-foreground">{t("manage.none")}</p>}
                {load.state === "failed" && <p className="text-sm font-medium text-destructive">{t("manage.errorNote")}</p>}
            </div>
            {entry && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 font-medium text-foreground">
                            <CountryMark code={entry.country} name={countryName(entry.country)} />
                            <span className="min-w-0 break-words">{entryName}</span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                            <a href={`/${locale}/rankings?task=${encodeURIComponent(entry.taskName)}#manage=${token}`} className="font-medium text-foreground underline underline-offset-2 hover:text-primary">{taskTitle(entry.taskName)}</a>
                            {entry.sessionLabel && <span aria-hidden="true">·</span>}
                            {entry.sessionLabel && <span>{entry.sessionLabel}</span>}
                            <span aria-hidden="true">·</span>
                            <span>{entryDate}</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {entry.auto && !formOpen && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="min-h-11"
                                disabled={pending}
                                onClick={() => {
                                    setNote(null)
                                    setFormOpen(true)
                                }}
                                aria-label={t("manage.addLabel", { task: taskTitle(entry.taskName) })}
                            >
                                {translate("pages.instructorSession.publish.auto.addInstitutionButton")}
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            className="min-h-11"
                            disabled={pending}
                            onClick={() => setConfirming(true)}
                            aria-label={t("manage.retractLabel", { task: taskTitle(entry.taskName) })}
                        >
                            {t("yours.retractButton")}
                        </Button>
                    </div>
                </div>
            )}
            {entry?.auto && formOpen && (
                <form
                    className="space-y-4 border-t border-border/60 pt-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void complete()
                    }}
                    data-auto-entry-form=""
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="auto-entry-country" className="text-sm font-medium text-foreground/80">{translate("pages.instructorSession.publish.countryLabel")}</Label>
                            <select id="auto-entry-country" value={country} onChange={(event) => setCountry(event.target.value)} className={fieldClass}>
                                <option value="" disabled>{translate("pages.instructorSession.publish.countryPlaceholder")}</option>
                                {COUNTRIES.map((option) => (
                                    <option key={option.code} value={option.code}>{option.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="auto-entry-institution" className="text-sm font-medium text-foreground/80">{translate("pages.instructorSession.publish.institutionLabel")}</Label>
                            <Input
                                id="auto-entry-institution"
                                value={institution}
                                maxLength={120}
                                onChange={(event) => setInstitution(event.target.value)}
                                placeholder={translate("pages.instructorSession.publish.institutionPlaceholder")}
                            />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor="auto-entry-label" className="text-sm font-medium text-foreground/80">{translate("pages.instructorSession.publish.labelLabel")}</Label>
                            <Input
                                id="auto-entry-label"
                                value={sessionLabel}
                                maxLength={120}
                                onChange={(event) => setSessionLabel(event.target.value)}
                                placeholder={translate("pages.instructorSession.publish.labelPlaceholder")}
                            />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Button type="submit" className="h-auto min-h-11 whitespace-normal" disabled={pending}>{t("manage.saveButton")}</Button>
                        <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" disabled={pending} onClick={() => setFormOpen(false)}>
                            {translate("common.actions.cancel")}
                        </Button>
                    </div>
                </form>
            )}
            {/* always mounted, so the outcome is announced */}
            <p role="status" className={noteIsGood ? "text-sm font-medium text-success" : "text-sm font-medium text-destructive"}>
                {noteText}
            </p>
            <ConfirmDialog
                open={confirming}
                title={t("yours.confirmTitle")}
                description={t("manage.confirmDescription")}
                confirmLabel={t("yours.retractButton")}
                cancelLabel={translate("common.actions.cancel")}
                destructive
                onConfirm={() => {
                    setConfirming(false)
                    void retract()
                }}
                onCancel={() => setConfirming(false)}
            />
        </section>
    )
}
