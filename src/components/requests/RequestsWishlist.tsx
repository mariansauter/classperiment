"use client"

// The wishlist page (/requests) below the site header, v0.29 (design handoff
// of 2026-11-15, owner decisions of 2026-11-17). The server page hands over
// every wish with its texts in the page's language; this component renders
// them all into the server HTML and adds the search, "Expand all", the
// "Details" of a built wish and the feedback dialog on top.
//
// Without JavaScript the list stays whole and reachable: "Built" and each area
// are native <details> (the browser opens them, and its find-in-page opens a
// closed one on a hit), the build notes are shown open, and the controls that
// need JavaScript (search, "Expand all", "Details") are hidden by the
// <noscript> style below. The mail address stays beside "Submit a wish".
import { type MouseEvent, type ReactNode, type SyntheticEvent, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"
import { ArrowRight, Check, ChevronDown, Plus, Search } from "lucide-react"

import { FeedbackDialog } from "@/components/feedback/FeedbackDialog"
import {
    filterWishlist,
    showsRequestCount,
    statusLine,
    type WishlistArea,
    type WishlistCounts,
    type WishlistText,
    type WishlistWish
} from "@/components/requests/wishlist"
import { cn } from "@/lib/utils"

export type { WishlistArea, WishlistCounts, WishlistText, WishlistWish }

// the attribute itself only when there is a language to name
function langOf(text: WishlistText | undefined): { lang?: string } {
    return text?.lang ? { lang: text.lang } : {}
}

// canvas colours that are not theme tokens (handoff section 5)
const LINK = "text-[#1D4ED8] hover:text-[#1E3A8A]"
const SUCCESS_INK = "text-[#0B5F55]"
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
// heads inside the "Built" card: the ring stays inside the card's rounded clip
const FOCUS_INSET = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
const H2 = "font-display text-[clamp(1.25rem,1.9vw,1.5rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground"
const COUNT_PILL = "rounded-full bg-muted px-[9px] py-0.5 font-mono text-[12.5px] font-medium leading-[1.5] tracking-normal text-foreground/70"
const HINT = "text-[14.5px] font-normal leading-[1.5] tracking-normal text-muted-foreground"
const HEAD_PADDING = "px-[14px] sm:px-[22px]"
const SUMMARY_RESET = "cursor-pointer list-none [&::-webkit-details-marker]:hidden"

// what needs JavaScript is hidden without it, and the build notes are shown open
const NO_SCRIPT_STYLE = ".wishlist-js{display:none!important}.wishlist-note{display:block!important}"

function subscribeHash(onChange: () => void): () => void {
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
}

export function RequestsWishlist({
    contactEmail,
    counts,
    open,
    areas,
    notPlanned
}: {
    contactEmail: string
    counts: WishlistCounts
    open: WishlistWish[]
    areas: WishlistArea[]
    notPlanned: WishlistWish[]
}) {
    const t = useTranslations("pages.requests")

    const [query, setQuery] = useState("")
    // the open/closed state the visitor chose; kept while the page stays open, not stored
    const [builtOpen, setBuiltOpen] = useState(false)
    const [areaOpen, setAreaOpen] = useState<Record<string, boolean>>({})
    // while a search runs, "Built" and every area with a hit are open unless the
    // visitor closes one; cleared with the search, so the chosen state returns
    const [searchOpen, setSearchOpen] = useState<{ built?: boolean; areas: Record<string, boolean> }>({ areas: {} })
    const [notesOpen, setNotesOpen] = useState<Record<string, boolean>>({})
    const [dialog, setDialog] = useState<{ open: boolean; message?: string }>({ open: false })
    const returnFocusRef = useRef<HTMLElement | null>(null)
    const searchRef = useRef<HTMLInputElement>(null)

    // /requests#decision opens "Built" and that area, then scrolls to it
    // (scroll-mt keeps the sticky header off it); state adjusted during render
    // on a new hash, the scroll after the render that opened the area
    const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "")
    const hashTarget = areas.some((area) => `#${area.id}` === hash) ? hash.slice(1) : null
    const [seenHash, setSeenHash] = useState("")
    if (hash !== seenHash) {
        setSeenHash(hash)
        if (hashTarget) {
            setBuiltOpen(true)
            setAreaOpen((current) => ({ ...current, [hashTarget]: true }))
        }
    }
    useEffect(() => {
        // the area was still closed when the browser first scrolled to it
        if (hashTarget) document.getElementById(hashTarget)?.scrollIntoView()
    }, [hashTarget])

    const {
        searching,
        open: openShown,
        areas: areasShown,
        built: builtShown,
        notPlanned: notPlannedShown,
        total: shownTotal,
        nothingFound
    } = filterWishlist(open, areas, notPlanned, query)

    const builtIsOpen = searching ? searchOpen.built ?? true : builtOpen
    const areaIsOpen = (id: string) => (searching ? searchOpen.areas[id] ?? true : areaOpen[id] === true)
    const allAreasOpen = areasShown.every(({ area }) => areaIsOpen(area.id))

    const onBuiltToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
        const next = event.currentTarget.open
        if (next === builtIsOpen) return
        if (searching) setSearchOpen((current) => ({ ...current, built: next }))
        else setBuiltOpen(next)
    }
    const onAreaToggle = (id: string) => (event: SyntheticEvent<HTMLDetailsElement>) => {
        const next = event.currentTarget.open
        if (next === areaIsOpen(id)) return
        if (searching) setSearchOpen((current) => ({ ...current, areas: { ...current.areas, [id]: next } }))
        else setAreaOpen((current) => ({ ...current, [id]: next }))
    }
    const toggleAllAreas = () => {
        const next = Object.fromEntries(areasShown.map(({ area }) => [area.id, !allAreasOpen]))
        if (searching) setSearchOpen((current) => ({ ...current, areas: { ...current.areas, ...next } }))
        else setAreaOpen((current) => ({ ...current, ...next }))
    }
    const changeQuery = (value: string) => {
        setQuery(value)
        setSearchOpen({ areas: {} })
    }
    const resetSearch = () => {
        changeQuery("")
        searchRef.current?.focus()
    }
    // every "Submit a wish" opens the feedback dialog with the type "idea"; from
    // the empty search the message starts with the search term, from the other
    // buttons with "" (which clears an earlier search term the visitor did not
    // change, but keeps a text they typed)
    const openDialog = (event: MouseEvent<HTMLElement>, message: string) => {
        returnFocusRef.current = event.currentTarget
        setDialog({ open: true, message })
    }

    const legend: { key: string; color: string; label: string }[] = [
        { key: "built", color: "bg-[#0D8C7B]", label: t("legendBuilt", { count: counts.built }) },
        { key: "open", color: "bg-primary", label: t("legendOpen", { count: counts.open }) },
        ...(counts.notPlanned > 0 ? [{ key: "notPlanned", color: "bg-[#A9B1C6]", label: t("legendNotPlanned", { count: counts.notPlanned }) }] : [])
    ]
    const segments = [
        { key: "built", count: counts.built, color: "bg-[#0D8C7B]" },
        { key: "open", count: counts.open, color: "bg-primary" },
        { key: "notPlanned", count: counts.notPlanned, color: "bg-[#A9B1C6]" }
    ].filter((segment) => segment.count > 0)
    const bigNumber = (chunks: ReactNode) => (
        <span className="font-display text-[clamp(2.25rem,4vw,2.75rem)] font-semibold leading-none tracking-[-0.03em] text-foreground [font-variant-numeric:tabular-nums]">{chunks}</span>
    )
    const everythingBuilt = statusLine(counts) === "builtAll"

    return (
        <div className="page-transition flex min-w-0 flex-1 flex-col gap-7 pb-4 pt-2 sm:gap-10 sm:pt-4">
            <noscript>
                <style>{NO_SCRIPT_STYLE}</style>
            </noscript>

            {/* Intro: text and actions, the status card beside them (below on a narrow screen) */}
            <div className="flex flex-wrap items-center gap-x-14 gap-y-7">
                <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3.5">
                    <h1 className="break-words font-display text-[clamp(2.125rem,4.2vw,2.875rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-foreground [text-wrap:balance]">
                        {t("title")}
                    </h1>
                    <p className="max-w-[34em] text-[17px] leading-[1.55] text-foreground/70 sm:text-lg">{t("lead")}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={(event) => openDialog(event, "")}
                            className={cn("btn-press inline-flex min-h-[52px] shrink-0 items-center gap-2.5 rounded-[14px] bg-primary px-[22px] text-[16.5px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#1D4ED8]", FOCUS)}
                        >
                            <Plus aria-hidden="true" className="h-[19px] w-[19px] shrink-0" strokeWidth={2.2} />
                            {t("submit")}
                        </button>
                        <p className="min-w-0 break-words text-[14.5px] leading-[1.5] text-muted-foreground">
                            {t.rich("orEmail", {
                                email: () => (
                                    <a href={`mailto:${contactEmail}`} className={cn("rounded-sm font-medium underline underline-offset-4", LINK, FOCUS)}>
                                        {contactEmail}
                                    </a>
                                )
                            })}
                        </p>
                    </div>
                </div>

                <div
                    role="group"
                    aria-label={t("statusLabel")}
                    className="flex min-w-0 max-w-[420px] flex-[1_1_320px] flex-col gap-3.5 rounded-[18px] border border-border/60 bg-card px-6 pb-5 pt-[22px]"
                >
                    <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-[15.5px] font-medium leading-[1.4] text-foreground/70">
                        {everythingBuilt
                            ? t.rich("builtAll", { built: counts.built, number: bigNumber })
                            : t.rich("builtOf", {
                                built: counts.built,
                                total: counts.total,
                                number: bigNumber,
                                of: (chunks) => <span className="text-[0.5em] font-medium tracking-[-0.01em] text-muted-foreground">{chunks}</span>
                            })}
                    </p>
                    <div aria-hidden="true" className="flex h-2.5 gap-[3px]">
                        {segments.map((segment) => (
                            <span key={segment.key} className={cn("min-w-[6px] rounded-full", segment.color)} style={{ flex: `${segment.count} 1 0` }} />
                        ))}
                    </div>
                    <p className="flex flex-wrap gap-x-[18px] gap-y-0.5 text-[13.5px] leading-[1.5] text-foreground/70 [font-variant-numeric:tabular-nums]">
                        {legend.map((item) => (
                            <span key={item.key} className="inline-flex items-center gap-1.5">
                                <span aria-hidden="true" className={cn("h-[9px] w-[9px] shrink-0 rounded-full", item.color)} />
                                {item.label}
                            </span>
                        ))}
                    </p>
                </div>
            </div>

            {/* Search: hidden without JavaScript, where it could not filter */}
            <div role="search" className="wishlist-js flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
                <label htmlFor="wishlist-search" className="sr-only">
                    {t("searchLabel")}
                </label>
                <div className="relative min-w-0 max-w-[480px] flex-[1_1_100%] sm:flex-[1_1_300px]">
                    <Search aria-hidden="true" className="pointer-events-none absolute start-[15px] top-4 h-5 w-5 text-muted-foreground" />
                    <input
                        ref={searchRef}
                        id="wishlist-search"
                        type="search"
                        value={query}
                        onChange={(event) => changeQuery(event.target.value)}
                        placeholder={t("searchPlaceholder")}
                        autoComplete="off"
                        className="h-[52px] w-full rounded-[14px] border border-input bg-card ps-[46px] pe-3.5 text-base text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                </div>
                <p aria-live="polite" className="text-[14.5px] font-medium text-foreground/70 sm:ms-auto">
                    {searching ? t("countFiltered", { shown: shownTotal, total: counts.total }) : t("count", { total: counts.total })}
                </p>
            </div>

            {nothingFound && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-border/60 bg-card p-6">
                    <p className="min-w-0 flex-[1_1_260px] text-[16.5px] leading-[1.45] text-foreground/85">
                        <strong className="font-semibold text-foreground">{t("emptyTitle")}</strong> {t("emptyBody")}
                    </p>
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={(event) => openDialog(event, query.trim())}
                        className={cn("btn-press min-h-11 rounded-xl bg-primary px-[18px] text-[15px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#1D4ED8]", FOCUS)}
                    >
                        {t("emptySubmit")}
                    </button>
                    <button
                        type="button"
                        onClick={resetSearch}
                        className={cn("btn-press min-h-11 rounded-xl border border-input bg-card px-4 text-[15px] font-semibold text-foreground transition-colors duration-150 ease-out hover:bg-muted", FOCUS)}
                    >
                        {t("emptyReset")}
                    </button>
                </div>
            )}

            {/* Open: requested and planned wishes; while searching only with a hit */}
            {!nothingFound && (!searching || openShown.length > 0) && (
                <section aria-labelledby="requests-open-title" className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 id="requests-open-title" className={H2}>
                            {t("openTitle")}
                        </h2>
                        <span className={COUNT_PILL}>{openShown.length}</span>
                        <p className={HINT}>{t("openHint")}</p>
                    </div>
                    {openShown.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-[#C9CFDD] px-5 py-[18px] text-[15.5px] leading-[1.5] text-foreground/70">{t("openEmpty")}</p>
                    ) : (
                        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] gap-3">
                            {openShown.map((wish) => (
                                <OpenCard key={wish.id} wish={wish} />
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {/* Built: one disclosure card, closed by default; the areas inside, each closed */}
            {!nothingFound && areasShown.length > 0 && (
                <section aria-labelledby="requests-built-title">
                    <details open={builtIsOpen} onToggle={onBuiltToggle} className="group/built overflow-hidden rounded-[18px] border border-border/60 bg-card">
                        <summary className={cn("flex min-h-[68px] items-center gap-3 py-3 transition-colors duration-150 ease-out hover:bg-muted/50", HEAD_PADDING, SUMMARY_RESET, FOCUS_INSET)}>
                            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5">
                                <h2 id="requests-built-title" className={H2}>
                                    {t("status.built")}
                                </h2>
                                <span className={cn(COUNT_PILL, "bg-[#E3F4F1]", SUCCESS_INK)}>{builtShown}</span>
                                <span className={HINT}>{t("builtHint")}</span>
                            </span>
                            <ChevronDown aria-hidden="true" className="h-[22px] w-[22px] shrink-0 text-foreground/70 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out group-open/built:rotate-180" />
                        </summary>
                        <div className="flex flex-col border-t border-border/40">
                            <div className={cn("wishlist-js flex justify-end", HEAD_PADDING)}>
                                <button
                                    type="button"
                                    onClick={toggleAllAreas}
                                    className={cn("min-h-11 rounded-sm px-1 text-[14.5px] font-semibold underline-offset-4 hover:underline", LINK, FOCUS)}
                                >
                                    {allAreasOpen ? t("collapseAll") : t("expandAll")}
                                </button>
                            </div>
                            {areasShown.map(({ area, shown }, index) => (
                                <AreaBlock
                                    key={area.id}
                                    area={area}
                                    wishes={shown}
                                    first={index === 0}
                                    isOpen={areaIsOpen(area.id)}
                                    onToggle={onAreaToggle(area.id)}
                                    notesOpen={notesOpen}
                                    onNoteToggle={(id) => setNotesOpen((current) => ({ ...current, [id]: !current[id] }))}
                                />
                            ))}
                        </div>
                    </details>
                </section>
            )}

            {/* Not planned: only while a wish has this status */}
            {!nothingFound && notPlannedShown.length > 0 && (
                <section aria-labelledby="requests-not-planned-title" className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 id="requests-not-planned-title" className={H2}>
                            {t("status.notPlanned")}
                        </h2>
                        <span className={COUNT_PILL}>{notPlannedShown.length}</span>
                        <p className={HINT}>{t("notPlannedHint")}</p>
                    </div>
                    <ul className="flex flex-col gap-2.5">
                        {notPlannedShown.map((wish) => (
                            <li key={wish.id} className="flex max-w-[760px] flex-col gap-1.5 rounded-2xl border border-border/60 bg-card px-[18px] py-4">
                                <h3 {...langOf(wish.title)} className="break-words text-[15.5px] font-semibold leading-[1.35] text-foreground">
                                    {wish.title.text}
                                </h3>
                                <p {...langOf(wish.description)} className="break-words text-sm leading-[1.45] text-muted-foreground">
                                    {wish.description.text}
                                </p>
                                {wish.reason && (
                                    <p className="mt-0.5 break-words text-sm leading-[1.45] text-foreground/85">
                                        <strong className="font-semibold">{t("reasonLabel")}</strong> <span {...langOf(wish.reason)}>{wish.reason.text}</span>
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Closing band: a second, quieter "Submit a wish" */}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3.5 rounded-[18px] bg-primary/10 px-[18px] py-5 sm:px-8 sm:py-7">
                <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-0.5">
                    <h2 className={cn(H2, "break-words")}>{t("closingTitle")}</h2>
                    <p className="text-[15.5px] leading-[1.5] text-foreground/85">{t("closingBody")}</p>
                </div>
                <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(event) => openDialog(event, "")}
                    className={cn("wishlist-js btn-press min-h-12 shrink-0 rounded-[14px] border border-primary bg-card px-5 text-base font-semibold transition-colors duration-150 ease-out hover:bg-[#F5F8FF]", LINK, FOCUS)}
                >
                    {t("submit")}
                </button>
            </div>

            <FeedbackDialog
                trigger="none"
                audience="public"
                open={dialog.open}
                onOpenChange={(next) => setDialog((current) => ({ ...current, open: next }))}
                returnFocusRef={returnFocusRef}
                initialType="idea"
                initialMessage={dialog.message}
            />
        </div>
    )
}

// a card in "Open": title with its status pill, the wish, "n requests" from 2
function OpenCard({ wish }: { wish: WishlistWish }) {
    const t = useTranslations("pages.requests")
    const planned = wish.status === "planned"
    return (
        <li className={cn("flex min-w-0 flex-col gap-1.5 rounded-2xl border border-border/60 bg-card px-[18px] pt-4", showsRequestCount(wish) ? "pb-1.5" : "pb-4")}>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <h3 {...langOf(wish.title)} className="min-w-0 flex-[1_1_200px] break-words text-base font-semibold leading-[1.35] text-foreground">
                    {wish.title.text}
                </h3>
                <span
                    className={cn(
                        "shrink-0 rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold leading-[1.5]",
                        planned ? "border-transparent bg-primary/10 text-[#1D4ED8]" : "border-[#C9CFDD] bg-card text-foreground/70"
                    )}
                >
                    {t(`status.${planned ? "planned" : "requested"}`)}
                </span>
            </div>
            <p {...langOf(wish.description)} className="break-words text-[14.5px] leading-[1.5] text-muted-foreground">
                {wish.description.text}
            </p>
            {showsRequestCount(wish) && (
                <div className="mt-auto flex min-h-11 items-center">
                    <span className="ms-auto text-[13.5px] text-muted-foreground [font-variant-numeric:tabular-nums]">{t("requestCount", { count: wish.requests })}</span>
                </div>
            )}
        </li>
    )
}

// an area inside "Built": a native disclosure with its built wishes in a two-column grid
function AreaBlock({
    area,
    wishes,
    first,
    isOpen,
    onToggle,
    notesOpen,
    onNoteToggle
}: {
    area: WishlistArea
    wishes: WishlistWish[]
    first: boolean
    isOpen: boolean
    onToggle: (event: SyntheticEvent<HTMLDetailsElement>) => void
    notesOpen: Record<string, boolean>
    onNoteToggle: (id: string) => void
}) {
    return (
        // the id is the old anchor (/requests#decision); scroll-mt keeps the sticky header off it
        <details id={area.id} open={isOpen} onToggle={onToggle} className={cn("group/area scroll-mt-28", !first && "border-t border-border/40")}>
            <summary className={cn("flex min-h-14 items-start gap-3 py-4 transition-colors duration-150 ease-out hover:bg-muted/50", HEAD_PADDING, SUMMARY_RESET, FOCUS_INSET)}>
                <h3 {...langOf(area.label)} className="min-w-0 break-words font-display text-[17px] font-semibold leading-[1.25] tracking-[-0.015em] text-foreground sm:text-[19px]">
                    {area.label.text}
                </h3>
                <span className={cn(COUNT_PILL, "shrink-0")}>{wishes.length}</span>
                <ChevronDown aria-hidden="true" className="ms-auto mt-0.5 h-5 w-5 shrink-0 text-foreground/70 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out group-open/area:rotate-180" />
            </summary>
            <div className={cn("flex flex-col gap-2.5 pb-3.5", HEAD_PADDING)}>
                {area.note && (
                    <p {...langOf(area.note)} className="max-w-[62em] text-sm leading-[1.5] text-muted-foreground">
                        {area.note.text}
                    </p>
                )}
                <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-x-11 border-t border-border/40">
                    {wishes.map((wish) => (
                        <WishRow key={wish.id} wish={wish} noteOpen={notesOpen[wish.id] === true} onNoteToggle={() => onNoteToggle(wish.id)} />
                    ))}
                </ul>
            </div>
        </details>
    )
}

// a built wish: title, "n requests" from 2, the wish, "Try it", "Details" and the version
function WishRow({ wish, noteOpen, onNoteToggle }: { wish: WishlistWish; noteOpen: boolean; onNoteToggle: () => void }) {
    const t = useTranslations("pages.requests")
    const noteId = `wish-note-${wish.id}`
    return (
        <li className="flex min-w-0 flex-col border-b border-border/40 pt-3">
            <div className="flex items-baseline gap-2.5">
                <h4 {...langOf(wish.title)} className="min-w-0 flex-1 break-words text-[15.5px] font-semibold leading-[1.35] text-foreground">
                    {wish.title.text}
                </h4>
                {showsRequestCount(wish) && (
                    <span className="shrink-0 whitespace-nowrap text-[13px] leading-[1.5] text-muted-foreground [font-variant-numeric:tabular-nums]">{t("requestCount", { count: wish.requests })}</span>
                )}
            </div>
            <p {...langOf(wish.description)} className="mt-0.5 break-words text-sm leading-[1.45] text-muted-foreground">
                {wish.description.text}
            </p>
            <div className="mt-auto flex min-h-11 flex-wrap items-center gap-x-5">
                {wish.tryHref && (
                    <a
                        href={wish.tryHref}
                        aria-label={t("tryLinkFor", { title: wish.title.text })}
                        className={cn("inline-flex min-h-11 items-center gap-[5px] rounded-sm text-[14.5px] font-semibold underline-offset-4 transition-colors duration-150 ease-out hover:underline", LINK, FOCUS)}
                    >
                        {t("tryLink")}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                    </a>
                )}
                {wish.buildNote && (
                    <button
                        type="button"
                        aria-expanded={noteOpen}
                        aria-controls={noteId}
                        aria-label={noteOpen ? t("lessFor", { title: wish.title.text }) : t("detailsFor", { title: wish.title.text })}
                        onClick={onNoteToggle}
                        className={cn("wishlist-js inline-flex min-h-11 items-center gap-1 rounded-sm text-[14.5px] font-medium text-foreground/70 underline-offset-4 hover:text-foreground hover:underline", FOCUS)}
                    >
                        {noteOpen ? t("less") : t("details")}
                        <ChevronDown aria-hidden="true" className={cn("h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out", noteOpen && "rotate-180")} />
                    </button>
                )}
                {wish.builtIn && (
                    <span className={cn("ms-auto inline-flex items-center gap-[5px] font-mono text-[12.5px]", SUCCESS_INK)}>
                        <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
                        <span className="sr-only">{t("builtIn", { version: wish.builtIn })}</span>
                        <span aria-hidden="true">{wish.builtIn}</span>
                    </span>
                )}
            </div>
            {wish.buildNote && (
                <p
                    id={noteId}
                    {...langOf(wish.buildNote)}
                    className={cn("wishlist-note mb-3.5 break-words rounded-[10px] bg-[#F3F5FA] px-3.5 py-2.5 text-sm leading-[1.5] text-foreground/85", !noteOpen && "hidden")}
                >
                    {wish.buildNote.text}
                </p>
            )}
        </li>
    )
}
