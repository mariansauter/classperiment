// The "Task language" notice and the "Material in ..." badge (v0.22.0,
// Batch 7, module B2). Until v0.21 eight runners wrote the notice into their
// instructions and start screens themselves (16 paragraphs); they now render
// MaterialLanguageNotice (src/components/tasks/MaterialLanguageNotice.tsx),
// which asks this file what to show.
//
// The sentences are the ones the browser showed in v0.21, word for word: the
// English JSX and, for German pages, the German text the runtime copy made of
// it after mount. Since v0.22.0 (Batch 7, W4; deviation (g) of the
// byte-identity rule, owner decision 18) en and de render their own
// sentence directly: the server HTML of /de/try/<task> carries the German
// sentence (affective_priming, iat_flowers_insects, semantic_priming; the five
// "whenFallback" tasks show no notice on /de), the DOM after hydration is the
// one of v0.21, and the runtime-copy pairs that translated the English
// sentence are gone. A further locale (not en or de) that has no
// sentence of its own here gets the hand-edited message
// common.materialLanguage.notice ("Task language: {language}.") with the
// language name from Intl.DisplayNames. Relative imports only.

import { isBaseLocale, localeInfo } from "../../locale/info"
import { pickText, type Localized } from "../../locale/content"
import { indexedMaterialLanguage, isNeutralMaterial, materialSpecOf } from "./resolve"
import { readSessionMaterialLanguage } from "./sessionLanguage"

// "always": the sentence stands on every live page (v0.21: affective_priming,
// iat_flowers_insects and semantic_priming name the task language in both
// languages); "whenFallback": only when the page's language has no material
// of its own (v0.21: `locale !== "de"` in the seven tasks that had German
// material only until v0.23). Since batch 10 those seven tasks have French,
// Spanish, Italian and Portuguese material: a page in one of these
// languages shows no "whenFallback" notice, and the two "always" tasks name
// the page's own language there (the hand-edited message, "Task language:
// French."), as the German page names German. Since batch 11 the seven
// tasks have English material as well: an English page shows no
// "whenFallback" notice, and the two "always" tasks say "Task language:
// English." there, as the French page names French; de keeps the v0.21 rule.
// Since December 2026 the same holds for Greek, Polish, Turkish, Chinese and Japanese, since January 2027 for Arabic, Persian, Hebrew and Hungarian pages (material in these languages).
export type MaterialNoticeShow = "always" | "whenFallback"

export interface MaterialNoticeSpec {
    show: MaterialNoticeShow
    // the sentence per page language, as the browser showed it in v0.21
    text: Localized<string>
    // batch 11 (review F3): the sentence on a page whose language has no
    // material of its own (a tag outside the registry, such as nl or zz,
    // which runs the German fallback); without it `text` stands there too
    fallbackText?: Localized<string>
}

// until batch 11 the English page of affective_priming and iat_flowers_insects read this; it
// stays the sentence of a page without material of its own (the German fallback, fallbackText)
const GERMAN_WORDS_EN = "Task language: German. Please take part if you recognise ordinary words in this language well."
const GERMAN_WORDS_DE = "Aufgabensprache: Deutsch. Bitte nimm teil, wenn du gewöhnliche Wörter in dieser Sprache gut erkennst."
const GERMAN_SHORT: Localized<string> = { en: "Task language: German.", de: "Aufgabensprache: Deutsch." }
// batch 11: the English page of the two "always" tasks runs the English
// material and names it as the French page names French (the hand-edited
// message common.materialLanguage.notice with the language's name)
const ENGLISH_SHORT_EN = "Task language: English."

export const MATERIAL_NOTICES: Readonly<Record<string, MaterialNoticeSpec>> = {
    affective_priming: { show: "always", text: { en: ENGLISH_SHORT_EN, de: GERMAN_WORDS_DE }, fallbackText: { en: GERMAN_WORDS_EN, de: GERMAN_WORDS_DE } },
    iat_flowers_insects: { show: "always", text: { en: ENGLISH_SHORT_EN, de: GERMAN_WORDS_DE }, fallbackText: { en: GERMAN_WORDS_EN, de: GERMAN_WORDS_DE } },
    // English material on English pages, German material on German ones (the
    // German page named German as the task language through the runtime copy)
    semantic_priming: {
        show: "always",
        text: {
            en: "Task language: English. Please take part if you recognise ordinary words in this language well.",
            de: GERMAN_WORDS_DE
        }
    },
    drm_false_recognition: { show: "whenFallback", text: GERMAN_SHORT },
    evaluative_conditioning: { show: "whenFallback", text: GERMAN_SHORT },
    font_size_jol: { show: "whenFallback", text: GERMAN_SHORT },
    schema_scene_memory: { show: "whenFallback", text: GERMAN_SHORT },
    truth_effect: { show: "whenFallback", text: GERMAN_SHORT }
}

// the English hand-edited messages (messages/en.json common.materialLanguage;
// tests/materialLanguageNotice.test.ts keeps them equal)
export const MATERIAL_LANGUAGE_MESSAGES_EN = {
    notice: "Task language: {language}.",
    badge: "Material in {language}"
} as const

export type MaterialNotice =
    // a sentence of this file for the page's language
    | { kind: "text"; text: string; materialLanguage: string }
    // the hand-edited message with the material language's name
    | { kind: "message"; materialLanguage: string }

// What a task's notice shows on a page in this UI locale, or null (no
// notice: a task without one, neutral material, or a page in the material's
// own language for a "whenFallback" notice). v0.25: sessionLanguage is the
// session's material language (decision 5; undefined outside a session and in
// each device's own language). When it differs from the material this page
// would get, the notice names it on every page, "always" and "whenFallback"
// alike: with the sentence of a page that runs the fallback material where
// the session's language is that fallback and the task has such a sentence
// (it names that language), else with the hand-edited message and the
// language's name ("Task language: German.", "Aufgabensprache: Englisch.").
export function materialNoticeFor(taskName: string, uiLocale: string, sessionLanguage?: string): MaterialNotice | null {
    if (!Object.prototype.hasOwnProperty.call(MATERIAL_NOTICES, taskName)) return null
    const spec = MATERIAL_NOTICES[taskName]
    const entry = materialSpecOf(taskName)
    const resolved = indexedMaterialLanguage(taskName, uiLocale)
    if (!entry || !resolved || isNeutralMaterial(entry.languages)) return null
    const code = localeInfo(uiLocale).code
    const session = readSessionMaterialLanguage(taskName, sessionLanguage)
    if (session !== undefined && session !== resolved.materialLanguage) {
        const named = session === entry.fallback && (spec.fallbackText !== undefined || spec.show === "whenFallback") ? (spec.fallbackText ?? spec.text) : null
        if (named && (isBaseLocale(code) || Object.prototype.hasOwnProperty.call(named, code))) {
            return { kind: "text", text: pickText(named, code), materialLanguage: session }
        }
        return { kind: "message", materialLanguage: session }
    }
    if (!resolved.isFallback && spec.show === "whenFallback") return null
    // batch 11: a page that runs the fallback material names it (review F3)
    const text = resolved.isFallback && spec.fallbackText ? spec.fallbackText : spec.text
    // en and de: the page's own sentence (v0.22.0, deviation (g): /de renders the German
    // sentence on the server instead of the English one the runtime copy rewrote after mount)
    if (isBaseLocale(code)) {
        return { kind: "text", text: pickText(text, code), materialLanguage: resolved.materialLanguage }
    }
    if (Object.prototype.hasOwnProperty.call(text, code)) {
        return { kind: "text", text: pickText(text, code), materialLanguage: resolved.materialLanguage }
    }
    return { kind: "message", materialLanguage: resolved.materialLanguage }
}

// The language a task's badge names in the catalogue and on the
// instructions screen, or null. Only a UI locale other than en and de gets
// one (since v0.23 also in production, on the fr, es, it and pt-BR pages, since v1.1.0 on pl and ja, since v1.2.0 on tr, since v1.3.0 on hu),
// and only for a task whose words come in another language (its material falls
// back); neutral material and language-tagged shapes get none. v0.25: with
// the session's material language (decision 5; the create page's choice, a
// session's stored language) the badge names that language whenever it is
// not the page's own material language, on en and de pages too ("Material in
// German" on an English page of a session in German); none where it is.
export function materialBadgeFor(taskName: string, uiLocale: string, sessionLanguage?: string): string | null {
    const session = readSessionMaterialLanguage(taskName, sessionLanguage)
    if (session !== undefined) {
        const resolved = indexedMaterialLanguage(taskName, uiLocale)
        if (!resolved) return null
        const pageOwn = resolved.isFallback ? null : resolved.materialLanguage
        return session === pageOwn ? null : session
    }
    if (isBaseLocale(uiLocale)) return null
    const entry = materialSpecOf(taskName)
    const resolved = indexedMaterialLanguage(taskName, uiLocale)
    if (!entry || !resolved || !resolved.isFallback || !entry.kinds.includes("words")) return null
    return resolved.materialLanguage
}

// A language's name for a sentence in another language ("German" in an
// English sentence, "Deutsch" in a German one); the code itself when Intl
// knows no name
export function languageName(code: string, displayLocale: string): string {
    try {
        return new Intl.DisplayNames([displayLocale], { type: "language" }).of(code) ?? code
    } catch {
        return code
    }
}

// The locale to name the language in: the page's own when its message is
// translated, English when the message is the English fallback (the loader
// merges English under every other locale), so a French preview without
// French texts reads "Task language: German." and not "Task language: allemand."
export function languageNameLocale(uiLocale: string, rawMessage: unknown, englishMessage: string): string {
    return rawMessage === englishMessage ? "en" : localeInfo(uiLocale).bcp47
}
