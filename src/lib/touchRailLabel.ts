// Font size of a touch-rail label (components/ui/touch-rail-button.tsx).
// The rails are a share of the viewport (minmax(88px, 11vw)), about 93 px
// on an 844x390 phone, so a long single word such as the German
// "Verschieden" or "Spiegelbild" at the old 20 px stuck out of the rail.
// The size now follows the rail's own width (container query units) and the
// label's longest word: the semibold UI font needs about 0.53 em per
// character, so 100cqw / (0.53 × chars) ≈ 190cqw / chars keeps the word on
// one line; 170 leaves a margin. Short labels keep their old size (the cap,
// 1rem on phones and 1.25rem from md up, set by the component), and the
// floor keeps long words legible. Anything that still does not fit
// hyphenates (break-words hyphens-auto on the label) instead of overflowing.
//
// v0.22.0 (Batch 7, module D): a word is measured in graphemes (what the
// reader sees as one letter: "क्षि" is one, not four UTF-16 units), and each
// grapheme counts with the width of its script relative to Latin's 0.53 em:
// Cyrillic 0.56 em, Devanagari 0.80 em and Bengali 1.0 em per grapheme (a
// grapheme there is a whole syllable cluster), Chinese (and the other
// full-width East Asian characters) 1.0 em. A Chinese label has no spaces and
// is measured as one run (no splitting into words). A Latin word counts its
// graphemes exactly as before (same width, same CSS string), so en and de
// labels are byte-identical.

export const RAIL_LABEL_WIDTH_FACTOR = 170
export const RAIL_LABEL_MIN_REM = 0.75

// the em width per grapheme of each script in the semibold UI font, measured
// with canvas measureText at weight 600 (Batch 7 module D report): latn 0.53
// (Public Sans, "Verschieden" 0.531), cyrl 0.56 (Segoe UI 0.569, Roboto 0.552),
// hans 1.0 (full-width ideographs), deva 0.80 (Nirmala UI 0.785), beng 1.0
// (Nirmala UI 0.99)
export const RAIL_SCRIPT_EM = { latn: 0.53, cyrl: 0.56, hans: 1.0, deva: 0.8, beng: 1.0 } as const
export type RailScript = keyof typeof RAIL_SCRIPT_EM

// [from, to, script]: the code points that are not drawn at Latin width
const SCRIPT_RANGES: ReadonlyArray<readonly [number, number, RailScript]> = [
    [0x0400, 0x052f, "cyrl"],
    [0x0900, 0x097f, "deva"],
    [0x0980, 0x09ff, "beng"],
    [0x1100, 0x11ff, "hans"],
    [0x1c80, 0x1c8f, "cyrl"],
    [0x2de0, 0x2dff, "cyrl"],
    [0x2e80, 0x2fdf, "hans"],
    [0x3000, 0x303f, "hans"],
    [0x3040, 0x30ff, "hans"],
    [0x3100, 0x312f, "hans"],
    [0x3130, 0x318f, "hans"],
    [0x31a0, 0x31ff, "hans"],
    [0x3400, 0x4dbf, "hans"],
    [0x4e00, 0x9fff, "hans"],
    [0xa640, 0xa69f, "cyrl"],
    [0xa8e0, 0xa8ff, "deva"],
    [0xac00, 0xd7af, "hans"],
    [0xf900, 0xfaff, "hans"],
    [0xff00, 0xff60, "hans"],
    [0xffe0, 0xffe6, "hans"],
    [0x20000, 0x3ffff, "hans"]
]

// the script of a grapheme, from its first code point
export function railScriptOf(grapheme: string): RailScript {
    const codePoint = grapheme.codePointAt(0) ?? 0
    if (codePoint < 0x0400) return "latn"
    for (const [from, to, script] of SCRIPT_RANGES) {
        if (codePoint < from) break
        if (codePoint <= to) return script
    }
    return "latn"
}

type GraphemeSegmenter = { segment(input: string): Iterable<{ segment: string }> }
type SegmenterConstructor = new (locales?: string, options?: { granularity: "grapheme" }) => GraphemeSegmenter
let segmenter: GraphemeSegmenter | null | undefined

// below U+0300 (Latin, Latin-1, Latin Extended, no combining marks) every
// UTF-16 unit is a grapheme of Latin width: the fast path for en and de
const PLAIN_LATIN = /^[\u0000-\u02ff]*$/

// the graphemes of a word; without Intl.Segmenter, one per UTF-16 unit (as before)
export function graphemesOf(word: string): string[] {
    if (PLAIN_LATIN.test(word)) return word.split("")
    if (segmenter === undefined) {
        const Segmenter = (Intl as unknown as { Segmenter?: SegmenterConstructor }).Segmenter
        segmenter = Segmenter ? new Segmenter(undefined, { granularity: "grapheme" }) : null
    }
    if (!segmenter) return word.split("")
    return Array.from(segmenter.segment(word), (part) => part.segment)
}

// words are separated by spaces and the slash of two-rule labels
// ("Vowel / Odd", "Konsonant / Gerade"); a Chinese run has neither and stays whole
function wordsOf(label: string): string[] {
    return label.split(/[\s/]+/)
}

// a word's width in Latin characters: graphemes, each weighted by its script's
// em width relative to Latin's (a Latin-only word: its grapheme count, an integer)
export function getWordWidth(word: string): number {
    if (PLAIN_LATIN.test(word)) return word.length
    let latin = 0
    let other = 0
    for (const grapheme of graphemesOf(word)) {
        const script = railScriptOf(grapheme)
        if (script === "latn") latin += 1
        else other += RAIL_SCRIPT_EM[script]
    }
    return other === 0 ? latin : latin + other / RAIL_SCRIPT_EM.latn
}

// the longest word in graphemes
export function getLongestWordLength(label: string): number {
    return wordsOf(label).reduce((longest, word) => Math.max(longest, PLAIN_LATIN.test(word) ? word.length : graphemesOf(word).length), 0)
}

// the widest word in Latin characters (equal to getLongestWordLength for Latin labels)
export function getLongestWordWidth(label: string): number {
    return wordsOf(label).reduce((widest, word) => Math.max(widest, getWordWidth(word)), 0)
}

// the container-relative part of the size, e.g. "15.45cqw" for an 11-letter word
export function getRailLabelFitSize(label: string): string {
    const chars = Math.max(getLongestWordWidth(label), 1)
    return `${(RAIL_LABEL_WIDTH_FACTOR / chars).toFixed(2)}cqw`
}

// The two rails of a task are sized from the same label (the one with the
// widest word), so "Gleich" and "Verschieden" appear at one size.
export function getSharedFitLabel(labels: string[]): string {
    return labels.reduce((longest, label) =>
        getLongestWordWidth(label) > getLongestWordWidth(longest) ? label : longest, "")
}

// The full CSS font-size; maxSize is the cap (a CSS length or var()).
export function getRailLabelFontSize(label: string, maxSize: string): string {
    return `clamp(${RAIL_LABEL_MIN_REM}rem, ${getRailLabelFitSize(label)}, ${maxSize})`
}
