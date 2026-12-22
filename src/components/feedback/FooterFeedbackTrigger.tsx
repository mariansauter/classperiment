"use client"

import { usePathname } from "@/lib/i18nNavigation"

import { FeedbackDialog } from "./FeedbackDialog"

// The footer is shared by every route, but the feedback trigger must never sit
// on a screen where a measurement is running or about to start (task, consent,
// instructions, playground task). The result page and the dashboard mount
// their own triggers. usePathname() from i18nNavigation is locale-stripped.
const HIDDEN_ROUTES = /^\/(task|consent|instructions|try\/[^/]+)\/?$/

// also used by the header menu
export function isFeedbackHiddenRoute(pathname: string): boolean {
    return HIDDEN_ROUTES.test(pathname)
}

export function FooterFeedbackTrigger() {
    const pathname = usePathname()
    if (isFeedbackHiddenRoute(pathname)) return null
    return (
        <>
            <span aria-hidden="true" className="text-xs text-border">·</span>
            <FeedbackDialog trigger="link" audience="public" />
        </>
    )
}
