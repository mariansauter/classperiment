// The news entries in a further language (v0.22.0). English and German stay
// inline in src/lib/news.ts (one place to write a release's entry); a further
// language adds a module src/content/news/overlays/<locale>.ts with an
// overlay keyed by the entry's id and the field (items by position) plus the
// feed's own texts, registered in ./index.ts. A missing entry, field or item
// shows the English text; an id the list does not have is ignored. These
// files must not import src/lib/news.ts (it imports them; the page chrome in
// src/content/news/<locale>.ts imports news.ts, which is why the overlays
// live in their own folder).

export interface NewsEntryOverlay {
    title?: string
    summary?: string
    items?: ReadonlyArray<string | undefined>
}

export interface NewsFeedTextOverlay {
    title?: string
    subtitle?: string
    fromWishlist?: string
}

export interface NewsOverlay {
    entries?: Record<string, NewsEntryOverlay>
    feed?: NewsFeedTextOverlay
}
