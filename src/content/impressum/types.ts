// The texts of the legal notice, one module per language (en.ts, de.ts; v0.22.0, moved
// verbatim out of the page component).
// Legal text, never machine-translated: a further language needs a reviewed translation and
// `review` (see ../types.ts); without one the page shows the English text with a notice.

export type ImpressumSection = {
    title: string
    paragraphs?: string[]
    bullets?: string[]
}

export type ImpressumContent = {
    eyebrow: string
    title: string
    subtitle: string
    updatedLabel: string
    updatedValue: string
    providerLabel: string
    // provider identity mirrors the controller block of the privacy policy —
    // keep both pages in sync when the contact details change
    providerLines: string[]
    contactLabel: string
    contactLines: string[]
    sections: ImpressumSection[]
}
