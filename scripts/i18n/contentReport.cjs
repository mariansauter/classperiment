// The code-held content of further languages (v0.22.0; v0.23 with the
// content export): for every registered locale other than en and de, the
// state of each page held in src/content/ and how many of the texts
// scripts/i18n/contentExport.cjs exports still have no translation:
//   legal pages (privacy, impressum, accessibility): stay English by decision
//     (DECISIONS-B7 §10, owner 2026-11-10) until a module names its reviewer;
//     never exported
//   support, news (the page's own texts): an own module once imported (all
//     texts of the page or none)
//   news feed: the feed's own texts (title, subtitle, fromWishlist)
//   news entries: the release notes stay English (lang="en", one sentence on
//     the page says so); not exported
//   wishlist: per entry and area; stale overlay ids are listed
// stdout only; the pseudo locale is skipped (it has no files).
//
// usage: node scripts/i18n/contentReport.cjs [--locale <code>] [--root <dir>]   (--locale also lists the texts)

const fs = require("node:fs")
const path = require("node:path")

const { LEGAL_PAGES, PAGE_GROUPS, buildContentRows, createLoader } = require("./content.cjs")

function parseArgs(argv) {
    const options = { locale: null, root: path.resolve(__dirname, "..", "..") }
    for (let index = 0; index < argv.length; index++) {
        if (argv[index] === "--locale") options.locale = argv[++index]
        else if (argv[index] === "--root") options.root = path.resolve(argv[++index])
    }
    return options
}

function report(root, only) {
    const { LOCALE_REGISTRY: registry } = createLoader()(path.join(root, "src/lib/locale/registry.ts"))
    const lines = []
    for (const code of Object.keys(registry)) {
        if (code === "en" || code === "de" || registry[code].status === "pseudo" || (only && only !== code)) continue
        const { rows, sources } = buildContentRows(root, code)
        const missing = rows.filter((row) => !row.target)
        const count = (namespace) => [rows.filter((row) => row.namespace === namespace && row.target).length, rows.filter((row) => row.namespace === namespace).length]
        const legal = LEGAL_PAGES.map((page) => {
            const file = path.join(root, "src", "content", page, `${code}.ts`)
            if (!fs.existsSync(file)) return `${page}: English (legal, by decision)`
            const reviewed = /export const review\b[\s\S]*?reviewedBy:\s*"[^"\s][^"]*"/.test(fs.readFileSync(file, "utf8"))
            return `${page}: ${reviewed ? "own module (reviewed)" : "module without review (shows English)"}`
        })
        const pages = PAGE_GROUPS.map((page) => {
            const [done, all] = count(page)
            return `${page}: ${sources.pages[page].own ? "own module" : "English"}, ${done} of ${all} texts`
        })
        const [feedDone, feedAll] = count("newsFeed")
        const [wishDone, wishAll] = count("wishlist")
        const areaIds = new Set(sources.wishlist.areas.map((area) => area.id))
        const entryIds = new Set(sources.wishlist.entries.map((entry) => entry.id))
        const overlay = sources.wishlistOverlay || {}
        const stale = [...Object.keys(overlay.entries || {}).filter((id) => !entryIds.has(id)), ...Object.keys(overlay.areas || {}).filter((id) => !areaIds.has(id)).map((id) => `area ${id}`)]
        lines.push(`== ${code} (${registry[code].status})`)
        lines.push(`legal pages: ${legal.join(", ")}`)
        lines.push(`pages: ${pages.join(", ")}`)
        lines.push(`news: feed ${feedDone} of ${feedAll} texts; entries stay English (lang="en")`)
        lines.push(`wishlist: ${wishDone} of ${wishAll} texts, ${wishAll - wishDone} in English, ${stale.length} stale overlay ids`)
        lines.push(`export: ${rows.length} texts, ${missing.length} without a translation (node scripts/i18n/contentExport.cjs --locale ${code})`)
        // the lists only for one locale (--locale), else the counts
        if (only) for (const row of missing) lines.push(`   missing ${row.key}`)
        for (const item of stale) lines.push(`   stale ${item}`)
    }
    return lines
}

function main() {
    const options = parseArgs(process.argv.slice(2))
    process.stdout.write(`${report(options.root, options.locale).join("\n")}\n`)
}

module.exports = { report }

if (require.main === module) main()
