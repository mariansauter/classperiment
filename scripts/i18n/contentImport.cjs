// Translation import of the code-held page texts (v0.23, Batch 8), the
// sibling of import.cjs. Reads a file in contentExport.cjs's format (JSON, or
// CSV with the same columns) for one further locale (live or preview, never
// en, de or the pseudo locale), validates every row with
// a text and, only when nothing is wrong, writes:
//   src/content/support/<code>.ts               the support page (all texts or none)
//   src/content/news/<code>.ts                  the news page's own texts (all or none)
//   src/content/news/overlays/<code>.ts         the feed's own texts (field `feed`)
//   src/content/featureRequests/<code>.ts       the wishlist overlay (merged into the existing one;
//                                               an entry's fields in the order title, description,
//                                               buildNote, reason)
//   scripts/i18n/status/<code>.status.json      per text: content:<key> -> machine-draft or reviewed
// and registers a new module in src/content/index.ts or the overlay's
// index.ts (an import line and an entry, nothing else).
// Checks (any error: nothing is written): the key is a content key of
// English; never a legal page (privacy, impressum, accessibility: refused
// with an error) and never a news entry; the placeholders ({email}) and tags
// are English's; the addresses and links of the English text are kept; a
// page group (support, news) gets every text or none. Warnings: typography
// of the locale, length far from English. The base locales (en, de) are
// edited by hand and the pseudo locale has no files: both are refused.
//
// usage: node scripts/i18n/contentImport.cjs --locale <code> <file> [--status machine-draft|reviewed] [--dry-run] [--root <dir>]

const fs = require("node:fs")
const path = require("node:path")

const {
    CONTENT_FORMAT,
    FEED_FIELDS,
    LEGAL_PAGES,
    PAGE_GROUPS,
    STATUS_PREFIX,
    buildContentRows,
    fixedTokensOf,
    placeholdersOf,
    rebuild,
    registerOverlay,
    registerPageModule,
    renderOverlayModule,
    renderPageModule
} = require("./content.cjs")
const { STATUSES, isImportableLocale, parseArgs, parseCsv, readJsonFile, statusPath } = require("./export.cjs")

// the fields of a wish in the overlay, in the order the hand-written modules keep
const ENTRY_FIELDS = ["title", "description", "buildNote", "reason"]

// warnings only (as import.cjs)
const TYPOGRAPHY = {
    fr: [{ id: "nnbsp-before-punctuation", pattern: /[  ][;:!?%]/, note: "a narrow no-break space (U+202F) before ; : ! ? %" }]
}

function readContentRows(file, locale) {
    const text = fs.readFileSync(file, "utf8")
    if (file.toLowerCase().endsWith(".csv")) {
        return { rows: parseCsv(text), warnings: [`${path.basename(file)}: a CSV file names no locale; it is imported as ${locale}`], error: null }
    }
    const parsed = JSON.parse(text.replace(/^﻿/, ""))
    if (parsed.format !== CONTENT_FORMAT || !Array.isArray(parsed.rows)) return { rows: [], warnings: [], error: `${file}: not a ${CONTENT_FORMAT} file` }
    if (typeof parsed.locale === "string" && parsed.locale !== locale) {
        return { rows: [], warnings: [], error: `${path.basename(file)} was exported for ${parsed.locale}, not for ${locale}` }
    }
    return { rows: parsed.rows, warnings: [], error: null }
}

function isLegalKey(key) {
    const page = String(key).split(".")[0]
    return LEGAL_PAGES.includes(page)
}

// rows: the file's; english: the rows contentExport builds now (the source of truth)
function validateContent(rows, english, code) {
    const errors = []
    const warnings = []
    const byKey = new Map(english.map((row) => [row.key, row]))
    const accepted = []
    const seen = new Set()
    for (const row of rows) {
        const key = String(row.key || "")
        const target = typeof row.target === "string" ? row.target : ""
        if (isLegalKey(key) || LEGAL_PAGES.includes(String(row.namespace || ""))) {
            // refused even without a text: a legal page is never part of this exchange
            errors.push(`${key || "(no key)"}: a legal page is never imported (privacy, impressum and accessibility stay English until a reviewed translation exists)`)
            continue
        }
        if (!target.trim()) continue
        const source = byKey.get(key)
        if (!source) {
            errors.push(`${key || "(no key)"}: not a content key (support.*, news.*, newsFeed.*, wishlist.*; news entries are not translated)`)
            continue
        }
        if (seen.has(key)) {
            errors.push(`${key}: listed twice`)
            continue
        }
        seen.add(key)
        const ours = placeholdersOf(target).join(" ")
        const theirs = placeholdersOf(source.en).join(" ")
        if (ours !== theirs) errors.push(`${key}: placeholders and tags "${ours}" differ from English "${theirs}"`)
        for (const token of fixedTokensOf(source.en)) if (!target.includes(token)) errors.push(`${key}: ${token} must stay as it is`)
        if (target !== target.trim()) warnings.push(`${key}: white space at the start or end`)
        for (const rule of TYPOGRAPHY[code] || []) if (rule.pattern.test(target)) warnings.push(`${key}: typography (${rule.note})`)
        if (source.en.length >= 20 && (target.length > source.en.length * 1.6 || target.length < source.en.length * 0.4)) {
            warnings.push(`${key}: length ${target.length} against English ${source.en.length}`)
        }
        accepted.push({ key, namespace: source.namespace, target, status: STATUSES.includes(row.status) ? row.status : null })
    }
    // a page module is the whole page: every text of the group, or none of it
    for (const page of PAGE_GROUPS) {
        const keys = english.filter((row) => row.namespace === page).map((row) => row.key)
        const given = accepted.filter((row) => row.namespace === page)
        if (given.length > 0 && given.length < keys.length) {
            const have = new Set(given.map((row) => row.key))
            const missing = keys.filter((key) => !have.has(key))
            errors.push(`${page}: ${missing.length} of ${keys.length} texts missing (the page module needs all of them): ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ", ..." : ""}`)
        }
    }
    return { errors, warnings, accepted }
}

function writeText(root, relative, text) {
    const file = path.join(root, relative)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text, "utf8")
}

function updateFile(root, relative, change) {
    const file = path.join(root, relative)
    const before = fs.readFileSync(file, "utf8")
    const after = change(before)
    if (after !== before) fs.writeFileSync(file, after, "utf8")
}

// the files the accepted rows produce: { relative path: text }, plus the registrations
function planWrites(root, code, accepted, sources) {
    const writes = {}
    const registrations = []
    const targets = Object.fromEntries(accepted.map((row) => [row.key, row.target]))
    for (const page of PAGE_GROUPS) {
        if (!accepted.some((row) => row.namespace === page)) continue
        const texts = {}
        for (const row of accepted.filter((item) => item.namespace === page)) texts[row.key] = row.target
        writes[`src/content/${page}/${code}.ts`] = renderPageModule(page, rebuild(sources.pages[page].en, texts, page))
        registrations.push({ file: "src/content/index.ts", change: (text) => registerPageModule(text, page, code) })
    }
    const feedRows = accepted.filter((row) => row.namespace === "newsFeed")
    if (feedRows.length > 0) {
        const overlay = sources.feedOverlay ? JSON.parse(JSON.stringify(sources.feedOverlay)) : {}
        const feed = { ...(overlay.feed || {}) }
        for (const field of FEED_FIELDS) if (targets[`newsFeed.${field}`]) feed[field] = targets[`newsFeed.${field}`]
        overlay.feed = Object.fromEntries(FEED_FIELDS.filter((field) => feed[field]).map((field) => [field, feed[field]]))
        writes[`src/content/news/overlays/${code}.ts`] = renderOverlayModule("NewsOverlay", overlay)
        registrations.push({ file: "src/content/news/overlays/index.ts", change: (text) => registerOverlay(text, "NEWS_OVERLAYS", code) })
    }
    const wishRows = accepted.filter((row) => row.namespace === "wishlist")
    if (wishRows.length > 0) {
        const old = sources.wishlistOverlay || {}
        const areas = JSON.parse(JSON.stringify(old.areas || {}))
        const entries = JSON.parse(JSON.stringify(old.entries || {}))
        for (const row of wishRows) {
            const [, kind, id, field] = row.key.split(".")
            const table = kind === "area" ? areas : entries
            table[id] = { ...(table[id] || {}), [field]: row.target }
        }
        // an entry's fields in one order, whichever of them a file brings (v0.29:
        // a buildNote imported on its own lands after the description, not after a reason)
        for (const [id, fields] of Object.entries(entries)) {
            const known = ENTRY_FIELDS.filter((field) => field in fields)
            entries[id] = Object.fromEntries([...known, ...Object.keys(fields).filter((field) => !ENTRY_FIELDS.includes(field))].map((field) => [field, fields[field]]))
        }
        // in the list's order (areas, then entries), ids the list no longer has at the end
        const order = (table, ids) => Object.fromEntries([...ids.filter((id) => table[id]), ...Object.keys(table).filter((id) => !ids.includes(id))].map((id) => [id, table[id]]))
        const overlay = {}
        const areaIds = sources.wishlist.areas.map((area) => area.id)
        const entryIds = sources.wishlist.entries.map((entry) => entry.id)
        if (Object.keys(areas).length > 0) overlay.areas = order(areas, areaIds)
        if (Object.keys(entries).length > 0) overlay.entries = order(entries, entryIds)
        writes[`src/content/featureRequests/${code}.ts`] = renderOverlayModule("FeatureRequestOverlay", overlay)
        registrations.push({ file: "src/content/featureRequests/index.ts", change: (text) => registerOverlay(text, "FEATURE_REQUEST_OVERLAYS", code) })
    }
    return { writes, registrations }
}

function writeContentStatus(root, code, accepted, defaultStatus) {
    const file = statusPath(root, code)
    const status = readJsonFile(file, {})
    for (const row of accepted) status[`${STATUS_PREFIX}${row.key}`] = row.status || defaultStatus
    const sorted = Object.fromEntries(Object.keys(status).sort().map((key) => [key, status[key]]))
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, `${JSON.stringify(sorted, null, 2)}\n`, "utf8")
}

function main() {
    const options = parseArgs(process.argv.slice(2))
    const file = options.positional[0]
    if (!options.locale || !file) {
        console.error("usage: node scripts/i18n/contentImport.cjs --locale <code> <file> [--status machine-draft|reviewed] [--dry-run] [--root <dir>]")
        process.exit(2)
    }
    if (!STATUSES.includes(options.status)) {
        console.error(`content import: --status is one of ${STATUSES.join(", ")}`)
        process.exit(2)
    }
    if (!isImportableLocale(options.root, options.locale)) {
        console.error(`content import: ${options.locale} is not a further locale of the registry (en and de are edited by hand; the pseudo locale has no files)`)
        process.exit(2)
    }
    const input = readContentRows(file, options.locale)
    if (input.error) {
        process.stderr.write(`error: ${input.error}\ncontent import ${options.locale}: nothing written\n`)
        process.exit(1)
    }
    const { rows: english, sources } = buildContentRows(options.root, options.locale)
    const { errors, warnings: rowWarnings, accepted } = validateContent(input.rows, english, options.locale)
    const warnings = [...input.warnings, ...rowWarnings]
    for (const warning of warnings) process.stdout.write(`warning: ${warning}\n`)
    if (errors.length > 0) {
        for (const error of errors) process.stderr.write(`error: ${error}\n`)
        process.stderr.write(`content import ${options.locale}: ${errors.length} errors, nothing written\n`)
        process.exit(1)
    }
    const { writes, registrations } = planWrites(options.root, options.locale, accepted, sources)
    const files = [...Object.keys(writes), ...new Set(registrations.map((item) => item.file))]
    if (options.dryRun) {
        process.stdout.write(`content import ${options.locale}: ${accepted.length} texts valid (dry run, nothing written); would write ${files.length > 0 ? files.join(", ") : "nothing"}\n`)
        return
    }
    for (const [relative, text] of Object.entries(writes)) writeText(options.root, relative, text)
    for (const { file: relative, change } of registrations) updateFile(options.root, relative, change)
    if (accepted.length > 0) writeContentStatus(options.root, options.locale, accepted, options.status)
    process.stdout.write(`content import ${options.locale}: ${accepted.length} texts written (${warnings.length} warnings)${files.length > 0 ? ` -> ${files.join(", ")}` : ""}\n`)
}

module.exports = { planWrites, readContentRows, validateContent }

if (require.main === module) main()
