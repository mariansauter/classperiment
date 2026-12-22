import type { useTranslations } from "next-intl"

// v0.23: a label and its value ("Median: 412 ms"), and a label before a
// value in its own element ("Task time: " and a styled span), as the
// language of the page writes them. French puts a narrow no-break space
// before the colon, so the colon belongs to the message, never to the code.
// Plain functions of the root translator (no hook, no client module), so
// the dashboard, the presenter cards and the lecturer's workspace share
// them. Without the message (a test's partial catalogue) the English form.

type RootTranslator = ReturnType<typeof useTranslations>

export const LABEL_VALUE_KEY = "pages.instructorSession.labelValue"
export const LABEL_COLON_KEY = "pages.instructorSession.labelColon"

export function formatLabelValue(translate: RootTranslator, label: string, value: string): string {
    return labelMessage(translate, LABEL_VALUE_KEY, { label, value }, `${label}: ${value}`)
}

export function formatLabelColon(translate: RootTranslator, label: string): string {
    return labelMessage(translate, LABEL_COLON_KEY, { label }, `${label}:`)
}

function labelMessage(translate: RootTranslator, key: string, values: Record<string, string>, fallback: string): string {
    try {
        if (typeof translate.has === "function" && !translate.has(key as never)) return fallback
        return (translate as unknown as (key: string, values: Record<string, string>) => string)(key, values)
    } catch {
        return fallback
    }
}
