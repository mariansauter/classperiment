// The texts of the privacy policy, one module per language (en.ts, de.ts; v0.22.0, moved
// verbatim out of the page component).
// Legal text, never machine-translated: a further language needs a reviewed translation and
// `review` (see ../types.ts); without one the page shows the English text with a notice.

export type PrivacySection = {
    title: string
    paragraphs?: string[]
    bullets?: string[]
}

export type PrivacyContent = {
    eyebrow: string
    title: string
    subtitle: string
    updatedLabel: string
    updatedValue: string
    controllerLabel: string
    controllerLines: string[]
    hostingLabel: string
    hostingValue: string
    rightsContactLabel: string
    rightsContactValue: string
    sections: PrivacySection[]
}
