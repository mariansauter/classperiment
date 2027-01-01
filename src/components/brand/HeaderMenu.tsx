"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { Clapperboard, GraduationCap, Heart, Lightbulb, Menu, MessageSquare, Newspaper, Trophy, X } from "lucide-react"

import { FeedbackDialog } from "@/components/feedback/FeedbackDialog"
import { isFeedbackHiddenRoute } from "@/components/feedback/FooterFeedbackTrigger"
import { Link, usePathname } from "@/lib/i18nNavigation"
import { isTaskFocusActive } from "@/lib/taskFocus"
import { cn } from "@/lib/utils"

// Menu button in front of the logo: opens a small list of the pages that were
// only linked in the footer (for instructors, tutorials, feature requests, news,
// rankings) and the feedback form. Disclosure pattern (a button with aria-expanded and
// aria-controls over a plain list of links), not an ARIA menu: Tab moves
// through the links, Escape and a click outside close it, and choosing an
// entry or leaving the page closes it too.
export function HeaderMenu() {
    const t = useTranslations("common")
    const pathname = usePathname() ?? "/"
    const panelId = useId()
    // the page the list was opened on: a new page closes it without an effect
    // (links navigate on the client, so the component stays mounted)
    const [openOn, setOpenOn] = useState<string | null>(null)
    const open = openOn === pathname
    const setOpen = useCallback((next: boolean) => setOpenOn(next ? pathname : null), [pathname])
    const [feedbackOpen, setFeedbackOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)

    const close = useCallback((returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) buttonRef.current?.focus()
    }, [setOpen])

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

    const links = [
        { href: "/teach", label: t("footerTeachLink"), icon: GraduationCap },
        { href: "/tutorials", label: t("footerTutorialsLink"), icon: Clapperboard },
        { href: "/requests", label: t("footerRequestsLink"), icon: Lightbulb },
        { href: "/news", label: t("footerNewsLink"), icon: Newspaper },
        { href: "/rankings", label: t("footerRankingsLink"), icon: Trophy },
        // v1.0.1: the support page, with the footer link's words
        { href: "/support", label: t("footerSupportLink"), icon: Heart }
    ]
    // like the footer: no feedback form on a screen where a measurement runs
    const showFeedback = !isFeedbackHiddenRoute(pathname)

    return (
        <div
            ref={containerRef}
            className="relative"
            // Tab past the last entry (or Shift+Tab before the button) closes the
            // list. A blur without a new target (Safari does not focus a clicked
            // link or button) is left to the outside-click handler, so a click on
            // an entry still lands.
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
                aria-label={t("menu.button")}
                title={t("menu.button")}
                onClick={(event) => {
                    // during a task Space and Enter are responses: a keyboard
                    // activation (detail 0) must not toggle the list
                    if (event.detail === 0 && isTaskFocusActive()) return
                    setOpen(!open)
                }}
                className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11",
                    open && "bg-primary/[0.08] text-foreground"
                )}
            >
                {open
                    ? <X className="h-5 w-5" aria-hidden="true" />
                    : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>

            <nav
                id={panelId}
                aria-label={t("menu.label")}
                hidden={!open}
                className="absolute start-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-border/80 bg-card p-1.5 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.35)]"
            >
                <ul className="space-y-0.5">
                    {links.map(({ href, label, icon: Icon }) => {
                        const isActive = pathname === href || pathname.startsWith(`${href}/`)
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={isActive ? "page" : undefined}
                                    onClick={() => setOpen(false)}
                                    className={cn(
                                        "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        isActive && "bg-primary/[0.08] text-foreground"
                                    )}
                                >
                                    <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                    {label}
                                </Link>
                            </li>
                        )
                    })}
                    {showFeedback && (
                        <li className="mt-1 border-t border-border/70 pt-1">
                            <button
                                type="button"
                                aria-haspopup="dialog"
                                onClick={() => {
                                    setOpen(false)
                                    setFeedbackOpen(true)
                                }}
                                className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left rtl:text-right text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <MessageSquare className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                {t("menu.feedback")}
                            </button>
                        </li>
                    )}
                </ul>
            </nav>

            {/* mounted outside the list, which closes when the form opens; focus
                returns to the menu button when the form closes */}
            <FeedbackDialog
                trigger="none"
                audience="public"
                open={feedbackOpen}
                onOpenChange={setFeedbackOpen}
                returnFocusRef={buttonRef}
            />
        </div>
    )
}
