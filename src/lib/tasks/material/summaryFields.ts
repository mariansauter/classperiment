// The interface locale and the material language of a run, as two extra
// summary fields (v0.22.0, Batch 7, module B2): "uiLocale" (the page's
// locale, e.g. "de" or "fr") and "materialLanguage"
// (the language of the material the run used, "zxx" for material without
// language); money tasks add "currency" ("EUR"). Additive: no task reads
// them, the class result does not use them, a v0.21 summary without them
// stays valid (taskVersionCompat checks only the required keys).
//
// Wired in v0.22.0 (Batch 7, W4; owner decision 20): the result page adds
// them with withSummaryLocaleFields; the ingest validates their values
// (isSummaryLocaleFieldValue, src/lib/server/summaryEvent.ts); they are
// stored with the run and never become a summary column of the CSV
// (sessionCsv.ts) or an aggregate entry (summaryAggregation.ts); both read
// the one list SUMMARY_LOCALE_FIELD_NAMES below. Since v0.25.0 the class CSV
// writes uiLocale and materialLanguage into its fixed columns ui_locale and
// material_language; the currency stays out.

import { indexedMaterialLanguage, materialSpecOf } from "./resolve"

// the ingest's cap (src/lib/server/summaryEvent.ts, MAX_SUMMARY_KEYS; 64 since
// owner decision 28)
export const SUMMARY_KEY_LIMIT = 64

export const SUMMARY_LOCALE_FIELD_NAMES = ["uiLocale", "materialLanguage", "currency"] as const

export interface SummaryLocaleFields {
    uiLocale: string
    materialLanguage: string
    currency?: "EUR"
}

// a BCP 47 tag as the router writes it ("de", "pt-BR"); anything else: "und"
const LOCALE_TAG = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/
// the longest tag the ingest accepts for uiLocale and materialLanguage
export const SUMMARY_LOCALE_TAG_MAX_LENGTH = 12

export type SummaryLocaleFieldName = (typeof SUMMARY_LOCALE_FIELD_NAMES)[number]

export function isSummaryLocaleFieldName(key: string): key is SummaryLocaleFieldName {
    return (SUMMARY_LOCALE_FIELD_NAMES as readonly string[]).includes(key)
}

// The ingest's rule for the three fields (src/lib/server/summaryEvent.ts):
// uiLocale a tag of at most 12 characters as summaryUiLocale writes it (or
// "und"); materialLanguage a tag of at most 12 characters (or "zxx", the
// code for material without language); currency three upper-case letters.
// Anything else (another type, a longer or malformed value) is refused.
export function isSummaryLocaleFieldValue(name: SummaryLocaleFieldName, value: unknown): boolean {
    if (typeof value !== "string") return false
    if (name === "currency") return /^[A-Z]{3}$/.test(value)
    if (value.length > SUMMARY_LOCALE_TAG_MAX_LENGTH) return false
    return LOCALE_TAG.test(value) || (name === "uiLocale" && value === "und")
}

export function summaryUiLocale(uiLocale: unknown): string {
    return typeof uiLocale === "string" && LOCALE_TAG.test(uiLocale.trim()) ? uiLocale.trim() : "und"
}

// The material language to record: the language the run actually used when
// the caller knows it (the runner's frozen language, or the summary's own
// "language" field), provided it is one of the task's material languages;
// otherwise the registry's resolution for the UI locale. The run's own value
// wins because a runner selects or pins its material itself (e.g. today's
// selectors give "en" for a de-AT tag where the registry chain gives "de"),
// and one summary must never carry two languages that contradict each other.
export function summaryMaterialLanguage(taskName: string, uiLocale: unknown, runLanguage?: unknown): string | null {
    const entry = materialSpecOf(taskName)
    if (!entry) return null
    if (typeof runLanguage === "string" && entry.languages.includes(runLanguage)) return runLanguage
    const resolved = indexedMaterialLanguage(taskName, uiLocale)
    return resolved ? resolved.materialLanguage : null
}

// null for a task the material index does not list; runLanguage: see
// summaryMaterialLanguage
export function summaryLocaleFields(taskName: string, uiLocale: unknown, runLanguage?: unknown): SummaryLocaleFields | null {
    const entry = materialSpecOf(taskName)
    const materialLanguage = summaryMaterialLanguage(taskName, uiLocale, runLanguage)
    if (!entry || materialLanguage === null) return null
    const fields: SummaryLocaleFields = { uiLocale: summaryUiLocale(uiLocale), materialLanguage }
    if (entry.kinds.includes("money")) fields.currency = "EUR"
    return fields
}

// Batch 11 (review F5): the seven tasks that had German material only until
// v0.23 record the version of the set a run used (materialVersion, the IAT's
// materialSet, font size's poolVersion). Their material language is the one
// of that version, whatever the page's language: a German-set run on an
// English page stays "de". The index lists one version per language for
// them, in the order of the languages.
const RECORDED_VERSION_TASKS: Readonly<Record<string, string>> = {
    affective_priming: "materialVersion",
    drm_false_recognition: "materialVersion",
    evaluative_conditioning: "materialVersion",
    font_size_jol: "poolVersion",
    iat_flowers_insects: "materialSet",
    schema_scene_memory: "materialVersion",
    truth_effect: "materialVersion"
}

// the material language of the version a summary records, or null (another
// task, no version, or one the index does not list)
export function recordedVersionMaterialLanguage(taskName: string, summary: Record<string, unknown>): string | null {
    if (!Object.prototype.hasOwnProperty.call(RECORDED_VERSION_TASKS, taskName)) return null
    const entry = materialSpecOf(taskName)
    const version = summary[RECORDED_VERSION_TASKS[taskName]]
    if (!entry || typeof version !== "string" || entry.versions.length !== entry.languages.length) return null
    const index = entry.versions.indexOf(version)
    return index >= 0 ? entry.languages[index] : null
}

// the summary with the fields added: never overwrites a key the task already
// sends, never pushes the summary over the ingest's key cap (then the fields
// that do not fit are left out, in the order of SUMMARY_LOCALE_FIELD_NAMES).
// The material language follows the run: the language of its recorded
// version for the seven tasks above (Batch 11), else runLanguage when given,
// else the summary's own "language" field (see summaryMaterialLanguage).
export function withSummaryLocaleFields<T extends Record<string, unknown>>(taskName: string, summary: T, uiLocale: unknown, runLanguage?: unknown): T & Partial<SummaryLocaleFields> {
    const fields = summaryLocaleFields(taskName, uiLocale, recordedVersionMaterialLanguage(taskName, summary) ?? runLanguage ?? summary.language)
    if (!fields) return summary
    const out: Record<string, unknown> = { ...summary }
    let keys = Object.keys(out).length
    for (const name of SUMMARY_LOCALE_FIELD_NAMES) {
        const value = fields[name]
        if (value === undefined || Object.prototype.hasOwnProperty.call(out, name)) continue
        if (keys >= SUMMARY_KEY_LIMIT) break
        out[name] = value
        keys += 1
    }
    return out as T & Partial<SummaryLocaleFields>
}
