// The texts of the accessibility statement, one module per language (en.ts, de.ts; v0.22.0, moved
// verbatim out of the page component).
// Legal text, never machine-translated: a further language needs a reviewed translation and
// `review` (see ../types.ts); without one the page shows the English text with a notice.

export type AccessibilitySection = {
    title: string
    paragraphs?: string[]
    bullets?: string[]
}

export type AccessibilityContent = {
    eyebrow: string
    title: string
    subtitle: string
    updatedLabel: string
    updatedValue: string
    methodLabel: string
    methodLines: string[]
    contactLabel: string
    // feedback contact mirrors the provider block of the legal notice —
    // keep both pages in sync when the contact details change
    contactLines: string[]
    sections: AccessibilitySection[]
}
