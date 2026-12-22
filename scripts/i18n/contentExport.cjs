// Translation export of the code-held page texts (v0.23, Batch 8): the
// support page, the news page's own texts and its feed, the wishlist (see
// scripts/i18n/content.cjs for the keys). The sibling of export.cjs (the
// messages and task texts): one flat row per English text with key,
// namespace, English, German (reference), the locale's current text, the
// placeholders, status, notes and the file the text goes to. The legal pages
// (privacy, impressum, accessibility) are never exported, and neither are the
// news entries (they stay English in a preview language). Import with
// scripts/i18n/contentImport.cjs.
//
// usage: node scripts/i18n/contentExport.cjs --locale <code> [--csv] [--out <file>] [--root <dir>]
//   default output: <temp>/classperiment-i18n/content.<code>.json (or .csv); a
//   path in a messages/ folder is refused

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")

const { CONTENT_COLUMNS, CONTENT_FORMAT, LEGAL_PAGES, buildContentRows } = require("./content.cjs")
const { parseArgs, readJsonFile, refuseMessagesFolder, statusPath, loadRegistry } = require("./export.cjs")

function csvCell(value) {
    const text = String(value ?? "")
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, "\"\"")}"` : text
}

function toContentCsv(rows) {
    const lines = [CONTENT_COLUMNS.join(","), ...rows.map((row) => CONTENT_COLUMNS.map((column) => csvCell(row[column])).join(","))]
    return `﻿${lines.join("\r\n")}\r\n`
}

function exportContent(root, code) {
    const status = readJsonFile(statusPath(root, code), {})
    return buildContentRows(root, code, status).rows
}

function main() {
    const options = parseArgs(process.argv.slice(2))
    if (!options.locale) {
        console.error("usage: node scripts/i18n/contentExport.cjs --locale <code> [--csv] [--out <file>] [--root <dir>]")
        process.exit(2)
    }
    const registry = loadRegistry(options.root)
    const info = registry[options.locale]
    if (!info || info.status === "pseudo") {
        console.error(`content export: ${options.locale} is not a registered locale with files (the pseudo locale has none)`)
        process.exit(2)
    }
    const rows = exportContent(options.root, options.locale)
    const out = options.out || path.join(os.tmpdir(), "classperiment-i18n", `content.${options.locale}.${options.csv ? "csv" : "json"}`)
    refuseMessagesFolder(out)
    fs.mkdirSync(path.dirname(out), { recursive: true })
    if (options.csv) fs.writeFileSync(out, toContentCsv(rows), "utf8")
    else {
        const document = {
            format: CONTENT_FORMAT,
            locale: options.locale,
            excluded: [...LEGAL_PAGES.map((page) => `src/content/${page}`), "src/lib/news.ts NEWS_ENTRIES (the release notes stay English)"],
            rows
        }
        fs.writeFileSync(out, `${JSON.stringify(document, null, 2)}\n`, "utf8")
    }
    const translated = rows.filter((row) => row.target).length
    process.stdout.write(`content export ${options.locale}: ${rows.length} rows (${translated} with a text) -> ${out}\n`)
}

module.exports = { exportContent, toContentCsv }

if (require.main === module) main()
