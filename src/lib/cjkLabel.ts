// Labels in Chinese and Japanese. They have no spaces, so code
// that wraps at spaces leaves them on one line, and their characters are 1 em
// wide, about twice a Latin one, so a width estimated from the number of
// characters is too small. The figures call these helpers only for a label
// that holds such characters (hasCjk); every other label keeps its own code.
// Widths are counted in Latin characters of `charEm` em, the unit the figures
// already use. Relative imports only: the node tests load this file.
import { graphemesOf, railScriptOf } from "./touchRailLabel"

// a line does not start with closing punctuation, small kana or the long-vowel
// mark, and does not end with an opening bracket or quotation mark
const NOT_AT_START = /^[\u3001\u3002\uff0c\uff0e\uff1a\uff1b\uff01\uff1f\uff05\uff09\uff3d\uff5d\u3009\u300b\u300d\u300f\u3011\u3015\u3017\u2019\u201d\u2026\u30fb\u30fc\u30fd\u30fe\u3005\u309d\u309e\u3041\u3043\u3045\u3047\u3049\u3063\u3083\u3085\u3087\u308e\u30a1\u30a3\u30a5\u30a7\u30a9\u30c3\u30e3\u30e5\u30e7\u30ee\u30f5\u30f6%,.:;!?)\]}]/
const NOT_AT_END = /[\uff08\uff3b\uff5b\u3008\u300a\u300c\u300e\u3010\u3014\u3016\u2018\u201c(\[{]$/
// a dash stays with what follows it, as in pairedMeasuresLayout.ts
const DASH_ONLY = /^[\u2212\u2013-]$/

const isWide = (grapheme: string) => railScriptOf(grapheme) === "hans"

// Chinese characters, kana, and full-width punctuation, letters and digits
export function hasCjk(text: string): boolean {
    for (const char of text) if (isWide(char)) return true
    return false
}

// a label's width in Latin characters; without CJK characters its length, as before
export function labelChars(text: string, charEm: number): number {
    if (!hasCjk(text)) return text.length
    const graphemes = graphemesOf(text)
    const wide = graphemes.filter(isWide).length
    return graphemes.length - wide + wide / charEm
}

// what stays together on a line: one CJK character with its punctuation, or a
// Latin word; gap: a space stands before it
interface Unit {
    text: string
    gap: boolean
}

function unitsOf(label: string): Unit[] {
    const units: Unit[] = []
    let gap = false
    let wideBefore = false
    for (const grapheme of graphemesOf(label.trim())) {
        if (grapheme.trim() === "") {
            gap = true
            continue
        }
        const wide = isWide(grapheme)
        const last = units[units.length - 1]
        const joins = last !== undefined
            && (DASH_ONLY.test(last.text) || NOT_AT_START.test(grapheme) || (!gap && ((!wide && !wideBefore) || NOT_AT_END.test(last.text))))
        if (joins) last.text += gap ? ` ${grapheme}` : grapheme
        else units.push({ text: grapheme, gap })
        gap = false
        wideBefore = wide
    }
    return units
}

function textOf(units: readonly Unit[]): string {
    return units.map((unit, index) => (index > 0 && unit.gap ? ` ${unit.text}` : unit.text)).join("")
}

function pack(units: readonly Unit[], maxChars: number, charEm: number): Unit[][] {
    const lines: Unit[][] = []
    for (const unit of units) {
        const last = lines[lines.length - 1]
        if (last && labelChars(textOf([...last, unit]), charEm) <= maxChars) last.push(unit)
        else lines.push([unit])
    }
    return lines
}

// The label in lines of at most maxChars Latin characters, broken between
// characters (a longer Latin word stands alone). The lines are about equally
// long, so no single character is left on the last one. Beyond maxLines the
// last line takes the rest, as the figures do with Latin labels.
export function wrapCjkLabel(label: string, maxChars: number, charEm: number, maxLines = Infinity): string[] {
    const units = unitsOf(label)
    let lines = pack(units, maxChars, charEm)
    if (lines.length > maxLines) return [...lines.slice(0, maxLines - 1).map(textOf), textOf(lines.slice(maxLines - 1).flat())]
    for (let narrower = Math.ceil(maxChars) - 1; narrower > 0; narrower -= 1) {
        const next = pack(units, narrower, charEm)
        if (next.length !== lines.length) break
        lines = next
    }
    return lines.map(textOf)
}

// the label in two lines of about equal width (one character stays one line)
export function halveCjkLabel(label: string, charEm: number): string[] {
    const units = unitsOf(label)
    let best = [label]
    let bestWidth = Infinity
    for (let split = 1; split < units.length; split += 1) {
        const lines = [textOf(units.slice(0, split)), textOf(units.slice(split))]
        const width = Math.max(...lines.map((line) => labelChars(line, charEm)))
        if (width < bestWidth) {
            best = lines
            bestWidth = width
        }
    }
    return best
}

// a line cut to maxChars Latin characters, the last one an ellipsis
export function cutCjkLabel(line: string, maxChars: number, charEm: number): string {
    if (labelChars(line, charEm) <= maxChars) return line
    const kept = graphemesOf(line)
    while (kept.length > 0 && labelChars(kept.join(""), charEm) > maxChars - 1) kept.pop()
    return `${kept.join("").trimEnd()}\u2026`
}
