// Translation import (v0.22.0, the skeleton for Batch 8; nothing is translated
// in this round). Reads a file in the export's format (JSON, or CSV with the
// same columns) for one further locale (live or preview, never en, de or the
// pseudo locale), validates every row with a text, and
// only when nothing is wrong writes:
//   messages/<code>.json                      the sparse non-task texts
//   scripts/i18n/tasks/<code>.cjs             the task map, keyed exactly like de.cjs
//   scripts/i18n/status/<code>.status.json    per key: machine-draft or reviewed
// then runs the messages generator for that locale (tasks.* of the file) and
// brings scripts/i18n/status/<code>.source.json up to date: every text that is
// new or changed is recorded against the English of its row (the en column),
// else today's English (scripts/i18n/messagesDrift.cjs). An unchanged text keeps
// its record, so importing a whole export again does not hide a changed English text.
// Checks: the ICU text parses, its arguments and tags are English's, the key
// exists in English, one map entry gets one text; warnings: typography of the
// locale, length far from English. The base locales (en, de) are edited by
// hand and the pseudo locale has no files: both are refused.
//
// usage: node scripts/i18n/import.cjs --locale <code> <file> [--status machine-draft|reviewed] [--dry-run] [--root <dir>]

const fs = require("node:fs")
const path = require("node:path")
const { spawnSync } = require("node:child_process")

const { parseIcu, placeholderSignature, missingOther } = require("./icu.cjs")
const { writeLocale: writeSourceRecord } = require("./messagesDrift.cjs")
const {
    EXPORT_FORMAT,
    STATUSES,
    flatten,
    isImportableLocale,
    parseArgs,
    parseCsv,
    readJsonFile,
    readMessages,
    readTaskMap,
    statusPath,
    taskCoordinates,
    taskMapPath
} = require("./export.cjs")

// warnings only (the rule table of tests/messagesTypography.test.ts; French is a draft)
const TYPOGRAPHY = {
    fr: [{ id: "nnbsp-before-punctuation", pattern: /[  ][;:!?%]/, note: "a narrow no-break space (U+202F) before ; : ! ? %" }]
}

// The JSON form names the locale it was exported for: a file for another
// locale is refused (nothing is written). The CSV form names none, so the
// import warns and trusts --locale.
function readRows(file, locale) {
    const text = fs.readFileSync(file, "utf8")
    if (file.toLowerCase().endsWith(".csv")) {
        return { rows: parseCsv(text), warnings: [`${path.basename(file)}: a CSV file names no locale; it is imported as ${locale}`], error: null }
    }
    const parsed = JSON.parse(text.replace(/^﻿/, ""))
    if (parsed.format !== EXPORT_FORMAT || !Array.isArray(parsed.rows)) return { rows: [], warnings: [], error: `${file}: not a ${EXPORT_FORMAT} file` }
    if (typeof parsed.locale === "string" && parsed.locale !== locale) {
        return { rows: [], warnings: [], error: `${path.basename(file)} was exported for ${parsed.locale}, not for ${locale}` }
    }
    return { rows: parsed.rows, warnings: [], error: null }
}

function validate(rows, english, code) {
    const errors = []
    const warnings = []
    const englishLeaves = flatten(english)
    const entries = new Map()
    const accepted = []
    for (const row of rows) {
        const target = typeof row.target === "string" ? row.target : ""
        if (!target.trim()) continue
        const key = String(row.key || "")
        if (!(key in englishLeaves)) {
            errors.push(`${key || "(no key)"}: not an English key`)
            continue
        }
        const source = englishLeaves[key]
        const parsed = parseIcu(target)
        if (!parsed.ok) {
            errors.push(`${key}: ${parsed.error}`)
            continue
        }
        const ours = placeholderSignature(target).join(" ")
        const theirs = placeholderSignature(source).join(" ")
        if (ours !== theirs) errors.push(`${key}: arguments "${ours}" differ from English "${theirs}"`)
        if (missingOther(target).length > 0) errors.push(`${key}: plural or select without other`)
        for (const rule of TYPOGRAPHY[code] || []) if (rule.pattern.test(target)) warnings.push(`${key}: typography (${rule.note})`)
        if (source.length >= 20 && (target.length > source.length * 1.6 || target.length < source.length * 0.4)) {
            warnings.push(`${key}: length ${target.length} against English ${source.length}`)
        }
        let coordinates = null
        if (key.startsWith("tasks.")) {
            coordinates = taskCoordinates(key, source)
            if (!coordinates) {
                errors.push(`${key}: a digit label is not translated`)
                continue
            }
            const id = `${coordinates.map}|${coordinates.mapKey}|${coordinates.field}`
            const seen = entries.get(id)
            if (seen && seen.target !== target) errors.push(`${key}: the map entry ${coordinates.map} "${coordinates.mapKey}" already has another text (from ${seen.key})`)
            entries.set(id, { key, target })
        }
        const status = STATUSES.includes(row.status) ? row.status : null
        accepted.push({ key, target, coordinates, status })
    }
    return { errors, warnings, accepted }
}

// set a dotted key in a nested object, creating groups in English's order
function setDeep(node, keyPath, value) {
    const segments = keyPath.split(".")
    let current = node
    for (const segment of segments.slice(0, -1)) {
        if (current[segment] === null || typeof current[segment] !== "object") current[segment] = {}
        current = current[segment]
    }
    current[segments[segments.length - 1]] = value
}

// the sparse file in English's key order (keys English lacks are dropped)
function orderAs(englishNode, ownNode) {
    if (typeof englishNode === "string") return ownNode
    const ordered = {}
    for (const key of Object.keys(englishNode)) {
        if (ownNode && Object.prototype.hasOwnProperty.call(ownNode, key)) {
            const value = orderAs(englishNode[key], ownNode[key])
            if (value !== undefined && !(typeof value === "object" && Object.keys(value).length === 0)) ordered[key] = value
        }
    }
    return ordered
}

function writeMessages(root, code, english, accepted) {
    const filePath = path.join(root, "messages", `${code}.json`)
    const previousText = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : null
    const own = previousText ? JSON.parse(previousText.replace(/^﻿/, "") || "{}") : {}
    for (const row of accepted) if (!row.key.startsWith("tasks.")) setDeep(own, row.key, row.target)
    const { tasks, ...rest } = own
    const ordered = orderAs(english, rest)
    if (tasks !== undefined) ordered.tasks = tasks
    const eol = previousText && previousText.includes("\r\n") ? "\r\n" : "\n"
    fs.writeFileSync(filePath, `${JSON.stringify(ordered, null, 2).split("\n").join(eol)}${eol}`, "utf8")
}

function writeTaskMap(root, code, accepted) {
    const map = readTaskMap(root, code) || {}
    for (const row of accepted) {
        if (!row.coordinates) continue
        const { map: table, mapKey, field } = row.coordinates
        map[table] = map[table] || {}
        const value = field === "discussionQuestions" ? row.target.split("\n") : row.target
        if (field) {
            map[table][mapKey] = map[table][mapKey] || {}
            map[table][mapKey][field] = value
        } else map[table][mapKey] = value
    }
    const header = [
        `// Task texts for messages/${code}.json (tasks.*), written by scripts/i18n/import.cjs;`,
        "// keyed like scripts/i18n/tasks/de.cjs. The messages generator builds the sparse",
        "// tasks.* from it: node scripts/updateTaskMessages.cjs --locale " + code,
        ""
    ]
    const filePath = taskMapPath(root, code)
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, `${header.join("\n")}module.exports = ${JSON.stringify(map, null, 4)}\n`, "utf8")
}

function writeStatus(root, code, accepted, defaultStatus) {
    const filePath = statusPath(root, code)
    const status = readJsonFile(filePath, {})
    for (const row of accepted) status[row.key] = row.status || defaultStatus
    const sorted = Object.fromEntries(Object.keys(status).sort().map((key) => [key, status[key]]))
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, `${JSON.stringify(sorted, null, 2)}\n`, "utf8")
}

function main() {
    const options = parseArgs(process.argv.slice(2))
    const file = options.positional[0]
    if (!options.locale || !file) {
        console.error("usage: node scripts/i18n/import.cjs --locale <code> <file> [--status machine-draft|reviewed] [--dry-run] [--root <dir>]")
        process.exit(2)
    }
    if (!STATUSES.includes(options.status)) {
        console.error(`import: --status is one of ${STATUSES.join(", ")}`)
        process.exit(2)
    }
    if (!isImportableLocale(options.root, options.locale)) {
        console.error(`import: ${options.locale} is not a further locale of the registry (en and de are edited by hand; the pseudo locale has no files)`)
        process.exit(2)
    }
    const english = readMessages(options.root, "en")
    const input = readRows(file, options.locale)
    if (input.error) {
        process.stderr.write(`error: ${input.error}\nimport ${options.locale}: nothing written\n`)
        process.exit(1)
    }
    const { errors, warnings: rowWarnings, accepted } = validate(input.rows, english, options.locale)
    const warnings = [...input.warnings, ...rowWarnings]
    for (const warning of warnings) process.stdout.write(`warning: ${warning}\n`)
    if (errors.length > 0) {
        for (const error of errors) process.stderr.write(`error: ${error}\n`)
        process.stderr.write(`import ${options.locale}: ${errors.length} errors, nothing written\n`)
        process.exit(1)
    }
    if (options.dryRun) {
        process.stdout.write(`import ${options.locale}: ${accepted.length} texts valid (dry run, nothing written)\n`)
        return
    }
    writeMessages(options.root, options.locale, english, accepted)
    writeTaskMap(options.root, options.locale, accepted)
    writeStatus(options.root, options.locale, accepted, options.status)
    const generator = spawnSync(process.execPath, [path.join(__dirname, "..", "updateTaskMessages.cjs"), "--locale", options.locale, "--root", options.root], { encoding: "utf8" })
    if (generator.status !== 0) {
        process.stderr.write(generator.stderr || generator.stdout)
        process.exit(1)
    }
    const seen = Object.fromEntries(input.rows.filter((row) => typeof row.en === "string" && row.en).map((row) => [String(row.key), row.en]))
    writeSourceRecord(options.root, options.locale, { seen })
    process.stdout.write(`import ${options.locale}: ${accepted.length} texts written (${warnings.length} warnings)\n`)
}

module.exports = { readRows, validate }

if (require.main === module) main()
