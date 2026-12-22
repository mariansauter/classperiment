// The fingerprint of a task's summary function, for tests/codebook.test.ts:
// the column descriptions of the codebook (src/lib/codebook/columnDescriptions.ts)
// were checked against the function's code, and this fingerprint tells when
// that code changes.

// The text of a top-level function or const in a module: from its declaration
// line up to the first line that is a lone closing brace (the end of a
// top-level body), both included.
export function functionSource(moduleText: string, name: string): string {
    const lines = moduleText.split(/\r?\n/)
    const declaration = new RegExp(`^(export\\s+)?(function\\s+${name}\\s*[<(]|const\\s+${name}\\s*[:=])`)
    const start = lines.findIndex((line) => declaration.test(line))
    if (start < 0) throw new Error(`no top-level function ${name}`)
    const end = lines.findIndex((line, index) => index > start && line.trimEnd() === "}")
    if (end < 0) throw new Error(`no end of the top-level function ${name}`)
    return lines.slice(start, end + 1).join("\n")
}

// FNV-1a (32 bit) over the texts with all whitespace removed, as 8 hex digits:
// a change of indentation or line endings keeps it, a change of code does not
export function fingerprintOf(texts: readonly string[]): string {
    let hash = 0x811c9dc5
    for (const character of texts.join("\n").replace(/\s+/g, "")) {
        const code = character.codePointAt(0) ?? 0
        hash ^= code
        hash = Math.imul(hash, 0x01000193) >>> 0
    }
    return hash.toString(16).padStart(8, "0")
}
