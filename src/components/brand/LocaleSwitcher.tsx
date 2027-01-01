"use client"

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { Check, ChevronDown, Languages } from "lucide-react"

import { LOCALE_MENU_CODE_CLASS, LOCALE_MENU_NAME_CLASS, LOCALE_MENU_TRIGGER_CLASS } from "@/components/brand/LocaleSwitcherFallback"
import { Link, usePathname } from "@/lib/i18nNavigation"
import { routing } from "@/lib/i18nRouting"
import { closeLocaleSuggestion, LOCALE_REGISTRY, type AppLocale } from "@/lib/locale"
import { isTaskFocusActive } from "@/lib/taskFocus"
import { cn } from "@/lib/utils"

// the current page with its query string (a join link's ?code= survives a switch)
function useCurrentHref(): string {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const currentPath = pathname ?? "/"
    const queryString = searchParams?.toString()
    return queryString ? `${currentPath}?${queryString}` : currentPath
}

// Two routed locales keep the pill row of v0.21; three or more (production
// since v0.23; eight live locales since v1.1.0) get a menu with the languages' own names.
export function LocaleSwitcher() {
    return routing.locales.length > 2 ? <LocaleMenu locales={routing.locales} /> : <LocalePills />
}

function LocalePills() {
    const locale = useLocale()
    const href = useCurrentHref()
    const t = useTranslations("common.locale")

    return (
        <div className="flex items-center gap-1 rounded-full border border-border/80 bg-card p-1 shadow-sm">
            {routing.locales.map((nextLocale) => {
                const isActive = locale === nextLocale
                // label in the language itself; only en and de have a flag
                const { nativeName, flag } = LOCALE_REGISTRY[nextLocale]

                return (
                    <Link
                        key={nextLocale}
                        href={href}
                        locale={nextLocale}
                        onClick={closeLocaleSuggestion}
                        aria-label={t("switchTo", { locale: nativeName })}
                        className={cn(
                            "inline-flex items-center gap-2 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground lg:px-3",
                            isActive && "bg-primary/[0.08] text-foreground"
                        )}
                    >
                        {flag && (
                            <span
                                aria-hidden="true"
                                className={cn("fi shrink-0 rounded-[2px]", `fi-${flag}`)}
                            />
                        )}
                        {/* flag only on phones; the aria-label names the language
                            (a locale without a flag keeps its name) */}
                        <span className={flag ? "hidden sm:inline" : undefined}>{nativeName}</span>
                    </Link>
                )
            })}
        </div>
    )
}

// The menu for three or more locales: a disclosure (a button with
// aria-expanded over a list of links, as the header menu), the languages by
// their own names and without flags (flags stand for countries), the current
// one marked, a preview or pseudo locale with a small "Preview" tag (a live
// locale, verified or not, has none). Enter or
// Space on the button opens it, the arrow keys move through the entries (the
// arrows on the button open it at the current language), Escape closes it and
// returns to the button, Tab past the list or a click outside closes it.
// The header is sticky, so the page cannot be scrolled to an entry below the
// screen: a list that is too long scrolls by itself (10rem: the header in three
// rows on the narrowest phones, and the gap under the button).
export function LocaleMenu({ locales }: { locales: readonly AppLocale[] }) {
    const locale = useLocale()
    const href = useCurrentHref()
    const t = useTranslations("common.localeSwitcher")
    const panelId = useId()
    const [open, setOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const listRef = useRef<HTMLUListElement>(null)
    const current = LOCALE_REGISTRY[locale as AppLocale] ?? LOCALE_REGISTRY.en

    const close = useCallback((returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) buttonRef.current?.focus()
    }, [])

    useEffect(() => {
        if (!open) return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") close(true)
        }
        const onPointerDown = (event: PointerEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) close(false)
        }
        document.addEventListener("keydown", onKeyDown)
        document.addEventListener("pointerdown", onPointerDown)
        return () => {
            document.removeEventListener("keydown", onKeyDown)
            document.removeEventListener("pointerdown", onPointerDown)
        }
    }, [open, close])

    // focus an entry: "current" (the page's language), "first", "last", or a step from the focused one
    const focusEntry = useCallback((target: "current" | "first" | "last" | 1 | -1) => {
        const entries = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-locale-entry]") ?? [])
        if (entries.length === 0) return
        const focused = entries.indexOf(document.activeElement as HTMLAnchorElement)
        const currentIndex = Math.max(0, entries.findIndex((entry) => entry.getAttribute("aria-current") === "true"))
        const index = target === "current" ? currentIndex
            : target === "first" ? 0
            : target === "last" ? entries.length - 1
            : ((focused < 0 ? currentIndex : focused) + target + entries.length) % entries.length
        entries[index]?.focus()
    }, [])

    const onButtonKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
        if (isTaskFocusActive()) return
        event.preventDefault()
        setOpen(true)
        // the list renders on this update; focus it right after
        requestAnimationFrame(() => focusEntry("current"))
    }

    const onListKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
        const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : null
        if (step !== null) {
            event.preventDefault()
            focusEntry(step)
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault()
            focusEntry(event.key === "Home" ? "first" : "last")
        }
    }

    return (
        <div
            ref={containerRef}
            className="relative"
            // Tab past the last entry (or Shift+Tab before the button) closes the list
            onBlur={(event) => {
                const next = event.relatedTarget as Node | null
                if (open && next && !containerRef.current?.contains(next)) setOpen(false)
            }}
        >
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                title={t("label")}
                onKeyDown={onButtonKeyDown}
                onClick={(event) => {
                    // during a task Space and Enter are responses (as the header menu)
                    if (event.detail === 0 && isTaskFocusActive()) return
                    setOpen(!open)
                }}
                className={cn(
                    LOCALE_MENU_TRIGGER_CLASS,
                    "transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    open && "bg-primary/[0.08] text-foreground"
                )}
            >
                <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
                {/* "Language" for screen readers; the visible code or name stays part of the name */}
                <span className="sr-only">{t("button")} </span>
                <span className={LOCALE_MENU_CODE_CLASS} lang={current.bcp47}>{current.code}</span>
                <span className={LOCALE_MENU_NAME_CLASS} lang={current.bcp47}>{current.nativeName}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>

            <nav
                id={panelId}
                aria-label={t("label")}
                hidden={!open}
                className="absolute end-0 top-full z-50 mt-2 w-56 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain rounded-2xl border border-border/80 bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.35)]"
            >
                <ul ref={listRef} className="space-y-0.5" onKeyDown={onListKeyDown}>
                    {locales.map((nextLocale) => {
                        const info = LOCALE_REGISTRY[nextLocale]
                        const isActive = locale === nextLocale
                        return (
                            <li key={nextLocale}>
                                <Link
                                    href={href}
                                    locale={nextLocale}
                                    data-locale-entry=""
                                    aria-current={isActive ? "true" : undefined}
                                    onClick={() => {
                                        closeLocaleSuggestion()
                                        setOpen(false)
                                    }}
                                    className={cn(
                                        "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        isActive && "bg-primary/[0.08] text-foreground"
                                    )}
                                >
                                    {/* the name in its own language; the Preview tag keeps the page language */}
                                    <span className="min-w-0 flex-1" lang={info.bcp47}>{info.nativeName}</span>
                                    {info.status !== "live" && (
                                        <span className="shrink-0 rounded-full border border-border/80 px-1.5 py-0.5 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
                                            {t("preview")}
                                        </span>
                                    )}
                                    {isActive && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </div>
    )
}
