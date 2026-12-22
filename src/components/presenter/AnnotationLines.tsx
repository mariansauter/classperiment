"use client"

// The sentences a task computes for a snapshot (v0.16.5,
// PresenterAnnotation): under the hero on the dashboard, in each device
// group, and on the projector. A key the catalogue does not have shows
// nothing. caution: the amber look of the small-group lines.

import { useLocale, useTranslations } from "next-intl"

import { localisePresenterParam, type PresenterAnnotation } from "@/lib/tasks/instructorPresenter"
import { cn } from "@/lib/utils"

// locale (v0.21.0): the page's language; a parameter that is a number with
// decimals or a sign ("4.2", "-16", -3) is shown in its notation ("4,2" in
// German) with a real minus sign (localisePresenterParam); counts stay
// numbers for the sentence's plural
export function annotationText(translate: ReturnType<typeof useTranslations>, annotation: PresenterAnnotation, locale?: string): string | null {
    try {
        if (typeof translate.has === "function" && !translate.has(annotation.key as never)) return null
        const params = Object.fromEntries(Object.entries(annotation.params ?? {}).map(([name, value]) => [name, localisePresenterParam(value, locale)]))
        return translate(annotation.key as never, params as never)
    } catch {
        return null
    }
}

export function AnnotationLines({ annotations, variant = "dashboard", className }: {
    annotations: PresenterAnnotation[] | undefined
    // projector: light text on the dark room view
    variant?: "dashboard" | "projector"
    className?: string
}) {
    const translate = useTranslations()
    const locale = useLocale()
    const lines = (annotations ?? []).flatMap((annotation) => {
        const text = annotationText(translate, annotation, locale)
        return text ? [{ annotation, text }] : []
    })
    if (lines.length === 0) return null
    return (
        <div className={cn("space-y-1", className)} data-presenter-annotations="">
            {lines.map(({ annotation, text }) => (
                <p
                    key={annotation.id}
                    data-presenter-annotation={annotation.id}
                    className={variant === "projector"
                        ? cn("font-semibold", annotation.tone === "caution" ? "text-amber-200" : "text-indigo-50")
                        : cn("text-sm font-medium", annotation.tone === "caution" ? "text-amber-900" : "text-foreground/80")}
                >
                    {text}
                </p>
            ))}
        </div>
    )
}
