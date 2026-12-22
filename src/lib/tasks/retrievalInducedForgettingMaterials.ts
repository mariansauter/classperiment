// Retrieval-induced forgetting (retrieval_induced_forgetting, v0.19.2), shown
// to students as "Categories and examples": the word material of both
// languages. The device's language at the start of a run decides which pool
// it gets (German devices the German one, every other locale the English
// one), frozen for the run; the summary records `language` and
// `materialVersion`, and the class result pools both (a methods row per
// language and a warning when a session mixes them).
//
// Origin. Own teaching material. Six categories of four words each per
// pool; the words were first chosen by judgement as strong, common members
// of their category, but not the one dominant member (each word is an
// unpractised word of a practised category in one of the four list
// versions, and weak members would show little forgetting there), then
// checked against published production norms (v0.20.9). The English pool is
// a pool of its own of the same kind, not a translation: the six categories
// correspond one to one, the first letters work in English.
//
// Norm check (material rule 9; a QA helper, 2026-11-06, job 2 of the
// scientific checks of 2026-10-30, results in the project's internal
// word-norm spreadsheet). Every word's rank in
// the production norm of its category was looked up in the norm tables,
// never filled in from memory. English: Van Overschelde, Rawson & Dunlosky
// (2004), the share of the sample that named the word. German: Schröder,
// Gemballa, Ruppin & Wartenburger (2012, Behavior Research Methods 44, the
// supplement with 20 persons), how many of the 20 named the word; it covers
// OBST, VOGEL and SPORTART only. Mannhaupt (1983) and Glauer et al. (2007),
// which would cover BAUM, KÖRPERTEIL and FISCH, exist in print only (an
// interlibrary loan is pending), so these three categories stay pending.
// Target ranks 2-12, the rank-1 member left out; ranks 13-15 are borderline
// (kept, noted); a word beyond rank 15 or missing from the norm is replaced;
// a category without an overlap-free strong set is replaced (fallback GEMÜSE
// / VEGETABLE). Words that share a rank carry the range ("rank 6-7"). Ten
// words of rif-de-1 / rif-en-1 (v0.19.2 to v0.20.8) failed the rule and were
// replaced in rif-de-2 / rif-en-2 (v0.20.9); RIF_RETIRED_WORDS below keeps
// the old words for the sessions of task version 1.0. The English norms were
// collected from US students; ranks for British and international students
// can differ (Rugby, for instance).
//
//   rif-de-2  (category: a, b | c, d)
//   OBST        Pfirsich   Normrang 4 (Schröder et al., 2012: 17 von 20)
//               Ananas     Normrang 12 (Schröder et al., 2012: 13 von 20)
//               Mango      Normrang 15 (Schröder et al., 2012: 10 von 20; Grenzfall, bleibt)
//               Himbeere   Normrang 8 (Schröder et al., 2012: 15 von 20)
//   VOGEL       Spatz      Normrang 10 (Schröder et al., 2012: 11 von 20)
//               Fink       Normrang 2 (Schröder et al., 2012: 17 von 20; ersetzt Rabe, Rang 17)
//               Meise      Normrang 10 (Schröder et al., 2012: 11 von 20)
//               Taube      Normrang 4 (Schröder et al., 2012: 15 von 20)
//   BAUM        Birke      Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Pappel     Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Ahorn      Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Kastanie   Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//   SPORTART    Basketball Normrang 4 (Schröder et al., 2012: 16 von 20)
//               Reiten     Normrang 12 (Schröder et al., 2012: 9 von 20)
//               Tennis     Normrang 4 (Schröder et al., 2012: 16 von 20; ersetzt Turnen, Rang 18)
//               Volleyball Normrang 4 (Schröder et al., 2012: 16 von 20; ersetzt Handball, Rang 1)
//   KÖRPERTEIL  Knie       Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Hals       Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Nase       Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Zehe       Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//   FISCH       Karpfen    Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Hering     Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Forelle    Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//               Sardine    Normrang: ausstehend (Schröder et al. 2012 ohne diese Kategorie; Mannhaupt 1983 nicht zugänglich)
//   rif-en-2
//   FRUIT       Pineapple  rank 9 (Van Overschelde et al., 2004: 0.26)
//               Grape      rank 4 (Van Overschelde et al., 2004: 0.52)
//               Strawberry rank 6-7 (Van Overschelde et al., 2004: 0.40; replaces Blueberry, rank 17)
//               Mango      rank 13 (Van Overschelde et al., 2004: 0.18; borderline, kept)
//   BIRD        Sparrow    rank 10 (Van Overschelde et al., 2004: 0.21)
//               Crow       rank 7 (Van Overschelde et al., 2004: 0.24)
//               Pigeon     rank 11 (Van Overschelde et al., 2004: 0.20)
//               Hawk       rank 5 (Van Overschelde et al., 2004: 0.30)
//   TREE        Maple      rank 3 (Van Overschelde et al., 2004: 0.45)
//               Spruce     rank 8 (Van Overschelde et al., 2004: 0.16)
//               Birch      rank 10 (Van Overschelde et al., 2004: 0.13)
//               Pine       rank 2 (Van Overschelde et al., 2004: 0.63; replaces Cedar, rank 17)
//   SPORT       Basketball rank 2 (Van Overschelde et al., 2004: 0.75)
//               Rugby      rank 12 (Van Overschelde et al., 2004: 0.19)
//               Swimming   rank 7 (Van Overschelde et al., 2004: 0.34)
//               Hockey     rank 6 (Van Overschelde et al., 2004: 0.45)
//   BODY PART   Knee       rank 14 (Van Overschelde et al., 2004: 0.26; borderline, kept)
//               Finger     rank 4 (Van Overschelde et al., 2004: 0.67; replaces Shoulder, rank 18)
//               Nose       rank 9 (Van Overschelde et al., 2004: 0.53; replaces Elbow, rank 18)
//               Hand       rank 8 (Van Overschelde et al., 2004: 0.54; replaces Thumb, not in the norm)
//   FISH        Bass       rank 4 (Van Overschelde et al., 2004: 0.33; replaces Trout, rank 1)
//               Goldfish   rank 3 (Van Overschelde et al., 2004: 0.44)
//               Herring    rank 10 (Van Overschelde et al., 2004: 0.11)
//               Catfish    rank 5 (Van Overschelde et al., 2004: 0.27; replaces Sardine, not in the norm)
//
// The replacements are the helper's first proposals, except two: for FRUIT,
// Banana (rank 3) would leave the two sets 3 letters apart (rule 5) and
// stands in Remembering word pairs (rule 7), so the helper's alternative Strawberry
// came in; for Trout, Tuna (rank 6) stands in the English pool of Word or
// Nonword? (rule 7), so the alternative Catfish came in, and Bass (the proposal
// for Sardine) took Trout's place a and Catfish Sardine's place d, which
// keeps the FISH sets within 2 letters. Rules 5 and 7 have exceptions for
// the other proposals (see there).
//
// Structure. Set 1 = the words a and b of every category, set 2 = c and d;
// half A = categories 1, 3, 5, half B = 2, 4, 6. Item ids are the category
// number and the letter ("1a" ... "6d"), the same in both languages; the
// roles (practised, unpractised, comparison) follow from the id and the list
// version alone (retrievalInducedForgettingLogic.ts).
//
// Material rules (checked by tests/retrievalInducedForgetting.test.ts where
// they can be checked):
// 1. 6 categories x 4 words per pool, no word twice in a pool, no word that
//    fits two of the six categories (Kastanie counts as a tree; as a fruit
//    it is not common). Pine (TREE) and Pineapple (FRUIT) share four
//    letters: their cues differ by the category, and the one typed for the
//    other counts as another shown word.
// 2. The four words of a category start with four different letters (so the
//    two-letter stems of the interim quiz are unique too).
// 3. Targets have 4-10 letters, no umlaut, no ß, no hyphen or space; no
//    target lies within one edit (after the shared normalisation) of another
//    target or practice word of its pool. Category names may have an umlaut
//    or a space: they are shown, never typed.
// 4. Guess control (judgement): for every cue "category + first letter" at
//    least two other common members with that letter stay outside the pool:
//    OBST P Pflaume, Papaya; A Apfel, Aprikose; M Mandarine, Melone; H
//    Heidelbeere, Holunderbeere. VOGEL S Star, Storch; F Falke, Fasan; M
//    Möwe, Milan; T Truthahn, Turmfalke. BAUM B Buche, Birnbaum; P Pinie,
//    Platane; A Apfelbaum, Akazie; K Kiefer, Kirschbaum. SPORTART B Boxen,
//    Badminton; R Rudern, Rugby; T Tischtennis, Turnen; V Völkerball,
//    Voltigieren (thin: few common sports begin with V). KÖRPERTEIL K Kopf,
//    Kinn; H Hand, Hüfte; N Nacken, Nabel; Z Zunge, Zahn. FISCH K Kabeljau,
//    Karausche; H Hai, Hecht; F Flunder, Felchen; S Seelachs, Scholle. FRUIT
//    P Pear, Peach; G Grapefruit, Guava; S Starfruit, Satsuma (thin); M
//    Melon, Mandarin. BIRD S Swallow, Starling; C Cardinal, Canary; P
//    Parrot, Penguin; H Heron, Hummingbird. TREE M Magnolia, Mahogany; S
//    Sycamore, Sequoia; B Beech, Baobab; P Palm, Poplar. SPORT B Baseball,
//    Boxing; R Running, Rowing; S Soccer, Skiing; H Handball, High jump. BODY
//    PART K Kidney, Knuckle; F Foot, Face; N Neck, Nail; H Head, Hip. FISH B
//    Barracuda, Bluegill; G Grouper, Guppy; H Halibut, Haddock; C Cod, Carp.
//    The rank-1 member is left out: Apfel, Amsel, Eiche, Fußball, Kopf, Hai /
//    Apple, Eagle, Oak, Football, Leg, Salmon. The norm check corrected two
//    English assumptions (Eagle is rank 1 and Robin rank 2; Leg is rank 1
//    and Arm rank 2) and found shared first ranks (Fußball, Handball and
//    Schwimmen; Salmon and Trout), so Handball and Trout left the pools. It
//    did not contradict Apfel, Amsel, Fußball, Apple, Oak and Football;
//    Eiche, Kopf and Hai are unchecked (their categories are pending).
// 5. Length balance (sum of letters): German set 1 = 71, set 2 = 74, half A
//    = 67, half B = 78; English set 1 = 73, set 2 = 70, half A = 67, half B =
//    76. Within a category the two sets differ by at most 2 letters, the two
//    halves overall by at most 10. Exception: the German halves differ by 11
//    (Volleyball; Segeln, the alternative, would leave the SPORTART sets 4
//    letters apart).
// 6. No colour words (hence no Orange in either pool), no brand or proper
//    names, no British/American spelling variants, nothing aversive.
// 7. Overlaps: no target, variant or practice word stands in another task's
//    word pool (every *Materials.ts module and serialPositionLogic.ts; the
//    test re-checks the pools present at the merge, the Batch 5 siblings
//    included). Category names are exempt: they are shown, not learned
//    ("Vogel" is a word of Learning and rating words, "Baum" and "Fisch" of
//    Word or Nonword?). Exceptions (norm-check proposals without an
//    overlap-free alternative; the test lists exactly these): Tennis (a
//    target in the German pool of Word or Nonword?), Nose and Hand (in its
//    English pool; Mouth, the alternative to Hand, too), Finger (in its
//    German pool and in a sentence of Choosing a room) and its plural Fingers (in a sentence of Counting bounces).
// 8. Runtime copy: no stimulus text (words, categories, stems, cues,
//    practice words, the panel's words) is changed by the German interface's
//    DOM rewrite; the task has no substring entry of its own, and every word
//    is rendered in its own element with lang="de" or lang="en". "No", the
//    two-letter stem of Nose, is a key in the tables of four other tasks
//    (not in the shared table, not in this task's), and the English pool
//    runs with the English interface only, which has no rewrite.
//
// Accepted variants besides the base form (plurals and common side forms);
// the words with the same plural form or without a common plural are listed
// apart, so a test can check that every target is covered.

import { RIF_MATERIAL_VERSIONS } from "./taskMetadata"
import { localeInfo, materialLanguage } from "../locale"
import { defineMaterialSpec, isMaterialLanguageOf, isMaterialVersionOf, variantOf } from "./material/resolve"

export type RifLanguage = "de" | "en"
export type RifHalf = "A" | "B"
export type RifSetNumber = 1 | 2
export type RifLetter = "a" | "b" | "c" | "d"
export const RIF_LETTERS: readonly RifLetter[] = ["a", "b", "c", "d"]

export interface RifCategory {
    // 1 ... 6
    index: number
    // shown in capitals; never typed
    label: string
    half: RifHalf
    // the words a, b (set 1) and c, d (set 2)
    words: readonly [string, string, string, string]
}

export interface RifPractice {
    category: string
    // the two practice pairs in this order (WETTER - Hagel, WETTER - Sturm)
    words: readonly [string, string]
    // the two sample questions: first in the interim format (two letters),
    // then in the final format (one letter)
    questions: readonly [{ word: string; stem: string }, { word: string; stem: string }]
}

export interface RifMaterial {
    language: RifLanguage
    materialVersion: string
    categories: readonly RifCategory[]
    // accepted forms besides the base form, by target or practice word
    variants: Readonly<Record<string, readonly string[]>>
    // targets whose plural is the base form, and targets without a common plural
    samePlural: readonly string[]
    noPlural: readonly string[]
    practice: RifPractice
}

export const RIF_MATERIALS: Readonly<Record<RifLanguage, RifMaterial>> = {
    de: {
        language: "de",
        materialVersion: RIF_MATERIAL_VERSIONS.de,
        categories: [
            { index: 1, label: "OBST", half: "A", words: ["Pfirsich", "Ananas", "Mango", "Himbeere"] },
            { index: 2, label: "VOGEL", half: "B", words: ["Spatz", "Fink", "Meise", "Taube"] },
            { index: 3, label: "BAUM", half: "A", words: ["Birke", "Pappel", "Ahorn", "Kastanie"] },
            { index: 4, label: "SPORTART", half: "B", words: ["Basketball", "Reiten", "Tennis", "Volleyball"] },
            { index: 5, label: "KÖRPERTEIL", half: "A", words: ["Knie", "Hals", "Nase", "Zehe"] },
            { index: 6, label: "FISCH", half: "B", words: ["Karpfen", "Hering", "Forelle", "Sardine"] }
        ],
        variants: {
            Pfirsich: ["Pfirsiche"],
            Ananas: ["Ananasse"],
            Mango: ["Mangos"],
            Himbeere: ["Himbeeren"],
            Spatz: ["Spatzen"],
            Fink: ["Finken"],
            Meise: ["Meisen"],
            Taube: ["Tauben"],
            Birke: ["Birken"],
            Pappel: ["Pappeln"],
            Ahorn: ["Ahorne"],
            Kastanie: ["Kastanien"],
            Hals: ["Hälse"],
            Nase: ["Nasen"],
            Zehe: ["Zeh", "Zehen"],
            Hering: ["Heringe"],
            Forelle: ["Forellen"],
            Sardine: ["Sardinen"],
            Sturm: ["Stürme"]
        },
        samePlural: ["Ananas", "Knie", "Karpfen"],
        noPlural: ["Basketball", "Reiten", "Tennis", "Volleyball"],
        practice: {
            category: "WETTER",
            words: ["Hagel", "Sturm"],
            questions: [{ word: "Sturm", stem: "St" }, { word: "Hagel", stem: "H" }]
        }
    },
    en: {
        language: "en",
        materialVersion: RIF_MATERIAL_VERSIONS.en,
        categories: [
            { index: 1, label: "FRUIT", half: "A", words: ["Pineapple", "Grape", "Strawberry", "Mango"] },
            { index: 2, label: "BIRD", half: "B", words: ["Sparrow", "Crow", "Pigeon", "Hawk"] },
            { index: 3, label: "TREE", half: "A", words: ["Maple", "Spruce", "Birch", "Pine"] },
            { index: 4, label: "SPORT", half: "B", words: ["Basketball", "Rugby", "Swimming", "Hockey"] },
            { index: 5, label: "BODY PART", half: "A", words: ["Knee", "Finger", "Nose", "Hand"] },
            { index: 6, label: "FISH", half: "B", words: ["Bass", "Goldfish", "Herring", "Catfish"] }
        ],
        variants: {
            Pineapple: ["Pineapples"],
            Grape: ["Grapes"],
            Strawberry: ["Strawberries"],
            Mango: ["Mangos", "Mangoes"],
            Sparrow: ["Sparrows"],
            Crow: ["Crows"],
            Pigeon: ["Pigeons"],
            Hawk: ["Hawks"],
            Maple: ["Maples"],
            Spruce: ["Spruces"],
            Birch: ["Birches"],
            Pine: ["Pines"],
            Knee: ["Knees"],
            Finger: ["Fingers"],
            Nose: ["Noses"],
            Hand: ["Hands"],
            Bass: ["Basses"],
            Goldfish: ["Goldfishes"],
            Herring: ["Herrings"],
            Catfish: ["Catfishes"],
            Storm: ["Storms"]
        },
        samePlural: ["Bass", "Goldfish", "Catfish"],
        noPlural: ["Basketball", "Rugby", "Swimming", "Hockey"],
        practice: {
            category: "WEATHER",
            words: ["Hail", "Storm"],
            questions: [{ word: "Storm", stem: "St" }, { word: "Hail", stem: "H" }]
        }
    }
}

// the material registry's spec (src/lib/tasks/material): the current two
// versions (the retired 1.0 lists below stay readable)
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const RIF_MATERIAL_SPEC = defineMaterialSpec<RifMaterial>({
    taskName: "retrieval_induced_forgetting",
    kinds: ["words"],
    variants: [
        { language: "de", version: RIF_MATERIALS.de.materialVersion, material: RIF_MATERIALS.de },
        { language: "en", version: RIF_MATERIALS.en.materialVersion, material: RIF_MATERIALS.en }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const RIF_LANGUAGES = RIF_MATERIAL_SPEC.variants.map((variant) => variant.language)

// German devices get the German pool, every other locale the English one
export function rifLanguageOf(locale: string | null | undefined): RifLanguage {
    return variantOf(RIF_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, RIF_LANGUAGES)).language as RifLanguage
}

export function isRifLanguage(value: unknown): value is RifLanguage {
    return isMaterialLanguageOf(RIF_MATERIAL_SPEC, value)
}

// the material of a stored language, the German one for anything else
export function rifMaterialOf(language: unknown): RifMaterial {
    return RIF_MATERIALS[isRifLanguage(language) ? language : "de"]
}

// The retired word material of task version 1.0 (v0.19.2 to v0.20.8): per
// material version the items whose word the norm check replaced, with the
// old word. A session of 1.0 keeps its summaries, and they record item ids,
// not words: the projector's panel shows these words for runs of the old
// version, and the word table leaves the replaced items of such runs out
// (its rows carry the current words). Old words are shown, never scored again.
export const RIF_RETIRED_WORDS: Readonly<Record<string, { language: RifLanguage; words: Readonly<Record<string, string>> }>> = {
    "rif-de-1": { language: "de", words: { "2b": "Rabe", "4c": "Turnen", "4d": "Handball" } },
    "rif-en-1": { language: "en", words: { "1c": "Blueberry", "3d": "Cedar", "5b": "Shoulder", "5c": "Elbow", "5d": "Thumb", "6a": "Trout", "6d": "Sardine" } }
}

export function isRifRetiredVersion(value: unknown): value is string {
    return typeof value === "string" && Object.prototype.hasOwnProperty.call(RIF_RETIRED_WORDS, value)
}

// the task version whose runs saw the retired lists: a summary of a later
// version with a retired material version comes from a page opened before
// the update (computed again after a reload from its stored answers)
export const RIF_RETIRED_TASK_VERSION = "1.0"

// the item's word in this retired material version is one the norm check replaced
export function isRifReplacedItem(language: RifLanguage, itemId: string, materialVersion: unknown): boolean {
    if (!isRifRetiredVersion(materialVersion)) return false
    const retired = RIF_RETIRED_WORDS[materialVersion]
    return retired.language === language && Object.prototype.hasOwnProperty.call(retired.words, itemId)
}

// the material versions a summary may name: the current two and the retired ones
export function isRifKnownMaterialVersion(value: unknown): value is string {
    return isMaterialVersionOf(RIF_MATERIAL_SPEC, value) || isRifRetiredVersion(value)
}

// the material a run of this language and material version saw: a retired
// version gets its old words in the current structure (categories, halves,
// practice), every other value the current material of the language
export function rifMaterialForVersion(language: RifLanguage, materialVersion: unknown): RifMaterial {
    const current = RIF_MATERIALS[language]
    if (!isRifRetiredVersion(materialVersion) || RIF_RETIRED_WORDS[materialVersion].language !== language) return current
    const retired = RIF_RETIRED_WORDS[materialVersion].words
    return {
        ...current,
        materialVersion,
        categories: current.categories.map((category) => ({
            ...category,
            words: RIF_LETTERS.map((letter, index) => retired[`${category.index}${letter}`] ?? category.words[index]) as unknown as readonly [string, string, string, string]
        }))
    }
}

// the projector panel's material of a language for the material versions of
// a session's runs: the current lists whenever a run used them (or none is
// known), the retired lists of 1.0 when only they were used
export function rifPanelMaterial(language: RifLanguage, materialVersions: readonly unknown[]): RifMaterial {
    const current = RIF_MATERIALS[language]
    if (materialVersions.includes(current.materialVersion)) return current
    const retired = materialVersions.find((version) => isRifRetiredVersion(version) && RIF_RETIRED_WORDS[version].language === language)
    return retired === undefined ? current : rifMaterialForVersion(language, retired)
}

// --- items ---------------------------------------------------------------------------------------

export interface RifItem {
    // "1a" ... "6d"
    id: string
    category: RifCategory
    letter: RifLetter
    // 1 = a, b; 2 = c, d
    set: RifSetNumber
    word: string
}

export function rifSetOf(letter: RifLetter): RifSetNumber {
    return letter === "a" || letter === "b" ? 1 : 2
}

// the 24 items of a pool in the base order 1a, 1b, 1c, 1d, 2a ... 6d
export function rifItems(material: RifMaterial): RifItem[] {
    return material.categories.flatMap((category) => RIF_LETTERS.map((letter, index) => ({
        id: `${category.index}${letter}`,
        category,
        letter,
        set: rifSetOf(letter),
        word: category.words[index]
    })))
}

export const RIF_ITEM_IDS: readonly string[] = rifItems(RIF_MATERIALS.de).map((item) => item.id)

export function isRifItemId(value: unknown): value is string {
    return typeof value === "string" && RIF_ITEM_IDS.includes(value)
}

export function rifItemOf(material: RifMaterial, id: string): RifItem | null {
    return rifItems(material).find((item) => item.id === id) ?? null
}

// the cue of a question: the first two letters (interim quiz), the first
// letter (final quiz), as written
export function rifStem(word: string, letters: 1 | 2): string {
    return Array.from(word).slice(0, letters).join("")
}

// every target word of a pool in the base order
export function rifTargets(material: RifMaterial): string[] {
    return rifItems(material).map((item) => item.word)
}

// the accepted forms of a target or practice word besides the base form
export function rifVariantsOf(material: RifMaterial, word: string): readonly string[] {
    return material.variants[word] ?? []
}

// every word a student sees in a run of this pool: the 24 targets and the
// two practice words (the "other shown word" of the scoring)
export function rifShownWords(material: RifMaterial): string[] {
    return [...rifTargets(material), ...material.practice.words]
}

// every stimulus text of a pool: the words, the categories, the stems of
// both quizzes and of the practice, the practice words and the category of
// the practice (the runtime-copy check and the fit tests)
export function rifStimulusTexts(material: RifMaterial): string[] {
    const items = rifItems(material)
    return [
        ...items.map((item) => item.word),
        ...material.categories.map((category) => category.label),
        ...items.map((item) => rifStem(item.word, 2)),
        ...items.map((item) => rifStem(item.word, 1)),
        ...material.practice.words,
        material.practice.category,
        ...material.practice.questions.map((question) => question.stem)
    ]
}

// the words of a pool by half and set, for the projector's panel and the
// own result: per category its two words of the set
export function rifWordsOf(material: RifMaterial, category: RifCategory, set: RifSetNumber): readonly [string, string] {
    return set === 1 ? [category.words[0], category.words[1]] : [category.words[2], category.words[3]]
}
