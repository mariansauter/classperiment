import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import { createTranslator, NextIntlClientProvider } from "next-intl"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import { listLocalizedTaskCatalogGroups } from "../src/lib/tasks/catalog"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { normalizeSearchValue, starterTasks } from "../src/lib/tasks/libraryView"
import { getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import {
    countTryCatalog,
    filterTrySections,
    isTryCatalogFiltered,
    isTrySectionExpanded,
    matchesTryQuery,
    tryRowDuration,
    trySectionMode,
    type TryCatalogRow,
    type TryCatalogSection
} from "../src/lib/tasks/tryCatalogView"
// compiled with the tests for the rendered client part below (its components' "@/lib" import)
import "../src/lib/utils"

// v0.29 (the catalogue redesign of /try, owner decisions of 2026-11-17): a
// search with one switch "tested experiments only", the twelve core tasks
// as starter tiles, the eight categories as sections that open and close,
// one row per task (name, description, the short duration).

type Messages = Record<string, unknown>

function readMessages(locale: "en" | "de"): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

function readSource(relativePath: string) {
    return fs.readFileSync(path.resolve(process.cwd(), relativePath), "utf8")
}

// the English catalog texts (the translator falls back to the built-in ones)
const groups = listLocalizedTaskCatalogGroups(() => {
    throw new Error("no messages")
})
const allTasks = groups.flatMap((group) => group.tasks)
const sections: TryCatalogSection[] = groups.map((group) => ({
    categoryId: group.categoryId,
    label: group.label,
    tasks: group.tasks.map((task) => ({
        taskName: task.taskName,
        name: task.displayName,
        description: task.description,
        duration: null,
        durationSpoken: null,
        isCoreTask: task.isCoreTask,
        experimental: task.experimental,
        materialBadge: null
    }))
}))

test("the unfiltered catalogue: every section, every task, the whole catalogue as the count", () => {
    const shown = filterTrySections(sections, "", false)
    assert.equal(shown.length, groups.length)
    assert.deepEqual(shown.map((section) => section.index), groups.map((_, index) => index))
    for (const section of shown) assert.equal(section.visibleTasks.length, section.tasks.length, section.categoryId)
    assert.deepEqual(countTryCatalog(sections, shown), { shown: allTasks.length, total: allTasks.length })
    assert.equal(isTryCatalogFiltered("", false), false)
    assert.equal(isTryCatalogFiltered("   ", false), false, "spaces alone do not narrow the list")
})

test("the switch 'tested experiments only' leaves out the tasks in testing; the total stays", () => {
    const shown = filterTrySections(sections, "", true)
    const rows = shown.flatMap((section) => section.visibleTasks)
    assert.ok(rows.length > 0)
    assert.ok(rows.every((task) => !task.experimental))
    assert.equal(rows.length, allTasks.filter((task) => !task.experimental).length)
    assert.deepEqual(countTryCatalog(sections, shown), { shown: rows.length, total: allTasks.length })
    assert.equal(isTryCatalogFiltered("", true), true)
    // a section left with no tested task disappears
    for (const section of sections) {
        if (section.tasks.every((task) => task.experimental)) assert.ok(!shown.some((entry) => entry.categoryId === section.categoryId), section.categoryId)
    }
})

test("the search covers the name and the description, case-insensitive, from the first letter; sections without a hit disappear", () => {
    assert.ok(matchesTryQuery({ name: "Eriksen Flanker Task", description: "Direction congruency" }, "flanker"))
    assert.ok(matchesTryQuery({ name: "Eriksen Flanker Task", description: "Direction congruency" }, "congru"))
    assert.ok(!matchesTryQuery({ name: "Eriksen Flanker Task", description: "Direction congruency" }, "stroop"))

    const stroop = filterTrySections(sections, "STROOP", false)
    const rows = stroop.flatMap((section) => section.visibleTasks)
    assert.ok(rows.some((task) => task.taskName === "stroop_short"))
    assert.ok(rows.every((task) => `${task.name} ${task.description}`.toLowerCase().includes("stroop")))
    assert.ok(stroop.length < sections.length)
    assert.equal(countTryCatalog(sections, stroop).total, allTasks.length)

    const oneLetter = filterTrySections(sections, "z", false).flatMap((section) => section.visibleTasks)
    assert.ok(oneLetter.length > 0 && oneLetter.length < allTasks.length, "one letter already narrows the list")

    const nothing = filterTrySections(sections, "qqqxxzz", false)
    assert.equal(nothing.length, 0)
    assert.equal(countTryCatalog(sections, nothing).shown, 0)
})

test("the search and the switch together; the order inside a section stays (core first, then alphabetical)", () => {
    const both = filterTrySections(sections, "a", true)
    for (const section of both) {
        const original = sections[section.index].tasks.map((task) => task.taskName)
        const kept = section.visibleTasks.map((task) => task.taskName)
        assert.deepEqual(kept, original.filter((name) => kept.includes(name)))
        assert.ok(section.visibleTasks.every((task) => !task.experimental))
    }
})

test("'Good to start with' holds the twelve core tasks in the list's order, the digit span among them", () => {
    const starters = starterTasks(groups)
    assert.equal(starters.length, 12)
    assert.ok(starters.every((task) => task.isCoreTask))
    assert.ok(starters.some((task) => task.taskName === "digit_span" && task.experimental), "the digit span is core and in testing")
    assert.deepEqual(starters.map((task) => task.taskName), allTasks.filter((task) => task.isCoreTask).map((task) => task.taskName))
})

test("a section: the first is open at every width; the others open from sm and closed on a phone until the reader chooses", () => {
    assert.equal(trySectionMode(undefined, false, undefined, 0), "open")
    assert.equal(trySectionMode(undefined, false, undefined, 3), "auto")
    assert.equal(isTrySectionExpanded("auto", false), true, "a desktop or tablet")
    assert.equal(isTrySectionExpanded("auto", true), false, "a phone")
    assert.equal(isTrySectionExpanded("open", true), true)
    assert.equal(isTrySectionExpanded("closed", false), false)
    // the reader's own choice wins over the width
    assert.equal(trySectionMode(false, false, undefined, 0), "closed")
    assert.equal(trySectionMode(true, false, undefined, 5), "open")
    // a narrowed list opens every section with a hit, whatever was chosen before
    assert.equal(trySectionMode(false, true, undefined, 2), "open")
    // a toggle made while narrowed lasts while the search stays
    assert.equal(trySectionMode(true, true, false, 2), "closed")
    // cleared: the earlier choice is back
    assert.equal(trySectionMode(false, false, false, 2), "closed")
    assert.equal(trySectionMode(undefined, false, true, 2), "auto")
})

test("the page's texts exist in English and German; the owner's wordings stand", () => {
    const en = readMessages("en")
    const de = readMessages("de")
    const expected: Record<string, [string, string]> = {
        coreBadge: ["Core", "Kern"],
        intro: [
            "All classroom paradigms, playable right in your browser — no session code, no sign-up.",
            "Alle Paradigmen aus dem Unterricht, direkt im Browser spielbar – ohne Sitzungscode, ohne Anmeldung."
        ],
        startersTitle: ["Good to start with", "Für den Einstieg"],
        allTitle: ["All experiments", "Alle Experimente"],
        searchLabel: ["Search the experiments", "Experimente durchsuchen"],
        searchPlaceholder: ["Search for an experiment", "Experiment suchen"],
        onlyTested: ["Tested experiments only", "Nur erprobte Experimente"],
        count: ["{total} experiments", "{total} Experimente"],
        countFiltered: ["{shown} of {total} experiments", "{shown} von {total} Experimenten"],
        legendCore: ["recommended to start with", "empfohlen für den Einstieg"],
        legendInTesting: ["in testing, new in Classperiment", "in Erprobung, neu in Classperiment"],
        emptyTitle: ["No experiment found.", "Kein Experiment gefunden."],
        emptyReset: ["Reset", "Zurücksetzen"]
    }
    for (const [key, [english, german]] of Object.entries(expected)) {
        assert.equal(lookup(en, `pages.try.catalog.${key}`), english, `en ${key}`)
        assert.equal(lookup(de, `pages.try.catalog.${key}`), german, `de ${key}`)
    }
    // the status word is the app's one ("In Erprobung"), not a second word
    assert.equal(lookup(de, "common.experimental.badge"), "In Erprobung")
    // the intro is the first sentence of the subtitle, which stays the meta description
    assert.ok(String(lookup(de, "pages.try.catalog.subtitle")).startsWith(String(lookup(de, "pages.try.catalog.intro"))))
    assert.ok(String(lookup(en, "pages.try.catalog.subtitle")).startsWith(String(lookup(en, "pages.try.catalog.intro"))))
})

test("the search keeps umlauts, accents and ß: with or without the mark finds the same tasks, one such letter already narrows", () => {
    // v0.29 review: every letter outside a–z used to become a space
    assert.equal(normalizeSearchValue("Wörter"), "worter")
    assert.equal(normalizeSearchValue("worter"), "worter")
    assert.equal(normalizeSearchValue("  Mémoire de travail "), "memoire de travail")
    assert.equal(normalizeSearchValue("Rückwärts-Spanne"), "ruckwarts spanne")
    assert.equal(normalizeSearchValue("Größe"), "grosse")
    assert.equal(normalizeSearchValue("ä"), "a")
    assert.equal(normalizeSearchValue("Atención"), "atencion")
    assert.equal(normalizeSearchValue("  Mental-Rotation (Letters) "), "mental rotation letters", "the ASCII behaviour stays")
    assert.ok(matchesTryQuery({ name: "Wörter merken", description: "" }, normalizeSearchValue("worter")))
    assert.ok(matchesTryQuery({ name: "Wörter merken", description: "" }, normalizeSearchValue("Wörter")))
    assert.ok(matchesTryQuery({ name: "Tâche de mémoire", description: "" }, normalizeSearchValue("memoire")))
    assert.ok(!matchesTryQuery({ name: "Mental-Rotation", description: "mit Buchstaben" }, normalizeSearchValue("mémoire")), "an accented word is no longer split into stray letters")
    assert.equal(isTryCatalogFiltered("ä", false), true, "an umlaut alone narrows the list")

    // the German catalogue: with and without the umlaut give the same rows, and "ä" alone narrows the list
    const german = localeSections("de")
    const germanTotal = german.reduce((sum, section) => sum + section.tasks.length, 0)
    const names = (query: string) => filterTrySections(german, query, false).flatMap((section) => section.visibleTasks.map((task) => task.taskName))
    const umlautWord = german.flatMap((section) => section.tasks).map((task) => task.name.split(/[\s-]+/).find((word) => /[äöü]/i.test(word))).find(Boolean)
    assert.ok(umlautWord, "a German task name with an umlaut")
    const plainWord = umlautWord!.normalize("NFD").replace(/\p{M}+/gu, "")
    assert.ok(names(umlautWord!).length > 0)
    assert.deepEqual(names(plainWord), names(umlautWord!))
    const umlautHits = names("ä").length
    assert.ok(umlautHits > 0 && umlautHits < germanTotal, `"ä" narrows the German list (${umlautHits} of ${germanTotal})`)
})

test("the duration of a row: the short span, and a screen reader hears it with its label and without the additions (owner decision 2)", () => {
    const tDuration = durationTranslator("de")
    const withLabel = (value: string) => `Bearbeitungszeit: ${value}`
    assert.deepEqual(tryRowDuration(null, "de", tDuration, withLabel), { duration: null, durationSpoken: null })
    assert.deepEqual(tryRowDuration({ kind: "range", min: 6, max: 9, slowMax: 11.5, note: "introExtra", typicalMinutes: 7 }, "de", tDuration, withLabel), {
        duration: "6–9 Min.",
        durationSpoken: "Bearbeitungszeit: 6–9 Min."
    })
    assert.deepEqual(tryRowDuration({ kind: "range", min: 4, max: 6, slowMax: 8, typicalMinutes: 5 }, "de", tDuration, withLabel).durationSpoken, "Bearbeitungszeit: 4–6 Min.")
    assert.deepEqual(tryRowDuration({ kind: "range", min: 6, max: 9, note: "pausesExtra", typicalMinutes: 7 }, "de", tDuration, withLabel).durationSpoken, "Bearbeitungszeit: 6–9 Min.")
    // under a minute: "<1 Min." is seen, "unter 1 Min." is heard (no "<" read aloud)
    assert.deepEqual(tryRowDuration({ kind: "underMinute" }, "de", tDuration, withLabel), { duration: "<1 Min.", durationSpoken: "Bearbeitungszeit: unter 1 Min." })
    // every task of the catalogue: nothing of the long additions in what is heard
    const additions = /langsam|Einführung|Pausen/
    for (const section of localeSections("de")) {
        for (const task of section.tasks) {
            const label = getTaskDurationLabel(task.taskName)
            if (!label) continue
            assert.ok(task.duration && task.durationSpoken, task.taskName)
            assert.doesNotMatch(task.durationSpoken!, additions, task.taskName)
            if (label.kind !== "underMinute") assert.equal(task.durationSpoken, withLabel(task.duration!), task.taskName)
        }
    }
})

test("the page stays a server component (an async next-intl page cannot render here, so these are pins on its source)", () => {
    const page = readSource("src/app/[locale]/try/page.tsx")
    assert.ok(!page.startsWith("\"use client\""))
    assert.match(page, /tryRowDuration\(getTaskDurationLabel\(task\.taskName\)/, "the rows' durations come from the tested helper")
    assert.match(page, /starterTasks\(groups\)/)
    assert.doesNotMatch(page, /teachingLevelLabel|tryButton/, "no teaching level, no 'Try it' label (decision 3)")
    assert.match(page, /description: t\("subtitle"\)/, "the long subtitle stays the meta description")
})

// The client part, rendered as the server sends it: TryCatalogBrowser.tsx
// and its components compiled here (the test compiler of npm test has no JSX
// setting), their "@/lib" imports pointed at the modules this run compiled,
// inside the app's message provider
interface CompiledModule {
    filename: string
    paths: string[]
    exports: unknown
    require(id: string): unknown
    _compile(code: string, filename: string): void
}
type BrowserProps = { locale: string; sections: TryCatalogSection[]; starters: React.ReactNode }
const libRoot = path.dirname(path.dirname(require.resolve("../src/lib/tasks/tryCatalogView")))
const componentsRoot = path.resolve(process.cwd(), "src", "components")
const loadedComponents = new Map<string, unknown>()
function loadComponent(relative: string): unknown {
    const known = loadedComponents.get(relative)
    if (known) return known
    const source = fs.readFileSync(path.join(componentsRoot, `${relative}.tsx`), "utf8")
    const output = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
    }).outputText
    const filename = path.join(componentsRoot, `${relative}.compiled.js`)
    const loader = Module as unknown as { new (id: string, parent?: unknown): CompiledModule; _nodeModulePaths(directory: string): string[] }
    const compiled = new loader(filename, module)
    compiled.filename = filename
    compiled.paths = loader._nodeModulePaths(path.dirname(filename))
    const plainRequire = (Module as unknown as { prototype: CompiledModule }).prototype.require
    compiled.require = (id: string) => {
        if (id.startsWith("@/components/")) return loadComponent(id.slice("@/components/".length))
        if (id.startsWith("@/lib/")) return plainRequire.call(compiled, path.join(libRoot, id.slice("@/lib/".length)))
        return plainRequire.call(compiled, id)
    }
    compiled._compile(output, filename)
    loadedComponents.set(relative, compiled.exports)
    return compiled.exports
}

// the "common.duration" translator of a page language
function durationTranslator(locale: "en" | "de"): Parameters<typeof formatDurationLabel>[2] {
    const translate = createTranslator({ locale, messages: readMessages(locale) as never }) as unknown as (key: string, values?: Record<string, string>) => string
    return (key, values) => translate(`common.duration.${key}`, values)
}

// the catalogue in a page language, built as the page builds it (the label
// before the spoken duration in its plain form)
function localeSections(locale: "en" | "de"): Array<TryCatalogSection & { tasks: TryCatalogRow[] }> {
    const messages = readMessages(locale)
    const translate = createTranslator({ locale, messages: messages as never }) as unknown as (key: string) => string
    const tDuration = durationTranslator(locale)
    const durationLabel = String(lookup(messages, "common.duration.label"))
    const localized = listLocalizedTaskCatalogGroups((key) => {
        if (typeof lookup(messages, key) !== "string") throw new Error(`no message ${key}`)
        return translate(key)
    }, locale)
    return localized.map((group) => ({
        categoryId: group.categoryId,
        label: group.label,
        tasks: group.tasks.map((task) => ({
            taskName: task.taskName,
            name: task.displayName,
            description: task.description,
            ...tryRowDuration(getTaskDurationLabel(task.taskName), locale, tDuration, (value) => `${durationLabel}: ${value}`),
            isCoreTask: task.isCoreTask,
            experimental: task.experimental,
            materialBadge: null
        }))
    }))
}

function renderBrowser(locale: "en" | "de", catalogue: TryCatalogSection[]) {
    const { TryCatalogBrowser } = loadComponent("try/TryCatalogBrowser") as { TryCatalogBrowser: React.ComponentType<BrowserProps> }
    const element = React.createElement(TryCatalogBrowser, { locale, sections: catalogue, starters: React.createElement("div", { "data-test-starters": "" }) })
    return renderToStaticMarkup(React.createElement(NextIntlClientProvider, { locale, messages: readMessages(locale) as never, timeZone: "Europe/Berlin", children: element }))
}

function attributesOf(html: string, marker: string): Array<Record<string, string>> {
    const tags = html.match(new RegExp(`<[a-z0-9]+\\b[^>]*\\s${marker}(?:="[^"]*")?[^>]*>`, "g")) ?? []
    return tags.map((tag) => Object.fromEntries([...tag.matchAll(/\s([a-zA-Z-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]])))
}

for (const locale of ["de", "en"] as const) {
    test(`the client part as the server sends it (${locale}): every task a link, the first section open on a phone, the others from sm, buttons wired to their panels, a fallback without scripts`, () => {
        const catalogue = localeSections(locale)
        const tasks = catalogue.flatMap((section) => section.tasks)
        const html = renderBrowser(locale, catalogue)
        const messages = readMessages(locale)
        const say = (key: string) => String(lookup(messages, key))

        // every task is in the HTML as a link to its page, once
        const hrefs = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1])
        assert.deepEqual([...hrefs].sort(), tasks.map((task) => `/${locale}/try/${task.taskName}`).sort())
        assert.ok(html.includes("data-test-starters"), "the starter tiles' slot is rendered")

        // the panels: the first open at every width, the others hidden below sm only
        const panels = attributesOf(html, "data-try-panel")
        assert.equal(panels.length, catalogue.length)
        assert.equal(panels[0].class, "block")
        for (const panel of panels.slice(1)) assert.equal(panel.class, "hidden sm:block", panel.id)
        // each section's button names its panel and says it is open (the server assumes a desktop)
        const buttons = attributesOf(html, "aria-controls")
        assert.deepEqual(buttons.map((button) => button["aria-controls"]), panels.map((panel) => panel.id))
        assert.ok(buttons.every((button) => button["aria-expanded"] === "true" && button.type === "button"))
        assert.equal(new Set(panels.map((panel) => panel.id)).size, panels.length, "the panel ids are unique")

        // without scripts: the noscript style hides the search row and shows every panel; its selectors hit real elements
        const noscript = html.match(/<noscript><style>([^<]*)<\/style><\/noscript>/)
        assert.ok(noscript, "a noscript style")
        assert.match(noscript![1], /\[data-try-panel\]\{display:block!important\}/)
        for (const selector of noscript![1].match(/\[data-[a-z-]+\]/g) ?? []) {
            assert.ok(attributesOf(html, selector.slice(1, -1)).length > 0, `${selector} marks an element`)
        }
        assert.equal(attributesOf(html, "data-try-js-only")[0].role, "search", "the search row is what is hidden without scripts")

        // the search field has a real label, the switch a pressed state, the count is polite
        const field = attributesOf(html, 'type="search"')[0]
        assert.ok(field && field.id)
        assert.match(html, new RegExp(`<label for="${field.id}" class="sr-only">${say("pages.try.catalog.searchLabel")}</label>`))
        assert.equal(field.placeholder, say("pages.try.catalog.searchPlaceholder"))
        assert.equal(attributesOf(html, "data-only-tested")[0]["aria-pressed"], "false")
        const count = attributesOf(html, "data-try-count")[0]
        assert.equal(count["aria-live"], "polite")
        assert.match(html, new RegExp(`data-try-count="">${say("pages.try.catalog.count").replace("{total}", String(tasks.length))}<`))

        // the half circle after the name carries the app's status word; the legend's own is decoration
        const icons = attributesOf(html, "data-in-testing-icon")
        const labelled = icons.filter((icon) => icon.role === "img")
        assert.equal(labelled.length, tasks.filter((task) => task.experimental).length)
        assert.ok(labelled.every((icon) => icon["aria-label"] === say("common.experimental.badge")))
        assert.equal(icons.filter((icon) => icon["aria-hidden"] === "true").length, 1, "one decorative icon in the legend")
        assert.ok(html.includes(say("pages.try.catalog.legendInTesting")))
        // the core pill on each core row and once in the legend
        const pill = `>${say("pages.try.catalog.coreBadge")}</span>`
        assert.equal(html.split(pill).length - 1, tasks.filter((task) => task.isCoreTask).length + 1)

        // a row's duration: the short span seen, the label and span heard, no long additions
        const timed = tasks.find((task) => task.duration && getTaskDurationLabel(task.taskName)?.kind === "range")!
        const row = html.slice(html.indexOf(`data-try-row="${timed.taskName}"`))
        const rowHtml = row.slice(0, row.indexOf("</li>"))
        assert.ok(rowHtml.includes(`<span aria-hidden="true">${timed.duration}</span>`), timed.taskName)
        assert.ok(rowHtml.includes(`<span class="sr-only">, ${timed.durationSpoken}</span>`), timed.taskName)
        const heard = [...html.matchAll(/<span class="sr-only">, ([^<]*)<\/span>/g)].map((match) => match[1])
        assert.equal(heard.length, tasks.filter((task) => task.durationSpoken).length)
        for (const text of heard) assert.doesNotMatch(text, /langsam|slow|Einführung|introduction|Pausen|pauses/)
        // no material badge in English and German
        assert.equal(attributesOf(html, "data-material-language").length, 0)
    })
}

test("the client part with a material badge and with nothing found", () => {
    const catalogue = localeSections("en").slice(0, 2)
    catalogue[0].tasks[0] = { ...catalogue[0].tasks[0], materialBadge: "Material in English" }
    const html = renderBrowser("en", catalogue)
    assert.equal(attributesOf(html, "data-material-language").length, 1)
    assert.ok(html.includes(">Material in English</span>"))
    // an empty catalogue shows the empty state with its reset button
    const empty = renderBrowser("en", [])
    assert.ok(empty.includes("No experiment found."))
    assert.match(empty, /<button type="button"[^>]*>Reset<\/button>/)
})
