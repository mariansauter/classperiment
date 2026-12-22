import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"

// v0.23 (Batch 8, W2 module T3): the export and import of the page texts held
// in code (scripts/i18n/contentExport.cjs, contentImport.cjs): the support
// page, the news page's own texts and feed, the wishlist. Round trips with the
// test-only locale zz in a temporary copy of the tree (the copied registry
// gets zz as a preview locale); the repository is never written. The legal
// pages are refused. Dummy texts only: no French or Spanish is written here.

const repo = process.cwd()
const exportScript = path.join(repo, "scripts", "i18n", "contentExport.cjs")
const importScript = path.join(repo, "scripts", "i18n", "contentImport.cjs")
// eslint-disable-next-line @typescript-eslint/no-require-imports
const content = require(path.join(repo, "scripts", "i18n", "content.cjs")) as {
    createLoader: () => (file: string) => Record<string, unknown>
}
// eslint-disable-next-line @typescript-eslint/no-require-imports
const languageDiff = require(path.join(repo, "scripts", "i18n", "checkLanguageDiff.cjs")) as {
    registrationProblems: (file: string, diff: string, code: string) => string[]
}

interface Row {
    key: string
    namespace: string
    en: string
    de: string
    target: string
    args: string
    status: string
    notes: string
    file: string
}

const REGISTRATION_FILES = ["src/content/index.ts", "src/content/news/overlays/index.ts", "src/content/featureRequests/index.ts"]

function copyDir(from: string, to: string) {
    fs.mkdirSync(to, { recursive: true })
    for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
        if (entry.isDirectory()) copyDir(path.join(from, entry.name), path.join(to, entry.name))
        else fs.copyFileSync(path.join(from, entry.name), path.join(to, entry.name))
    }
}

function makeTree(): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "classperiment-content-"))
    copyDir(path.join(repo, "src", "content"), path.join(root, "src", "content"))
    copyDir(path.join(repo, "src", "lib", "locale"), path.join(root, "src", "lib", "locale"))
    for (const file of ["src/lib/news.ts", "src/lib/featureRequests.ts", "src/lib/seo.ts"]) fs.copyFileSync(path.join(repo, file), path.join(root, file))
    fs.appendFileSync(path.join(root, "src/lib/locale/registry.ts"), "\n;(LOCALE_REGISTRY as any).zz = { ...LOCALE_REGISTRY.es, code: \"zz\", bcp47: \"zz\", nativeName: \"zz\", status: \"preview\" }\n", "utf8")
    return root
}

function run(script: string, args: string[]) {
    const child = spawnSync(process.execPath, [script, ...args], { cwd: repo, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    assert.equal(child.error, undefined, String(child.error))
    return child
}

function exportRows(root: string, code = "zz"): Row[] {
    const file = path.join(root, "out", `content.${code}.json`)
    const result = run(exportScript, ["--locale", code, "--root", root, "--out", file])
    assert.equal(result.status, 0, result.stderr)
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as { format: string; locale: string; excluded: string[]; rows: Row[] }
    assert.equal(parsed.format, "classperiment-i18n-content/1")
    assert.equal(parsed.locale, code)
    return parsed.rows
}

function writeInput(root: string, rows: Array<Partial<Row>>, locale = "zz"): string {
    const file = path.join(root, "out", `input-${Math.random().toString(36).slice(2)}.json`)
    fs.writeFileSync(file, JSON.stringify({ format: "classperiment-i18n-content/1", locale, rows }), "utf8")
    return file
}

// every file of the tree's src/content and status folder with its text
function snapshot(root: string): Map<string, string> {
    const out = new Map<string, string>()
    const walk = (dir: string) => {
        if (!fs.existsSync(dir)) return
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name)
            if (entry.isDirectory()) walk(full)
            else out.set(path.relative(root, full), fs.readFileSync(full, "utf8"))
        }
    }
    walk(path.join(root, "src", "content"))
    walk(path.join(root, "scripts"))
    return out
}

// a minimal unified diff (removed and added lines) of two texts
function lineDiff(before: string, after: string): string {
    const a = before.split(/\r?\n/)
    const b = after.split(/\r?\n/)
    return [...a.filter((line) => !b.includes(line)).map((line) => `-${line}`), ...b.filter((line) => !a.includes(line)).map((line) => `+${line}`)].join("\n")
}

// which line endings a text holds. A Windows checkout has CRLF files, the Linux
// checkout of CI has LF files: a registration keeps whatever the file had.
function lineEndings(text: string): { crlf: boolean; lf: boolean } {
    return { crlf: text.includes("\r\n"), lf: text.replace(/\r\n/g, "").includes("\n") }
}

const dummy = (row: Row) => `ZZ ${row.en}`

test("content export: support, news page, feed and wishlist in one list; legal pages and news entries never", () => {
    const root = makeTree()
    try {
        const rows = exportRows(root)
        const namespaces = [...new Set(rows.map((row) => row.namespace))]
        assert.deepEqual(namespaces, ["support", "news", "newsFeed", "wishlist"])
        for (const row of rows) {
            assert.match(row.key, /^(support|news|newsFeed|wishlist)\./, row.key)
            assert.doesNotMatch(row.key, /^(privacy|impressum|accessibility)\./)
            assert.equal(row.target, "")
            assert.equal(row.status, "untranslated")
            assert.ok(row.en.length > 0 && row.de.length > 0, row.key)
        }
        // the news page names the address as a placeholder; the support page
        // names none since v0.27 (it shows SUPPORT_CONTACT_EMAIL beside the text)
        const howNote = rows.find((row) => row.key === "news.update.howNote") as Row
        assert.equal(howNote.args, "{email}")
        assert.match(howNote.en, /an empty mail to \{email\} is enough/)
        assert.match(howNote.de, /eine leere Mail an \{email\} genügt/)
        const support = rows.filter((row) => row.namespace === "support")
        assert.equal(support.length, 32)
        assert.equal(support.some((row) => /@/.test(row.en) || /@/.test(row.de)), false, "no address in the support texts")
        assert.equal(rows.find((row) => row.key === "support.why.emphasis")?.en, "no feature is held back for people who pay")
        assert.equal(rows.find((row) => row.key === "support.otherWays.tell.done")?.de, "Link kopiert")
        assert.deepEqual(rows.filter((row) => row.namespace === "newsFeed").map((row) => row.key), ["newsFeed.title", "newsFeed.subtitle", "newsFeed.fromWishlist"])
        assert.equal(rows.find((row) => row.key === "newsFeed.title")?.en, "Classperiment news")
        // the wishlist: 132 texts before v0.29; v0.29 removed one wish (title,
        // description, reason) and split 54 build notes off their descriptions:
        // 11 area texts, 60 titles and descriptions, 55 build notes
        const wishlist = rows.filter((row) => row.namespace === "wishlist")
        assert.equal(wishlist.length, 186)
        assert.equal(wishlist.filter((row) => row.key.endsWith(".buildNote")).length, 55)
        assert.equal(rows.find((row) => row.key === "wishlist.entry.sperling_partial_report.buildNote")?.en.startsWith("Built as a comparison of two cue delays"), true)
        assert.equal(wishlist.some((row) => row.key.includes("physiological_classical_conditioning")), false)
        assert.equal(rows.find((row) => row.key === "wishlist.area.memory.label")?.de, "Gedächtnis")

        const exported = JSON.parse(fs.readFileSync(path.join(root, "out", "content.zz.json"), "utf8")) as { excluded: string[] }
        assert.deepEqual(exported.excluded.slice(0, 3), ["src/content/privacy", "src/content/impressum", "src/content/accessibility"])

        const csvFile = path.join(root, "out", "content.zz.csv")
        assert.equal(run(exportScript, ["--locale", "zz", "--root", root, "--out", csvFile, "--csv"]).status, 0)
        assert.ok(fs.readFileSync(csvFile, "utf8").startsWith("﻿key,namespace,en,de,target,args,status,notes,file\r\n"))
        const refused = run(exportScript, ["--locale", "zz", "--root", root, "--out", path.join(root, "messages", "content.json")])
        assert.notEqual(refused.status, 0, "an export into messages/ is refused")
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

test("content import: writes the page modules, the feed and wishlist overlays and registers them; the export shows the texts again", () => {
    const root = makeTree()
    try {
        const rows = exportRows(root)
        const before = new Map(REGISTRATION_FILES.map((file) => [file, fs.readFileSync(path.join(root, file), "utf8")]))
        const filled = rows.map((row) => ({ ...row, target: dummy(row), status: row.key === "support.title" ? "reviewed" : "" }))
        const dry = run(importScript, ["--locale", "zz", writeInput(root, filled), "--root", root, "--dry-run"])
        assert.equal(dry.status, 0, dry.stderr + dry.stdout)
        assert.match(dry.stdout, /234 texts valid \(dry run, nothing written\); would write src\/content\/support\/zz\.ts/)
        assert.equal(fs.existsSync(path.join(root, "src/content/support/zz.ts")), false, "a dry run writes nothing")

        const result = run(importScript, ["--locale", "zz", writeInput(root, filled), "--root", root])
        assert.equal(result.status, 0, result.stderr + result.stdout)
        for (const file of ["src/content/support/zz.ts", "src/content/news/zz.ts", "src/content/news/overlays/zz.ts", "src/content/featureRequests/zz.ts"]) {
            const text = fs.readFileSync(path.join(root, file), "utf8")
            assert.equal(text.replace(/\r\n/g, "").includes("\n"), false, `${file}: CRLF like the other modules`)
        }

        const load = content.createLoader()
        const english = load(path.join(root, "src/content/support/en.ts")).content as { title: string; what: { items: string[] }; why: { paragraphs: string[] }; otherWays: { institutions: { text: string } } }
        const support = load(path.join(root, "src/content/support/zz.ts")).content as typeof english
        assert.equal(support.title, `ZZ ${english.title}`)
        assert.deepEqual([...support.what.items], [...english.what.items].map((text) => `ZZ ${text}`))
        assert.deepEqual([...support.why.paragraphs], [...english.why.paragraphs].map((text) => `ZZ ${text}`))
        assert.equal(support.otherWays.institutions.text, `ZZ ${english.otherWays.institutions.text}`)
        const newsSource = fs.readFileSync(path.join(root, "src/content/news/zz.ts"), "utf8")
        assert.match(newsSource, /^import \{ NEWS_CONTACT_EMAIL \} from "\.\.\/\.\.\/lib\/news"\r\n/)
        assert.match(newsSource, /howNote: `ZZ The button opens .* an empty mail to \$\{NEWS_CONTACT_EMAIL\} is enough\.`/)
        const news = load(path.join(root, "src/content/news/zz.ts")).content as { update: { howNote: string } }
        assert.match(news.update.howNote, /an empty mail to marian\.sauter@uni-ulm\.de is enough\.$/)
        const feed = load(path.join(root, "src/content/news/overlays/zz.ts")).overlay as { feed: Record<string, string>; entries?: unknown }
        assert.deepEqual(JSON.parse(JSON.stringify(feed)), { feed: { title: "ZZ Classperiment news", subtitle: "ZZ What is new in Classperiment, newest first.", fromWishlist: "ZZ Wished for and built:" } })
        const wishlist = load(path.join(root, "src/content/featureRequests/zz.ts")).overlay as { areas: Record<string, { label: string }>; entries: Record<string, { title: string }> }
        assert.equal(wishlist.areas.memory.label, "ZZ Memory")
        assert.equal(wishlist.entries.serial_position.title, "ZZ Serial position curve (free recall)")

        // the registrations: an import line and an entry, the only change checkLanguageDiff allows there
        for (const file of REGISTRATION_FILES) {
            const after = fs.readFileSync(path.join(root, file), "utf8")
            assert.notEqual(after, before.get(file), `${file} registers zz`)
            assert.deepEqual(languageDiff.registrationProblems(file, lineDiff(before.get(file) as string, after), "zz"), [], file)
            assert.deepEqual(lineEndings(after), lineEndings(before.get(file) as string), `${file}: line endings kept`)
        }
        const index = fs.readFileSync(path.join(root, "src/content/index.ts"), "utf8")
        assert.match(index, /^import \* as supportZz from "\.\/support\/zz"\r?$/m)
        // fr and es have their own page texts since v0.23; zz joins them
        assert.match(index, /support: \{ en: supportEn, de: supportDe,[^}]* zz: supportZz \}/)
        assert.match(index, /news: \{ en: newsEn, de: newsDe,[^}]* zz: newsZz \}/)
        assert.match(index, /privacy: \{ en: privacyEn, de: privacyDe \}/, "a legal page is never registered")
        assert.match(fs.readFileSync(path.join(root, "src/content/featureRequests/index.ts"), "utf8"), /import \{ overlay as zz \} from "\.\/zz"[\s\S]*FEATURE_REQUEST_OVERLAYS: [^=]+= \{ (?:[^,{}]+, )*zz \}/)
        assert.match(fs.readFileSync(path.join(root, "src/content/news/overlays/index.ts"), "utf8"), /NEWS_OVERLAYS: [^=]+= \{ (?:[^,{}]+, )*zz \}/)

        // status sidecar entries under content:
        const status = JSON.parse(fs.readFileSync(path.join(root, "scripts/i18n/status/zz.status.json"), "utf8")) as Record<string, string>
        assert.equal(status["content:support.title"], "reviewed")
        assert.equal(status["content:wishlist.area.memory.label"], "machine-draft")

        // the export shows every text again; a second import changes nothing
        const again = exportRows(root)
        for (const row of again) assert.equal(row.target, dummy(row), row.key)
        assert.equal(again.find((row) => row.key === "support.title")?.status, "reviewed")
        const state = snapshot(root)
        const second = run(importScript, ["--locale", "zz", writeInput(root, again), "--root", root])
        assert.equal(second.status, 0, second.stderr)
        for (const [file, text] of snapshot(root)) if (!file.startsWith("out")) assert.equal(text, state.get(file), `${file}: unchanged by a second import`)

        // the wishlist merges: one new text keeps the others
        const one = run(importScript, ["--locale", "zz", writeInput(root, [{ key: "wishlist.area.memory.label", namespace: "wishlist", target: "ZZ2 Memory" }]), "--root", root])
        assert.equal(one.status, 0, one.stderr)
        const merged = content.createLoader()(path.join(root, "src/content/featureRequests/zz.ts")).overlay as typeof wishlist
        assert.equal(merged.areas.memory.label, "ZZ2 Memory")
        assert.equal(merged.entries.serial_position.title, "ZZ Serial position curve (free recall)")
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

test("content import: all or nothing; a legal page, a dropped placeholder or address, a half page or a foreign key writes nothing", () => {
    const root = makeTree()
    try {
        const rows = exportRows(root)
        const state = snapshot(root)
        const cases: Array<{ name: string; rows: Array<Partial<Row>>; error: RegExp }> = [
            { name: "a legal page", rows: [{ key: "privacy.title", namespace: "privacy", target: "ZZ Privacy" }], error: /privacy\.title: a legal page is never imported/ },
            { name: "a legal page without a text", rows: [{ key: "impressum.title", namespace: "impressum", target: "" }], error: /impressum\.title: a legal page is never imported/ },
            { name: "the legal namespace", rows: [{ key: "x", namespace: "accessibility", target: "ZZ" }], error: /a legal page is never imported/ },
            {
                name: "a dropped placeholder",
                rows: rows.filter((row) => row.namespace === "news").map((row) => ({ ...row, target: row.key === "news.update.howNote" ? "ZZ without the address" : dummy(row) })),
                error: /news\.update\.howNote: placeholders and tags "" differ from English "\{email\}"/
            },
            { name: "half a page", rows: [{ ...rows.find((row) => row.key === "support.title"), target: "ZZ" }], error: /support: 31 of 32 texts missing \(the page module needs all of them\)/ },
            { name: "a news entry", rows: [{ key: "news.entries.2026-11-07-news.title", namespace: "news", target: "ZZ" }], error: /not a content key/ },
            { name: "a message key", rows: [{ key: "common.footerNewsLink", namespace: "common", target: "ZZ" }], error: /not a content key/ }
        ]
        for (const item of cases) {
            // one valid wishlist text next to the faulty one: still nothing is written
            const input = writeInput(root, [...item.rows, { key: "wishlist.area.memory.label", namespace: "wishlist", target: "ZZ Memory" }])
            const result = run(importScript, ["--locale", "zz", input, "--root", root])
            assert.equal(result.status, 1, `${item.name}: ${result.stdout}`)
            assert.match(result.stderr, item.error, item.name)
            assert.match(result.stderr, /nothing written/, item.name)
        }
        const wrongLocale = run(importScript, ["--locale", "zz", writeInput(root, [], "es"), "--root", root])
        assert.equal(wrongLocale.status, 1)
        assert.match(wrongLocale.stderr, /was exported for es, not for zz/)
        for (const code of ["en", "de", "fr-XA", "xx"]) assert.equal(run(importScript, ["--locale", code, writeInput(root, [], code), "--root", root]).status, 2, code)
        for (const [file, text] of snapshot(root)) if (!file.startsWith("out")) assert.equal(text, state.get(file), `${file}: unchanged`)
        assert.equal(fs.existsSync(path.join(root, "src/content/featureRequests/zz.ts")), false)
    } finally {
        fs.rmSync(root, { recursive: true, force: true })
    }
})

// Until v0.27 the support page wrote the contact address out in a text and the
// case above dropped it; it is a constant now, so the rule is checked on a row
// of its own: an address or link of the English text must stay as it is.
test("content import: an address of the English text must stay in the translation", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { validateContent } = require(importScript) as {
        validateContent: (rows: Array<Partial<Row>>, english: Row[], code: string) => { errors: string[]; accepted: unknown[] }
    }
    const english: Row[] = [{ key: "wishlist.entry.x.description", namespace: "wishlist", en: "Write to someone@example.org or see https://example.org/page.", de: "", target: "", args: "", status: "untranslated", notes: "", file: "" }]
    const dropped = validateContent([{ key: "wishlist.entry.x.description", target: "ZZ write to us" }], english, "zz")
    assert.deepEqual(dropped.errors, ["wishlist.entry.x.description: someone@example.org must stay as it is", "wishlist.entry.x.description: https://example.org/page must stay as it is"])
    const kept = validateContent([{ key: "wishlist.entry.x.description", target: "ZZ someone@example.org, https://example.org/page." }], english, "zz")
    assert.deepEqual(kept.errors, [])
    assert.equal(kept.accepted.length, 1)
})

test("content report: legal pages English by decision, the export counts per page", () => {
    const result = spawnSync(process.execPath, [path.join(repo, "scripts", "i18n", "contentReport.cjs")], { cwd: repo, encoding: "utf8" })
    assert.equal(result.status, 0, result.stderr)
    // v0.23: fr is live (unverified); the report lists every further locale, live or preview
    assert.match(result.stdout, /^== fr \(live\)$/m)
    assert.match(result.stdout, /^legal pages: privacy: English \(legal, by decision\), impressum: English \(legal, by decision\), accessibility: English \(legal, by decision\)$/m)
    assert.match(result.stdout, /^pages: support: (English|own module), \d+ of 32 texts, news: (English|own module), \d+ of 13 texts$/m)
    assert.match(result.stdout, /^news: feed \d of 3 texts; entries stay English \(lang="en"\)$/m)
    assert.match(result.stdout, /^export: 234 texts, \d+ without a translation/m)
    assert.doesNotMatch(result.stdout, /fr-XA/, "the pseudo locale has no files")
})

test("registration: the real index files take a further language (nl) with an import line and an entry, also where a comment names the module", () => {
    const registration = content as unknown as {
        registerPageModule: (text: string, page: string, code: string) => string
        registerOverlay: (text: string, constant: string, code: string) => string
    }
    const read = (file: string) => fs.readFileSync(path.join(repo, file), "utf8")
    const cases: Array<[string, (text: string) => string]> = [
        ["src/content/index.ts", (text) => registration.registerPageModule(registration.registerPageModule(text, "support", "nl"), "news", "nl")],
        ["src/content/news/overlays/index.ts", (text) => registration.registerOverlay(text, "NEWS_OVERLAYS", "nl")],
        ["src/content/featureRequests/index.ts", (text) => registration.registerOverlay(text, "FEATURE_REQUEST_OVERLAYS", "nl")]
    ]
    for (const [file, register] of cases) {
        const before = read(file)
        const after = register(before)
        assert.deepEqual(languageDiff.registrationProblems(file, lineDiff(before, after), "nl"), [], file)
        assert.equal(register(after), after, `${file}: a second registration changes nothing`)
        if (file !== "src/content/index.ts") assert.match(after, /^import \{ overlay as nl \} from "\.\/nl"\r?$/m, file)
    }
    const index = cases[0][1](read("src/content/index.ts"))
    assert.match(index, /^import \* as supportNl from "\.\/support\/nl"\r?$/m)
    assert.match(index, /^import \* as newsNl from "\.\/news\/nl"\r?$/m)
    assert.match(index, /support: \{ en: supportEn, de: supportDe,[^}]* nl: supportNl \}/)
})
