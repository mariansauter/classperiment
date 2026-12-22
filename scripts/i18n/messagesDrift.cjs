// Keeping the sparse message files of the live further languages in step with
// English (v0.26). The status sidecar folder holds, next to
// scripts/i18n/status/<code>.status.json (machine-draft or reviewed), a source
// record scripts/i18n/status/<code>.source.json: per translated key a short
// hash of the English text the translation was made from and one of the
// translation itself ("<english> <translation>", 10 hex digits each, SHA-256).
// From it this script lists, for every live language that is not a base
// locale (en and de are edited by hand and kept complete by
// tests/messagesCompleteness.test.ts):
//   missing    English keys with a letter in their text that the language's
//              file lacks (they show in English; a text without a letter,
//              such as a digit label, is the same in every language)
//   changed    keys whose English text changed after the translation was made
//              (the translation is unchanged since it was recorded)
//   unrecorded translated keys without a record, and keys whose translation
//              changed since it was recorded (a hand edit or a merge): --write
//              records them against the English of today
// The record also holds the baseline: the missing and changed keys accepted
// when it was last written with --baseline (v0.26: the state of v0.25.1).
// tests/messagesDrift.test.ts fails for anything outside the baseline and for
// unrecorded keys, so a new English key without its translations, or a
// changed English sentence whose translations stayed as they were, fails CI.
// The task runtime copy is not covered here: there English is the key
// (scripts/i18n/README.md). The page texts held in code (content:<key> in the
// status file) are not covered either.
//
// usage: node scripts/i18n/messagesDrift.cjs [--locale <code>] [--all] [--check] [--root <dir>]
//        node scripts/i18n/messagesDrift.cjs --write [--baseline] [--locale <code>] [--root <dir>]
//        node scripts/i18n/messagesDrift.cjs --locale <code> --confirm <key> [--confirm <key> ...]
//   (no flag)   the report: counts and the first 20 keys of each list (--all: every key)
//   --check     exit 1 when the test would fail
//   --write     records new and changed translations against today's English and
//               drops records of keys that have no translation or no English any more;
//               a changed English text keeps its old record (it stays "changed")
//   --baseline  with --write: the open missing and changed keys become the baseline
//   --confirm   a translation is still right for the changed English: records today's
//               English for that key (it leaves "changed" and the baseline)
// scripts/i18n/import.cjs writes the record of every text it imports.

const crypto = require("node:crypto")
const fs = require("node:fs")
const path = require("node:path")

const SOURCE_FORMAT = "classperiment-i18n-source/1"
const SHOWN = 20

function hashText(text) {
    return crypto.createHash("sha256").update(text, "utf8").digest("hex").slice(0, 10)
}

function flatten(node, prefix = "", out = {}) {
    for (const [key, value] of Object.entries(node || {})) {
        const keyPath = prefix ? `${prefix}.${key}` : key
        if (value !== null && typeof value === "object" && !Array.isArray(value)) flatten(value, keyPath, out)
        else if (typeof value === "string") out[keyPath] = value
    }
    return out
}

function readJson(filePath, fallback) {
    if (!fs.existsSync(filePath)) return fallback
    return JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^﻿/, "") || "{}")
}

function sourcePath(root, code) {
    return path.join(root, "scripts", "i18n", "status", `${code}.source.json`)
}

function emptyRecord() {
    return { format: SOURCE_FORMAT, baseline: { missing: [], changed: [] }, keys: {} }
}

function readRecord(root, code) {
    const record = readJson(sourcePath(root, code), null)
    if (!record) return emptyRecord()
    return {
        format: SOURCE_FORMAT,
        baseline: { missing: [...((record.baseline || {}).missing || [])], changed: [...((record.baseline || {}).changed || [])] },
        keys: { ...(record.keys || {}) }
    }
}

function writeRecord(root, code, record) {
    const sortedKeys = Object.fromEntries(Object.keys(record.keys).sort().map((key) => [key, record.keys[key]]))
    const out = {
        format: SOURCE_FORMAT,
        baseline: { missing: [...new Set(record.baseline.missing)].sort(), changed: [...new Set(record.baseline.changed)].sort() },
        keys: sortedKeys
    }
    const filePath = sourcePath(root, code)
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, `${JSON.stringify(out, null, 2)}\n`, "utf8")
}

// the live languages that are not base locales, in the registry's order
function liveFurtherLocales(root) {
    const { loadTsModule } = require("./export.cjs")
    const loaded = loadTsModule(root, "src/lib/locale/registry.ts")
    return Object.keys(loaded.LOCALE_REGISTRY).filter((code) => loaded.LOCALE_REGISTRY[code].status === "live" && !loaded.BASE_LOCALES.includes(code))
}

// The pure comparison. english and own are flat {key: text}; record as read.
function computeDrift(english, own, record) {
    const baselineMissing = new Set(record.baseline.missing)
    const baselineChanged = new Set(record.baseline.changed)
    const missing = []
    const changed = []
    const unrecorded = []
    const retranslated = []
    for (const [key, text] of Object.entries(english)) {
        if (!Object.prototype.hasOwnProperty.call(own, key)) {
            if (/\p{L}/u.test(text)) missing.push(key)
            continue
        }
        const entry = record.keys[key]
        if (typeof entry !== "string") {
            unrecorded.push(key)
            continue
        }
        const [englishHash, translationHash] = entry.split(" ")
        if (translationHash !== hashText(own[key])) retranslated.push(key)
        else if (englishHash !== hashText(text)) changed.push(key)
    }
    const orphans = Object.keys(record.keys).filter((key) => !Object.prototype.hasOwnProperty.call(own, key) || !Object.prototype.hasOwnProperty.call(english, key))
    return {
        missing,
        changed,
        unrecorded,
        retranslated,
        orphans,
        newMissing: missing.filter((key) => !baselineMissing.has(key)),
        newChanged: changed.filter((key) => !baselineChanged.has(key)),
        resolved: [...record.baseline.missing.filter((key) => !missing.includes(key)), ...record.baseline.changed.filter((key) => !changed.includes(key))]
    }
}

// What --write does to a record (pure): new and changed translations get
// today's English (or, for keys in `seen`, the English the translator saw,
// e.g. the en column of an imported row); orphans are dropped; keys in
// `confirm` get today's English even when only English changed.
function syncRecord(english, own, record, { seen = {}, confirm = [], baseline = false } = {}) {
    const next = { format: SOURCE_FORMAT, baseline: { missing: [...record.baseline.missing], changed: [...record.baseline.changed] }, keys: {} }
    const confirmed = new Set(confirm)
    for (const [key, translation] of Object.entries(own)) {
        if (!Object.prototype.hasOwnProperty.call(english, key)) continue
        const translationHash = hashText(translation)
        const entry = record.keys[key]
        const fresh = `${hashText(typeof seen[key] === "string" ? seen[key] : english[key])} ${translationHash}`
        if (typeof entry !== "string" || entry.split(" ")[1] !== translationHash || confirmed.has(key)) next.keys[key] = confirmed.has(key) ? `${hashText(english[key])} ${translationHash}` : fresh
        else next.keys[key] = entry
    }
    const after = computeDrift(english, own, next)
    if (baseline) next.baseline = { missing: after.missing, changed: after.changed }
    else {
        // a resolved or confirmed key leaves the baseline, so it is caught again if it drifts once more
        next.baseline = { missing: next.baseline.missing.filter((key) => after.missing.includes(key)), changed: next.baseline.changed.filter((key) => after.changed.includes(key)) }
    }
    return next
}

function loadLocale(root, code) {
    const english = flatten(readJson(path.join(root, "messages", "en.json"), {}))
    const own = flatten(readJson(path.join(root, "messages", `${code}.json`), {}))
    return { english, own, record: readRecord(root, code) }
}

function driftFor(root, code) {
    const { english, own, record } = loadLocale(root, code)
    return computeDrift(english, own, record)
}

// rewrite one locale's record; returns the drift after writing
function writeLocale(root, code, options = {}) {
    const { english, own, record } = loadLocale(root, code)
    const next = syncRecord(english, own, record, options)
    writeRecord(root, code, next)
    return computeDrift(english, own, next)
}

function problemsOf(drift) {
    const problems = []
    if (drift.unrecorded.length > 0) problems.push(`${drift.unrecorded.length} translated keys without a record`)
    if (drift.retranslated.length > 0) problems.push(`${drift.retranslated.length} translations changed since they were recorded`)
    if (drift.newMissing.length > 0) problems.push(`${drift.newMissing.length} English keys missing from the file`)
    if (drift.newChanged.length > 0) problems.push(`${drift.newChanged.length} English texts changed after their translation`)
    return problems
}

function listLines(title, keys, baseline, all) {
    if (keys.length === 0) return []
    const shown = all ? keys : keys.slice(0, SHOWN)
    const lines = [`  ${title}: ${keys.length}`]
    for (const key of shown) lines.push(`    ${key}${baseline && baseline.has(key) ? "  (baseline)" : ""}`)
    if (shown.length < keys.length) lines.push(`    ... ${keys.length - shown.length} more (--all)`)
    return lines
}

function reportLines(code, drift, record, all) {
    const lines = [`${code}: ${drift.missing.length} missing (${drift.newMissing.length} new), ${drift.changed.length} English changed since the translation (${drift.newChanged.length} new), ${drift.unrecorded.length + drift.retranslated.length} not recorded`]
    lines.push(...listLines("missing from the file", drift.missing, new Set(record.baseline.missing), all))
    lines.push(...listLines("English changed since the translation", drift.changed, new Set(record.baseline.changed), all))
    lines.push(...listLines("translated, no record (run --write)", drift.unrecorded, null, all))
    lines.push(...listLines("translation changed since its record (run --write)", drift.retranslated, null, all))
    if (drift.resolved.length > 0) lines.push(`  baseline entries no longer open: ${drift.resolved.length} (--write drops them)`)
    if (drift.orphans.length > 0) lines.push(`  records without a translation or English key: ${drift.orphans.length} (--write drops them)`)
    return lines
}

function parseArgs(argv) {
    const options = { locale: null, all: false, check: false, write: false, baseline: false, confirm: [], root: path.resolve(__dirname, "..", "..") }
    for (let index = 0; index < argv.length; index++) {
        const arg = argv[index]
        if (arg === "--locale") options.locale = argv[++index]
        else if (arg === "--all") options.all = true
        else if (arg === "--check") options.check = true
        else if (arg === "--write") options.write = true
        else if (arg === "--baseline") options.baseline = true
        else if (arg === "--confirm") options.confirm.push(argv[++index])
        else if (arg === "--root") options.root = path.resolve(argv[++index])
        else throw new Error(`unknown argument ${arg}`)
    }
    return options
}

function main(argv) {
    let options
    try {
        options = parseArgs(argv)
    } catch (error) {
        process.stderr.write(`${error.message}\n`)
        return 2
    }
    const locales = liveFurtherLocales(options.root)
    if (options.locale && !locales.includes(options.locale)) {
        process.stderr.write(`messagesDrift: ${options.locale} is not a live further language (${locales.join(", ")})\n`)
        return 2
    }
    if (options.confirm.length > 0 && !options.locale) {
        process.stderr.write("messagesDrift: --confirm needs --locale\n")
        return 2
    }
    if (options.baseline && !options.write) {
        process.stderr.write("messagesDrift: --baseline goes with --write\n")
        return 2
    }
    let failed = false
    for (const code of options.locale ? [options.locale] : locales) {
        let drift
        if (options.write || options.confirm.length > 0) {
            const { english } = loadLocale(options.root, code)
            const unknown = options.confirm.filter((key) => !Object.prototype.hasOwnProperty.call(english, key))
            if (unknown.length > 0) {
                process.stderr.write(`messagesDrift: not an English key: ${unknown.join(", ")}\n`)
                return 2
            }
            drift = writeLocale(options.root, code, { confirm: options.confirm, baseline: options.baseline })
            process.stdout.write(`wrote ${path.relative(options.root, sourcePath(options.root, code)).split(path.sep).join("/")}\n`)
        } else drift = driftFor(options.root, code)
        process.stdout.write(`${reportLines(code, drift, readRecord(options.root, code), options.all).join("\n")}\n`)
        if (problemsOf(drift).length > 0) failed = true
    }
    return options.check && failed ? 1 : 0
}

module.exports = {
    SOURCE_FORMAT,
    computeDrift,
    driftFor,
    hashText,
    liveFurtherLocales,
    main,
    problemsOf,
    readRecord,
    sourcePath,
    syncRecord,
    writeLocale,
    writeRecord
}

if (require.main === module) process.exit(main(process.argv.slice(2)))
