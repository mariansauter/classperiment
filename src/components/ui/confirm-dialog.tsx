"use client"

// In-app replacement for window.confirm(): accessible alert dialog with
// backdrop, Escape/backdrop dismissal, and initial focus on the safe action.
// Rendered through a portal so no transformed/filtered ancestor can become
// the containing block and clip the fixed overlay.
import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"

import { Button } from "@/components/ui/button"

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel,
    destructive,
    onConfirm,
    onCancel
}: {
    open: boolean
    title: string
    description: string
    confirmLabel: string
    cancelLabel: string
    destructive?: boolean
    onConfirm: () => void
    onCancel: () => void
}) {
    const cancelRef = useRef<HTMLButtonElement>(null)
    const dialogRef = useRef<HTMLDivElement>(null)
    // a11y (WCAG 2.4.3): remember the invoking element so focus returns to it
    // on close instead of falling back to <body>.
    const openerRef = useRef<HTMLElement | null>(null)
    // call sites pass inline onCancel arrows; a ref keeps the trap effect keyed
    // on [open] alone, so poll-driven re-renders never re-run the trap/restore
    const onCancelRef = useRef(onCancel)
    useEffect(() => {
        onCancelRef.current = onCancel
    }, [onCancel])

    useEffect(() => {
        if (!open) return
        openerRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        cancelRef.current?.focus()
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCancelRef.current()
            // a11y (WCAG 2.1.2): contain Tab inside the dialog — the backdrop
            // only blocks pointer events, not sequential focus.
            if (event.key === "Tab") {
                const dialog = dialogRef.current
                if (!dialog) return
                const tabbables = dialog.querySelectorAll<HTMLElement>(
                    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
                if (tabbables.length === 0) return
                const first = tabbables[0]
                const last = tabbables[tabbables.length - 1]
                const active = document.activeElement
                if (event.shiftKey) {
                    if (active === first || !dialog.contains(active)) {
                        event.preventDefault()
                        last.focus()
                    }
                } else if (active === last || !dialog.contains(active)) {
                    event.preventDefault()
                    first.focus()
                }
            }
        }
        document.addEventListener("keydown", onKeyDown)
        return () => {
            document.removeEventListener("keydown", onKeyDown)
            openerRef.current?.focus()
            openerRef.current = null
        }
    }, [open])

    if (!open || typeof document === "undefined") return null

    return createPortal(
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/25 p-4 backdrop-blur-sm"
            onClick={onCancel}
        >
            <div
                ref={dialogRef}
                role="alertdialog"
                aria-modal="true"
                aria-label={title}
                className="w-full max-w-md rounded-[24px] border border-border/80 bg-card p-6 shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)]"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 className="font-sans text-lg font-semibold tracking-tight text-foreground">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                <div className="mt-6 flex justify-end gap-3">
                    <Button ref={cancelRef} variant="outline" onClick={onCancel}>
                        {cancelLabel}
                    </Button>
                    <Button variant={destructive ? "destructive" : "default"} onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>,
        document.body
    )
}
