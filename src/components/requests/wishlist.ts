// The wishlist's data shapes and the rules of the page (/requests, v0.29)
// that need no browser: the order of "Open", the search, "n requests" from 2
// and the line of the status card. Kept apart from the client component so
// tests/requestsWishlist.test.ts can check them directly.
import type { FeatureRequestStatus } from "../../lib/featureRequests"

export interface WishlistText {
    text: string
    // only when the text falls back to another language than the page's
    lang?: string
}

export interface WishlistWish {
    id: string
    status: FeatureRequestStatus
    title: WishlistText
    description: WishlistText
    buildNote?: WishlistText
    reason?: WishlistText
    requests: number
    builtIn?: string
    tryHref?: string
}

export interface WishlistArea {
    id: string
    label: WishlistText
    note?: WishlistText
    // the built wishes of the area, in the list's order
    wishes: WishlistWish[]
}

export interface WishlistCounts {
    total: number
    built: number
    // requested and planned
    open: number
    notPlanned: number
}

// "Open": planned first, then requested; inside each by requests (most
// first), then in the order of the list
const OPEN_ORDER: Partial<Record<FeatureRequestStatus, number>> = { planned: 0, requested: 1 }

export function orderOpenWishes<T extends { status: FeatureRequestStatus; requests: number }>(entries: readonly T[]): T[] {
    return entries
        .map((entry, index) => ({ entry, index }))
        .filter(({ entry }) => OPEN_ORDER[entry.status] !== undefined)
        .sort((a, b) => (OPEN_ORDER[a.entry.status] ?? 0) - (OPEN_ORDER[b.entry.status] ?? 0) || b.entry.requests - a.entry.requests || a.index - b.index)
        .map(({ entry }) => entry)
}

// decision 3: "n requests" only from 2
export function showsRequestCount(wish: Pick<WishlistWish, "requests">): boolean {
    return wish.requests >= 2
}

// decision 7: "59 wishes built" while everything is built, else "59 of 61 wishes built"
export function statusLine(counts: WishlistCounts): "builtAll" | "builtOf" {
    return counts.open + counts.notPlanned === 0 ? "builtAll" : "builtOf"
}

// the search looks at the title, the wish and the build note, without case
export function matchesWish(wish: WishlistWish, needle: string): boolean {
    if (!needle) return true
    return [wish.title, wish.description, wish.buildNote].some((text) => text !== undefined && text.text.toLocaleLowerCase().includes(needle))
}

export interface WishlistFilter {
    needle: string
    searching: boolean
    open: WishlistWish[]
    // only the areas with a hit, each with its hits
    areas: { area: WishlistArea; shown: WishlistWish[] }[]
    built: number
    notPlanned: WishlistWish[]
    total: number
    // a search without a single hit: the empty state replaces the sections
    nothingFound: boolean
}

export function filterWishlist(open: readonly WishlistWish[], areas: readonly WishlistArea[], notPlanned: readonly WishlistWish[], query: string): WishlistFilter {
    const needle = query.trim().toLocaleLowerCase()
    const searching = needle.length > 0
    const openShown = open.filter((wish) => matchesWish(wish, needle))
    const areasShown = areas
        .map((area) => ({ area, shown: area.wishes.filter((wish) => matchesWish(wish, needle)) }))
        .filter(({ shown }) => shown.length > 0)
    const built = areasShown.reduce((sum, { shown }) => sum + shown.length, 0)
    const notPlannedShown = notPlanned.filter((wish) => matchesWish(wish, needle))
    const total = openShown.length + built + notPlannedShown.length
    return { needle, searching, open: openShown, areas: areasShown, built, notPlanned: notPlannedShown, total, nothingFound: searching && total === 0 }
}
