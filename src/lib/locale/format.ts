import { localeInfo } from "./info"

// The tag for numbers and dates: "en" -> "en-GB", "de" (and de-*) -> "de-DE".
export function numberTag(locale: unknown): string {
    return localeInfo(locale).numberTag
}

// the BCP-47 tag (<html lang>, the Intl calls that take the raw locale today)
export function intlTag(locale: unknown): string {
    return localeInfo(locale).bcp47
}

// For the Intl calls that take the page's raw code (en gives American dates
// there, not numberTag's British ones, and stays so): the code itself, but the
// number tag of a language whose code alone gives other than ASCII digits
// (Arabic and Persian: "ar-u-ca-gregory-nu-latn").
export function displayTag(locale: string): string {
    const tag = numberTag(locale)
    return tag.includes("-u-") ? tag : locale
}

// A number some code wrote with a decimal point ("4.2", "0.75"), with the
// language's decimal mark instead: the first point only, as the hand-written
// `.replace(".", ",")` of v0.21 did ("4,2" in German, "4.2" in English).
export function localiseDecimal(text: string, locale: unknown): string {
    const mark = localeInfo(locale).decimal
    return mark === "." ? text : text.replace(".", mark)
}

// What follows a percentage in a task's own summary: the registry's space
// before "%" (German a no-break space, English none) and the sign. A site
// that wrote an ordinary space in v0.21 keeps it with `space: " "`; the
// override only replaces a space the language has, so English stays "12%".
export function percentSuffix(locale: unknown, options: { space?: string } = {}): string {
    const space: string = localeInfo(locale).percentSpace
    return `${space !== "" && typeof options.space === "string" ? options.space : space}%`
}

// Two or more items as a list with the language's word for "and" before the
// last one and commas between the others ("E, 4 and 7", "E, 4 und 7"); no
// comma before the "and" in any language (the Wason card faces, v0.20.3).
export function listJoin(items: readonly string[], locale: unknown): string {
    if (items.length === 0) return ""
    if (items.length === 1) return items[0]
    return `${items.slice(0, -1).join(", ")} ${localeInfo(locale).listAnd} ${items[items.length - 1]}`
}
