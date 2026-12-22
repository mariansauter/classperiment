// Anchoring (anchoring): the records, the summary and the rehearsal
// reconciler. Four estimation questions; every student compares a given
// number (the anchor, low or high for all four: the condition the server
// assigns) with their guess and then types their own estimate. The order
// of the items is balanced within each anchor group. Material and facts:
// anchoringMaterials.ts; timing and version: taskMetadata.ts.

import { clamp } from "./taskMath"
import {
    ANCHORING_FACTS,
    ANCHORING_ITEM_IDS,
    isAnchorGroup,
    isAnchoringItemOrder,
    type AnchorGroup,
    type AnchoringComparison,
    type AnchoringItemId,
    type AnchoringItemOrder
} from "./anchoringMaterials"

// one record per item
export interface AnchoringRecord {
    kind: "item"
    item: AnchoringItemId
    // 1 to 4, the item's place in the student's order
    position: number
    anchorGroup: AnchorGroup
    anchor: number
    // the comparison answer, null when skipped
    comparison: AnchoringComparison | null
    // the confirmed estimate, null when skipped
    estimate: number | null
    // from the comparison page appearing to its answer or skip
    compareMs: number
    // from the estimate page appearing to the confirmed estimate or skip
    estimateMs: number
    language: "en" | "de"
    materialVersion: string
    timestampIso: string
}

export interface AnchoringSummary {
    anchorGroup: AnchorGroup | null
    itemOrder: AnchoringItemOrder | null
    // the estimates per item (null when skipped or not reached)
    estimateA: number | null
    estimateB: number | null
    estimateC: number | null
    estimateD: number | null
    // the comparison answers per item ("less", "more", "skipped", null when not reached; "equal" in 1.0 runs only)
    comparisonA: string | null
    comparisonB: string | null
    comparisonC: string | null
    comparisonD: string | null
    // the anchors shown (the group's values), for the class CSV
    anchorA: number | null
    anchorB: number | null
    anchorC: number | null
    anchorD: number | null
    // items with a valid estimate, 0 to 4
    validCount: number
    // items whose comparison was skipped, 0 to 4
    skippedComparisons: number
    // items with a record: a record is written when the estimate page ends,
    // and the run is sent after the fourth item, so 4 in every sent run
    openedCount: number
    // time over all items, in ms
    totalMs: number | null
    language: "en" | "de" | null
    materialVersion: string | null
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

function recordOf(records: readonly AnchoringRecord[], item: AnchoringItemId): AnchoringRecord | null {
    return records.find((record) => record && record.kind === "item" && record.item === item) ?? null
}

export function computeAnchoringSummary(records: readonly AnchoringRecord[]): AnchoringSummary {
    const items = ANCHORING_ITEM_IDS.map((item) => recordOf(records, item))
    const opened = items.filter((record): record is AnchoringRecord => record !== null)
    const first = [...opened].sort((a, b) => a.position - b.position)[0] ?? null
    const order = opened.length === 4 ? ([...opened].sort((a, b) => a.position - b.position).map((record) => record.item).join("")) : null
    const estimate = (record: AnchoringRecord | null) => (record && typeof record.estimate === "number" && Number.isFinite(record.estimate) ? record.estimate : null)
    const comparison = (record: AnchoringRecord | null) => (record ? (record.comparison ?? "skipped") : null)
    const anchor = (record: AnchoringRecord | null) => (record ? record.anchor : null)
    const [a, b, c, d] = items
    return {
        anchorGroup: first?.anchorGroup ?? null,
        itemOrder: isAnchoringItemOrder(order) ? order : null,
        estimateA: estimate(a),
        estimateB: estimate(b),
        estimateC: estimate(c),
        estimateD: estimate(d),
        comparisonA: comparison(a),
        comparisonB: comparison(b),
        comparisonC: comparison(c),
        comparisonD: comparison(d),
        anchorA: anchor(a),
        anchorB: anchor(b),
        anchorC: anchor(c),
        anchorD: anchor(d),
        validCount: items.filter((record) => estimate(record) !== null).length,
        skippedComparisons: opened.filter((record) => record.comparison === null).length,
        openedCount: opened.length,
        totalMs: opened.length > 0 ? Math.round(opened.reduce((sum, record) => sum + record.compareMs + record.estimateMs, 0)) : null,
        language: first?.language ?? null,
        materialVersion: first?.materialVersion ?? null,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// Rehearsal: a synthetic student estimates afresh in the assigned anchor
// group (applied to the variant before this runs): around the reference
// value, pulled towards the anchor as the literature finds, with a few
// skips. Whole numbers inside the allowed range.
export function reconcileSimulatedAnchoringSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const anchorGroup: AnchorGroup = isAnchorGroup(variant.anchorGroup) ? variant.anchorGroup : isAnchorGroup(seed.anchorGroup) ? seed.anchorGroup : "low"
    const itemOrder = isAnchoringItemOrder(variant.itemOrder) ? variant.itemOrder : isAnchoringItemOrder(seed.itemOrder) ? seed.itemOrder : "ABDC"
    const out: Record<string, unknown> = { ...variant, anchorGroup, itemOrder }
    let valid = 0
    let skippedComparisons = 0
    for (const item of ANCHORING_ITEM_IDS) {
        const facts = ANCHORING_FACTS[item]
        const anchor = facts.anchors[anchorGroup]
        out[`anchor${item}`] = anchor
        if (random() < 0.06) {
            out[`estimate${item}`] = null
            out[`comparison${item}`] = "skipped"
            skippedComparisons += 1
            continue
        }
        // a log-normal guess around the reference, a third of the way to the anchor
        const centre = Math.exp(Math.log(facts.reference.value) * 0.67 + Math.log(anchor) * 0.33)
        const noise = Math.exp((random() + random() + random() - 1.5) * 0.5)
        const estimate = Math.round(clamp(centre * noise, 1, 999_999_999))
        out[`estimate${item}`] = estimate
        out[`comparison${item}`] = estimate < anchor ? "less" : "more"
        valid += 1
    }
    out.validCount = valid
    out.skippedComparisons = skippedComparisons
    out.openedCount = 4
    out.totalMs = Math.round(60_000 + random() * 90_000)
    out.suspectCount = 0
    out.timeoutRate = 0
    out.timeoutWarning = false
    out.suspectWarning = false
    return out
}
