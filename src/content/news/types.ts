// The texts of the news page around its entries (the entries are in
// src/lib/news.ts), one module per language (en.ts, de.ts; v0.22.0, moved
// verbatim out of the page component).

export type NewsContent = {
    eyebrow: string
    title: string
    subtitle: string
    update: {
        eyebrow: string
        title: string
        body: string
        mailLabel: string
        feedLabel: string
        howNote: string
        privacyNote: string
    }
    entriesTitle: string
    fromWishlist: string
    tryLabel: string
}
