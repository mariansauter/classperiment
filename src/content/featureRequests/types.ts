// The wishlist's texts in a further language (v0.22.0). English and German
// stay inline in src/lib/featureRequests.ts (one place to edit when a wish
// arrives or is built); a further language adds a module
// src/content/featureRequests/<locale>.ts with an overlay keyed by the
// entry's (or the area's) id and the field, registered in ./index.ts. A
// missing id or field shows the English text; an id the list no longer has
// is ignored (node scripts/i18n/contentReport.cjs lists both).

export interface FeatureRequestEntryOverlay {
    title?: string
    description?: string
    buildNote?: string
    reason?: string
}

export interface FeatureRequestAreaOverlay {
    label?: string
    note?: string
}

export interface FeatureRequestOverlay {
    areas?: Record<string, FeatureRequestAreaOverlay>
    entries?: Record<string, FeatureRequestEntryOverlay>
}
