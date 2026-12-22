// The emphasis of the support page's "why" section: `why.emphasis` is an exact
// substring of one paragraph, shown in bold. A paragraph that does not contain
// it (a translation drifted, or the pseudo locale) is shown plain.
// tests/supportLink.test.ts checks that every language's emphasis occurs.

export type EmphasisParts = { before: string; emphasis: string; after: string }

// the paragraph split around the first occurrence of the emphasis, or null
export function splitEmphasis(paragraph: string, emphasis: string): EmphasisParts | null {
    if (!emphasis) return null
    const at = paragraph.indexOf(emphasis)
    if (at < 0) return null
    return { before: paragraph.slice(0, at), emphasis, after: paragraph.slice(at + emphasis.length) }
}
