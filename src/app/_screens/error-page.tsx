import type { ReactNode } from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// v0.26 (LANG-9): the plain page for an address that leads nowhere and for an
// error, in the page's language (common.errorPages): a heading, one sentence
// and a link to the start page; the error page puts its retry button first.
// No hooks, so the server not-found pages and the client error page share it.
export function ErrorPageContent({ title, text, homeHref, homeLabel, children }: {
    title: string
    text: string
    homeHref: string
    homeLabel: string
    // further actions before the link home (the error page's retry button)
    children?: ReactNode
}) {
    return (
        <div className="flex w-full flex-1 items-center justify-center py-10">
            <div className="w-full max-w-xl space-y-4 text-center">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h1>
                <p className="text-base leading-relaxed text-foreground/75">{text}</p>
                <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                    {children}
                    <a href={homeHref} className={cn(buttonVariants({ variant: children ? "outline" : "default", size: "lg" }), "no-underline")}>
                        {homeLabel}
                    </a>
                </div>
            </div>
        </div>
    )
}
