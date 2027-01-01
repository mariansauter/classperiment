// Sentences of Chinese and Japanese texts: they end in full-width signs and
// follow each other without a space. Texts in other scripts are joined with a
// space, as before.
const CJK_END = /[\u2e80-\u2fdf\u3000-\u9fff\uf900-\ufaff\uff01-\uff60][\u2019\u201d]*$/

// a text whose last character is a CJK one (a closing quotation mark after it does not count)
export function endsInCjk(text: string): boolean {
    return CJK_END.test(text)
}

export function joinSentences(first: string, second: string): string {
    return endsInCjk(first) ? `${first}${second}` : `${first} ${second}`
}
