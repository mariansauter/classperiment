import type { RuntimeReplacementTable } from "./types"

// What runtimeLocalization writes for a text: the exact entry, then every
// substring entry (longest first). Pure, so the tests can check that no
// stimulus (affective priming's word material) is ever changed.
export function applyRuntimeReplacements(value: string, replacements: RuntimeReplacementTable): string {
    let translated = Object.prototype.hasOwnProperty.call(replacements.exact, value) ? replacements.exact[value] : value

    for (const [from, to] of replacements.substringEntries) {
        if (translated.includes(from)) {
            translated = translated.split(from).join(to)
        }
    }

    return translated
}
