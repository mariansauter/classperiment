// Resolving a task's material for a UI locale (v0.22.0, Batch 7, module B2).
// Relative imports only (the unit tests compile without path aliases). The
// generated index (languages.ts) answers which languages a task has without
// loading any material, so the catalogue and the tests never import the
// materials files.

import { MATERIAL_INDEX } from "./languages"
import { NO_LINGUISTIC_CONTENT, type MaterialIndexEntry, type MaterialVariant, type ResolvedMaterial, type TaskMaterialSpec } from "./types"

// a spec as written in a materials file, checked once when the module loads:
// at least one variant, no language twice, a fallback that names a variant
export function defineMaterialSpec<M>(spec: TaskMaterialSpec<M>): TaskMaterialSpec<M> {
    const languages = spec.variants.map((variant) => variant.language)
    if (languages.length === 0) throw new Error(`${spec.taskName}: a material spec needs a variant`)
    if (new Set(languages).size !== languages.length) throw new Error(`${spec.taskName}: a language has two variants`)
    if (!languages.includes(spec.fallback)) throw new Error(`${spec.taskName}: the fallback ${spec.fallback} has no variant`)
    return spec
}

// the variant of exactly this language, if the task has one
export function materialVariant<M>(spec: TaskMaterialSpec<M>, language: string): MaterialVariant<M> | undefined {
    return spec.variants.find((variant) => variant.language === language)
}

// whether the task's material carries no language (one "zxx" variant)
export function isNeutralMaterial(languages: readonly string[]): boolean {
    return languages.length === 1 && languages[0] === NO_LINGUISTIC_CONTENT
}

// The variant a UI locale gets among the given languages: the exact tag,
// else its base language ("de-AT" -> de, "fr-XA" -> fr), else none. Tags are
// compared as written (the routed locales are registry codes).
function matchLanguage(languages: readonly string[], uiLocale: unknown): string | undefined {
    if (typeof uiLocale !== "string" || uiLocale === "") return undefined
    if (languages.includes(uiLocale)) return uiLocale
    const base = uiLocale.split(/[-_]/)[0]
    return languages.includes(base) ? base : undefined
}

// The material a run with this UI locale gets: the variant of the exact
// language, else of its base language, else the declared fallback
// (isFallback). Anything that is no string gets the fallback. Neutral
// material ("zxx") is never a fallback.
export function resolveMaterial<M>(spec: TaskMaterialSpec<M>, uiLocale: unknown): ResolvedMaterial<M> {
    const languages = spec.variants.map((variant) => variant.language)
    const hit = matchLanguage(languages, uiLocale)
    const variant = materialVariant(spec, hit ?? spec.fallback) as MaterialVariant<M>
    return {
        material: variant.material,
        materialLanguage: variant.language,
        version: variant.version,
        isFallback: hit === undefined && !isNeutralMaterial(languages)
    }
}

// The variant of a material language the caller has already chosen (a
// language frozen at the start of a run, or a selector's own normalisation
// of the locale): exactly that language, else the fallback.
export function variantOf<M>(spec: TaskMaterialSpec<M>, language: unknown): MaterialVariant<M> {
    return (typeof language === "string" ? materialVariant(spec, language) : undefined) ?? (materialVariant(spec, spec.fallback) as MaterialVariant<M>)
}

export function materialOf<M>(spec: TaskMaterialSpec<M>, language: unknown): M {
    return variantOf(spec, language).material
}

// every material version the task can record, in the spec's order
export function materialVersionsOf(spec: TaskMaterialSpec<unknown>): string[] {
    return spec.variants.map((variant) => variant.version).filter((version) => version !== "")
}

// v0.23: the HTML lang tag of a material language: the material languages
// are base languages, the Portuguese material is the Brazilian one ("pt"
// gives "pt-BR") and the Chinese one is in simplified characters ("zh" gives
// "zh-CN"); every other language is its own tag ("de" stays "de"). The tag of
// a language is a routed locale (materialLocaleFor in sessionLanguage.ts).
export function materialLangTag(language: string): string {
    return language === "pt" ? "pt-BR" : language === "zh" ? "zh-CN" : language
}

// a version validator derived from the variants: exactly their version strings
export function isMaterialVersionOf(spec: TaskMaterialSpec<unknown>, value: unknown): value is string {
    return typeof value === "string" && value !== "" && spec.variants.some((variant) => variant.version === value)
}

// a material-language validator derived from the variants
export function isMaterialLanguageOf(spec: TaskMaterialSpec<unknown>, value: unknown): value is string {
    return typeof value === "string" && spec.variants.some((variant) => variant.language === value)
}

const own = (taskName: string) => Object.prototype.hasOwnProperty.call(MATERIAL_INDEX, taskName)

// what the index knows of a task's material (no material data); undefined for an unknown task
export function materialSpecOf(taskName: string): MaterialIndexEntry | undefined {
    return own(taskName) ? MATERIAL_INDEX[taskName] : undefined
}

// the languages a task has material in ("zxx" for neutral material), in the
// spec's order; an unknown task has none
export function materialLanguagesOf(taskName: string): readonly string[] {
    return materialSpecOf(taskName)?.languages ?? []
}

// The material language a UI locale gets for a task, from the index alone
// (the catalogue badge, the notice): the same chain as resolveMaterial
export function indexedMaterialLanguage(taskName: string, uiLocale: unknown): { materialLanguage: string; isFallback: boolean } | null {
    const entry = materialSpecOf(taskName)
    if (!entry) return null
    const hit = matchLanguage(entry.languages, uiLocale)
    return { materialLanguage: hit ?? entry.fallback, isFallback: hit === undefined && !isNeutralMaterial(entry.languages) }
}

// The HTML lang tag of the material a locale gets for a task, from the index
// alone (v0.26, LANG-8): the word tasks that pick their material by locale
// tag their scenarios and word lists with it, so the English fallback
// material on a French page is read as English. undefined for an unknown
// task and for neutral material.
export function materialLangTagFor(taskName: string, uiLocale: unknown): string | undefined {
    const indexed = indexedMaterialLanguage(taskName, uiLocale)
    if (!indexed || indexed.materialLanguage === NO_LINGUISTIC_CONTENT) return undefined
    return materialLangTag(indexed.materialLanguage)
}
