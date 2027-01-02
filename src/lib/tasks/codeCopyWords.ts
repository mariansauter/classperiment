import { localeInfo } from "../locale"
import { HEARTS_AND_FLOWERS_MATERIAL_SPEC, LEFT_RIGHT_MATERIAL_SPEC, STROOP_SHORT_MATERIAL_SPEC } from "./material/neutralSpecs"
import { resolveMaterial } from "./material/resolve"

// The stimulus words of the three runners that kept their copy in code until
// v0.23 (stroop.tsx, left_right.tsx, hearts_and_flowers.tsx). Their interface
// copy is English and translated by the runtime copy like every other task;
// the words are stimuli and stay here, per material language, in a module
// without JSX so the tests can read them (tests/codeCopyWords.test.ts).
// Relative imports only.

// The colour words, the stimuli, per material language (never runtime copy:
// no key may equal a stimulus). The keys R and B stay. A language whose slot
// is null shows the English words; filling a slot also needs the language in
// STROOP_SHORT_MATERIAL_SPEC (material/neutralSpecs.ts), so the material
// registry, the badge and the class result follow
// (tests/codeCopyWords.test.ts keeps both in step).
export type StroopWords = Readonly<{ RED: string; BLUE: string }>
export const STROOP_WORDS: Readonly<Record<string, StroopWords | null>> = {
    en: { RED: "RED", BLUE: "BLUE" },
    de: { RED: "ROT", BLUE: "BLAU" },
    // owner's decision of 2026-11-13: the words follow the language, the keys R and B do not;
    // the slots are material languages (base language: a pt-BR page gets "pt")
    fr: { RED: "ROUGE", BLUE: "BLEU" },
    es: { RED: "ROJO", BLUE: "AZUL" },
    it: { RED: "ROSSO", BLUE: "BLU" },
    pt: { RED: "VERMELHO", BLUE: "AZUL" },
    el: { RED: "ΚΟΚΚΙΝΟ", BLUE: "ΜΠΛΕ" },
    pl: { RED: "CZERWONY", BLUE: "NIEBIESKI" },
    tr: { RED: "KIRMIZI", BLUE: "MAVİ" },
    zh: { RED: "红", BLUE: "蓝" },
    ja: { RED: "赤", BLUE: "青" },
    ar: { RED: "أحمر", BLUE: "أزرق" },
    fa: { RED: "قرمز", BLUE: "آبی" },
    he: { RED: "אדום", BLUE: "כחול" },
    hu: { RED: "PIROS", BLUE: "KÉK" }
}

export function stroopWords(locale: string): StroopWords {
    const language = resolveMaterial(STROOP_SHORT_MATERIAL_SPEC, localeInfo(locale).code).materialLanguage
    return (Object.prototype.hasOwnProperty.call(STROOP_WORDS, language) ? STROOP_WORDS[language] : null) ?? (STROOP_WORDS.en as StroopWords)
}

// The words LEFT and RIGHT, the stimuli, per material language (never runtime
// copy: no key may equal a stimulus); the instructions' key labels name them
// too. A language whose slot is null shows the English words; filling a slot
// also needs the language in LEFT_RIGHT_MATERIAL_SPEC
// (material/neutralSpecs.ts), so the material registry, the badge and the
// class result follow (tests/codeCopyWords.test.ts keeps both in step).
export type LeftRightWords = Readonly<{ left: string; right: string }>
export const LEFT_RIGHT_WORDS: Readonly<Record<string, LeftRightWords | null>> = {
    en: { left: "LEFT", right: "RIGHT" },
    de: { left: "LINKS", right: "RECHTS" },
    fr: { left: "GAUCHE", right: "DROITE" },
    es: { left: "IZQUIERDA", right: "DERECHA" },
    it: { left: "SINISTRA", right: "DESTRA" },
    pt: { left: "ESQUERDA", right: "DIREITA" },
    el: { left: "ΑΡΙΣΤΕΡΑ", right: "ΔΕΞΙΑ" },
    pl: { left: "LEWO", right: "PRAWO" },
    tr: { left: "SOL", right: "SAĞ" },
    zh: { left: "左", right: "右" },
    ja: { left: "左", right: "右" },
    ar: { left: "يسار", right: "يمين" },
    fa: { left: "چپ", right: "راست" },
    he: { left: "שמאל", right: "ימין" },
    hu: { left: "BAL", right: "JOBB" }
}

export function leftRightWords(locale: string): LeftRightWords {
    const language = resolveMaterial(LEFT_RIGHT_MATERIAL_SPEC, localeInfo(locale).code).materialLanguage
    return (Object.prototype.hasOwnProperty.call(LEFT_RIGHT_WORDS, language) ? LEFT_RIGHT_WORDS[language] : null) ?? (LEFT_RIGHT_WORDS.en as LeftRightWords)
}

// The words "heart" and "flower", the stimuli (shown in capitals), per
// material language (never runtime copy: no key may equal a stimulus); the
// rules in the instructions name them in capitals. A language whose slot is
// null shows the English words; filling a slot also needs the language in
// HEARTS_AND_FLOWERS_MATERIAL_SPEC (material/neutralSpecs.ts), so the
// material registry and the badge follow (tests/codeCopyWords.test.ts keeps
// both in step).
export type HeartsWords = Readonly<{ heart: string; flower: string; ruleHeart: string; ruleFlower: string }>
export const HEARTS_WORDS: Readonly<Record<string, HeartsWords | null>> = {
    en: { heart: "heart", flower: "flower", ruleHeart: "HEART", ruleFlower: "FLOWER" },
    de: { heart: "herz", flower: "blume", ruleHeart: "HERZ", ruleFlower: "BLUME" },
    fr: { heart: "cœur", flower: "fleur", ruleHeart: "CŒUR", ruleFlower: "FLEUR" },
    es: { heart: "corazón", flower: "flor", ruleHeart: "CORAZÓN", ruleFlower: "FLOR" },
    it: { heart: "cuore", flower: "fiore", ruleHeart: "CUORE", ruleFlower: "FIORE" },
    pt: { heart: "coração", flower: "flor", ruleHeart: "CORAÇÃO", ruleFlower: "FLOR" },
    el: { heart: "καρδιά", flower: "λουλούδι", ruleHeart: "ΚΑΡΔΙΑ", ruleFlower: "ΛΟΥΛΟΥΔΙ" },
    pl: { heart: "serce", flower: "kwiat", ruleHeart: "SERCE", ruleFlower: "KWIAT" },
    tr: { heart: "kalp", flower: "çiçek", ruleHeart: "KALP", ruleFlower: "ÇİÇEK" },
    zh: { heart: "心", flower: "花", ruleHeart: "心", ruleFlower: "花" },
    ja: { heart: "ハート", flower: "花", ruleHeart: "ハート", ruleFlower: "花" },
    ar: { heart: "قلب", flower: "زهرة", ruleHeart: "قلب", ruleFlower: "زهرة" },
    fa: { heart: "قلب", flower: "گل", ruleHeart: "قلب", ruleFlower: "گل" },
    he: { heart: "לב", flower: "פרח", ruleHeart: "לב", ruleFlower: "פרח" },
    hu: { heart: "szív", flower: "virág", ruleHeart: "SZÍV", ruleFlower: "VIRÁG" }
}

export function heartsWords(locale: string): HeartsWords {
    const language = resolveMaterial(HEARTS_AND_FLOWERS_MATERIAL_SPEC, localeInfo(locale).code).materialLanguage
    return (Object.prototype.hasOwnProperty.call(HEARTS_WORDS, language) ? HEARTS_WORDS[language] : null) ?? (HEARTS_WORDS.en as HeartsWords)
}

// The print of a stimulus word in a language whose words are longer than the
// German and English ones the three layouts were built for (BLAU, RECHTS,
// FLOWER; v0.23: VERMELHO, IZQUIERDA, CORAZÓN). Measured on a phone in
// landscape (stage 428 px between the touch rails): VERMELHO at the class size
// is 636 px wide, IZQUIERDA leaves the left and the right position 94 px
// apart instead of 177. Such a language keeps the class size where there is
// room and shrinks with the stage where there is not, so that its longest
// word takes the room the reference word takes; both words of a language get
// the same print. null for a language without longer words: English and
// German keep their classes and their sizes to the pixel. The style feeds
// .stimulus-word-fit (globals.css); the stage is the size container.
export type WordFit = Readonly<Record<"--word-letters" | "--word-room" | "--word-room-fallback" | "--word-size", string>>

function wordFit(shown: readonly string[], referenceLetters: number, room: string, fallback: string, size: string): WordFit | null {
    const letters = Math.max(...shown.map((word) => [...word].length))
    if (letters <= referenceLetters) return null
    return { "--word-letters": String(letters), "--word-room": room, "--word-room-fallback": fallback, "--word-size": size }
}

// BLAU is 71 % of the stage at 0.83 em a letter; without container units the
// stage counts as 58 % of the viewport (the phone in landscape)
export function stroopWordFit(words: StroopWords): WordFit | null {
    return wordFit(Object.values(words), 4, "86cqw", "50vw", "6rem")
}

// the sample in the instructions (3rem, no size container): the room of four letters
export function stroopSampleFit(words: StroopWords): WordFit | null {
    return wordFit(Object.values(words), 4, "12rem", "12rem", "3rem")
}

// RECHTS is 51 % of the stage at 0.92 em a letter; the distance between the two positions is the manipulation
export function leftRightWordFit(words: LeftRightWords): WordFit | null {
    return wordFit(Object.values(words), 6, "55cqw", "32vw", "clamp(2.5rem, 10vmin, 3.75rem)")
}

// FLOWER's letters are 43 % of the stage at 0.9 em a letter (the box adds its padding)
export function heartsWordFit(words: HeartsWords): WordFit | null {
    return wordFit([words.heart, words.flower], 6, "48cqw", "28vw", "2.25rem")
}
