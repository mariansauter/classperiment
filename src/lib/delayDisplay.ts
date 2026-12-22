// Delay discounting outcomes outside the task's own React tree: the
// instructor dashboard, the projector, the student's class card and the
// public rankings show the step of the delay scale (1 to 32; class means lie
// in between) as a span of time in the page's language, through the message
// catalog (common.delay). The task's own tiles use the runtime copy instead
// (delay_discounting.tsx).

import { DD_RESULT_STAGES, describeDelay, getResultBounds, interpolateEd50Days, type DelayStage } from "./tasks/delayDiscountingLogic"

// next-intl's translator (client or server); the keys are typed there, so the
// formatter takes the function in its widest form
type Translate = (key: never, values?: never) => string

export interface DelayFormatter {
    // "3 weeks"; at the ends of the scale "≤ 1 hour" / "≥ 25 years", because
    // the first and the last outcome are limits, not estimates
    plain: (stage: number) => string
    // "≈ 7.3 weeks" for a class mean (the limits read as in `plain`)
    approx: (stage: number) => string
    // "1.5 wk – 2 mo": a bin between two fractional steps (equal-width bins)
    range: (start: number, end: number) => string
    // "4 h – 1 d": the two delays that bracket the whole outcomes from first
    // to last (a histogram row), "≤ 4 h" / "≥ 8 yr" at the ends of the scale
    outcomes: (first: number, last?: number) => string
}

export function createDelayFormatter(translate: Translate): DelayFormatter {
    const t = (key: string, values?: Record<string, string | number>) => translate(key as never, values as never)
    const describe = (stage: number, style: "long" | "short") => {
        const { count, unit } = describeDelay(interpolateEd50Days(stage))
        // the message formats the number for the locale ("1.5 days", "1,5 Tage")
        return t(`common.delay.${style}.${unit}`, { count })
    }
    const delay = (entry: DelayStage, style: "long" | "short") => t(`common.delay.${style}.${entry.unit}`, { count: entry.count })
    const atLimit = (stage: number, style: "long" | "short") => {
        if (stage <= 1) return t("common.delay.atMost", { value: describe(1, style) })
        if (stage >= DD_RESULT_STAGES) return t("common.delay.atLeast", { value: describe(DD_RESULT_STAGES, style) })
        return null
    }

    return {
        plain: (stage) => atLimit(stage, "long") ?? describe(stage, "long"),
        approx: (stage) => atLimit(stage, "long") ?? t("common.delay.approx", { value: describe(stage, "long") }),
        range: (start, end) => t("common.delay.range", { from: describe(start, "short"), to: describe(end, "short") }),
        outcomes: (first, last = first) => {
            const { lower } = getResultBounds(Math.max(1, Math.round(first)))
            const { upper } = getResultBounds(Math.min(DD_RESULT_STAGES, Math.round(last)))
            if (lower && upper) return t("common.delay.range", { from: delay(lower, "short"), to: delay(upper, "short") })
            if (upper) return t("common.delay.atMost", { value: delay(upper, "short") })
            return t("common.delay.atLeast", { value: delay(lower!, "short") })
        }
    }
}
