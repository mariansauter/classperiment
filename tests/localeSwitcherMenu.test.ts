import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

// v0.22.0 (Batch 7, module A): the locale switcher with three or more routed
// locales (until v0.23 only a preview build had them; since then production
// routes its live locales, ten since v1.3.0, and shows this menu too, see
// tests/localeSwitcher.test.ts, which also pins the pill row of a build with
// two). Here a preview build adds the pseudo locale to the ten. The routed
// list comes from NEXT_PUBLIC_PREVIEW_LOCALES when the locale modules load,
// so this file sets the variable before it loads anything from src/ (node
// --test runs every test file in its own process) and imports nothing from
// src/ statically. The components are transpiled here as in
// tests/localeSwitcher.test.ts; next-intl, next/navigation and the
// locale-aware Link are small stubs with fixed values.

process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "fr,es,fr-XA"

const srcRoot = path.resolve(process.cwd(), "src")

const TEXTS: Record<string, Record<string, string>> = {
    en: { button: "Language", label: "Choose a language", preview: "Preview" },
    de: { button: "Sprache", label: "Sprache wählen", preview: "Vorschau" }
}

let activeLocale = "fr"

const stubs: Record<string, unknown> = {
    "next-intl": {
        useLocale: () => activeLocale,
        useTranslations: (namespace: string) => (key: string) => {
            assert.equal(namespace, "common.localeSwitcher")
            // a preview locale has no texts of its own: the English ones (the loader's merge)
            const texts = TEXTS[activeLocale] ?? TEXTS.en
            assert.ok(Object.prototype.hasOwnProperty.call(texts, key), key)
            return texts[key]
        }
    },
    "next/navigation": {
        useSearchParams: () => new URLSearchParams("code=ABC123")
    },
    "@/lib/i18nNavigation": {
        usePathname: () => "/consent",
        Link: ({ href, locale, children, ...rest }: { href: string; locale: string; children?: React.ReactNode } & Record<string, unknown>) =>
            React.createElement("a", { ...rest, href: `/${locale}${href}`, "data-stub-locale": locale }, children)
    }
}

type Loader = {
    _load: (request: string, parent: unknown, isMain: boolean) => unknown
    _resolveFilename: (request: string, parent: unknown, ...rest: unknown[]) => string
    _extensions: Record<string, (module: { _compile(code: string, filename: string): void }, filename: string) => void>
}

function loadModule<T>(relativePath: string): T {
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
        const mapped = request.startsWith("@/") ? path.join(srcRoot, request.slice(2)) : request
        return originalResolve.call(this, mapped, parent, ...rest)
    }
    const hadTs = Object.prototype.hasOwnProperty.call(loader._extensions, ".ts")
    const hadTsx = Object.prototype.hasOwnProperty.call(loader._extensions, ".tsx")
    loader._extensions[".ts"] = transpile
    loader._extensions[".tsx"] = transpile
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        return require(path.join(srcRoot, relativePath)) as T
    } finally {
        loader._load = originalLoad
        loader._resolveFilename = originalResolve
        if (!hadTs) delete loader._extensions[".ts"]
        if (!hadTsx) delete loader._extensions[".tsx"]
    }
}

type SwitcherModule = { LocaleSwitcher: () => React.ReactElement }
type FallbackModule = { LocaleSwitcherFallback: () => React.ReactElement; LOCALE_MENU_TRIGGER_CLASS: string }

const { LocaleSwitcher } = loadModule<SwitcherModule>(path.join("components", "brand", "LocaleSwitcher.tsx"))
const { LocaleSwitcherFallback, LOCALE_MENU_TRIGGER_CLASS } = loadModule<FallbackModule>(path.join("components", "brand", "LocaleSwitcherFallback.tsx"))
const { routing } = loadModule<{ routing: { locales: string[] } }>(path.join("lib", "i18nRouting.ts"))

function render(locale: string, component: () => React.ReactElement): string {
    activeLocale = locale
    return renderToStaticMarkup(React.createElement(component))
}

const entries = (markup: string) => Array.from(markup.matchAll(/<a\b[^>]*data-locale-entry=""[^>]*>(.*?)<\/a>/g))

test("menu: a preview build with fr, es and fr-XA routes the ten live locales and fr-XA in registry order", () => {
    assert.deepEqual(routing.locales, ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu", "fr-XA"])
})

test("menu: a disclosure button over one link per locale, by native name, without flags", () => {
    const markup = render("fr", LocaleSwitcher)
    assert.match(markup, /<button type="button" aria-expanded="false" aria-controls="[^"]+" title="Choose a language"/)
    assert.match(markup, /<nav id="[^"]+" aria-label="Choose a language" hidden=""/)
    const names = entries(markup).map((match) => match[1].replace(/<[^>]+>/g, "").replace(/Preview$/, ""))
    assert.deepEqual(names, ["English", "Deutsch", "Français", "Español", "Português (Brasil)", "Italiano", "Polski", "Türkçe", "日本語", "Magyar", "Pseudo (fr-XA)"])
    assert.doesNotMatch(markup, /\bfi-|\bfi\b/)
    // the query string survives the switch (a join link's code)
    assert.deepEqual(entries(markup).map((match) => /href="([^"]+)"/.exec(match[0])?.[1]), ["/en/consent?code=ABC123", "/de/consent?code=ABC123", "/fr/consent?code=ABC123", "/es/consent?code=ABC123", "/pt-BR/consent?code=ABC123", "/it/consent?code=ABC123", "/pl/consent?code=ABC123", "/tr/consent?code=ABC123", "/ja/consent?code=ABC123", "/hu/consent?code=ABC123", "/fr-XA/consent?code=ABC123"])
    // every entry's name in its own language; the link itself and the Preview
    // tag keep the page language (a screen reader reads "Preview" in it)
    assert.deepEqual(entries(markup).map((match) => /<span class="min-w-0 flex-1" lang="([^"]+)">/.exec(match[1])?.[1]), ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu", "fr-XA"])
    for (const match of entries(markup)) {
        assert.doesNotMatch(/^<a\b[^>]*>/.exec(match[0])?.[0] ?? "", /\blang=/)
        assert.equal((match[1].match(/\blang=/g) ?? []).length, 1)
    }
})

test("menu: the current locale is marked, preview and pseudo locales carry the Preview tag (a live one, verified or not, none)", () => {
    const markup = render("fr", LocaleSwitcher)
    const found = entries(markup)
    assert.deepEqual(found.map((match) => /aria-current="true"/.test(match[0])), [false, false, true, false, false, false, false, false, false, false, false])
    assert.deepEqual(found.map((match) => match[1].includes(">Preview</span>")), [false, false, false, false, false, false, false, false, false, false, true])
    // the check mark only on the current entry
    assert.deepEqual(found.map((match) => match[1].includes("lucide-check")), [false, false, true, false, false, false, false, false, false, false, false])
})

test("menu: the trigger shows the code on phones and the name from sm, and names itself for screen readers", () => {
    const markup = render("de", LocaleSwitcher)
    const button = /<button\b[^>]*>(.*?)<\/button>/.exec(markup)?.[1] ?? ""
    assert.match(button, /<span class="sr-only">Sprache <\/span>/)
    assert.match(button, /<span class="sm:hidden" lang="de">de<\/span>/)
    assert.match(button, /<span class="hidden whitespace-nowrap sm:inline" lang="de">Deutsch<\/span>/)
    assert.match(markup, /title="Sprache wählen"/)
})

test("menu: a list longer than the screen scrolls by itself (the header is sticky)", () => {
    const nav = /<nav\b[^>]*class="([^"]*)"/.exec(render("fr", LocaleSwitcher))?.[1].split(" ") ?? []
    for (const name of ["max-h-[calc(100dvh-10rem)]", "overflow-y-auto", "overscroll-contain"]) assert.ok(nav.includes(name), name)
})

test("menu: the trigger is at least 40 px high and 44 px on touch screens", () => {
    assert.match(LOCALE_MENU_TRIGGER_CLASS, /(^| )h-10( |$)/)
    assert.match(LOCALE_MENU_TRIGGER_CLASS, /\[@media\(pointer:coarse\)\]:h-11/)
    const markup = render("en", LocaleSwitcher)
    for (const match of entries(markup)) assert.match(match[0], /min-h-11/)
})

test("fallback: with three or more locales it takes the trigger's footprint, not two or seven pills", () => {
    const fallback = render("es", LocaleSwitcherFallback)
    assert.ok(fallback.startsWith(`<span aria-hidden="true" class="${LOCALE_MENU_TRIGGER_CLASS}">`), fallback)
    assert.match(fallback, /<span class="sm:hidden">es<\/span><span class="hidden whitespace-nowrap sm:inline">Español<\/span>/)
    assert.doesNotMatch(fallback, /\bfi-|<a\b|<button\b/)
    // the menu's button carries the same size classes
    const markup = render("es", LocaleSwitcher)
    assert.ok(markup.includes(`class="${LOCALE_MENU_TRIGGER_CLASS} `), "button class starts with the shared trigger class")
})
