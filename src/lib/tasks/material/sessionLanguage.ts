// The session's material language (v0.25, owner decision 5: "die Sitzung
// legt die Sprache fest"; findings DATA-6 and LANG-3). Until v0.24 every run
// took the material (word lists, sentences, stimulus words) of its own page
// language, so one class could work on German, English and French words and
// the class figures pooled them. Since v0.25 a session of a task with
// language-dependent material gets a material language when it is created:
// every run of the session uses it, whatever the language of the student's
// page; the page around the material (instructions, buttons, feedback) stays
// in the student's language. The lecturer may instead keep "each device's
// own language", the behaviour until v0.24, and a session created before
// v0.25 has no stored choice and keeps that behaviour too.
//
// Which tasks: those whose material spec pools "by-version" (every spec
// whose kinds include "words", tests/materialRegistry.test.ts holds the
// rule). This file is the reader of that declaration. Neutral material and
// language-tagged shapes (the interface copy of a task drawn in two
// languages) stay with the page. Relative imports only (the unit tests
// compile without path aliases); no material is loaded here, the generated
// index answers.

import { ENABLED_LOCALES } from "../../locale/enabled"
import { isKnownLocale } from "../../locale/info"
import { indexedMaterialLanguage, materialLangTag, materialSpecOf } from "./resolve"
import { NO_LINGUISTIC_CONTENT } from "./types"

// what the create request sends for "each device's own language"; never stored
// (a session without a material language is such a session)
export const DEVICE_MATERIAL_LANGUAGE = "device"

// The languages a session of this task can fix its material to, in the
// spec's order; empty for a task whose material does not depend on the
// language (neutral, pictures, language-tagged shapes) or that the index
// does not list
export function sessionMaterialLanguagesOf(taskName: string): readonly string[] {
    const entry = materialSpecOf(taskName)
    if (!entry || entry.pooling !== "by-version") return []
    const languages = entry.languages.filter((language) => language !== NO_LINGUISTIC_CONTENT)
    return languages.length > 1 ? languages : []
}

// January 2027: the index lists the material of preview languages too, and no
// reader has checked it. Offered on the create page and accepted by the create
// route is only material of a language whose pages this build routes: the live
// ones in every build, a preview one only with the preview variable
// (../../locale/enabled.ts). Reading a stored session does not ask this
// (readSessionMaterialLanguage): a class keeps the material it began with.
export function isOfferedMaterialLanguage(language: string, enabled: readonly string[] = ENABLED_LOCALES): boolean {
    return enabled.includes(materialLangTag(language))
}

export function offeredMaterialLanguagesOf(taskName: string, enabled: readonly string[] = ENABLED_LOCALES): readonly string[] {
    return sessionMaterialLanguagesOf(taskName).filter((language) => isOfferedMaterialLanguage(language, enabled))
}

// a choice on the create page or in a create request: an offered language, else undefined (each device's own)
export function readOfferedMaterialLanguage(taskName: string, value: unknown, enabled: readonly string[] = ENABLED_LOCALES): string | undefined {
    const language = readSessionMaterialLanguage(taskName, value)
    return language !== undefined && isOfferedMaterialLanguage(language, enabled) ? language : undefined
}

// whether the create page offers the "Material language" setting for this task
export function hasSessionMaterialLanguage(taskName: string): boolean {
    return sessionMaterialLanguagesOf(taskName).length > 0
}

// A stored or requested material language, checked against the task: one of
// its languages, else undefined (each device's own language). Used by the
// clone and every page that reads a session's language, so
// an old session (no field), a value for another task or a language a later
// version no longer has all fall back to the behaviour until v0.24.
export function readSessionMaterialLanguage(taskName: string, value: unknown): string | undefined {
    if (typeof value !== "string") return undefined
    return sessionMaterialLanguagesOf(taskName).includes(value) ? value : undefined
}

// The choice the create page starts with: the language of the lecturer's
// page if the task has material in it, else the language the task falls back
// to for that page today (the registry's chain: exact tag, base language,
// the spec's fallback). Undefined for a task without the setting.
export function defaultSessionMaterialLanguage(taskName: string, pageLocale: unknown): string | undefined {
    if (!hasSessionMaterialLanguage(taskName)) return undefined
    const resolved = indexedMaterialLanguage(taskName, pageLocale)
    return resolved ? readSessionMaterialLanguage(taskName, resolved.materialLanguage) : undefined
}

// The locale a task's material selectors are handed: the session's material
// language as a routed locale tag ("pt" gives "pt-BR", which every selector
// reads back as pt), else the page's own locale (no session language, /try,
// a task without the setting). The selectors take a locale, not a language,
// so the runners keep their own selection code and only the input changes.
export function materialLocaleFor(taskName: string, uiLocale: string, sessionLanguage: unknown): string {
    const language = readSessionMaterialLanguage(taskName, sessionLanguage)
    if (language === undefined) return uiLocale
    const tag = materialLangTag(language)
    return isKnownLocale(tag) ? tag : uiLocale
}

// The material language a run recorded, for the summary's materialLanguage
// field (result page): the run's own value as until v0.24 (its "language"
// field, else its "uiLanguage"); when that is none of the task's material
// languages and the session fixed one, the session's language, which the
// run used (it took its material from it). Without a session language the
// value is exactly the one handed over until v0.24.
export function runMaterialLanguage(taskName: string, stats: Record<string, unknown>, sessionLanguage: unknown): unknown {
    const own = typeof stats.language === "string" ? stats.language : stats.uiLanguage
    const fixed = readSessionMaterialLanguage(taskName, sessionLanguage)
    if (fixed === undefined) return own
    const languages = materialSpecOf(taskName)?.languages ?? []
    return typeof own === "string" && languages.includes(own) ? own : fixed
}

// One line of the dashboard: the runs per material language
export interface MaterialLanguageCount {
    language: string
    runs: number
}

// The runs of a session per recorded material language (summary field
// materialLanguage, written by the result page since v0.22), in the order of
// the task's languages, languages without a run left out; a run without the
// field (an app older than v0.22) or with a language the task lacks is not
// counted. Null for a task without language-dependent material.
export function countRunMaterialLanguages(taskName: string, summaries: ReadonlyArray<Record<string, unknown> | undefined>): MaterialLanguageCount[] | null {
    const languages = sessionMaterialLanguagesOf(taskName)
    if (languages.length === 0) return null
    const runs = new Map<string, number>()
    for (const summary of summaries) {
        const language = summary?.materialLanguage
        if (typeof language === "string" && languages.includes(language)) runs.set(language, (runs.get(language) ?? 0) + 1)
    }
    return languages.filter((language) => runs.has(language)).map((language) => ({ language, runs: runs.get(language) as number }))
}

// The dashboard's method line of a task with language-dependent material:
// a session with a material language names it (nothing is mixed; the runs
// per language are listed only if a run recorded another language, which
// only a device on an app older than the session could send); a session in
// each device's own language says so and names every material language
// that occurred with its number of runs. Null for a task without
// language-dependent material.
export type MaterialLanguageLine =
    | { kind: "fixed"; language: string; runs: MaterialLanguageCount[] }
    | { kind: "device"; runs: MaterialLanguageCount[] }

export function materialLanguageLine(taskName: string, sessionLanguage: unknown, counts: readonly MaterialLanguageCount[] | null | undefined): MaterialLanguageLine | null {
    if (!hasSessionMaterialLanguage(taskName)) return null
    const runs = [...(counts ?? [])]
    const fixed = readSessionMaterialLanguage(taskName, sessionLanguage)
    if (fixed !== undefined) return { kind: "fixed", language: fixed, runs: runs.some((count) => count.language !== fixed) ? runs : [] }
    return { kind: "device", runs }
}
