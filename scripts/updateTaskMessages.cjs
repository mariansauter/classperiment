const fs = require("node:fs")
const path = require("node:path")
const ts = require("typescript")
const vm = require("node:vm")

let projectRoot = path.resolve(__dirname, "..")

function loadTsModule(relativePath) {
    const filePath = path.join(projectRoot, relativePath)
    const source = fs.readFileSync(filePath, "utf8")
    const transpiled = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020
        }
    }).outputText

    const module = { exports: {} }
    vm.runInNewContext(transpiled, {
        module,
        exports: module.exports,
        require,
        console
    }, { filename: filePath })
    return module.exports
}

function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value)
}

// The generated keys in the order the messages file already has (v0.21.0):
// a key the file holds keeps its place, a new key follows the existing keys
// of its object in the order the definitions give, and a key the definitions
// no longer produce is dropped. The values are always the generated ones.
// The order means nothing to the app, but the message files of parallel
// branches are merged key by key (the JSON-union tool), which appends new
// keys in its own order; keeping the file's order makes a rerun on a merged
// tree a no-op instead of a reshuffle (tasks.meta, tasks.library and the
// settings of posner_cueing and inhibition_of_return differed before).
function orderLike(previous, generated) {
    if (!isPlainObject(previous) || !isPlainObject(generated)) return generated
    const ordered = {}
    for (const key of Object.keys(previous)) {
        if (Object.prototype.hasOwnProperty.call(generated, key)) ordered[key] = orderLike(previous[key], generated[key])
    }
    for (const key of Object.keys(generated)) {
        if (!Object.prototype.hasOwnProperty.call(ordered, key)) ordered[key] = generated[key]
    }
    return ordered
}

// The span of the value of a top-level key in a JSON text (strings skipped
// with their escapes), or null
function topLevelValueSpan(text, key) {
    let depth = 0
    let lastString = null
    let valueStart = -1
    for (let index = 0; index < text.length; index++) {
        const char = text[index]
        if (char === "\"") {
            const begin = index
            for (index++; index < text.length && text[index] !== "\""; index++) {
                if (text[index] === "\\") index++
            }
            lastString = text.slice(begin, index + 1)
            continue
        }
        if (char === ":" && depth === 1 && valueStart === -1 && lastString !== null && JSON.parse(lastString) === key) {
            valueStart = index + 1
            while (/\s/.test(text[valueStart] ?? "")) valueStart++
            continue
        }
        if (char === "{" || char === "[") depth++
        else if (char === "}" || char === "]") {
            depth--
            if (valueStart !== -1 && depth === 1) return { start: valueStart, end: index + 1 }
        }
    }
    return null
}

// v0.22.0: the generator owns tasks.* only. The text before and after the
// value of the file's top-level "tasks" key stays byte for byte as it is
// (the other sections: hand edits, keys such as "12" that a parse and
// stringify would move to the front of their object), and the new value is
// written in the file's own line endings (CRLF in a Windows checkout), so a
// rerun without changes is a byte-identical no-op. A file without that key
// (a sparse locale file before its first task translation) gets one inserted
// before its closing brace; nothing else of it is re-stringified.
function renderTasks(previous, tasks) {
    const eol = previous.includes("\r\n") ? "\r\n" : "\n"
    const value = JSON.stringify(tasks, null, 2).split("\n").join(`${eol}  `)
    const span = topLevelValueSpan(previous, "tasks")
    if (span && previous[span.start] === "{") return previous.slice(0, span.start) + value + previous.slice(span.end)
    const close = previous.lastIndexOf("}")
    if (span || close === -1) return `${JSON.stringify({ ...JSON.parse(previous.replace(/^﻿/, "") || "{}"), tasks }, null, 2)}${eol}`
    const before = previous.slice(0, close).replace(/\s+$/, "")
    const empty = before.endsWith("{")
    return `${before}${empty ? "" : ","}${eol}  "tasks": ${value}${eol}${previous.slice(close)}`
}

// --- command line ---------------------------------------------------------
// --check            write nothing; exit 1 with key-level differences when a file would change
// --report[=<code>]  stdout only: per locale the untranslated leaves, the leaves equal to English
//                    (those identical by design apart) and the map entries no definition uses
// --locale <code>    only this locale
// --root <dir>       another tree with the same layout (the tests use a temporary copy)
// --print <code>     stdout only: the generated tasks.* of one locale as JSON, before the file's key order
// Anything else on the command line is ignored (the batch dry-run tool passes its own arguments).
function parseArgs(argv) {
    const parsed = { check: false, report: null, locale: null, root: null, print: null }
    for (let index = 0; index < argv.length; index++) {
        const arg = argv[index]
        if (arg === "--check") parsed.check = true
        else if (arg === "--report") parsed.report = "*"
        else if (arg.startsWith("--report=")) parsed.report = arg.slice("--report=".length) || "*"
        else if (arg === "--locale") parsed.locale = argv[++index] || null
        else if (arg.startsWith("--locale=")) parsed.locale = arg.slice("--locale=".length) || null
        else if (arg === "--root") parsed.root = argv[++index] || null
        else if (arg.startsWith("--root=")) parsed.root = arg.slice("--root=".length) || null
        else if (arg === "--print") parsed.print = argv[++index] || null
        else if (arg.startsWith("--print=")) parsed.print = arg.slice("--print=".length) || null
    }
    return parsed
}

const options = parseArgs(process.argv.slice(2))
if (options.root) projectRoot = path.resolve(options.root)

const { taskDefinitions } = loadTsModule("src/lib/tasks/taskMetadata.ts")
const { TASK_LIBRARY_CATEGORIES, taskLibraryInfo } = loadTsModule("src/lib/tasks/taskLibrary.ts")
const { LOCALE_REGISTRY, BASE_LOCALES } = loadTsModule("src/lib/locale/registry.ts")
// full mode for the base locales (en, de), sparse for every other one, live
// (fr, es, it, pt-BR since v0.23, pl, ja since v1.1.0, tr since v1.2.0, hu since v1.3.0) or preview
const isFullLocale = (info) => BASE_LOCALES.includes(info.code)

// The task-text map of a locale (scripts/i18n/tasks/<code>.cjs), or null.
// No path under scripts/i18n/tasks/ may contain the word "messages": the
// byte-identity test redirects reads of any such path.
function taskMapPath(code) {
    return path.join(projectRoot, "scripts", "i18n", "tasks", `${code}.cjs`)
}

function loadTaskMap(code) {
    const filePath = taskMapPath(code)
    if (!fs.existsSync(filePath)) return null
    return require(filePath)
}

// a choice setting's options by their stored number (v0.21.0):
// tasks.meta.<task>.configFields.<key>.options.<value>
function fieldOptions(field, translate) {
    return field.options ? { options: Object.fromEntries(field.options.map((option) => [String(option.value), translate(option.label)])) } : {}
}

function buildEnglishTasks() {
    return {
        categories: Object.fromEntries(TASK_LIBRARY_CATEGORIES.map((category) => [
            category.id,
            {
                label: category.label,
                description: category.description
            }
        ])),
        meta: Object.fromEntries(Object.entries(taskDefinitions).map(([taskName, definition]) => [
            taskName,
            {
                displayName: definition.displayName,
                ...(definition.instructorName ? { instructorName: definition.instructorName } : {}),
                description: definition.description,
                mobileTouchHint: definition.mobileTouchHint,
                distribution: {
                    label: definition.distribution.label
                },
                configFields: Object.fromEntries(definition.configFields.map((field) => [
                    field.key,
                    {
                        ...(field.description
                            ? { label: field.label, description: field.description }
                            : { label: field.label }),
                        ...fieldOptions(field, (label) => label)
                    }
                ])),
                responseButtons: Object.fromEntries((definition.responseButtons || []).map((button) => [
                    button.key,
                    {
                        label: button.label
                    }
                ])),
                // the words of side buttons that follow the assignment (v0.16.0)
                ...(definition.responseLabels ? { responseLabels: { ...definition.responseLabels } } : {}),
                // the note on the material before the start (v0.16.6)
                ...(definition.contentNote ? { contentNote: definition.contentNote } : {}),
                // a task's own words for the focus pill (v0.21.0)
                ...(definition.focusPill && definition.focusPill !== "hidden" ? { focusPill: definition.focusPill.label } : {})
            }
        ])),
        library: Object.fromEntries(Object.entries(taskLibraryInfo).map(([taskName, info]) => [
            taskName,
            {
                studentAction: info.studentAction,
                principle: info.principle,
                projectorOutput: info.projectorOutput,
                lectureHallFit: info.lectureHallFit,
                resultHint: info.resultHint || "",
                // v0.29.0: the hint of a settings variant (Posner cueing's central arrow)
                ...(info.variantResultHint ? { variantResultHint: info.variantResultHint } : {}),
                ...(info.teachingNote ? { teachingNote: info.teachingNote } : {}),
                // v0.33.0: the teaching note of a settings variant (the colour report with four colours)
                ...(info.variantTeachingNote ? { variantTeachingNote: info.variantTeachingNote } : {}),
                ...(info.discussionQuestions ? { discussionQuestions: info.discussionQuestions.join("\n") } : {})
            }
        ]))
    }
}

// The tasks.* of a further locale from its map (scripts/i18n/tasks/de.cjs
// shows the shape). Full mode (de, a base locale) keeps the fallback the German
// builder always had: a text the map lacks is the English one
// (`map entry || english`), so de.json stays byte for byte. Sparse mode
// leaves such a text out, so the file holds only what is
// translated and the messages loader puts English underneath (every further
// locale, live or preview: the four languages that went live in v0.23 stay
// sparse, so their files do not change). A digit-only
// button label is never looked up (it is the same in every language).
// Empty groups are dropped in sparse mode only.
// Three edge inputs differ from the German builder before v0.22.0, on
// purpose (today's map has none of them, so de.json is unchanged; pinned in
// tests/taskMessagesGenerator.test.ts): an empty list of discussion
// questions gave "" and gives English now; a category the map lacks gave no
// label and description (the keys were left out) and gives English now; a
// missing default touch hint left the key out and gives English now. In full
// mode a base locale therefore always gets every English key.
function buildLocaleTasks(englishTasks, map, { sparse }) {
    const own = (value) => ((typeof value === "string" && value !== "") || (Array.isArray(value) && value.length > 0) ? value : undefined)
    const pick = (value, english) => {
        const translated = own(value)
        if (translated !== undefined) return Array.isArray(translated) ? translated.join("\n") : translated
        return sparse ? undefined : english
    }
    const byLabel = (table, label) => own((table || {})[label])
    const button = (label) => (/^\d+$/.test(label) ? undefined : byLabel(map.buttonLabels, label))
    const hint = (taskName, definition) => {
        const metaHint = own(map.meta?.[taskName]?.mobileTouchHint)
        if (metaHint !== undefined) return metaHint
        const hints = map.defaultMobileHints || {}
        if (definition.mobileInputMode === "shared_pad") {
            return own(definition.responseButtons?.length === 1 ? hints.singlePad : hints.sharedPad)
        }
        return own(definition.responseButtons?.length ? hints.taskUiButtons : hints.taskUiTargets)
    }

    const tasks = {
        categories: Object.fromEntries(Object.entries(englishTasks.categories).map(([id, english]) => [
            id,
            {
                label: pick(map.categories?.[id]?.label, english.label),
                description: pick(map.categories?.[id]?.description, english.description)
            }
        ])),
        meta: Object.fromEntries(Object.entries(englishTasks.meta).map(([taskName, english]) => {
            const definition = taskDefinitions[taskName]
            const meta = map.meta?.[taskName] || {}
            return [
                taskName,
                {
                    displayName: pick(meta.displayName, english.displayName),
                    ...("instructorName" in english ? { instructorName: pick(meta.instructorName, english.instructorName) } : {}),
                    description: pick(meta.description, english.description),
                    mobileTouchHint: pick(hint(taskName, definition), english.mobileTouchHint),
                    distribution: {
                        label: pick(own(meta.distribution) ?? byLabel(map.distributions, english.distribution.label), english.distribution.label)
                    },
                    configFields: Object.fromEntries(Object.entries(english.configFields).map(([key, field]) => [
                        key,
                        {
                            label: pick(byLabel(map.configLabels, field.label), field.label),
                            ...("description" in field ? { description: pick(byLabel(map.configDescriptions, field.description), field.description) } : {}),
                            ...(field.options
                                ? { options: Object.fromEntries(Object.entries(field.options).map(([value, label]) => [value, pick(byLabel(map.configOptions, label), label)])) }
                                : {})
                        }
                    ])),
                    responseButtons: Object.fromEntries(Object.entries(english.responseButtons).map(([key, entry]) => [
                        key,
                        {
                            label: pick(button(entry.label), entry.label)
                        }
                    ])),
                    ...(english.responseLabels
                        ? { responseLabels: Object.fromEntries(Object.entries(english.responseLabels).map(([id, label]) => [id, pick(button(label), label)])) }
                        : {}),
                    ...("contentNote" in english ? { contentNote: pick(meta.contentNote, english.contentNote) } : {}),
                    ...("focusPill" in english ? { focusPill: pick(meta.focusPill, english.focusPill) } : {})
                }
            ]
        })),
        library: Object.fromEntries(Object.entries(englishTasks.library).map(([taskName, english]) => {
            const library = map.library?.[taskName] || {}
            return [
                taskName,
                Object.fromEntries(Object.entries(english).map(([field, value]) => [field, pick(library[field], value)]))
            ]
        }))
    }
    return sparse ? prune(tasks) : tasks
}

// sparse mode: drop untranslated leaves and the groups left empty
function prune(node) {
    if (!isPlainObject(node)) return node
    const out = {}
    for (const [key, value] of Object.entries(node)) {
        if (value === undefined) continue
        const pruned = prune(value)
        if (isPlainObject(pruned) && Object.keys(pruned).length === 0) continue
        out[key] = pruned
    }
    return out
}

function flatten(node, prefix = "", out = {}) {
    for (const [key, value] of Object.entries(node || {})) {
        const keyPath = prefix ? `${prefix}.${key}` : key
        if (isPlainObject(value)) flatten(value, keyPath, out)
        else out[keyPath] = value
    }
    return out
}

function orderDifferences(a, b, prefix = "tasks") {
    if (!isPlainObject(a) || !isPlainObject(b)) return []
    const inA = Object.keys(a).filter((key) => key in b)
    const inB = Object.keys(b).filter((key) => key in a)
    const here = inA.join("\u0000") === inB.join("\u0000") ? [] : [prefix]
    return here.concat(...inA.map((key) => orderDifferences(a[key], b[key], `${prefix}.${key}`)))
}

// --- which locales ----------------------------------------------------------
// Every registry locale with status live or preview, never pseudo (the pseudo
// locale is an in-memory transform and has no file). en is the source; a
// further locale is written only when it has a map: de in full, every
// other one (live or preview) sparse. A locale without a map is never written.
function targetLocales() {
    const entries = Object.values(LOCALE_REGISTRY).filter((info) => info.status === "live" || info.status === "preview")
    if (options.locale && !entries.some((info) => info.code === options.locale)) {
        console.error(`updateTaskMessages: ${options.locale} is not a live or preview locale of src/lib/locale/registry.ts`)
        process.exit(2)
    }
    return entries.filter((info) => !options.locale || info.code === options.locale)
}

function parseMessages(text) {
    const parsed = JSON.parse(text.replace(/^﻿/, "") || "{}")
    return isPlainObject(parsed) ? parsed : {}
}

function plan() {
    const englishTasks = buildEnglishTasks()
    const files = []
    for (const info of targetLocales()) {
        let tasks
        if (info.code === "en") {
            tasks = englishTasks
        } else {
            const map = loadTaskMap(info.code)
            if (!map) continue
            tasks = buildLocaleTasks(englishTasks, map, { sparse: !isFullLocale(info) })
        }
        const relativePath = `messages/${info.code}.json`
        const filePath = path.join(projectRoot, relativePath)
        const exists = fs.existsSync(filePath)
        const previous = exists ? fs.readFileSync(filePath, "utf8") : "{}\n"
        const previousTasks = isPlainObject(parseMessages(previous).tasks) ? parseMessages(previous).tasks : {}
        const ordered = orderLike(previousTasks, tasks)
        files.push({ code: info.code, relativePath, filePath, exists, previous, previousTasks, tasks: ordered, next: renderTasks(previous, ordered) })
    }
    return files
}

// --- report -----------------------------------------------------------------
// identical by design: digits, a single key letter, and the English texts a
// map lists in `identicalByDesign` (texts its language keeps, "Timeout (ms)")
function identicalByDesign(value, map) {
    if (typeof value !== "string") return false
    if (/^\d+$/.test(value) || /^[A-Z]$/.test(value)) return true
    return Array.isArray(map?.identicalByDesign) && map.identicalByDesign.includes(value)
}

function staleEntries(englishTasks, map) {
    const used = { configLabels: new Set(), configDescriptions: new Set(), configOptions: new Set(), buttonLabels: new Set(), distributions: new Set() }
    for (const meta of Object.values(englishTasks.meta)) {
        used.distributions.add(meta.distribution.label)
        for (const field of Object.values(meta.configFields)) {
            used.configLabels.add(field.label)
            if ("description" in field) used.configDescriptions.add(field.description)
            for (const label of Object.values(field.options || {})) used.configOptions.add(label)
        }
        for (const entry of Object.values(meta.responseButtons)) used.buttonLabels.add(entry.label)
        for (const label of Object.values(meta.responseLabels || {})) used.buttonLabels.add(label)
    }
    const stale = []
    for (const [table, labels] of Object.entries(used)) {
        for (const label of Object.keys(map[table] || {})) if (!labels.has(label)) stale.push(`${table}: ${label}`)
    }
    for (const id of Object.keys(map.categories || {})) if (!(id in englishTasks.categories)) stale.push(`categories: ${id}`)
    const always = ["displayName", "description", "mobileTouchHint", "distribution"]
    for (const [taskName, entry] of Object.entries(map.meta || {})) {
        const english = englishTasks.meta[taskName]
        if (!english) {
            stale.push(`meta: ${taskName}`)
            continue
        }
        for (const field of Object.keys(entry)) if (!always.includes(field) && !(field in english)) stale.push(`meta: ${taskName}.${field}`)
    }
    for (const [taskName, entry] of Object.entries(map.library || {})) {
        const english = englishTasks.library[taskName]
        if (!english) {
            stale.push(`library: ${taskName}`)
            continue
        }
        for (const field of Object.keys(entry)) if (!(field in english)) stale.push(`library: ${taskName}.${field}`)
    }
    return stale
}

function report() {
    const englishTasks = buildEnglishTasks()
    const englishLeaves = flatten(englishTasks, "tasks")
    const lines = []
    for (const info of targetLocales()) {
        if (info.code === "en" || (options.report !== "*" && options.report !== info.code)) continue
        const map = loadTaskMap(info.code)
        lines.push(`== ${info.code} (${info.status}${map ? "" : `; no map scripts/i18n/tasks/${info.code}.cjs, nothing generated`})`)
        if (!map) continue
        const ownLeaves = flatten(buildLocaleTasks(englishTasks, map, { sparse: true }), "tasks")
        const untranslated = []
        const equal = []
        const byDesign = []
        for (const [key, english] of Object.entries(englishLeaves)) {
            const translated = ownLeaves[key]
            const design = identicalByDesign(english, map)
            if (translated === undefined) (design ? byDesign : untranslated).push(key)
            else if (translated === english) (design ? byDesign : equal).push(key)
        }
        const stale = staleEntries(englishTasks, map)
        lines.push(`tasks leaves ${Object.keys(englishLeaves).length}: translated ${Object.keys(ownLeaves).length}, untranslated ${untranslated.length}, equal to English ${equal.length}, identical by design ${byDesign.length}; stale map entries ${stale.length}`)
        for (const [title, list] of [["untranslated", untranslated], ["equal to English", equal], ["identical by design", byDesign]]) {
            lines.push(`-- ${title} (${list.length})`)
            for (const key of list) lines.push(`   ${key} | ${String(englishLeaves[key]).slice(0, 80)}`)
        }
        lines.push(`-- stale map entries (${stale.length})`)
        for (const entry of stale) lines.push(`   ${entry}`)
    }
    process.stdout.write(`${lines.join("\n")}\n`)
}

// --- check ------------------------------------------------------------------
function describeChanges(file) {
    const before = flatten(file.previousTasks, "tasks")
    const after = flatten(file.tasks, "tasks")
    const lines = []
    for (const key of Object.keys(after)) {
        if (!(key in before)) lines.push(`  + ${key}`)
        else if (before[key] !== after[key]) lines.push(`  ~ ${key} | ${String(before[key]).slice(0, 70)} => ${String(after[key]).slice(0, 70)}`)
    }
    for (const key of Object.keys(before)) if (!(key in after)) lines.push(`  - ${key}`)
    for (const object of orderDifferences(file.previousTasks, file.tasks)) lines.push(`  order ${object}`)
    if (!file.exists) lines.push("  (the file does not exist yet)")
    if (lines.length === 0) lines.push("  (only the text around the keys differs: line endings or formatting)")
    return lines
}

// the line a write prints: the file and how many tasks.* keys it added,
// changed or removed (order and formatting apart)
function writeSummary(file) {
    const before = flatten(file.previousTasks, "tasks")
    const after = flatten(file.tasks, "tasks")
    const added = Object.keys(after).filter((key) => !(key in before)).length
    const changed = Object.keys(after).filter((key) => key in before && before[key] !== after[key]).length
    const removed = Object.keys(before).filter((key) => !(key in after)).length
    const total = added + changed + removed
    const keys = total === 0 ? "no key changed" : `${total} ${total === 1 ? "key" : "keys"} changed (${added} added, ${changed} changed, ${removed} removed)`
    const rest = file.next === file.previous ? "file unchanged" : total === 0 ? "only order or formatting differ" : null
    return `wrote ${file.relativePath}: ${keys}${rest ? `; ${rest}` : ""}`
}

function printTasks(code) {
    const englishTasks = buildEnglishTasks()
    const info = Object.values(LOCALE_REGISTRY).find((entry) => entry.code === code)
    const map = code === "en" ? null : loadTaskMap(code)
    if (code !== "en" && (!info || !map)) {
        console.error(`updateTaskMessages: no map scripts/i18n/tasks/${code}.cjs for a registered locale`)
        process.exit(2)
    }
    const tasks = code === "en" ? englishTasks : buildLocaleTasks(englishTasks, map, { sparse: !isFullLocale(info) })
    process.stdout.write(`${JSON.stringify(tasks)}\n`)
}

function main() {
    if (options.print) {
        printTasks(options.print)
        return
    }
    if (options.report) {
        report()
        return
    }
    const files = plan()
    if (options.check) {
        for (const file of files) process.stdout.write(`${file.relativePath}: ${file.next === file.previous ? "up to date" : "would change"}\n`)
        const changed = files.filter((file) => file.next !== file.previous)
        for (const file of changed) process.stdout.write(`${[`${file.relativePath}:`, ...describeChanges(file)].join("\n")}\n`)
        if (changed.length > 0) process.exitCode = 1
        return
    }
    for (const file of files) {
        fs.writeFileSync(file.filePath, file.next, "utf8")
        process.stdout.write(`${writeSummary(file)}\n`)
    }
}

main()
