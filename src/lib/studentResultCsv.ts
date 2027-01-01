// The student's own "Download my result" file (result page): rows of cells
// in the CSV style of the page's language (v0.24.0, LANG-6), the same
// registry flavour as the class and rankings exports (src/lib/server/csv.ts,
// LocaleInfo.csvFlavour): a comma and decimal points in English, a semicolon
// and decimal commas in German, French, Spanish, Italian and Portuguese, so
// the spreadsheet of that language opens it in columns. Pure and import-safe
// in the browser (csv.ts itself reaches next/headers). RFC 4180 quoting,
// CRLF line ends; the caller adds the UTF-8 BOM.

import { stripBidiMarks } from "./locale/bidi"
import { localeInfo } from "./locale/info"
import { localiseDecimal } from "./locale/format"

const NUMERIC_STRING = /^-?\d+(\.\d+)?$/

function studentCell(value: unknown, delimiter: string, decimalComma: boolean): string {
    if (value === null || value === undefined) return ""
    let text = typeof value === "object" ? JSON.stringify(value) : stripBidiMarks(String(value))
    // tested before the decimal swap, which would otherwise make "-2.4" fail
    const isNumericString = typeof value === "string" && NUMERIC_STRING.test(text)
    if (decimalComma && ((typeof value === "number" && Number.isFinite(value)) || isNumericString)) {
        // the first point made a comma, as the class export does (never Intl)
        text = localiseDecimal(text, "de")
    }
    // formula-injection guard of csv.ts: a string starting with = + - @ tab
    // CR LF gets a leading quote; genuine numeric strings stay numbers
    if (typeof value === "string" && !isNumericString && /^[=+\-@\t\r\n]/.test(text)) {
        text = "'" + text
    }
    return text.includes(delimiter) || /[",;\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function studentResultCsv(rows: ReadonlyArray<ReadonlyArray<unknown>>, locale: unknown): string {
    const semicolon = localeInfo(locale).csvFlavour === "semicolon"
    const delimiter = semicolon ? ";" : ","
    return rows.map((row) => row.map((value) => studentCell(value, delimiter, semicolon)).join(delimiter)).join("\r\n") + "\r\n"
}
