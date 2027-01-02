// The material registry's types (v0.22.0, Batch 7, module B2). Every task
// declares which material it shows in which language: its variants (one per
// language, each with its frozen material version), the language a UI locale
// without a variant falls back to, what happens then, and whether the class
// result pools the languages. Pure types and one constant, no imports (the
// material index generator scripts/i18n/generateMaterialIndex.cjs loads the
// specs in a vm).

// what a task shows: no language at all, Latin letters, words or sentences,
// pictures, euro amounts (one task can show several)
export type MaterialKind = "neutral" | "letters" | "words" | "pictures" | "money"

// BCP-47 "no linguistic content": the language of a neutral task's material
// (shapes, colours, digits, photos); the notice and the badge never show for it
export const NO_LINGUISTIC_CONTENT = "zxx"

export interface MaterialVariant<M> {
    // BCP-47 language of the material ("de", "en"; "zxx" for neutral material)
    language: string
    // the frozen material version string ("" for a task without one); a
    // changed word or text is a new version
    version: string
    material: M
}

export type MaterialWhenMissing = "fallback-badge" | "hide" | "block"
export type MaterialPooling = "by-version" | "pooled"

export interface TaskMaterialSpec<M> {
    taskName: string
    kinds: readonly MaterialKind[]
    variants: readonly MaterialVariant<M>[]
    // the language a UI locale without its own variant gets ("en"; "de" for
    // the seven tasks without English material, German-only until v0.23,
    // since then with fr, es, it, pt, el, pl, tr, zh, ja, ar, fa, he and hu variants); must name one of the variants
    fallback: string
    // the owner's default (DECISIONS-B7): run with the fallback material and
    // a "Task language" notice / "Material in ..." badge; never block
    whenMissing: MaterialWhenMissing
    // "pooled": the material does not depend on the language, the class
    // result counts every language together (the neutral, language-tagged and
    // in-code-copy neutral tasks; the material follows the page). "by-version":
    // the material versions differ by language (every spec whose kinds include
    // "words", the owner's default; tests/materialRegistry.test.ts holds the
    // rule). Read by material/sessionLanguage.ts (v0.25, decision 5): such a
    // task's session fixes one material language at creation, so its runs are
    // not mixed; a session in "each device's own language" (the choice, and
    // every session from before v0.25) still pools the languages in its class
    // figures, and the dashboard names each language with its runs. Result
    // rows split by language are not built
    pooling: MaterialPooling
}

export interface ResolvedMaterial<M> {
    material: M
    materialLanguage: string
    version: string
    // the UI locale has no variant of its own (exact or by its base language)
    // and the task runs with its fallback; never true for neutral material
    isFallback: boolean
}

// what the generated index (languages.ts) keeps of a spec: everything but the material
export interface MaterialIndexEntry {
    languages: readonly string[]
    versions: readonly string[]
    fallback: string
    kinds: readonly MaterialKind[]
    whenMissing: MaterialWhenMissing
    pooling: MaterialPooling
}
