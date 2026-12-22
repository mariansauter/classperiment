"use client"

import { useTranslations } from "next-intl"

import { Link, usePathname } from "@/lib/i18nNavigation"
import { cn } from "@/lib/utils"

export function HeaderNav({ className }: { className?: string }) {
    const t = useTranslations("common.nav")
    const pathname = usePathname()
    const currentPath = pathname ?? "/"
    // v0.36.3 (interviews with lecturers, 2026-12): the entries say what they
    // are: "Tasks" instead of "Try", "Create session" instead of "Create".
    // Under 400 px the third entry shows its short form: at 360 px the long
    // German and French words pushed the language switcher into a third row.
    const links: Array<{ href: string; label: string; shortLabel?: string }> = [
        { href: "/", label: t("student") },
        { href: "/try", label: t("try") },
        { href: "/instructor", label: t("instructor"), shortLabel: t("instructorShort") }
    ]

    return (
        <nav className={cn("flex items-center gap-1 rounded-full border border-border/80 bg-card p-1 shadow-sm", className)}>
            {links.map((link) => {
                // "Join" is current on the landing page and in the student flow
                // only: on /teach, /rankings or the legal pages no entry is
                const isActive = link.href === "/"
                    ? currentPath === "/" || /^\/(consent|instructions|task|result)(\/|$)/.test(currentPath)
                    : currentPath.startsWith(link.href)

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                            // compact on phones: nav + locale switcher must fit 360 px without
                            // widening the layout viewport (which zooms the whole page out);
                            // between sm and lg slightly tighter so the header with the menu
                            // button stays on one row on tablets
                            "rounded-full px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:px-3 sm:text-sm lg:px-4",
                            isActive && "bg-primary/[0.08] text-foreground"
                        )}
                    >
                        {link.shortLabel ? (
                            <>
                                {/* the name stays the long form for screen readers */}
                                <span aria-hidden="true" className="min-[400px]:hidden" data-nav-short="">{link.shortLabel}</span>
                                <span className="sr-only min-[400px]:not-sr-only" data-nav-long="">{link.label}</span>
                            </>
                        ) : link.label}
                    </Link>
                )
            })}
        </nav>
    )
}
