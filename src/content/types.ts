// The pages whose texts live in code, one module per page and language
// (src/content/<page>/<locale>.ts), looked up through getPageContent()
// in ./index.ts. en and de are required; a further language is optional and
// falls back as index.ts describes.

export type PageId = "privacy" | "impressum" | "accessibility" | "support" | "news"

export const PAGE_IDS: readonly PageId[] = ["privacy", "impressum", "accessibility", "support", "news"]

// Legal texts (DECISIONS-B7 §10): never machine-translated and never in the
// translation export. A language other than en and de is used only when
// its module names who reviewed it; until then the page shows the English
// text (German on /de) with a notice that only these two versions exist
// and the German one is binding.
export type LegalPageId = "privacy" | "impressum" | "accessibility"

export const LEGAL_PAGES: readonly LegalPageId[] = ["privacy", "impressum", "accessibility"]

export function isLegalPage(page: string): page is LegalPageId {
    return (LEGAL_PAGES as readonly string[]).includes(page)
}

// who reviewed a translated legal page, and when (YYYY-MM-DD)
export interface ContentReview {
    reviewedBy: string
    reviewedOn: string
}

// what a locale module exports: `content`, and for a translated legal page
// also `review`
export interface PageModule<T> {
    content: T
    review?: ContentReview
}
