// Minimal CSV writer (RFC 4180 quoting). Dependency-free like the rest of
// the server utilities.
//
// Two flavours (v0.22.0): "comma" (comma delimiter, decimal point) and
// "semicolon" (semicolon delimiter, decimal comma). German exports use the
// semicolon flavour: German Excel otherwise interprets dot-decimal values
// like "2.4" as dates (2. April) — found by the QA round-2 test. Which
// flavour a language gets is registry data (LocaleInfo.csvFlavour: en comma,
// de semicolon, frozen). Headers and values are never translated.

import { localiseDecimal } from "../locale/format"
import { localeInfo } from "../locale/info"
import { matchLocale } from "./resolveLocale"

export type CsvFlavour = "comma" | "semicolon"

export interface CsvOptions {
    flavour?: CsvFlavour
    // deprecated alias of flavour (true = "semicolon"), kept so that callers
    // and tests from before v0.22.0 compile unchanged; flavour wins when both are set
    germanLocale?: boolean
    // columns whose values are labels that only look like decimals (a task
    // version "2.0"): written as they are, without the decimal comma, so the
    // file keeps the label the JSON API and the filters use
    textColumns?: readonly string[]
}

// The flavour of a language's export: the registry's csvFlavour (en comma,
// de semicolon; an unknown tag gets English). Callers pass the EXPLICIT
// locale of the request only (body.locale, ?locale=), never a guess.
export function csvFlavourFor(locale: unknown): CsvFlavour {
    return localeInfo(locale).csvFlavour
}

// The flavour of an export request: its explicit locale parameter
// (exportCsv's body.locale, the rankings CSV's ?locale=) matched against the
// locales this build routes; a missing or unknown value gives the comma
// flavour, as before v0.22.0. Never the cookie or Accept-Language.
export function exportCsvFlavour(explicit: unknown): CsvFlavour {
    return csvFlavourFor(matchLocale(explicit) ?? "en")
}

export function resolveCsvFlavour(options: Pick<CsvOptions, "flavour" | "germanLocale">): CsvFlavour {
    if (options.flavour === "comma" || options.flavour === "semicolon") return options.flavour
    return options.germanLocale === true ? "semicolon" : "comma"
}

const NUMERIC_STRING = /^-?\d+(\.\d+)?$/

function escapeCell(value: unknown, delimiter: string, decimalComma: boolean): string {
    if (value === null || value === undefined) return ""
    let text = String(value)
    // tested BEFORE the decimal swap, which would otherwise make a negative
    // value like "-2.4" fail the dot-decimal pattern
    const isNumericString = typeof value === "string" && NUMERIC_STRING.test(text)
    if (decimalComma && (typeof value === "number" || isNumericString)) {
        // String(value) with its first point made a comma, exactly as before
        // v0.22.0 (localiseDecimal with German's mark; never Intl, which
        // would write native digits for some languages into a file that
        // scripts read)
        text = localiseDecimal(text, "de")
    }
    // Neutralize spreadsheet formula/DDE injection: a STRING cell (student
    // summaries may carry arbitrary strings) starting with a formula trigger
    // — = + - @ tab CR LF — is prefixed with a single quote. Genuine numeric
    // strings ("-15", "2.0") are exempt so real negative values stay numbers;
    // JS numbers skip this branch entirely.
    if (typeof value === "string" && !isNumericString && /^[=+\-@\t\r\n]/.test(text)) {
        text = "'" + text
    }
    return text.includes(delimiter) || /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(columns: string[], rows: Array<Record<string, unknown>>, options: CsvOptions = {}): string {
    const semicolon = resolveCsvFlavour(options) === "semicolon"
    const delimiter = semicolon ? ";" : ","
    const textColumns = new Set(options.textColumns ?? [])
    const lines = [columns.map((column) => escapeCell(column, delimiter, false)).join(delimiter)]
    for (const row of rows) {
        lines.push(columns.map((column) => escapeCell(row[column], delimiter, semicolon && !textColumns.has(column))).join(delimiter))
    }
    return lines.join("\r\n") + "\r\n"
}

// UTF-8 BOM so Excel renders umlauts correctly when double-clicking the file
export function csvResponse(csv: string, filename: string): Response {
    return new Response("﻿" + csv, {
        status: 200,
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Cache-Control": "no-store"
        }
    })
}
