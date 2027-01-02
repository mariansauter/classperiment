import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import { languageName, languageNameLocale, MATERIAL_LANGUAGE_MESSAGES_EN, MATERIAL_NOTICES, materialBadgeFor, materialNoticeFor } from "../src/lib/tasks/material/notices"
import { indexedMaterialLanguage } from "../src/lib/tasks/material/resolve"
import { materialLocaleFor } from "../src/lib/tasks/material/sessionLanguage"
import { summaryMaterialLanguage } from "../src/lib/tasks/material/summaryFields"
import { applyRuntimeReplacements, getRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { MATERIAL_CAPTURES } from "./materialGoldenCases"

// v0.22.0 (Batch 7, module B2): the platform's "Task language" notice
// (src/components/tasks/MaterialLanguageNotice.tsx) replaces the 16
// paragraphs eight runners wrote themselves. On en pages it renders the same
// <p> with the same English text as the v0.21 runners (server HTML
// byte-identical); on /de it renders the German sentence that the v0.21
// runtime copy made of the English one after mount (W4, deviation (g) of
// decision 18: the server HTML changes by that sentence, the DOM after
// hydration does not; the runtime-copy pairs are gone). The badge renders only
// for a UI locale that is not live.

type Messages = Record<string, unknown>
const readMessages = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8")) as Messages
const en = readMessages("en")
const de = readMessages("de")

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

// the v0.21 sentences (the English JSX of the runners)
const GERMAN_WORDS = "Task language: German. Please take part if you recognise ordinary words in this language well."
const ENGLISH_WORDS = "Task language: English. Please take part if you recognise ordinary words in this language well."
const GERMAN_SHORT = "Task language: German."
const V021_ENGLISH: Record<string, string> = {
    affective_priming: GERMAN_WORDS,
    iat_flowers_insects: GERMAN_WORDS,
    semantic_priming: ENGLISH_WORDS,
    drm_false_recognition: GERMAN_SHORT,
    evaluative_conditioning: GERMAN_SHORT,
    font_size_jol: GERMAN_SHORT,
    schema_scene_memory: GERMAN_SHORT,
    truth_effect: GERMAN_SHORT
}
// v0.21: these three showed the sentence on both pages, the five others only `locale !== "de"`
const ALWAYS = ["affective_priming", "iat_flowers_insects", "semantic_priming"]
// batch 11 (the owner's decision of 2026-11-13): the seven German-fallback tasks have English material, so
// the English page changes on purpose: the two "always" tasks name English ("Task language: English.", as
// the French page names French), the five "whenFallback" tasks show no notice; semantic_priming as in v0.21
const ENGLISH_SHORT = "Task language: English."
const EN_PAGE: Record<string, string | null> = {
    affective_priming: ENGLISH_SHORT,
    iat_flowers_insects: ENGLISH_SHORT,
    semantic_priming: ENGLISH_WORDS,
    drm_false_recognition: null,
    evaluative_conditioning: null,
    font_size_jol: null,
    schema_scene_memory: null,
    truth_effect: null
}
// what the v0.21 runtime copy made of the English sentence on /de (until W4 the pairs in
// src/lib/tasks/runtimeCopy/de/<task>.ts; pinned here since they left)
const GERMAN_WORDS_DE = "Aufgabensprache: Deutsch. Bitte nimm teil, wenn du gewöhnliche Wörter in dieser Sprache gut erkennst."
const V021_GERMAN: Record<string, string> = {
    affective_priming: GERMAN_WORDS_DE,
    iat_flowers_insects: GERMAN_WORDS_DE,
    semantic_priming: GERMAN_WORDS_DE,
    drm_false_recognition: "Aufgabensprache: Deutsch.",
    evaluative_conditioning: "Aufgabensprache: Deutsch.",
    font_size_jol: "Aufgabensprache: Deutsch.",
    schema_scene_memory: "Aufgabensprache: Deutsch.",
    truth_effect: "Aufgabensprache: Deutsch."
}

// --- the component, compiled here (the test compiler has no JSX setting), with a next-intl stub -----

type NoticeModule = {
    MaterialLanguageNotice: (props: { task: string; className?: string }) => React.ReactElement | null
    MaterialLanguageBadge: (props: { task: string; className?: string; sessionLanguage?: string }) => React.ReactElement | null
    // v0.25: the session's material language around the components
    SessionMaterialLanguageProvider: (props: { language: string | undefined; children?: React.ReactNode }) => React.ReactElement
}

const current: { locale: string; messages: Messages } = { locale: "en", messages: en }

function loadNoticeModule(): NoticeModule {
    const loader = Module as unknown as {
        _resolveFilename: (request: string, parent: unknown, ...rest: unknown[]) => string
        _extensions: Record<string, (module: { _compile(code: string, filename: string): void }, filename: string) => void>
        _cache: Record<string, unknown>
    }
    const originalResolve = loader._resolveFilename
    const srcRoot = path.resolve(process.cwd(), "src")
    const stubFile = path.join(srcRoot, "__next_intl_stub_material_notice__.js")
    const stub = new (Module as unknown as new (id: string) => { filename: string; loaded: boolean; exports: unknown })(stubFile)
    stub.filename = stubFile
    stub.loaded = true
    stub.exports = {
        useLocale: () => current.locale,
        useTranslations: (namespace: string) => createTranslator({ locale: current.locale, messages: current.messages as never, namespace: namespace as never })
    }
    loader._cache[stubFile] = stub
    const transpile = (module: { _compile(code: string, filename: string): void }, filename: string) => {
        const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
        }).outputText
        module._compile(output, filename)
    }
    loader._resolveFilename = function (request: string, parent: unknown, ...rest: unknown[]) {
        if (request === "next-intl") return stubFile
        const mapped = request.startsWith("@/") ? path.join(srcRoot, request.slice(2)) : request
        return originalResolve.call(this, mapped, parent, ...rest)
    }
    const hadTs = Object.prototype.hasOwnProperty.call(loader._extensions, ".ts")
    const hadTsx = Object.prototype.hasOwnProperty.call(loader._extensions, ".tsx")
    loader._extensions[".ts"] = transpile
    loader._extensions[".tsx"] = transpile
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const components = require(path.join(srcRoot, "components", "tasks", "MaterialLanguageNotice.tsx")) as Omit<NoticeModule, "SessionMaterialLanguageProvider">
        // the same module instance the notice reads its context from
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const session = require(path.join(srcRoot, "components", "tasks", "SessionMaterialLanguage.tsx")) as Pick<NoticeModule, "SessionMaterialLanguageProvider">
        return { ...components, SessionMaterialLanguageProvider: session.SessionMaterialLanguageProvider }
    } finally {
        loader._resolveFilename = originalResolve
        if (!hadTs) delete loader._extensions[".ts"]
        if (!hadTsx) delete loader._extensions[".tsx"]
    }
}

const notice = loadNoticeModule()

function render(component: "MaterialLanguageNotice" | "MaterialLanguageBadge", locale: string, messages: Messages, task: string, className?: string): string {
    current.locale = locale
    current.messages = messages
    return renderToStaticMarkup(React.createElement(notice[component], className === undefined ? { task } : { task, className }))
}

// v0.25: inside a session whose material language is `sessionLanguage` (the student pages' provider)
function renderInSession(component: "MaterialLanguageNotice" | "MaterialLanguageBadge", locale: string, messages: Messages, task: string, sessionLanguage: string | undefined): string {
    current.locale = locale
    current.messages = messages
    return renderToStaticMarkup(React.createElement(notice.SessionMaterialLanguageProvider, { language: sessionLanguage }, React.createElement(notice[component], { task })))
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

test("material notice: de pages show exactly the v0.21 paragraphs (text and markup); en pages the batch 11 ones", () => {
    assert.deepEqual(Object.keys(MATERIAL_NOTICES).sort(), Object.keys(V021_ENGLISH).sort())
    for (const [task, english] of Object.entries(V021_ENGLISH)) {
        const german = V021_GERMAN[task]
        for (const section of ["instructions", "runner"] as const) {
            const table = getRuntimeReplacementTable("de", task, section)
            // the pairs that translated the English sentence are gone (W4)
            assert.equal(applyRuntimeReplacements(english, table), english, `${task}/${section}: no pair for the English sentence`)
            // and the runtime copy leaves the German sentence as it is, so the DOM after hydration is v0.21's
            assert.equal(applyRuntimeReplacements(german, table), german, `${task}/${section}: the German sentence stays`)
        }
        // the German sentence kept in notices.ts is exactly what v0.21 showed on /de
        assert.equal(MATERIAL_NOTICES[task].text.de, german, `${task}: notices.ts de = v0.21`)
        // the English sentence: the batch 11 one for the two "always" tasks, v0.21's for the others (the five
        // "whenFallback" tasks keep "Task language: German." for a page without material of its own)
        assert.equal(MATERIAL_NOTICES[task].text.en, EN_PAGE[task] ?? english, `${task}: notices.ts en`)
        for (const className of [undefined, "text-sm text-muted-foreground"]) {
            const attr = className === undefined ? "" : ` class="${className}"`
            const englishPage = EN_PAGE[task]
            assert.equal(render("MaterialLanguageNotice", "en", en, task, className), englishPage === null ? "" : `<p${attr}>${escapeHtml(englishPage)}</p>`, `${task} en`)
            // /de: the server renders the German sentence (deviation (g)); the five "whenFallback" tasks none
            const germanPage = render("MaterialLanguageNotice", "de", de, task, className)
            assert.equal(germanPage, ALWAYS.includes(task) ? `<p${attr}>${escapeHtml(german)}</p>` : "", `${task} de`)
        }
    }
})

test("material notice: neutral and bilingual tasks show none; the badge never renders on en or de (outside a session with a material language)", () => {
    for (const task of Object.keys(taskDefinitions)) {
        if (!Object.prototype.hasOwnProperty.call(MATERIAL_NOTICES, task)) {
            for (const locale of ["en", "de", "fr", "zz"]) assert.equal(materialNoticeFor(task, locale), null, `${task} ${locale}`)
        }
        assert.equal(materialBadgeFor(task, "en"), null, task)
        assert.equal(materialBadgeFor(task, "de"), null, task)
        assert.equal(render("MaterialLanguageBadge", "en", en, task), "", task)
        assert.equal(render("MaterialLanguageBadge", "de", de, task), "", task)
    }
})

test("material notice: a preview locale without its own texts reads the English message with the English language name", () => {
    // the loader merges English under a locale without its own file (fr in W2):
    // English material on a French page (semantic_priming has de and en)
    assert.equal(render("MaterialLanguageNotice", "fr", en, "semantic_priming"), "<p>Task language: English.</p>")
    // English material on a French page: the badge
    assert.equal(materialBadgeFor("wason_selection", "fr"), "en")
    assert.match(render("MaterialLanguageBadge", "fr", en, "wason_selection"), /^<span class="[^"]+" data-material-language="en">Material in English<\/span>$/)
    // neutral material and shapes with a language tag: no badge
    assert.equal(materialBadgeFor("flanker", "fr"), null)
    assert.equal(materialBadgeFor("cancellation_task", "fr"), null)
    // a translated message names the language in the page's own language
    const french: Messages = JSON.parse(JSON.stringify(en)) as Messages
    ;(lookup(french, "common.materialLanguage") as Record<string, string>).notice = "Langue de la tâche : {language}."
    assert.equal(render("MaterialLanguageNotice", "fr", french, "semantic_priming"), `<p>Langue de la tâche : ${languageName("en", "fr")}.</p>`)
    assert.equal(languageNameLocale("fr", MATERIAL_LANGUAGE_MESSAGES_EN.notice, MATERIAL_LANGUAGE_MESSAGES_EN.notice), "en")
    assert.equal(languageName("de", "en"), "German")
    assert.equal(languageName("en", "de"), "Englisch")
})

// v0.23 (batch 10): the seven tasks that had German material only have
// French, Spanish, Italian and Portuguese sets. A page in one of these
// languages gets its own material: no fallback notice (the two "always" tasks name the page's own language) and
// no badge. Batch 11: English joins them (until then the English page named German)
test("material notice: a page in en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he or hu with the task's own material shows no fallback notice and no badge (the two tasks that always name their language name the page's own); a page without material of its own names German", () => {
    const sevenTasks = Object.keys(MATERIAL_NOTICES).filter((task) => task !== "semantic_priming")
    assert.equal(sevenTasks.length, 7)
    for (const task of sevenTasks) {
        const always = MATERIAL_NOTICES[task].show === "always"
        for (const [locale, language] of [["fr", "fr"], ["es", "es"], ["it", "it"], ["pt-BR", "pt"], ["el", "el"], ["pl", "pl"], ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ar", "ar"], ["fa", "fa"], ["he", "he"], ["hu", "hu"], ["fr-XA", "fr"]]) {
            assert.deepEqual(materialNoticeFor(task, locale), always ? { kind: "message", materialLanguage: language } : null, `${task} ${locale}`)
            if (always) assert.match(render("MaterialLanguageNotice", locale, en, task), /^<p>[^<]+<\/p>$/, `${task} ${locale}`)
            else assert.equal(render("MaterialLanguageNotice", locale, en, task), "", `${task} ${locale}`)
            assert.equal(materialBadgeFor(task, locale), null, `${task} ${locale}`)
            assert.equal(render("MaterialLanguageBadge", locale, en, task), "", `${task} ${locale}`)
        }
        // the English page (batch 11): its own material, the "always" tasks say "Task language: English."
        for (const locale of ["en", "en-US"]) {
            assert.deepEqual(materialNoticeFor(task, locale), always ? { kind: "text", text: ENGLISH_SHORT, materialLanguage: "en" } : null, `${task} ${locale}`)
            assert.equal(materialBadgeFor(task, locale), null, `${task} ${locale}`)
        }
        assert.equal(render("MaterialLanguageNotice", "en", en, task), always ? `<p>${ENGLISH_SHORT}</p>` : "", task)
        // a tag without material of its own still resolves to the German set (the index the notice reads)
        assert.deepEqual(indexedMaterialLanguage(task, "nl"), { materialLanguage: "de", isFallback: true }, task)
    }
    // the German page of the three "always" tasks keeps its sentence (v0.21)
    assert.equal(render("MaterialLanguageNotice", "de", de, "affective_priming"), `<p>${escapeHtml(GERMAN_WORDS_DE)}</p>`)
    assert.equal(render("MaterialLanguageNotice", "de", de, "semantic_priming"), `<p>${escapeHtml(GERMAN_WORDS_DE)}</p>`)
})

// batch 11, review F3: a tag outside the registry (zz, nl) has no material of its own. Every one of the
// seven runners gives it the German fallback, as before batch 11, and the notice and the recorded material
// language say German too (until the fix five runners read such a tag as English through localeInfo while the
// notice said German, and the two "always" tasks named English over the German words)
const GERMAN_FALLBACK_NOTICE: Record<string, string> = {
    affective_priming: "Task language: German. Please take part if you recognise ordinary words in this language well.",
    iat_flowers_insects: "Task language: German. Please take part if you recognise ordinary words in this language well.",
    drm_false_recognition: "Task language: German.",
    evaluative_conditioning: "Task language: German.",
    font_size_jol: "Task language: German.",
    schema_scene_memory: "Task language: German.",
    truth_effect: "Task language: German."
}

test("material notice: a tag outside the registry (zz, nl) runs the German fallback in all seven runners, and the notice and the recorded material language name what the runner captured", () => {
    for (const task of Object.keys(GERMAN_FALLBACK_NOTICE)) {
        for (const locale of ["zz", "nl"]) {
            const captured = MATERIAL_CAPTURES[task](locale)
            assert.equal(captured.language, "de", `${task} ${locale}: the runner's material`)
            assert.equal(captured.material, MATERIAL_CAPTURES[task]("de").material, `${task} ${locale}: the German set`)
            const notice = materialNoticeFor(task, locale)
            assert.deepEqual(notice, { kind: "text", text: GERMAN_FALLBACK_NOTICE[task], materialLanguage: captured.language }, `${task} ${locale}: the notice`)
            assert.equal(render("MaterialLanguageNotice", locale, en, task), `<p>${escapeHtml(GERMAN_FALLBACK_NOTICE[task])}</p>`, `${task} ${locale}: the rendered notice`)
            assert.equal(summaryMaterialLanguage(task, locale), captured.language, `${task} ${locale}: the recorded material language`)
            assert.equal(indexedMaterialLanguage(task, locale)?.materialLanguage, captured.language, `${task} ${locale}: the index`)
        }
        // registry tags and their regional forms keep their own sets
        for (const [locale, language] of [["en", "en"], ["en-US", "en"], ["de-AT", "de"], ["fr-CA", "fr"], ["pt-BR", "pt"], ["pt", "pt"], ["el", "el"], ["pl", "pl"], ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ar", "ar"], ["fa", "fa"], ["he", "he"], ["hu", "hu"]]) {
            assert.equal(MATERIAL_CAPTURES[task](locale).language, language, `${task} ${locale}`)
            assert.equal(summaryMaterialLanguage(task, locale), language, `${task} ${locale}`)
        }
    }
    // the captures above are the runners' own calls: the runners hand the page tag as it is to the resolver
    // (localeInfo would turn a tag outside the registry into English). v0.25: through useMaterialLocale,
    // which outside a session with a material language returns the page tag unchanged
    const runnerCalls: Array<[string, string]> = [
        ["drm_false_recognition", "drmVariantFor(materialLocale)"],
        ["font_size_jol", "fsjVariantFor(materialLocale)"],
        ["affective_priming", "afpMaterialFor(materialLocale)"],
        ["iat_flowers_insects", "iatMaterialFor(materialLocale)"],
        ["evaluative_conditioning", "resolveMaterial(EC_MATERIAL_SPEC, materialLocale)"],
        ["schema_scene_memory", "resolveMaterial(SCM_MATERIAL_SPEC, materialLocale)"],
        ["truth_effect", "teMaterialForLocale(materialLocale)"]
    ]
    for (const [task, call] of runnerCalls) {
        const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", `${task}.tsx`), "utf8")
        assert.ok(source.includes(`const materialLocale = useMaterialLocale("${task}")`), `${task}: the runner asks for the material locale`)
        assert.ok(source.includes(`useState(() => ${call})`), `${task}: the runner calls ${call}`)
        for (const locale of ["zz", "nl", "de-AT", "pt-BR"]) assert.equal(materialLocaleFor(task, locale, undefined), locale, `${task} ${locale}: no session language, the page tag as it is`)
    }
    for (const file of ["drmMaterials.ts", "fontSizeJolMaterials.ts"]) {
        const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", file), "utf8")
        assert.ok(!source.includes("localeInfo("), file)
    }
})

test("material notice: the hand keys exist in en and de, the English ones equal the fallback in code", () => {
    assert.deepEqual(lookup(en, "common.materialLanguage"), { ...MATERIAL_LANGUAGE_MESSAGES_EN })
    assert.deepEqual(lookup(de, "common.materialLanguage"), { notice: "Aufgabensprache: {language}.", badge: "Material auf {language}" })
})

test("material notice: the eight runners render the component instead of their own paragraphs", () => {
    for (const task of Object.keys(V021_ENGLISH)) {
        const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", `${task}.tsx`), "utf8")
        assert.ok(!source.includes(V021_ENGLISH[task]), `${task}: no own sentence left`)
        assert.ok(source.includes(`<MaterialLanguageNotice task="${task}"`), task)
    }
})

// v0.25 (decision 5): a session that fixes the material language. Notice and badge name the language
// the runner then uses (the session's), not the one the page would pick; where both agree, nothing changes.
test("material notice: inside a session with a material language the notice and the badge name the session's language", () => {
    const fr = readMessages("fr")
    // the session's language equals the page's own material: exactly as without a session
    for (const task of Object.keys(MATERIAL_NOTICES)) {
        assert.deepEqual(materialNoticeFor(task, "en", "en"), materialNoticeFor(task, "en"), `${task} en/en`)
        assert.deepEqual(materialNoticeFor(task, "de", "de"), materialNoticeFor(task, "de"), `${task} de/de`)
        assert.equal(materialBadgeFor(task, "en", "en"), null, `${task} en/en badge`)
        assert.equal(materialBadgeFor(task, "de", "de"), null, `${task} de/de badge`)
        // each device's own language (no stored value) and a value the task lacks: as without a session
        for (const value of [undefined, "device", "nl", "zxx"]) {
            assert.deepEqual(materialNoticeFor(task, "fr", value), materialNoticeFor(task, "fr"), `${task} fr/${value}`)
            assert.equal(materialBadgeFor(task, "fr", value), materialBadgeFor(task, "fr"), `${task} fr/${value} badge`)
        }
    }
    // German material on an English page: the German-word sentence of the two "always" tasks (it names German),
    // the hand-edited message for semantic_priming, the short sentence of the five "whenFallback" tasks
    assert.deepEqual(materialNoticeFor("affective_priming", "en", "de"), { kind: "text", text: GERMAN_WORDS, materialLanguage: "de" })
    assert.deepEqual(materialNoticeFor("iat_flowers_insects", "en", "de"), { kind: "text", text: GERMAN_WORDS, materialLanguage: "de" })
    assert.deepEqual(materialNoticeFor("semantic_priming", "en", "de"), { kind: "message", materialLanguage: "de" })
    for (const task of ["drm_false_recognition", "evaluative_conditioning", "font_size_jol", "schema_scene_memory", "truth_effect"]) {
        assert.deepEqual(materialNoticeFor(task, "en", "de"), { kind: "text", text: GERMAN_SHORT, materialLanguage: "de" }, task)
        assert.equal(renderInSession("MaterialLanguageNotice", "en", en, task, "de"), `<p>${GERMAN_SHORT}</p>`, task)
        // English material on a German page: the hand-edited message names English
        assert.deepEqual(materialNoticeFor(task, "de", "en"), { kind: "message", materialLanguage: "en" }, task)
        assert.equal(renderInSession("MaterialLanguageNotice", "de", de, task, "en"), "<p>Aufgabensprache: Englisch.</p>", task)
        // the session's language on a page whose language has its own set: named, on every page
        assert.deepEqual(materialNoticeFor(task, "fr", "it"), { kind: "message", materialLanguage: "it" }, task)
        // outside the provider (a /try run, each device's own language): the page's own rule
        assert.equal(render("MaterialLanguageNotice", "en", en, task), "", task)
        assert.equal(renderInSession("MaterialLanguageNotice", "en", en, task, undefined), "", task)
    }
    assert.equal(renderInSession("MaterialLanguageNotice", "en", en, "semantic_priming", "de"), "<p>Task language: German.</p>")
    // a French page of a session in German names German in French
    const frenchNotice = String((fr.common as Record<string, Record<string, string>>).materialLanguage.notice).replace("{language}", "allemand")
    assert.equal(renderInSession("MaterialLanguageNotice", "fr", fr, "affective_priming", "de"), `<p>${escapeHtml(frenchNotice)}</p>`)
    // the badge: the session's language wherever it is not the page's own material, en and de pages included
    assert.equal(materialBadgeFor("semantic_priming", "en", "de"), "de")
    assert.equal(materialBadgeFor("wason_selection", "de", "en"), "en")
    assert.equal(materialBadgeFor("wason_selection", "fr", "de"), "de")
    assert.equal(materialBadgeFor("wason_selection", "fr", "en"), "en")
    assert.equal(materialBadgeFor("truth_effect", "fr", "fr"), null)
    assert.equal(materialBadgeFor("truth_effect", "fr", "de"), "de")
    // a page tag outside the registry runs the fallback; a session in that fallback is still named there
    assert.equal(materialBadgeFor("truth_effect", "zz", "de"), "de")
    assert.match(renderInSession("MaterialLanguageBadge", "en", en, "semantic_priming", "de"), /^<span class="[^"]+" data-material-language="de">Material in German<\/span>$/)
    assert.equal(renderInSession("MaterialLanguageBadge", "en", en, "semantic_priming", "en"), "")
    // the create page hands the badge its setting's language directly
    current.locale = "de"
    current.messages = de
    assert.match(renderToStaticMarkup(React.createElement(notice.MaterialLanguageBadge, { task: "semantic_priming", sessionLanguage: "en" })), /data-material-language="en">Material auf Englisch<\/span>$/)
    // neutral and language-tagged tasks: a session value changes nothing
    for (const task of ["hearts_and_flowers", "stroop", "flanker", "change_blindness"]) {
        if (!Object.prototype.hasOwnProperty.call(taskDefinitions, task)) continue
        assert.equal(materialBadgeFor(task, "en", "de"), materialBadgeFor(task, "en"), task)
        assert.equal(materialNoticeFor(task, "en", "de"), materialNoticeFor(task, "en"), task)
    }
})
