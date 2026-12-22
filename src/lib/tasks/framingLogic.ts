// Risky-choice framing (framing): the records, the summary and the
// rehearsal reconciler. One decision per student between a safe and a
// risky programme, in the gain or the loss wording (the condition the
// server assigns), with the two programmes in one of two orders (balanced
// within each wording). Material: framingMaterials.ts; timing and version:
// taskMetadata.ts (FRAMING_TIMING).

import { clamp } from "./taskMath"
import type { FramingFrame, FramingOption, FramingOptionOrder } from "./framingMaterials"

export type FramingChoice = "safe" | "risky" | "skipped"

// the one record of a run
export interface FramingRecord {
    kind: "decision"
    frame: FramingFrame
    optionOrder: FramingOptionOrder
    // the programme chosen by position (A first, B second), null when skipped
    choice: "A" | "B" | null
    // the programme's content, null when skipped
    content: FramingOption | null
    skipped: boolean
    // from the page appearing to the confirmed choice or the skip
    rtMs: number
    language: "en" | "de"
    materialVersion: string
    timestampIso: string
}

export interface FramingSummary {
    frame: FramingFrame | null
    optionOrder: FramingOptionOrder | null
    choice: FramingChoice | null
    // 100 when the risky programme was chosen, 0 for the safe one, null
    // when skipped: the class share per wording (Wilson interval)
    riskyPct: number | null
    safePct: number | null
    // 100 when the decision was skipped, else 0
    skippedPct: number
    decisionMs: number | null
    language: "en" | "de" | null
    materialVersion: string | null
    // the quality fields every summary carries; a self-paced decision has
    // no suspect or timed-out responses
    suspectCount: number
    timeoutRate: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

export function isFramingFrame(value: unknown): value is FramingFrame {
    return value === "gain" || value === "loss"
}

export function isFramingOptionOrder(value: unknown): value is FramingOptionOrder {
    return value === "SR" || value === "RS"
}

// the content shown at a position: in "SR" the safe programme comes first
export function contentAt(position: "A" | "B", optionOrder: FramingOptionOrder): FramingOption {
    return (position === "A") === (optionOrder === "SR") ? "safe" : "risky"
}

export function computeFramingSummary(records: readonly FramingRecord[]): FramingSummary {
    const decision = records.find((record) => record && record.kind === "decision") ?? null
    const choice: FramingChoice | null = decision ? (decision.skipped || decision.content === null ? "skipped" : decision.content) : null
    return {
        frame: decision?.frame ?? null,
        optionOrder: decision?.optionOrder ?? null,
        choice,
        riskyPct: choice === "risky" ? 100 : choice === "safe" ? 0 : null,
        safePct: choice === "safe" ? 100 : choice === "risky" ? 0 : null,
        skippedPct: choice === "skipped" ? 100 : 0,
        decisionMs: decision ? Math.round(decision.rtMs) : null,
        language: decision?.language ?? null,
        materialVersion: decision?.materialVersion ?? null,
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}

// Rehearsal: a synthetic student decides afresh in the wording the session
// assigned them (applied to the variant before this runs): the risky
// programme is chosen more often in the loss wording, as the literature
// finds, and a few skip. The jittered 0/100 fields are set from the choice.
export function reconcileSimulatedFramingSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const frame = isFramingFrame(variant.frame) ? variant.frame : isFramingFrame(seed.frame) ? seed.frame : "gain"
    const optionOrder = isFramingOptionOrder(variant.optionOrder) ? variant.optionOrder : isFramingOptionOrder(seed.optionOrder) ? seed.optionOrder : "SR"
    const draw = random()
    const choice: FramingChoice = draw < 0.04 ? "skipped" : random() < (frame === "loss" ? 0.62 : 0.3) ? "risky" : "safe"
    const seedMs = typeof seed.decisionMs === "number" && Number.isFinite(seed.decisionMs) ? seed.decisionMs : 12000
    return {
        ...variant,
        frame,
        optionOrder,
        choice,
        riskyPct: choice === "risky" ? 100 : choice === "safe" ? 0 : null,
        safePct: choice === "safe" ? 100 : choice === "risky" ? 0 : null,
        skippedPct: choice === "skipped" ? 100 : 0,
        decisionMs: choice === "skipped" ? null : Math.round(clamp(seedMs * (0.6 + random() * 0.8), 2000, 90000)),
        suspectCount: 0,
        timeoutRate: 0,
        timeoutWarning: false,
        suspectWarning: false
    }
}
