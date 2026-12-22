import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import { type FeedbackSeedState, seedOnOpen } from "../src/components/feedback/feedbackSeed"
import { filterWishlist, orderOpenWishes, showsRequestCount, statusLine, type WishlistArea, type WishlistCounts, type WishlistWish } from "../src/components/requests/wishlist"
import { countFeatureRequests, FEATURE_REQUESTS } from "../src/lib/featureRequests"

// v0.29 (design handoff of 2026-11-15, owner decisions of 2026-11-17): the
// wishlist page. The rules that need no browser are checked directly (order
// of "Open", search, "n requests" from 2, the status line, the dialog's
// seeds); the page and its client component are rendered with the real
// messages, as the server sends them, so the markup a visitor without
// JavaScript gets is pinned too.
//
// The test compiler has no JSX setting and no path aliases, so the .tsx files
// are transpiled here (as tests/landingPage.test.ts does).

const ROOT = process.cwd()
const SRC = path.resolve(ROOT, "src")
type Messages = Record<string, unknown>
const readMessages = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(ROOT, "messages", `${locale}.json`), "utf8").replace(/^﻿/, "")) as Messages

// a translator that fails on a missing text, so every key the page reads must exist
function translator(locale: string, namespace?: string) {
    return createTranslator({
        locale,
        messages: readMessages(locale),
        namespace: namespace as never,
        onError: (error) => {
            throw error
        }
    })
}

type Loader = {
    _load: (request: string, parent: unknown, isMain: boolean) => unknown
    _resolveFilename: (request: string, parent: unknown, ...rest: unknown[]) => string
    _extensions: Record<string, (module: { _compile(code: string, filename: string): void }, filename: string) => void>
}

function clearSourceModules(): void {
    for (const key of Object.keys(require.cache)) if (key.startsWith(SRC)) delete require.cache[key]
}

function loadModule<T>(relativePath: string, stubs: Record<string, unknown>): T {
    const loader = Module as unknown as Loader
    const originalLoad = loader._load
    const originalResolve = loader._resolveFilename
    const transpile = (module: { _compile(code: string, filename: string): void }, filename: string) => {
        const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
        }).outputText
        module._compile(output, filename)
    }
    loader._load = function (request: string, parent: unknown, isMain: boolean) {
        if (Object.prototype.hasOwnProperty.call(stubs, request)) return stubs[request]
        return originalLoad.call(this, request, parent, isMain)
    }
    loader._resolveFilename = function (request: string, parent: unknown, ...rest: unknown[]) {
        const mapped = request.startsWith("@/") ? path.join(SRC, request.slice(2)) : request
        return originalResolve.call(this, mapped, parent, ...rest)
    }
    const hadTs = Object.prototype.hasOwnProperty.call(loader._extensions, ".ts")
    const hadTsx = Object.prototype.hasOwnProperty.call(loader._extensions, ".tsx")
    loader._extensions[".ts"] = transpile
    loader._extensions[".tsx"] = transpile
    clearSourceModules()
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        return require(path.join(SRC, relativePath)) as T
    } finally {
        clearSourceModules()
        loader._load = originalLoad
        loader._resolveFilename = originalResolve
        if (!hadTs) delete loader._extensions[".ts"]
        if (!hadTsx) delete loader._extensions[".tsx"]
    }
}

// the feedback dialog needs a browser (portal); the stub records what the page hands it
let dialogProps: Record<string, unknown>[] = []
function stubs(locale: string): Record<string, unknown> {
    return {
        "next-intl": { useTranslations: (namespace: string) => translator(locale, namespace) },
        "next-intl/server": {
            getTranslations: async ({ locale: requested, namespace }: { locale: string; namespace: string }) => translator(requested, namespace),
            setRequestLocale: () => undefined
        },
        "@/components/feedback/FeedbackDialog": {
            FeedbackDialog: (props: Record<string, unknown>) => {
                dialogProps.push(props)
                return React.createElement("div", { "data-stub": "feedback-dialog" })
            }
        }
    }
}

type WishlistProps = { contactEmail: string; counts: WishlistCounts; open: WishlistWish[]; areas: WishlistArea[]; notPlanned: WishlistWish[] }

function renderWishlist(locale: string, props: WishlistProps): string {
    dialogProps = []
    const module = loadModule<{ RequestsWishlist: (props: WishlistProps) => React.ReactElement }>(path.join("components", "requests", "RequestsWishlist.tsx"), stubs(locale))
    return renderToStaticMarkup(React.createElement(module.RequestsWishlist, props))
}

async function renderPage(locale: string): Promise<string> {
    dialogProps = []
    const module = loadModule<{ default: (props: { params: Promise<{ locale: string }> }) => Promise<React.ReactElement> }>(
        path.join("app", "[locale]", "requests", "page.tsx"),
        stubs(locale)
    )
    return renderToStaticMarkup(await module.default({ params: Promise.resolve({ locale }) }))
}

// the visible text: styles, tags and the screen-reader-only spans out
const visibleText = (markup: string) =>
    markup
        .replace(/<style[\s\S]*?<\/style>/g, "")
        .replace(/<span class="sr-only">[^<]*<\/span>/g, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&#x27;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
const count = (markup: string, pattern: RegExp) => (markup.match(pattern) ?? []).length

function wish(id: string, status: WishlistWish["status"], requests = 1, extra: Partial<WishlistWish> = {}): WishlistWish {
    return { id, status, title: { text: `Titel ${id}` }, description: { text: `Wunsch ${id}` }, requests, ...extra }
}

const SAMPLE: WishlistProps = {
    contactEmail: "contact@example.org",
    counts: { total: 61, built: 59, open: 1, notPlanned: 1 },
    open: [wish("planned_one", "planned", 3)],
    areas: [
        { id: "memory", label: { text: "Gedächtnis" }, wishes: [wish("built_one", "built", 2, { builtIn: "v0.16.8", buildNote: { text: "Gebaut als Lehrfassung" }, tryHref: "/de/try/x" })] },
        { id: "platform", label: { text: "Plattform" }, wishes: [wish("built_two", "built", 1, { builtIn: "v0.12.0" })] }
    ],
    notPlanned: [wish("not_planned_one", "notPlanned", 1, { reason: { text: "Braucht Messgeräte" } })]
}

test("wishlist rules: the order of \"Open\", \"n requests\" from 2 and the status line", () => {
    const entries = [
        { id: "a", status: "requested", requests: 5 },
        { id: "b", status: "built", requests: 9 },
        { id: "c", status: "planned", requests: 1 },
        { id: "d", status: "requested", requests: 5 },
        { id: "e", status: "notPlanned", requests: 9 },
        { id: "f", status: "planned", requests: 2 },
        { id: "g", status: "requested", requests: 7 }
    ] as const
    // planned first, then requested; inside by requests, then the order of the list; built and not planned are not open
    assert.deepEqual(orderOpenWishes(entries).map((entry) => entry.id), ["f", "c", "g", "a", "d"])
    assert.deepEqual(orderOpenWishes([]), [])

    assert.equal(showsRequestCount({ requests: 1 }), false)
    assert.equal(showsRequestCount({ requests: 2 }), true)
    assert.equal(showsRequestCount({ requests: 14 }), true)

    assert.equal(statusLine({ total: 59, built: 59, open: 0, notPlanned: 0 }), "builtAll")
    assert.equal(statusLine({ total: 60, built: 59, open: 1, notPlanned: 0 }), "builtOf")
    assert.equal(statusLine({ total: 60, built: 59, open: 0, notPlanned: 1 }), "builtOf")
})

test("wishlist search: title, wish and build note without case; only areas with a hit; the empty state", () => {
    const all = filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "")
    assert.equal(all.searching, false)
    assert.equal(all.nothingFound, false)
    assert.equal(all.total, 4)
    assert.equal(all.areas.length, 2)

    // a hit in the build note only, typed with other case and spaces around it
    const note = filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "  LEHRFASSUNG ")
    assert.equal(note.searching, true)
    assert.deepEqual(note.areas.map(({ area, shown }) => [area.id, shown.map((entry) => entry.id)]), [["memory", ["built_one"]]])
    assert.equal(note.built, 1)
    assert.equal(note.open.length, 0)
    assert.equal(note.notPlanned.length, 0)
    assert.equal(note.total, 1)
    assert.equal(note.nothingFound, false)

    // the title and the wish sentence are searched too
    assert.deepEqual(filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "titel planned").open.map((entry) => entry.id), ["planned_one"])
    assert.deepEqual(filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "wunsch not_planned").notPlanned.map((entry) => entry.id), ["not_planned_one"])
    // the reason of a not-planned wish is not searched
    assert.equal(filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "messgeräte").total, 0)

    const none = filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "Zeitreise-Paradigma")
    assert.equal(none.nothingFound, true)
    assert.equal(none.total, 0)
    assert.deepEqual(none.areas, [])
    // only spaces is no search
    assert.equal(filterWishlist(SAMPLE.open, SAMPLE.areas, SAMPLE.notPlanned, "   ").searching, false)
})

test("feedback dialog seeds: without seeds nothing changes; a seed is replaced or cleared, a typed draft is kept", () => {
    const fresh: FeedbackSeedState = { type: "bug", message: "", lastSeed: null }
    // the header menu, footer, result and session pages pass no seeds: type "bug" and the message stay
    assert.deepEqual(seedOnOpen(fresh, {}), fresh)
    assert.deepEqual(seedOnOpen({ type: "other", message: "half a sentence", lastSeed: null }, {}), { type: "other", message: "half a sentence", lastSeed: null })

    // the wishlist's plain buttons: type "idea", an empty message
    const plain = seedOnOpen(fresh, { initialType: "idea", initialMessage: "" })
    assert.deepEqual(plain, { type: "idea", message: "", lastSeed: "" })

    // the empty search: the search term goes into the message
    const searched = seedOnOpen(plain, { initialType: "idea", initialMessage: "Zeitreise-Paradigma" })
    assert.deepEqual(searched, { type: "idea", message: "Zeitreise-Paradigma", lastSeed: "Zeitreise-Paradigma" })
    // cancelled, then opened from a plain button: the untouched search term is cleared
    assert.deepEqual(seedOnOpen(searched, { initialType: "idea", initialMessage: "" }), { type: "idea", message: "", lastSeed: "" })
    // a new search term replaces the untouched old one
    assert.equal(seedOnOpen(searched, { initialType: "idea", initialMessage: "Stroop rückwärts" }).message, "Stroop rückwärts")

    // a text the visitor typed is never replaced or cleared
    const typed: FeedbackSeedState = { type: "idea", message: "Zeitreise-Paradigma mit Kontrollgruppe", lastSeed: "Zeitreise-Paradigma" }
    assert.deepEqual(seedOnOpen(typed, { initialType: "idea", initialMessage: "" }), typed)
    assert.deepEqual(seedOnOpen(typed, { initialType: "idea", initialMessage: "Anderes" }), typed)
    // the type seed applies even over a draft
    assert.equal(seedOnOpen({ ...typed, type: "bug" }, { initialType: "idea", initialMessage: "" }).type, "idea")
})

test("the wishlist page in German: every wish in the server HTML, \"Built\" and its areas closed, the status line computed", async () => {
    const markup = await renderPage("de")
    const counts = countFeatureRequests()
    const built = FEATURE_REQUESTS.filter((entry) => entry.status === "built")
    const open = FEATURE_REQUESTS.filter((entry) => entry.status === "requested" || entry.status === "planned")
    const notPlanned = FEATURE_REQUESTS.filter((entry) => entry.status === "notPlanned")
    const text = visibleText(markup)

    assert.equal(FEATURE_REQUESTS.some((entry) => entry.id === "physiological_classical_conditioning"), false)
    assert.equal(count(markup, /<h1\b/g), 1)
    // every wish is a heading: h3 in "Open" and "Not planned", h4 inside an area of "Built"
    assert.equal(count(markup, /<h4\b/g), built.length)
    for (const entry of FEATURE_REQUESTS) assert.ok(text.includes(entry.title.de), entry.id)
    // a task link per built wish with a task, each named after its wish
    const withTask = built.filter((entry) => entry.taskName)
    assert.equal(count(markup, /aria-label="Ausprobieren: [^"]+"/g), withTask.length)
    for (const entry of withTask) assert.ok(markup.includes(`href="/de/try/${entry.taskName}"`), entry.id)

    // "Built" and every area are native disclosures, closed by default; the areas keep their anchors
    assert.equal(count(markup, /<details\b/g), 1 + new Set(built.map((entry) => entry.area)).size)
    assert.equal(count(markup, /<details[^>]* open=""/g), 0)
    assert.match(markup, /<details id="decision"[^>]*scroll-mt-28/)

    // the status line: computed, without "of" while everything is built (decision 7)
    if (open.length + notPlanned.length === 0) assert.match(text, new RegExp(` ${counts.built} Wünsche umgesetzt `))
    else assert.match(text, new RegExp(` ${counts.built} von ${counts.total} Wünschen umgesetzt `))
    // "Not planned" only while such a wish exists (decision 1)
    assert.equal(markup.includes('id="requests-not-planned-title"'), notPlanned.length > 0)
    assert.equal(/ \d+ nicht vorgesehen /.test(text), notPlanned.length > 0, "the legend names not-planned wishes only while there are some")

    // "n requests" only from 2 (decision 3); the version with a check mark (decision 4)
    assert.equal(count(markup, /\d+ Anfragen?</g), FEATURE_REQUESTS.filter((entry) => entry.requests >= 2 && entry.status !== "notPlanned").length)
    assert.equal(count(markup, /\b1 Anfrage</g), 0)
    assert.equal(count(markup, /<span class="sr-only">Umgesetzt in v\d+\.\d+\.\d+<\/span><span aria-hidden="true">v\d+\.\d+\.\d+<\/span>/g), built.filter((entry) => entry.builtIn).length)

    // every build note is in the HTML (shown without JavaScript), hidden until "Details"
    const withNote = built.filter((entry) => entry.buildNote)
    assert.equal(count(markup, /class="wishlist-note [^"]*\bhidden\b/g), withNote.length)
    assert.equal(count(markup, /aria-label="Details zu [^"]+" aria-expanded="false"|aria-expanded="false" aria-controls="wish-note-[^"]+" aria-label="Details zu [^"]+"/g), withNote.length)

    // decision 6: no "I would like this too"
    assert.doesNotMatch(text, /Wünsche ich mir auch/)
    // the dialog opens prepared (decision 5) and is closed at first
    const dialog = dialogProps[dialogProps.length - 1]
    assert.equal(dialog?.initialType, "idea")
    assert.equal(dialog?.open, false)
})

test("the wishlist page in English renders every wish with the English texts", async () => {
    const markup = await renderPage("en")
    const text = visibleText(markup)
    for (const entry of FEATURE_REQUESTS) assert.ok(text.includes(entry.title.en), entry.id)
    assert.match(text, /Submit a wish/)
    assert.doesNotMatch(markup, / lang="/, "en and de have every text in their own language")
})

test("the wishlist with an open and a not-planned wish: \"of\", the sections, the counts and the version", () => {
    const markup = renderWishlist("de", SAMPLE)
    const text = visibleText(markup)
    assert.match(text, / 59 von 61 Wünschen umgesetzt /)
    assert.match(text, /59 umgesetzt 1 offen 1 nicht vorgesehen/)
    // "Open" holds the planned wish with its pill and "3 requests"
    assert.match(markup, /id="requests-open-title"/)
    assert.match(text, /Titel planned_one Geplant Wunsch planned_one 3 Anfragen/)
    // "n requests" from 2: the built wish with 2 shows it, the one with 1 does not
    assert.match(text, /Titel built_one 2 Anfragen/)
    assert.doesNotMatch(text, /1 Anfrage\b/)
    // "Not planned" with its reason
    assert.match(markup, /id="requests-not-planned-title"/)
    assert.match(text, /Begründung:? Braucht Messgeräte|Braucht Messgeräte/)
    assert.match(markup, /<span class="sr-only">Umgesetzt in v0\.16\.8<\/span><span aria-hidden="true">v0\.16\.8<\/span>/)
    // the build note is in the HTML; "Details" names its wish and exposes its state
    assert.match(markup, /id="wish-note-built_one"[^>]*class="wishlist-note[^"]*hidden[^"]*"[^>]*>Gebaut als Lehrfassung</)
    assert.match(markup, /aria-expanded="false"/)
    assert.match(markup, /aria-controls="wish-note-built_one"/)
    // a wish without a note has no "Details"
    assert.doesNotMatch(markup, /aria-controls="wish-note-built_two"/)
})

test("the status line counts: one wish, everything built", () => {
    const one = visibleText(renderWishlist("de", { ...SAMPLE, counts: { total: 1, built: 1, open: 0, notPlanned: 0 }, open: [], notPlanned: [], areas: [SAMPLE.areas[1]] }))
    assert.match(one, / 1 Wunsch umgesetzt /)
    assert.doesNotMatch(one, / von /)
    // no open wish: the empty line of "Open"; no not-planned wish: no section
    assert.match(one, /Zurzeit ist kein Wunsch offen\./)
    assert.doesNotMatch(one, /Nicht vorgesehen/)
    const en = visibleText(renderWishlist("en", { ...SAMPLE, counts: { total: 59, built: 59, open: 0, notPlanned: 0 }, open: [], notPlanned: [] }))
    assert.match(en, / 59 wishes built /)
})

test("without JavaScript: the controls that need it are hidden, the mail address stays beside the intro button", () => {
    const markup = renderWishlist("de", SAMPLE)
    assert.match(markup, /<noscript><style>\.wishlist-js\{display:none!important\}\.wishlist-note\{display:block!important\}<\/style><\/noscript>/)
    // the search region, "Expand all", "Details" and the closing band's button need JavaScript
    assert.match(markup, /<div role="search" class="wishlist-js /)
    const buttons = [...markup.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map(([, attributes, inner]) => ({ attributes, label: visibleText(inner).trim() }))
    const submits = buttons.filter((button) => button.label === "Wunsch einreichen")
    assert.equal(submits.length, 2)
    // the intro button stays (the mail link is next to it), the closing band's goes
    assert.doesNotMatch(submits[0].attributes, /wishlist-js/)
    assert.match(submits[1].attributes, /class="wishlist-js /)
    for (const button of buttons.filter((entry) => entry.label === "Details")) assert.match(button.attributes, /class="wishlist-js /, button.label)
    assert.match(markup, /<div class="wishlist-js flex justify-end[^"]*"><button type="button"[^>]*>Alle aufklappen<\/button><\/div>/)
    assert.match(markup, /href="mailto:contact@example\.org"/)
})
