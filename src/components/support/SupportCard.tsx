"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"
import { Heart } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
    EMPTY_SUPPORT_CARD_RECORD,
    parseSupportCardRecord,
    serializeSupportCardRecord,
    SUPPORT_CARD_COUNT_FROM,
    SUPPORT_CARD_STORAGE_KEY,
    supportCardView,
    withDismissal,
    withEndedSession,
    type SupportCardRecord,
    type SupportCardView
} from "@/lib/supportCard"
import { SUPPORT_PAGE_PATH, SUPPORT_SIGNATURE } from "@/lib/supportLink"

// The dashboard's support card (v1.0.1, rules in src/lib/supportCard.ts):
// under the export row of an ended session, for the lecturer only
// (session-page.tsx keeps it away from the projector overlay, the read-only
// dashboard and rehearsals). From the second ended session of this browser
// it is a card with the link to the /support page and "Not now"; in the
// first one it is a single line after the class file was downloaded. The
// link opens a new tab, so the dashboard stays where it is. No analytics
// event: the support page counts its own page views, nothing else.
//
// Like the news card: one store read through useSyncExternalStore whose
// server snapshot is "none", so the server render and hydration show nothing
// and the client decides after mounting; every storage access in try/catch,
// the record kept in memory as well, so blocked storage still follows
// "Not now" for the visit.

const CHANGE_EVENT = "classperiment:support-card"
let recordMemory: SupportCardRecord | null = null

function readRecord(): SupportCardRecord {
    if (recordMemory === null) {
        let stored: string | null = null
        try {
            stored = window.localStorage.getItem(SUPPORT_CARD_STORAGE_KEY)
        } catch {
            // storage blocked: the rules run on the memory copy for this visit
        }
        recordMemory = parseSupportCardRecord(stored)
    }
    return recordMemory
}

function writeRecord(record: SupportCardRecord) {
    if (record === recordMemory) return
    recordMemory = record
    try {
        window.localStorage.setItem(SUPPORT_CARD_STORAGE_KEY, serializeSupportCardRecord(record))
    } catch {
        // storage blocked: the choice holds for this visit only
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== SUPPORT_CARD_STORAGE_KEY) return
        recordMemory = event.key === null ? EMPTY_SUPPORT_CARD_RECORD : parseSupportCardRecord(event.newValue)
        onChange()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener(CHANGE_EVENT, onChange)
    return () => {
        window.removeEventListener("storage", onStorage)
        window.removeEventListener(CHANGE_EVENT, onChange)
    }
}

function readViewOnServer(): SupportCardView {
    return "none"
}

export function SupportCard({ locale, sessionCode, participantCount, downloaded }: { locale: string; sessionCode: string; participantCount: number; downloaded: boolean }) {
    const t = useTranslations("pages.instructorSession.supportCard")
    const common = useTranslations("common")
    const readView = useCallback(
        () => supportCardView(readRecord(), { sessionCode, nowMs: Date.now(), downloaded }),
        [sessionCode, downloaded]
    )
    const view = useSyncExternalStore(subscribe, readView, readViewOnServer)

    // this browser has now seen this ended session
    useEffect(() => {
        writeRecord(withEndedSession(readRecord(), sessionCode))
    }, [sessionCode])

    if (view === "none") return null

    const supportHref = `/${locale}/${SUPPORT_PAGE_PATH}`

    if (view === "line") {
        return (
            <p role="status" data-support-card="line" className="px-1 text-sm leading-relaxed text-foreground/75">
                {t("downloaded")}{" "}
                <a
                    href={supportHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
                >
                    {common("footerSupportLink")}
                </a>
            </p>
        )
    }

    return (
        <section
            aria-labelledby="support-card-title"
            data-support-card="card"
            className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/[0.06] px-4 py-3.5 sm:flex-row sm:items-center sm:gap-5"
        >
            <Heart className="hidden h-5 w-5 shrink-0 text-primary sm:block" aria-hidden="true" />
            <div className="min-w-0 flex-1 text-sm leading-relaxed text-foreground/80">
                <p id="support-card-title" className="font-semibold text-foreground">
                    {t("title")}
                </p>
                <p>
                    {/* the spaces are text, so read-out and copied text keep the sentences apart */}
                    {participantCount >= SUPPORT_CARD_COUNT_FROM && <>{t("count", { count: participantCount })}{" "}</>}
                    {t("body")}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground" data-support-signature="">
                    {SUPPORT_SIGNATURE}
                </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
                <Button asChild size="sm">
                    <a href={supportHref} target="_blank" rel="noopener noreferrer">
                        {common("footerSupportLink")}
                    </a>
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => writeRecord(withDismissal(readRecord(), Date.now()))}>
                    {t("dismiss")}
                </Button>
            </div>
        </section>
    )
}
