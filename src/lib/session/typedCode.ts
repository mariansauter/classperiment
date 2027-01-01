import { stripBidiMarks } from "../locale/bidi"
import { toHalfWidth } from "../locale/halfWidth"

// What a student types into the join field, turned into a session code.
// With the keyboard set to Greek, the key that carries a Latin letter types
// a Greek one (the F key types φ). The code alphabet is Latin, so each Greek
// letter is read as the Latin letter of the same key. Final sigma and sigma
// sit on two keys (W and S) and share one capital, so the letters are mapped
// before the text is put in upper case.
// A Chinese or Japanese input method can type full-width letters and digits
// (U+FF10 to U+FF5A): Unicode NFKC makes them the ASCII ones. The Turkish
// capital I with a dot and the small one without are both the letter I.
const GREEK_LAYOUT: Readonly<Record<string, string>> = {
    "ς": "W", "ε": "E", "ρ": "R", "τ": "T", "υ": "Y", "θ": "U", "ι": "I", "ο": "O", "π": "P",
    "α": "A", "σ": "S", "δ": "D", "φ": "F", "γ": "G", "η": "H", "ξ": "J", "κ": "K", "λ": "L",
    "ζ": "Z", "χ": "X", "ψ": "C", "ω": "V", "β": "B", "ν": "N", "μ": "M",
    "Ε": "E", "Ρ": "R", "Τ": "T", "Υ": "Y", "Θ": "U", "Ι": "I", "Ο": "O", "Π": "P",
    "Α": "A", "Σ": "S", "Δ": "D", "Φ": "F", "Γ": "G", "Η": "H", "Ξ": "J", "Κ": "K", "Λ": "L",
    "Ζ": "Z", "Χ": "X", "Ψ": "C", "Ω": "V", "Β": "B", "Ν": "N", "Μ": "M"
}

// The same for the Arabic, Persian and Hebrew layouts: the letters of the keys
// Q to P, A to L and Z to M. Arabic and Persian share a table. One letter stands
// on two keys: U+0626 is the Arabic Z key and the M key of the older Persian
// layout of Windows; it is read as Z. The Arabic B key types two letters at once
// (lam and alef); typed one after the other they are G and H, because the field
// is cleaned after each letter, so the field takes that key before it types
// (typeArabicB in ../composition.ts).
const RTL_LAYOUTS: ReadonlyArray<readonly [string, string]> = [
    ["QWERTYUIOPASDFGHJKLZXCVNM", "\u0636\u0635\u062b\u0642\u0641\u063a\u0639\u0647\u062e\u062d\u0634\u0633\u064a\u0628\u0644\u0627\u062a\u0646\u0645\u0626\u0621\u0624\u0631\u0649\u0629"],
    // where the Persian layout differs
    ["DZXCBNM", "\u06cc\u0638\u0637\u0632\u0630\u062f\u067e"],
    ["ERTYUIOPASDFGHJKLZXCVBNM", "\u05e7\u05e8\u05d0\u05d8\u05d5\u05df\u05dd\u05e4\u05e9\u05d3\u05d2\u05db\u05e2\u05d9\u05d7\u05dc\u05da\u05d6\u05e1\u05d1\u05d4\u05e0\u05de\u05e6"]
]
const RTL_LETTERS = new Map(RTL_LAYOUTS.flatMap(([latin, letters]) => Array.from(letters, (letter, index): [string, string] => [letter, latin[index]])))

// Keys of a letter that type a sign: the Greek Q key, the Hebrew Q and W keys.
// Read as letters on a page in that script only. Everywhere else a sign stays
// what it is, and the field says that the code holds a character it cannot have.
const SIGN_KEYS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
    grek: { ";": "Q", ":": "Q" },
    hebr: { "/": "Q", "'": "W" }
}
const pageScript = () => (typeof document === "undefined" ? null : document.documentElement.getAttribute("data-script"))

export function cleanTypedCode(value: string, script: string | null = pageScript()): string {
    const signs = SIGN_KEYS[script ?? ""] ?? {}
    const withoutSpaces = toHalfWidth(stripBidiMarks(value).normalize("NFKC")).replace(/\u0644\u0627/g, "B").replace(/\s+/g, "").replace(/[\u0130\u0131]|i\u0307/g, "I")
    // an accent typed with a letter (ά) is taken off first, so the letter still maps
    const plain = /[\u0370-\u03ff\u1f00-\u1fff]/.test(withoutSpaces) ? withoutSpaces.normalize("NFD").replace(/\p{M}+/gu, "") : withoutSpaces
    return Array.from(plain, (char) => signs[char] ?? GREEK_LAYOUT[char] ?? RTL_LETTERS.get(char) ?? char).join("").toUpperCase()
}
