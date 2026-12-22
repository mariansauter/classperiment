"use client"

import { useCallback, useMemo, useState, useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { publicationStorageKey, readStoredPublications, type StoredPublication } from "@/lib/client/publicationRecords"

type RetractNote = "retracted" | "gone" | "unavailable" | "error" | null

// the records as an external store: read from local storage on the client,
// none on the server (so the first render matches the server's); a string
// snapshot keeps the value stable between reads
const storeListeners = new Set<() => void>()

function subscribeToRecords(listener: () => void) {
    storeListeners.add(listener)
    window.addEventListener("storage", listener)
    return () => {
        storeListeners.delete(listener)
        window.removeEventListener("storage", listener)
    }
}

function recordsSnapshot(): string {
    try {
        return JSON.stringify(readStoredPublications(window.localStorage))
    } catch {
        // storage blocked: nothing to list
        return "[]"
    }
}

function serverRecordsSnapshot(): string {
    return "[]"
}

// v0.24.0 (LEC-3): the class entries this browser published, each with a
// Retract button (manage token, /api/rankings/retract), so a lecturer can
// take an entry off the rankings after the live session is gone. Shown only
// in a browser that holds such records; nothing renders on the server.
export function YourPublications() {
    const t = useTranslations("pages.rankings.yours")
    const translate = useTranslations()
    const recordsJson = useSyncExternalStore(subscribeToRecords, recordsSnapshot, serverRecordsSnapshot)
    const records = useMemo(() => JSON.parse(recordsJson) as StoredPublication[], [recordsJson])
    const [confirming, setConfirming] = useState<StoredPublication | null>(null)
    const [pendingCode, setPendingCode] = useState<string | null>(null)
    const [note, setNote] = useState<RetractNote>(null)

    const forget = useCallback((record: StoredPublication) => {
        try {
            window.localStorage.removeItem(publicationStorageKey(record.sessionCode))
        } catch {
            // storage blocked: the record stays
        }
        storeListeners.forEach((listener) => listener())
    }, [])

    const retract = useCallback(async (record: StoredPublication) => {
        setPendingCode(record.sessionCode)
        setNote(null)
        try {
            const response = await fetch("/api/rankings/retract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ manageToken: record.manageToken })
            })
            const payload = await response.json().catch(() => null)
            if (response.ok && payload?.ok) {
                forget(record)
                setNote("retracted")
            } else if (payload?.code === "unknown_publication") {
                // no live entry for this token any more: the record is of no use
                forget(record)
                setNote("gone")
            } else if (payload?.code === "publishing_unavailable") {
                setNote("unavailable")
            } else {
                setNote("error")
            }
        } catch {
            setNote("error")
        } finally {
            setPendingCode(null)
        }
    }, [forget])

    const noteText = note === "retracted"
        ? t("retractedNote")
        : note === "gone"
            ? t("goneNote")
            : note === "unavailable"
                ? t("unavailableNote")
                : note === "error"
                    ? t("errorNote")
                    : ""

    if (records.length === 0 && !note) return null

    const taskName = (record: StoredPublication) => {
        const key = record.taskName ? `tasks.meta.${record.taskName}.displayName` : ""
        try {
            return key && translate.has(key as never) ? translate(key as never) : null
        } catch {
            return null
        }
    }

    return (
        <section aria-labelledby="your-publications-title" className="space-y-3 rounded-[24px] border border-border/80 bg-card p-4 shadow-sm sm:p-5" data-your-publications="">
            <div className="space-y-1">
                <h2 id="your-publications-title" className="text-lg font-semibold tracking-tight text-foreground">{t("title")}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{t("description")}</p>
            </div>
            {records.length > 0 && (
                <ul className="divide-y divide-border/60">
                    {records.map((record) => {
                        const task = taskName(record)
                        return (
                            <li key={record.sessionCode} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        {record.country && <span aria-hidden="true" className={`fi shrink-0 rounded-[2px] fi-${record.country.toLowerCase()}`} />}
                                        <span className="min-w-0 break-words">{record.institution}</span>
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                                        {task && <span>{task}</span>}
                                        {task && record.sessionLabel && <span aria-hidden="true">·</span>}
                                        {record.sessionLabel && <span>{record.sessionLabel}</span>}
                                        {(task || record.sessionLabel) && <span aria-hidden="true">·</span>}
                                        <span>{t("sessionCode", { code: record.sessionCode })}</span>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pendingCode !== null}
                                    onClick={() => setConfirming(record)}
                                    aria-label={t("retractLabel", { institution: record.institution, code: record.sessionCode })}
                                >
                                    {t("retractButton")}
                                </Button>
                            </li>
                        )
                    })}
                </ul>
            )}
            {/* always mounted, so the outcome is announced */}
            <p role="status" className={note === "error" || note === "unavailable" ? "text-sm font-medium text-destructive" : "text-sm font-medium text-success"}>
                {noteText}
            </p>
            <ConfirmDialog
                open={confirming !== null}
                title={t("confirmTitle")}
                description={t("confirmDescription", { institution: confirming?.institution ?? "" })}
                confirmLabel={t("retractButton")}
                cancelLabel={translate("common.actions.cancel")}
                destructive
                onConfirm={() => {
                    const record = confirming
                    setConfirming(null)
                    if (record) void retract(record)
                }}
                onCancel={() => setConfirming(null)}
            />
        </section>
    )
}
