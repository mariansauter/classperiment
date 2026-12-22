import Script from "next/script"

import { BEFORE_SEND_SCRIPT } from "@/lib/analyticsBeforeSend"

// BEFORE_SEND_SCRIPT runs before the tracker: a plain server-rendered
// <script> executes while the HTML parses, whereas the tracker is injected
// afterInteractive. It takes live session codes out of tracked page URLs,
// referrers and titles (lib/analyticsBeforeSend.ts).

// Self-hosted, cookieless Umami analytics. Renders nothing unless BOTH env
// vars are set at build time (absent = analytics off). Page views are tracked
// by the script itself on route change; custom events go through
// lib/analytics.ts and fire only at phase boundaries, never during trials.
export function UmamiScript() {
    const src = process.env.NEXT_PUBLIC_UMAMI_SRC
    const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
    if (!src || !websiteId) return null

    return (
        <>
            <script id="umami-before-send" dangerouslySetInnerHTML={{ __html: BEFORE_SEND_SCRIPT }} />
            <Script
                src={src}
                strategy="afterInteractive"
                defer
                data-website-id={websiteId}
                data-do-not-track="true"
                data-exclude-hash="true"
                data-before-send="classperimentBeforeSend"
                data-domains="classperiment.com"
            />
        </>
    )
}
