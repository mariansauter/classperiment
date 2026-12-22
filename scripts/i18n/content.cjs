// The code-held page texts a translator works on (v0.23, Batch 8): the
// support page and the news page's own texts (src/content/<page>/<code>.ts),
// the news feed's own texts (src/content/news/overlays/<code>.ts, field
// `feed`) and the wishlist (src/content/featureRequests/<code>.ts). Shared by
// contentExport.cjs, contentImport.cjs and contentReport.cjs.
//
// Never here: the legal pages (privacy, impressum, accessibility), which stay
// English for a further language until a reviewed translation exists
// (DECISIONS-B7 §10, owner decision 2026-11-10), and the news entries (the
// release notes), which stay English in a preview language (the page marks
// them lang="en" and says so once).
//
// A row is one text: key, namespace, en, de, target, args, status, notes,
// file. Keys:
//   support.<path>                 the support page (support.why.paragraphs.0)
//   news.<path>                    the news page around its entries
//   newsFeed.<field>               the Atom feed's title, subtitle, fromWishlist
//   wishlist.area.<id>.<field>     an area's label and note
//   wishlist.entry.<id>.<field>    a wish's title, description, buildNote (v0.29:
//                                  what was built, apart from the wish) and reason
// The news page names the contact address through NEWS_CONTACT_EMAIL; a row
// shows it as the placeholder {email}, which the target must keep.

const fs = require("node:fs")
const path = require("node:path")
const ts = require("typescript")
const vm = require("node:vm")

const CONTENT_FORMAT = "classperiment-i18n-content/1"
const CONTENT_COLUMNS = ["key", "namespace", "en", "de", "target", "args", "status", "notes", "file"]
const LEGAL_PAGES = ["privacy", "impressum", "accessibility"]
// the pages a further language gets as a whole module (every text or none)
const PAGE_GROUPS = ["support", "news"]
const NAMESPACES = ["support", "news", "newsFeed", "wishlist"]
const FEED_FIELDS = ["title", "subtitle", "fromWishlist"]
const EMAIL_PLACEHOLDER = "{email}"
// content statuses live in the locale's status sidecar under this prefix
const STATUS_PREFIX = "content:"

// Loads a TypeScript module and its relative imports (type imports vanish).
// `expose` names module-level constants a file does not export (news.ts keeps
// FEED_TEXT to itself); they are read after the module ran. process.env is
// empty: the loader sees a production build.
function createLoader(expose = {}) {
    const cache = new Map()
    function load(filePath) {
        const resolved = [filePath, `${filePath}.ts`, path.join(filePath, "index.ts")].find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())
        if (!resolved) throw new Error(`cannot resolve ${filePath}`)
        if (cache.has(resolved)) return cache.get(resolved).exports
        const module = { exports: {} }
        cache.set(resolved, module)
        let transpiled = ts.transpileModule(fs.readFileSync(resolved, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
        }).outputText
        for (const name of expose[path.basename(resolved)] || []) transpiled += `\nexports.__expose_${name} = ${name};\n`
        const localRequire = (specifier) => (specifier.startsWith(".") ? load(path.resolve(path.dirname(resolved), specifier)) : require(specifier))
        vm.runInNewContext(transpiled, { module, exports: module.exports, require: localRequire, console, process: { env: {} } }, { filename: resolved })
        return module.exports
    }
    return load
}

function contentPath(root, ...parts) {
    return path.join(root, "src", "content", ...parts)
}

// a module of a further language, or null when the file does not exist
function loadOptional(load, file) {
    return fs.existsSync(file) ? load(file) : null
}

// everything the rows of one locale come from
function loadSources(root, code) {
    const load = createLoader({ "news.ts": ["FEED_TEXT"] })
    const { LOCALE_REGISTRY } = load(path.join(root, "src/lib/locale/registry.ts"))
    const news = load(path.join(root, "src/lib/news.ts"))
    if (!news.__expose_FEED_TEXT) throw new Error("src/lib/news.ts no longer has FEED_TEXT (the feed's own texts)")
    const { FEATURE_REQUESTS, FEATURE_REQUEST_AREAS } = load(path.join(root, "src/lib/featureRequests.ts"))
    const pages = {}
    for (const page of PAGE_GROUPS) {
        pages[page] = {
            en: load(contentPath(root, page, "en.ts")).content,
            de: load(contentPath(root, page, "de.ts")).content,
            own: code ? (loadOptional(load, contentPath(root, page, `${code}.ts`)) || {}).content || null : null
        }
    }
    const feedOverlay = code ? (loadOptional(load, contentPath(root, "news", "overlays", `${code}.ts`)) || {}).overlay || null : null
    const wishlistOverlay = code ? (loadOptional(load, contentPath(root, "featureRequests", `${code}.ts`)) || {}).overlay || null : null
    return {
        registry: LOCALE_REGISTRY,
        email: news.NEWS_CONTACT_EMAIL,
        feed: news.__expose_FEED_TEXT,
        pages,
        feedOverlay,
        wishlist: { entries: FEATURE_REQUESTS, areas: FEATURE_REQUEST_AREAS },
        wishlistOverlay
    }
}

// { "why.paragraphs.0": "..." } of a page's content object
function flattenContent(node, prefix = "", out = {}) {
    if (typeof node === "string") {
        out[prefix] = node
        return out
    }
    if (Array.isArray(node)) {
        node.forEach((value, index) => flattenContent(value, prefix ? `${prefix}.${index}` : String(index), out))
        return out
    }
    if (node && typeof node === "object") {
        for (const [key, value] of Object.entries(node)) flattenContent(value, prefix ? `${prefix}.${key}` : key, out)
    }
    return out
}

function emailOut(text, email) {
    return typeof text === "string" && email ? text.split(email).join(EMAIL_PLACEHOLDER) : text
}

// {name} placeholders and <tag> names of a text, sorted
function placeholdersOf(text) {
    const found = []
    for (const match of String(text).matchAll(/\{[A-Za-z_][\w]*\}|<\/?[A-Za-z][\w-]*\s*\/?>/g)) found.push(match[0].replace(/\s+/g, ""))
    return found.sort()
}

// addresses and links a translation must keep as they are
function fixedTokensOf(text) {
    return [...String(text).matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/[^\s)"]+/g)].map((match) => match[0].replace(/[.,;:]+$/, ""))
}

function fileOf(namespace, code) {
    if (namespace === "support") return `src/content/support/${code}.ts`
    if (namespace === "news") return `src/content/news/${code}.ts`
    if (namespace === "newsFeed") return `src/content/news/overlays/${code}.ts`
    return `src/content/featureRequests/${code}.ts`
}

function textOf(value) {
    return typeof value === "string" && value.trim() !== "" ? value : ""
}

// The rows of one locale in a fixed order: support, news, newsFeed, wishlist
// (areas, then entries in the list's order). `target` is the locale's current
// text (empty when it has none); `status` comes from the sidecar.
function buildContentRows(root, code, status = {}) {
    const sources = loadSources(root, code)
    const rows = []
    const push = (namespace, key, en, de, target, notes = []) => {
        const stored = status[`${STATUS_PREFIX}${key}`]
        rows.push({
            key,
            namespace,
            en,
            de: de ?? "",
            target: target || "",
            args: placeholdersOf(en).join(" "),
            status: target ? (stored === "machine-draft" || stored === "reviewed" ? stored : "unknown") : "untranslated",
            notes: notes.join("; "),
            file: fileOf(namespace, code)
        })
    }
    for (const page of PAGE_GROUPS) {
        const { en, de, own } = sources.pages[page]
        const english = flattenContent(en)
        const german = flattenContent(de)
        const mine = own ? flattenContent(own) : {}
        // only the news modules name the address through NEWS_CONTACT_EMAIL;
        // the support page shows SUPPORT_CONTACT_EMAIL beside its text (v0.27),
        // and any address a text writes out is kept as it is (see fixedTokensOf)
        const email = page === "news" ? sources.email : null
        for (const [subKey, text] of Object.entries(english)) {
            const notes = ["the page needs every text of this group, or none"]
            if (email && text.includes(email)) notes.push(`${EMAIL_PLACEHOLDER} is the contact address`)
            if (fixedTokensOf(text).length > 0) notes.push(`keep ${fixedTokensOf(text).join(", ")} as it is`)
            push(page, `${page}.${subKey}`, emailOut(text, email), emailOut(german[subKey], email), emailOut(textOf(mine[subKey]), email), notes)
        }
    }
    for (const field of FEED_FIELDS) {
        const notes = field === "fromWishlist" ? ["the same words as news.fromWishlist, in the feed"] : []
        push("newsFeed", `newsFeed.${field}`, sources.feed.en[field], sources.feed.de[field], textOf(sources.feedOverlay?.feed?.[field]), notes)
    }
    const overlay = sources.wishlistOverlay || {}
    for (const area of sources.wishlist.areas) {
        for (const field of ["label", ...(area.note ? ["note"] : [])]) {
            push("wishlist", `wishlist.area.${area.id}.${field}`, area[field].en, area[field].de, textOf(overlay.areas?.[area.id]?.[field]))
        }
    }
    for (const entry of sources.wishlist.entries) {
        for (const field of ["title", "description", ...(entry.buildNote ? ["buildNote"] : []), ...(entry.reason ? ["reason"] : [])]) {
            push("wishlist", `wishlist.entry.${entry.id}.${field}`, entry[field].en, entry[field].de, textOf(overlay.entries?.[entry.id]?.[field]))
        }
    }
    return { rows, sources }
}

// --- writing modules ---------------------------------------------------------

function propertyName(key) {
    return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)
}

function templateLiteral(text, email) {
    const escaped = text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")
    return `\`${escaped.split(EMAIL_PLACEHOLDER).join("${NEWS_CONTACT_EMAIL}")}\``
}

// a value in the style of the hand-written modules (four spaces, no trailing commas)
function renderValue(value, indent, email) {
    const pad = " ".repeat(indent)
    const inner = " ".repeat(indent + 4)
    if (typeof value === "string") return email && value.includes(EMAIL_PLACEHOLDER) ? templateLiteral(value, email) : JSON.stringify(value)
    if (Array.isArray(value)) {
        if (value.length === 0) return "[]"
        return `[\n${value.map((item) => `${inner}${renderValue(item, indent + 4, email)}`).join(",\n")}\n${pad}]`
    }
    const entries = Object.entries(value)
    if (entries.length === 0) return "{}"
    return `{\n${entries.map(([key, item]) => `${inner}${propertyName(key)}: ${renderValue(item, indent + 4, email)}`).join(",\n")}\n${pad}}`
}

// a page's content object in English's shape with the locale's texts
function rebuild(englishNode, texts, prefix) {
    if (typeof englishNode === "string") return texts[prefix]
    if (Array.isArray(englishNode)) return englishNode.map((item, index) => rebuild(item, texts, `${prefix}.${index}`))
    const out = {}
    for (const [key, value] of Object.entries(englishNode)) out[key] = rebuild(value, texts, `${prefix}.${key}`)
    return out
}

const TYPE_OF_PAGE = { support: "SupportContent", news: "NewsContent" }

function renderPageModule(page, content) {
    const text = renderValue(content, 0, page === "news")
    const lines = []
    if (text.includes("${NEWS_CONTACT_EMAIL}")) lines.push('import { NEWS_CONTACT_EMAIL } from "../../lib/news"', "")
    lines.push(`import type { ${TYPE_OF_PAGE[page]} } from "./types"`, "", `export const content: ${TYPE_OF_PAGE[page]} = ${text}`, "")
    return lines.join("\r\n").replace(/(?<!\r)\n/g, "\r\n")
}

function renderOverlayModule(typeName, overlay) {
    const text = renderValue(overlay, 0, false)
    return [`import type { ${typeName} } from "./types"`, "", `export const overlay: ${typeName} = ${text}`, ""].join("\r\n").replace(/(?<!\r)\n/g, "\r\n")
}

// --- registration --------------------------------------------------------------
// The three registration files take a language with an import line and an
// entry (the only change scripts/i18n/checkLanguageDiff.cjs allows there).

function identifierOf(code) {
    return code.split(/[^A-Za-z0-9]+/).filter(Boolean).map((part, index) => (index === 0 ? part.toLowerCase() : part[0].toUpperCase() + part.slice(1).toLowerCase())).join("")
}

function entryKey(code) {
    return /^[A-Za-z_$][\w$]*$/.test(code) ? code : JSON.stringify(code)
}

function capitalised(code) {
    const id = identifierOf(code)
    return id[0].toUpperCase() + id.slice(1)
}

function eolOf(text) {
    return text.includes("\r\n") ? "\r\n" : "\n"
}

// an import line of the module (not a mention in a comment)
function importsFrom(text, specifier) {
    const escaped = specifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return new RegExp(`^import .* from "${escaped}"\\r?$`, "m").test(text)
}

// content/index.ts: `import * as supportFr from "./support/fr"` after the
// English import of the page, and `fr: supportFr` in the page's line
function registerPageModule(text, page, code) {
    const eol = eolOf(text)
    const name = `${page}${capitalised(code)}`
    let out = text
    if (!importsFrom(out, `./${page}/${code}`)) {
        const anchor = new RegExp(`^import \\* as ${page}En from "\\./${page}/en"\\r?$`, "m")
        const match = anchor.exec(out)
        if (!match) throw new Error(`src/content/index.ts: no import of ./${page}/en`)
        const end = match.index + match[0].replace(/\r$/, "").length
        out = `${out.slice(0, end)}${eol}import * as ${name} from "./${page}/${code}"${out.slice(end)}`
    }
    const line = new RegExp(`^(\\s+${page}: \\{[^}\\r\\n]*?)(\\s*\\},?\\r?)$`, "m")
    const match = line.exec(out)
    if (!match) throw new Error(`src/content/index.ts: no PAGE_MODULES line for ${page}`)
    if (!match[1].includes(`${entryKey(code)}:`)) {
        out = out.replace(line, `$1, ${entryKey(code)}: ${name}$2`)
    }
    return out
}

// an overlay index: `import { overlay as fr } from "./fr"` after the last
// import, `fr` (or `"pt-BR": ptBr`) in the object of the exported constant
function registerOverlay(text, constant, code) {
    const eol = eolOf(text)
    const id = identifierOf(code)
    let out = text
    if (!importsFrom(out, `./${code}`)) {
        const imports = [...out.matchAll(/^import .*$/gm)]
        if (imports.length === 0) throw new Error("overlay index without imports")
        const last = imports[imports.length - 1]
        const end = last.index + last[0].replace(/\r$/, "").length
        out = `${out.slice(0, end)}${eol}import { overlay as ${id} } from "./${code}"${out.slice(end)}`
    }
    const declaration = new RegExp(`^(export const ${constant}\\b[^=]*= \\{)([^}\\r\\n]*)(\\}\\r?)$`, "m")
    const match = declaration.exec(out)
    if (!match) throw new Error(`no one-line declaration of ${constant}`)
    const entry = entryKey(code) === id ? id : `${entryKey(code)}: ${id}`
    const present = match[2].split(",").map((part) => part.trim()).filter(Boolean)
    if (!present.some((part) => part === entry || part.startsWith(`${entryKey(code)}:`))) {
        const items = [...present, entry]
        out = out.replace(declaration, `$1 ${items.join(", ")} $3`)
    }
    return out
}

module.exports = {
    CONTENT_COLUMNS,
    CONTENT_FORMAT,
    EMAIL_PLACEHOLDER,
    FEED_FIELDS,
    LEGAL_PAGES,
    NAMESPACES,
    PAGE_GROUPS,
    STATUS_PREFIX,
    buildContentRows,
    createLoader,
    fixedTokensOf,
    flattenContent,
    identifierOf,
    loadSources,
    placeholdersOf,
    rebuild,
    registerOverlay,
    registerPageModule,
    renderOverlayModule,
    renderPageModule
}
