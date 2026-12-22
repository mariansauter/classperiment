// Turns a duration label into display text. Kept apart from taskDuration.ts
// so that file stays free of any wording; the strings live in the message
// files under common.duration.

import { numberTag } from "../locale/format"
import type { DurationLabel } from "./taskDuration"

// the translator of the "common.duration" namespace (next-intl, client or server)
type TranslateDuration = (key: "underMinute" | "minutes" | "minutesShort" | "range" | "rangePausesExtra" | "rangeSlow" | "rangeSlowIntro" | "rangeWithTypical", values?: Record<string, string>) => string

// long:  "under 1 min" / "about 1.5 min"   (selected task, instructions, consent)
// short: "<1 min" / "1.5 min"              (dense task lists)
// detail: as long, a span with the model's typical value (the dashboard)
// v0.16.3, a span: "6–9 min, pauses extra" (long), "6–9 min" (short)
// v0.16.4, a span with its slow end: "4–6 min; slow up to about 8" (long)
// v0.16.9, a span with its ceiling and the introduction on top: "6–9 min,
// up to about 11½ plus introduction" (long; a half minute as ½)
// whole minutes as numbers, a half minute as "½" ("11½")
function formatHalf(value: number, format: (value: number) => string): string {
    const whole = Math.floor(value)
    return Math.abs(value - whole - 0.5) < 1e-9 ? `${format(whole)}½` : format(value)
}

export function formatDurationLabel(
    label: DurationLabel | null,
    locale: string,
    translate: TranslateDuration,
    variant: "long" | "short" | "detail" = "long"
): string | null {
    if (!label) return null
    if (label.kind === "range") {
        // the registry's number tag (v0.22.0, W4): en-GB and de-DE give the same
        // strings as the bare en and de (tests/localeFormat.golden.test.ts pins them)
        const format = (value: number) => new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(value)
        const values = { min: format(label.min), max: format(label.max) }
        if (variant === "short") return translate("range", values)
        const span = label.note === "pausesExtra"
            ? translate("rangePausesExtra", values)
            : label.note === "introExtra" && typeof label.slowMax === "number"
            ? translate("rangeSlowIntro", { ...values, slow: formatHalf(label.slowMax, format) })
            : typeof label.slowMax === "number"
                ? translate("rangeSlow", { ...values, slow: format(label.slowMax) })
                : translate("range", values)
        return variant === "detail" ? translate("rangeWithTypical", { range: span, minutes: format(label.typicalMinutes) }) : span
    }
    if (label.kind === "underMinute") {
        // "<1" is passed as a value: inside a message a "<" would start a tag
        return variant === "short" ? translate("minutesShort", { minutes: "<1" }) : translate("underMinute")
    }
    const minutes = new Intl.NumberFormat(numberTag(locale), { maximumFractionDigits: 1 }).format(label.minutes)
    return translate(variant === "short" ? "minutesShort" : "minutes", { minutes })
}
