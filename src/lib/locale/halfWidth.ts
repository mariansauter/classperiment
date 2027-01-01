import { stripBidiMarks } from "./bidi"

// A Chinese or Japanese input method can type full-width digits, letters and
// signs (U+FF01 to U+FF5E). This gives the ASCII character for each of them
// and leaves everything else alone. Not Unicode NFKC: that would also turn
// characters of a Latin keyboard into digits (5 with a raised 2 into 52, a
// half sign into 1/2), and an entry that is refused today would count.
// An Arabic or Persian keyboard types digits of its own (U+0660 to U+0669,
// U+06F0 to U+06F9) with a decimal, a thousands and a percent sign (U+066B,
// U+066C, U+066A): they become the ASCII ones too, and direction marks that
// came along with a copied number are dropped.
export function toHalfWidth(text: string): string {
    return stripBidiMarks(text)
        .replace(/[\uff01-\uff5e]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0))
        .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (char) => String(char.charCodeAt(0) & 0xf))
        .replace(/[\u066a-\u066c]/g, (sign) => "%.,"[sign.charCodeAt(0) - 0x66a])
}

// the first maxDigits digits of what was typed
export function typedDigits(text: string, maxDigits: number): string {
    return toHalfWidth(text).replace(/\D/g, "").slice(0, maxDigits)
}
