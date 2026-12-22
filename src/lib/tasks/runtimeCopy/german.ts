import type { RuntimeSection, TaskRuntimeCopyEntry } from "./types"

// The German of an interface text that a task module holds in code (v0.23):
// the buttons, hints, status lines and result explanations a materials file
// carries next to its stimuli, and the screen-reader texts a logic module
// builds. The English text is the key, the German comes from the task's block
// in runtimeCopy/de/<task>.ts, as for every other runtime text, so the
// template lists the key and a further language supplies it as data: such a
// language gets the English material (the registry's fallback) and the DOM
// rewrite (runtimeLocalization) translates these English texts like the
// task's JSX. The German variant renders its German directly, as before, so
// the German page and its server HTML do not change.
//
// The exact entries of the named sections (the sections that render the text:
// the DOM rewrite of a further language looks there), else their substring
// entries, for a label glued to a value. A missing key
// never breaks a page: the English text stays and the key is recorded in
// germanCopyMisses, which tests/runtimeCopyGermanCode.test.ts requires to stay
// empty after walking every material's constants and function domains.
// Relative imports only (scripts/i18n/generateMaterialIndex.cjs runs the
// materials files in a vm).

export type GermanOf = (english: string) => string

// "<sections>: <English text>" of every lookup that found no German
export const germanCopyMisses = new Set<string>()

export function germanCopy(block: TaskRuntimeCopyEntry, ...sections: RuntimeSection[]): GermanOf {
    const tables = sections.map((name) => block[name]?.exact ?? {})
    // the substring pairs of these sections, longest first, for a label glued
    // to a value ("random order: " + "+0.43"), as the DOM rewrite applies them
    const substrings = sections
        .flatMap((name) => Object.entries(block[name]?.substring ?? {}))
        .sort(([left], [right]) => right.length - left.length)
    return (english) => {
        for (const table of tables) {
            if (Object.prototype.hasOwnProperty.call(table, english)) return table[english]
        }
        let german = english
        for (const [from, to] of substrings) {
            if (german.includes(from)) german = german.split(from).join(to)
        }
        if (german !== english) return german
        germanCopyMisses.add(`${sections.join("+")}: ${english}`)
        return english
    }
}

// An English value of a materials file with every text replaced by its German
// (strings, arrays, nested objects; a function returns the German of what the
// English function returns). Numbers, booleans and null stay as they are.
export function germanOfValue<T>(english: T, de: GermanOf): T {
    return convert(english, de) as T
}

function convert(value: unknown, de: GermanOf): unknown {
    if (typeof value === "string") return de(value)
    if (typeof value === "function") {
        const fn = value as (...args: unknown[]) => unknown
        const german = (...args: unknown[]) => convert(fn(...args), de)
        // the English function's arity, as callers and tests see it
        return Object.defineProperty(german, "length", { value: fn.length })
    }
    if (Array.isArray(value)) return value.map((item) => convert(item, de))
    if (value !== null && typeof value === "object") {
        return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, convert(item, de)]))
    }
    return value
}
