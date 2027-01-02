// Translation export (v0.22.0, the skeleton for Batch 8; nothing is translated
// in this round). One flat row per English message: key, namespace, English,
// German (reference), the locale's current text, ICU arguments, status, notes.
// Task texts (tasks.*) come as flat rows too, with the coordinates of the map
// entry that produces them (map, mapKey, field), so scripts/i18n/import.cjs can
// rebuild scripts/i18n/tasks/<code>.cjs keyed exactly like de.cjs. The legal
// pages (privacy, legal notice, accessibility) live in src/content/ and are
// never exported (DECISIONS-B7 §10): the export reads message files and task
// maps only. The non-legal page texts held in code (the support page, the
// news page's own texts and feed, the wishlist overlay) have their own export
// since v0.23: scripts/i18n/contentExport.cjs, imported by contentImport.cjs.
// The JSON names both lists, under "excluded" (never) and "elsewhere" (the
// content export).
//
// usage: node scripts/i18n/export.cjs --locale <code> [--csv] [--out <file>] [--root <dir>]
//   default output: <temp>/classperiment-i18n/<code>.json (or .csv); a path in a
//   messages/ folder is refused (only locale files may live there)

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const ts = require("typescript")
const vm = require("node:vm")

const { placeholderSignature } = require("./icu.cjs")

const EXPORT_FORMAT = "classperiment-i18n-export/1"
const COLUMNS = ["key", "namespace", "en", "de", "target", "args", "status", "notes", "map", "mapKey", "field"]
const LEGAL_PAGES = ["privacy", "impressum", "accessibility"]
// page texts held in code that scripts/i18n/contentExport.cjs exports (not legal, so not excluded)
const CONTENT_EXPORTED = ["src/content/support", "src/content/news", "src/content/featureRequests"]
const CONTENT_EXPORT_SCRIPT = "scripts/i18n/contentExport.cjs"
const STATUSES = ["machine-draft", "reviewed"]

function parseArgs(argv) {
    const options = { locale: null, csv: false, out: null, root: path.resolve(__dirname, "..", ".."), positional: [], status: "machine-draft", dryRun: false }
    for (let index = 0; index < argv.length; index++) {
        const arg = argv[index]
        if (arg === "--locale") options.locale = argv[++index]
        else if (arg.startsWith("--locale=")) options.locale = arg.slice(9)
        else if (arg === "--csv") options.csv = true
        else if (arg === "--out") options.out = argv[++index]
        else if (arg === "--root") options.root = path.resolve(argv[++index])
        else if (arg === "--status") options.status = argv[++index]
        else if (arg === "--dry-run") options.dryRun = true
        else options.positional.push(arg)
    }
    return options
}

function loadTsModule(root, relativePath) {
    const filePath = path.join(root, relativePath)
    const transpiled = ts.transpileModule(fs.readFileSync(filePath, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText
    const module = { exports: {} }
    vm.runInNewContext(transpiled, { module, exports: module.exports, require, console }, { filename: filePath })
    return module.exports
}

function loadRegistry(root) {
    return loadTsModule(root, "src/lib/locale/registry.ts").LOCALE_REGISTRY
}

// Whether the import scripts may write this locale's files: a registered
// locale that is neither a base locale (en and de are edited by hand) nor the
// pseudo locale (no files). The live languages fr, es, it, pt-BR, pl, tr, ja and hu are
// proof-read live, so their corrections come in through the imports as the
// preview texts did.
function isImportableLocale(root, code) {
    const loaded = loadTsModule(root, "src/lib/locale/registry.ts")
    const info = Object.prototype.hasOwnProperty.call(loaded.LOCALE_REGISTRY, code) ? loaded.LOCALE_REGISTRY[code] : null
    return Boolean(info) && info.status !== "pseudo" && !loaded.BASE_LOCALES.includes(code)
}

function readJsonFile(filePath, fallback) {
    if (!fs.existsSync(filePath)) return fallback
    return JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^﻿/, "") || "{}")
}

function readMessages(root, code) {
    return readJsonFile(path.join(root, "messages", `${code}.json`), null)
}

function taskMapPath(root, code) {
    return path.join(root, "scripts", "i18n", "tasks", `${code}.cjs`)
}

function readTaskMap(root, code) {
    const filePath = taskMapPath(root, code)
    if (!fs.existsSync(filePath)) return null
    delete require.cache[require.resolve(filePath)]
    return require(filePath)
}

function statusPath(root, code) {
    return path.join(root, "scripts", "i18n", "status", `${code}.status.json`)
}

function flatten(node, prefix = "", out = {}) {
    for (const [key, value] of Object.entries(node || {})) {
        const keyPath = prefix ? `${prefix}.${key}` : key
        if (value !== null && typeof value === "object" && !Array.isArray(value)) flatten(value, keyPath, out)
        else if (typeof value === "string") out[keyPath] = value
    }
    return out
}

function lookup(node, keyPath) {
    let current = node
    for (const segment of keyPath.split(".")) {
        if (current === null || typeof current !== "object" || !Object.prototype.hasOwnProperty.call(current, segment)) return undefined
        current = current[segment]
    }
    return current
}

// Where a tasks.* leaf comes from in a task map (scripts/i18n/tasks/de.cjs):
// settings, buttons and distributions by their English label (one entry
// serves every task with that label), categories by id, meta and library
// texts by task name. A digit-only button label is never looked up.
function taskCoordinates(key, english) {
    const parts = key.split(".")
    if (parts[1] === "categories") return { map: "categories", mapKey: parts[2], field: parts[3] }
    if (parts[1] === "library") return { map: "library", mapKey: parts[2], field: parts[3] }
    if (parts[1] !== "meta") return null
    const task = parts[2]
    const rest = parts.slice(3)
    if (rest.length === 1) return { map: "meta", mapKey: task, field: rest[0] }
    if (rest[0] === "distribution") return { map: "distributions", mapKey: english, field: "" }
    if (rest[0] === "configFields") {
        if (rest[2] === "label") return { map: "configLabels", mapKey: english, field: "" }
        if (rest[2] === "description") return { map: "configDescriptions", mapKey: english, field: "" }
        if (rest[2] === "options") return { map: "configOptions", mapKey: english, field: "" }
    }
    if (rest[0] === "responseButtons" || rest[0] === "responseLabels") return /^\d+$/.test(english) ? null : { map: "buttonLabels", mapKey: english, field: "" }
    return null
}

// the text a map holds at a coordinate (discussion questions joined like the messages)
function mapValue(map, coordinates) {
    if (!map || !coordinates) return ""
    const table = map[coordinates.map] || {}
    const value = coordinates.field ? (table[coordinates.mapKey] || {})[coordinates.field] : table[coordinates.mapKey]
    if (Array.isArray(value)) return value.join("\n")
    return typeof value === "string" ? value : ""
}

function buildRows(root, code) {
    const english = readMessages(root, "en")
    const german = readMessages(root, "de") || {}
    const own = readMessages(root, code) || {}
    const map = readTaskMap(root, code)
    const status = readJsonFile(statusPath(root, code), {})
    const englishLeaves = flatten(english)
    const germanLeaves = flatten(german)
    const fanOut = {}
    const coordinatesByKey = {}
    for (const [key, text] of Object.entries(englishLeaves)) {
        if (!key.startsWith("tasks.")) continue
        const coordinates = taskCoordinates(key, text)
        coordinatesByKey[key] = coordinates
        if (coordinates) {
            const id = `${coordinates.map}|${coordinates.mapKey}|${coordinates.field}`
            fanOut[id] = (fanOut[id] || 0) + 1
        }
    }
    const rows = []
    for (const [key, text] of Object.entries(englishLeaves)) {
        const isTask = key.startsWith("tasks.")
        const coordinates = isTask ? coordinatesByKey[key] : null
        const notes = []
        let target = ""
        if (isTask) {
            if (!coordinates) notes.push("identical by design (a digit): not translated")
            else {
                target = mapValue(map, coordinates)
                const shared = fanOut[`${coordinates.map}|${coordinates.mapKey}|${coordinates.field}`]
                if (shared > 1) notes.push(`one entry for ${shared} keys`)
                if (coordinates.field === "discussionQuestions") notes.push("one question per line")
            }
        } else {
            const value = lookup(own, key)
            target = typeof value === "string" ? value : ""
        }
        const args = placeholderSignature(text).join(" ")
        rows.push({
            key,
            namespace: key.split(".").length > 2 ? key.split(".").slice(0, 2).join(".") : key.split(".")[0],
            en: text,
            de: germanLeaves[key] ?? "",
            target,
            args,
            status: target ? (STATUSES.includes(status[key]) ? status[key] : "unknown") : "untranslated",
            notes: notes.join("; "),
            map: coordinates ? coordinates.map : "",
            mapKey: coordinates ? coordinates.mapKey : "",
            field: coordinates ? coordinates.field : ""
        })
    }
    return rows
}

function csvCell(value) {
    const text = String(value ?? "")
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, "\"\"")}"` : text
}

function toCsv(rows) {
    const lines = [COLUMNS.join(","), ...rows.map((row) => COLUMNS.map((column) => csvCell(row[column])).join(","))]
    return `﻿${lines.join("\r\n")}\r\n`
}

// RFC 4180 (quotes, doubled quotes, line breaks inside quotes)
function parseCsv(text) {
    const source = text.replace(/^﻿/, "")
    const records = []
    let record = []
    let cell = ""
    let quoted = false
    for (let index = 0; index < source.length; index++) {
        const char = source[index]
        if (quoted) {
            if (char === "\"" && source[index + 1] === "\"") {
                cell += "\""
                index++
            } else if (char === "\"") quoted = false
            else cell += char
        } else if (char === "\"") quoted = true
        else if (char === ",") {
            record.push(cell)
            cell = ""
        } else if (char === "\n" || char === "\r") {
            if (char === "\r" && source[index + 1] === "\n") index++
            record.push(cell)
            records.push(record)
            record = []
            cell = ""
        } else cell += char
    }
    if (cell !== "" || record.length > 0) {
        record.push(cell)
        records.push(record)
    }
    const [header, ...body] = records
    return body.filter((cells) => cells.length > 1 || cells[0] !== "").map((cells) => Object.fromEntries(header.map((column, index) => [column, cells[index] ?? ""])))
}

function refuseMessagesFolder(file) {
    if (path.resolve(file).split(path.sep).includes("messages")) {
        throw new Error(`refusing to write ${file}: only locale files may live in a messages/ folder`)
    }
}

function main() {
    const options = parseArgs(process.argv.slice(2))
    if (!options.locale) {
        console.error("usage: node scripts/i18n/export.cjs --locale <code> [--csv] [--out <file>] [--root <dir>]")
        process.exit(2)
    }
    const registry = loadRegistry(options.root)
    if (!Object.prototype.hasOwnProperty.call(registry, options.locale)) {
        console.error(`export: ${options.locale} is not a registered locale`)
        process.exit(2)
    }
    const rows = buildRows(options.root, options.locale)
    const out = options.out || path.join(os.tmpdir(), "classperiment-i18n", `${options.locale}.${options.csv ? "csv" : "json"}`)
    refuseMessagesFolder(out)
    fs.mkdirSync(path.dirname(out), { recursive: true })
    if (options.csv) fs.writeFileSync(out, toCsv(rows), "utf8")
    else fs.writeFileSync(out, `${JSON.stringify({ format: EXPORT_FORMAT, locale: options.locale, excluded: LEGAL_PAGES.map((page) => `src/content/${page}`), elsewhere: { [CONTENT_EXPORT_SCRIPT]: CONTENT_EXPORTED }, rows }, null, 2)}\n`, "utf8")
    const translated = rows.filter((row) => row.target).length
    process.stdout.write(`export ${options.locale}: ${rows.length} rows (${translated} with a text) -> ${out}\n`)
}

module.exports = {
    COLUMNS,
    EXPORT_FORMAT,
    LEGAL_PAGES,
    CONTENT_EXPORTED,
    STATUSES,
    buildRows,
    flatten,
    isImportableLocale,
    loadRegistry,
    loadTsModule,
    lookup,
    parseArgs,
    parseCsv,
    readJsonFile,
    readMessages,
    readTaskMap,
    refuseMessagesFolder,
    statusPath,
    taskCoordinates,
    taskMapPath,
    toCsv
}

if (require.main === module) main()
