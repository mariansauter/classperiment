"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Link as LinkIcon } from "lucide-react"

// The "Copy link" button of the support page (card "Spread the word"), the
// page's only client component. It copies the address it is given; the label
// switches to the done or the failed text for 1.8 s (the timing of the
// dashboard's copyText in session-page.tsx) and a polite live region
// announces the result. No clipboard (an old browser, a page without a secure
// context, a refused permission) counts as failed. Nothing is sent anywhere.

const HOLD_MS = 1800

type CopyState = "idle" | "done" | "failed"

export function CopyLinkButton({ url, labels }: { url: string; labels: { action: string; done: string; failed: string } }) {
    const [state, setState] = useState<CopyState>("idle")
    const timer = useRef<number | null>(null)

    useEffect(
        () => () => {
            if (timer.current !== null) window.clearTimeout(timer.current)
        },
        []
    )

    async function copy() {
        let next: CopyState = "failed"
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url)
                next = "done"
            }
        } catch {
            next = "failed"
        }
        setState(next)
        if (timer.current !== null) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => {
            timer.current = null
            setState("idle")
        }, HOLD_MS)
    }

    const label = state === "done" ? labels.done : state === "failed" ? labels.failed : labels.action

    return (
        <>
            <button
                type="button"
                onClick={copy}
                data-copy-state={state}
                className="btn-press mt-1 inline-flex min-h-11 max-w-full items-center gap-2 self-start rounded-xl border border-input bg-card px-4 py-2 text-left rtl:text-right text-[15.5px] font-semibold leading-snug text-foreground ring-offset-background transition-colors duration-150 ease-out hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                {state === "done" ? <Check aria-hidden="true" className="h-[18px] w-[18px] shrink-0" /> : <LinkIcon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />}
                <span className="min-w-0">{label}</span>
            </button>
            <span aria-live="polite" className="sr-only">
                {state === "idle" ? "" : label}
            </span>
        </>
    )
}
