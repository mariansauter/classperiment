// Delay discounting ("money now or later"): the adjusting delay and the
// scoring (pure, unit-tested; the runner is delay_discounting.tsx).
//
// Paradigm: the 5-trial adjusting delay task of Koffarnus & Bickel (2014,
// Experimental and Clinical Psychopharmacology 22, 222-228). A student chooses
// five times between a smaller amount now and a larger amount after a delay.
// The first delay is three weeks; after a choice of the later amount the
// delay grows, after a choice of the immediate amount it shrinks, in steps
// of 8, 4, 2 and 1 positions on a fixed list of 31 delays. The last choice
// brackets the delay at which both amounts are worth the same to the
// student (the equivalence delay, ED50) between two neighbouring list
// entries; the geometric mean of the two is the point estimate, and under the
// hyperbolic model V = A / (1 + kD) the discount rate is k = 1 / ED50.
//
// Amounts, delays and steps are fixed in this version. The amounts are
// hypothetical euros; the published task used dollars.

import { clamp, medianOrNull, roundOrNull } from "./taskMath"

export const DD_IMMEDIATE_AMOUNT = 500
export const DD_DELAYED_AMOUNT = 1000
export const DD_DECISIONS = 5
// the first delay offered (1-based position in DD_DELAY_STAGES: three weeks)
export const DD_START_STAGE = 16
// how far the delay moves after decisions 1 to 4; the fifth decision ends the run
export const DD_STEPS = [8, 4, 2, 1] as const
// the 32 possible outcomes: below the shortest delay, between two
// neighbouring delays (30), above the longest delay
export const DD_RESULT_STAGES = 32

export type DelayUnit = "hour" | "day" | "week" | "month" | "year"
export type DelayChoice = "now" | "later"

export interface DelayStage {
    count: number
    unit: DelayUnit
    // the delay in days (the unit of the discount rate)
    days: number
}

const HOUR_DAYS = 1 / 24
const WEEK_DAYS = 7
const MONTH_DAYS = 365.25 / 12
const YEAR_DAYS = 365.25

const DAYS_PER_UNIT: Record<DelayUnit, number> = {
    hour: HOUR_DAYS,
    day: 1,
    week: WEEK_DAYS,
    month: MONTH_DAYS,
    year: YEAR_DAYS
}

const stage = (count: number, unit: DelayUnit): DelayStage => ({ count, unit, days: count * DAYS_PER_UNIT[unit] })

// The 31 delays of the published task, shortest first (1-based positions in
// the functions below). Table 1 of Koffarnus & Bickel (2014) lists the
// outcome values that follow from them.
export const DD_DELAY_STAGES: readonly DelayStage[] = [
    stage(1, "hour"), stage(2, "hour"), stage(3, "hour"), stage(4, "hour"), stage(6, "hour"), stage(9, "hour"), stage(12, "hour"),
    stage(1, "day"), stage(1.5, "day"), stage(2, "day"), stage(3, "day"), stage(4, "day"),
    stage(1, "week"), stage(1.5, "week"), stage(2, "week"), stage(3, "week"),
    stage(1, "month"), stage(2, "month"), stage(3, "month"), stage(4, "month"), stage(6, "month"), stage(8, "month"),
    stage(1, "year"), stage(2, "year"), stage(3, "year"), stage(4, "year"), stage(5, "year"), stage(8, "year"), stage(12, "year"), stage(18, "year"), stage(25, "year")
]

export function getDelayStage(position: number): DelayStage {
    return DD_DELAY_STAGES[clamp(Math.round(position), 1, DD_DELAY_STAGES.length) - 1]
}

// The delay of the next decision. decisionIndex counts the decision just made
// (0-based); after the fifth decision the delay stays where it is.
export function nextDelayStage(position: number, choice: DelayChoice, decisionIndex: number): number {
    const step = DD_STEPS[decisionIndex] ?? 0
    const moved = choice === "later" ? position + step : position - step
    return clamp(moved, 1, DD_DELAY_STAGES.length)
}

// The outcome (1 to 32) after the last decision at delay position `lastStage`:
// a choice of the immediate amount puts the equivalence delay below that
// delay, a choice of the later amount above it. Outcome r lies between the
// delays r-1 and r; outcome 1 is below the first delay, outcome 32 above the last.
export function resolveResultStage(lastStage: number, lastChoice: DelayChoice): number {
    return clamp(lastChoice === "later" ? lastStage + 1 : lastStage, 1, DD_RESULT_STAGES)
}

export interface ResultBounds {
    lower: DelayStage | null
    upper: DelayStage | null
}

export function getResultBounds(resultStage: number): ResultBounds {
    const r = clamp(Math.round(resultStage), 1, DD_RESULT_STAGES)
    return {
        lower: r >= 2 ? DD_DELAY_STAGES[r - 2] : null,
        upper: r <= DD_DELAY_STAGES.length ? DD_DELAY_STAGES[r - 1] : null
    }
}

// ED50 in days: the geometric mean of the two bounding delays; at the ends of
// the scale the first or the last delay itself (the measurement limit)
export function getResultEd50Days(resultStage: number): number {
    const { lower, upper } = getResultBounds(resultStage)
    if (lower && upper) return Math.sqrt(lower.days * upper.days)
    return (lower ?? upper)!.days
}

export function kFromEd50(ed50Days: number): number {
    return 1 / ed50Days
}

// A class mean of outcomes is a fractional stage: its ED50 follows the
// outcomes' own (roughly geometric) spacing, so the value is interpolated on
// the log scale between the two neighbouring outcomes.
export function interpolateEd50Days(stageValue: number): number {
    const value = clamp(stageValue, 1, DD_RESULT_STAGES)
    const low = Math.floor(value)
    const high = Math.ceil(value)
    if (low === high) return getResultEd50Days(low)
    const weight = value - low
    return Math.exp((1 - weight) * Math.log(getResultEd50Days(low)) + weight * Math.log(getResultEd50Days(high)))
}

export interface DelayDescription {
    count: number
    unit: DelayUnit
}

function roundCount(value: number): number {
    return value < 10 ? Math.round(value * 10) / 10 : Math.round(value)
}

// A readable unit for any delay: hours below a day, days below two weeks,
// weeks below two months, months below two years, years beyond
export function describeDelay(days: number): DelayDescription {
    if (!Number.isFinite(days) || days <= 0) return { count: 0, unit: "hour" }
    if (days < 1) return { count: roundCount(days / HOUR_DAYS), unit: "hour" }
    if (days < 2 * WEEK_DAYS) return { count: roundCount(days), unit: "day" }
    if (days < 2 * MONTH_DAYS) return { count: roundCount(days / WEEK_DAYS), unit: "week" }
    if (days < 2 * YEAR_DAYS) return { count: roundCount(days / MONTH_DAYS), unit: "month" }
    return { count: roundCount(days / YEAR_DAYS), unit: "year" }
}

// "1½" for the half steps of the delay list, otherwise the number with at
// most one decimal
export function formatDelayCount(count: number): string {
    if (count === 1.5) return "1½"
    return Number.isInteger(count) ? String(count) : count.toFixed(1)
}

export interface DelayDiscountingTrial {
    trialIndex: number
    // position of the offered delay in DD_DELAY_STAGES (1-based)
    delayStage: number
    delayDays: number
    choice: DelayChoice
    // which side the immediate amount was shown on (fixed for the whole run)
    immediateSide: "left" | "right"
    // from the moment the two options appeared to the confirmed choice
    rtMs: number
    timestampIso: string
}

export interface DelayDiscountingSummary {
    decisions: number
    // the outcome, 1 to 32 (DD_RESULT_STAGES); the class hero and distribution
    ed50Stage: number | null
    ed50Days: number | null
    // hyperbolic discount rate per day, 1 / ED50
    kPerDay: number | null
    // the two delays that bracket the equivalence delay; null at a limit of the scale
    lowerDelayDays: number | null
    upperDelayDays: number | null
    boundary: "lower" | "upper" | null
    // how often the later amount was chosen (0 to 5)
    laterChoices: number
    // 0 or 100: the later amount chosen at the first decision (three weeks)
    firstChoiceLaterPct: number | null
    // 0 or 100: the outcome lies at a limit of the scale
    atBoundaryPct: number | null
    // which side the immediate amount was shown on (for checking the
    // counterbalancing in the class CSV)
    immediateSide: "left" | "right" | null
    // median time from the cards appearing to the confirmed choice
    medianDecisionMs: number | null
}

// the class histogram: the 32 outcomes in 8 rows of 4, each row the outcomes
// under one node after the third decision, labelled by the two delays that
// bracket it ("4 h – 1 d"); 32 single rows are unreadable on a projector
export const DD_HISTOGRAM_GROUP = 4
export const DD_HISTOGRAM_OPTIONS = { group: DD_HISTOGRAM_GROUP, min: 1, max: DD_RESULT_STAGES } as const

// how often the later amount was chosen on the way to an outcome: the
// choices read as a binary number give the outcome (outcome − 1 in binary)
export function laterChoicesOfOutcome(resultStage: number): number {
    let bits = clamp(Math.round(resultStage), 1, DD_RESULT_STAGES) - 1
    let count = 0
    while (bits > 0) {
        count += bits & 1
        bits >>= 1
    }
    return count
}

// stored with six (days) and four (rate) significant digits: an hour is
// 0.0416667 days, and 25 years give k = 0.0001095
function roundDays(days: number): number {
    return Number(days.toPrecision(6))
}

function roundRate(rate: number): number {
    return Number(rate.toPrecision(4))
}

export function computeDelayDiscountingSummary(trials: ReadonlyArray<DelayDiscountingTrial>): DelayDiscountingSummary {
    const decisions = trials.slice(0, DD_DECISIONS)
    const laterChoices = decisions.filter((trial) => trial.choice === "later").length
    const complete = decisions.length === DD_DECISIONS

    if (!complete) {
        return {
            decisions: decisions.length,
            ed50Stage: null,
            ed50Days: null,
            kPerDay: null,
            lowerDelayDays: null,
            upperDelayDays: null,
            boundary: null,
            laterChoices,
            firstChoiceLaterPct: decisions.length > 0 ? (decisions[0].choice === "later" ? 100 : 0) : null,
            atBoundaryPct: null,
            immediateSide: decisions[0]?.immediateSide ?? null,
            medianDecisionMs: null
        }
    }

    const last = decisions[decisions.length - 1]
    const resultStage = resolveResultStage(last.delayStage, last.choice)
    const bounds = getResultBounds(resultStage)
    const ed50Days = getResultEd50Days(resultStage)
    const boundary = bounds.lower === null ? "lower" : bounds.upper === null ? "upper" : null

    return {
        decisions: decisions.length,
        ed50Stage: resultStage,
        ed50Days: roundDays(ed50Days),
        kPerDay: roundRate(kFromEd50(ed50Days)),
        lowerDelayDays: bounds.lower ? roundDays(bounds.lower.days) : null,
        upperDelayDays: bounds.upper ? roundDays(bounds.upper.days) : null,
        boundary,
        laterChoices,
        firstChoiceLaterPct: decisions[0].choice === "later" ? 100 : 0,
        atBoundaryPct: boundary ? 100 : 0,
        immediateSide: decisions[0].immediateSide,
        medianDecisionMs: roundOrNull(medianOrNull(decisions.map((trial) => trial.rtMs).filter((rt) => Number.isFinite(rt))))
    }
}

// Rehearsal ("Simulate class", simulateSummary.ts): the generic jitter moves
// every field on its own; the outcome stays a whole step of the scale, and
// the values that follow from it are recomputed.
export function reconcileSimulatedDelayDiscountingSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number = Math.random
): Record<string, unknown> {
    const seedStage = seed.ed50Stage
    if (typeof seedStage !== "number" || !Number.isFinite(seedStage)) return variant

    // the seed's outcome moved by up to four steps either way
    const resultStage = clamp(Math.round(seedStage + (random() * 2 - 1) * 4), 1, DD_RESULT_STAGES)
    const bounds = getResultBounds(resultStage)
    const ed50Days = getResultEd50Days(resultStage)
    const boundary = bounds.lower === null ? "lower" : bounds.upper === null ? "upper" : null

    return {
        ...variant,
        decisions: DD_DECISIONS,
        ed50Stage: resultStage,
        ed50Days: roundDays(ed50Days),
        kPerDay: roundRate(kFromEd50(ed50Days)),
        lowerDelayDays: bounds.lower ? roundDays(bounds.lower.days) : null,
        upperDelayDays: bounds.upper ? roundDays(bounds.upper.days) : null,
        boundary,
        // the choices that lead to this outcome
        laterChoices: laterChoicesOfOutcome(resultStage),
        firstChoiceLaterPct: resultStage > DD_START_STAGE ? 100 : 0,
        atBoundaryPct: boundary ? 100 : 0,
        immediateSide: random() < 0.5 ? "left" : "right",
        medianDecisionMs: typeof variant.medianDecisionMs === "number" ? Math.round(variant.medianDecisionMs) : null
    }
}
