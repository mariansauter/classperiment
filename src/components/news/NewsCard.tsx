"use client"

import { useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { NEWS_CARD_STORAGE_KEY, newsPagePath } from "@/lib/news"

// The dashboard's news card (v0.21.1): one line between the header card and
// the results, shown only while a session is created (before the start) and
// after it has ended, never while students work and never under the projector
// overlay (session-page.tsx decides). It links to the news page in a new tab,
// so the dashboard stays where it is. "Hide" is kept per browser under
// NEWS_CARD_STORAGE_KEY; the what's-new note above the Create page carries new
// content, this card only points at the page.
//
// Like the what's-new note: one store read through useSyncExternalStore whose
// server snapshot is "hidden", so the server render and hydration show nothing
// and the client decides after mounting; every storage access in try/catch,
// the dismissal kept in memory as well, so blocked storage hides it for the
// visit.

export type NewsCardPlacement = "created" | "ended"

const CHANGE_EVENT = "classperiment:news-card"
let visibleMemory: boolean | null = null

function readVisible() {
    if (visibleMemory === null) {
        let stored: string | null = null
        try {
            stored = window.localStorage.getItem(NEWS_CARD_STORAGE_KEY)
        } catch {
            // storage blocked: shown for this visit, "Hide" holds in memory
        }
        visibleMemory = stored !== "1"
    }
    return visibleMemory
}

function readVisibleOnServer() {
    return false
}

function subscribe(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== NEWS_CARD_STORAGE_KEY) return
        visibleMemory = event.newValue !== "1"
        onChange()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener(CHANGE_EVENT, onChange)
    return () => {
        window.removeEventListener("storage", onStorage)
        window.removeEventListener(CHANGE_EVENT, onChange)
    }
}

function dismiss() {
    visibleMemory = false
    try {
        window.localStorage.setItem(NEWS_CARD_STORAGE_KEY, "1")
    } catch {
        // storage blocked: the choice holds for this visit only
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
}

const EVENTS: Record<NewsCardPlacement, { open: string; dismiss: string }> = {
    created: { open: ANALYTICS_EVENTS.newsCardCreatedOpen, dismiss: ANALYTICS_EVENTS.newsCardCreatedDismiss },
    ended: { open: ANALYTICS_EVENTS.newsCardEndedOpen, dismiss: ANALYTICS_EVENTS.newsCardEndedDismiss }
}

export function NewsCard({ placement, locale }: { placement: NewsCardPlacement; locale: string }) {
    const t = useTranslations("pages.instructorSession.newsCard")
    const visible = useSyncExternalStore(subscribe, readVisible, readVisibleOnServer)
    if (!visible) return null

    return (
        <section
            aria-labelledby="news-card-title"
            data-news-card={placement}
            className="flex flex-col gap-2 rounded-2xl border border-primary/20 bg-primary/[0.06] px-4 py-2.5 sm:flex-row sm:items-center sm:gap-5"
        >
            <p className="min-w-0 flex-1 text-sm leading-relaxed text-foreground/80">
                {/* the spaces are text, so read-out and copied text keep the words apart */}
                <span id="news-card-title" className="mr-1 font-semibold text-foreground">
                    {t("title")}
                </span>{" "}
                {t(placement === "ended" ? "bodyEnded" : "bodyCreated")}{" "}
                <a
                    href={newsPagePath(locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
                    onClick={() => track(EVENTS[placement].open)}
                >
                    {t("link")}
                </a>
            </p>
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 self-start sm:self-center"
                onClick={() => {
                    track(EVENTS[placement].dismiss)
                    dismiss()
                }}
            >
                {t("dismiss")}
            </Button>
        </section>
    )
}
