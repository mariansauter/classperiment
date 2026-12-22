"use client"

import { Mail, Rss } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { ANALYTICS_EVENTS, track } from "@/lib/analytics"
import { cn } from "@/lib/utils"

// The two links of the news page's "Semester update" block: the mailto that
// requests the update (the subject is filled in) and the Atom feed. Both count
// one payload-free analytics event, so the page's conversion can be read off
// Umami. Plain anchors: the mailto opens the mail program, the feed is a file.
export function NewsActions({
    mailHref,
    mailLabel,
    feedHref,
    feedLabel
}: {
    mailHref: string
    mailLabel: string
    feedHref: string
    feedLabel: string
}) {
    return (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
                href={mailHref}
                className={cn(buttonVariants({ size: "lg" }), "w-full no-underline sm:w-auto")}
                data-news-action="mail"
                onClick={() => track(ANALYTICS_EVENTS.newsUpdateMail)}
            >
                <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                {mailLabel}
            </a>
            <a
                href={feedHref}
                type="application/atom+xml"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full no-underline sm:w-auto")}
                data-news-action="feed"
                onClick={() => track(ANALYTICS_EVENTS.newsFeedOpen)}
            >
                <Rss className="mr-2 h-4 w-4" aria-hidden="true" />
                {feedLabel}
            </a>
        </div>
    )
}
