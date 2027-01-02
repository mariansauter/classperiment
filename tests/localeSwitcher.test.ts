import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

// v0.22.0 (Batch 7, S0): the locale switcher reads its labels and flags from
// the locale registry, but with two routed locales (en and de, the production
// configuration until v0.23) its markup must stay byte-identical to v0.21.3.
// The fixture tests/fixtures/localeSwitcher.before.html was rendered from the
// v0.21.3 components with this file's loader before the registry existed.
// v0.23: production routes six live locales (v1.3.0: ten) and shows the menu (last test
// below; the menu itself is pinned in tests/localeSwitcherMenu.test.ts), so
// the pill test stubs the routing with en and de.
//
// The test compiler has no JSX setting and no path aliases, so the two .tsx
// files are transpiled here (as tests/choiceSettings.test.ts does). next-intl's
// hooks, next/navigation and the locale-aware Link are replaced by small stubs
// with fixed values: the test pins the component's own markup, not next-intl's.

const srcRoot = path.resolve(process.cwd(), "src")
const FIXTURE = path.resolve(process.cwd(), "tests", "fixtures", "localeSwitcher.before.html")

const SWITCH_TO: Record<string, string> = {
    en: "Switch language to {locale}",
    de: "Sprache auf {locale} wechseln"
}

let activeLocale = "en"

const stubs: Record<string, unknown> = {
    "next-intl": {
        useLocale: () => activeLocale,
        useTranslations: (namespace: string) => (key: string, values?: Record<string, string>) => {
            // the menu (ten routed locales, the production configuration since v1.3.0)
            if (namespace === "common.localeSwitcher") return ({ button: "Language", label: "Choose a language", preview: "Preview" } as Record<string, string>)[key]
            assert.equal(`${namespace}.${key}`, "common.locale.switchTo")
            return SWITCH_TO[activeLocale].replace("{locale}", values?.locale ?? "")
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

// the switcher components, loaded afresh each time (routedLocales: a stubbed
// routing with these locales; without it the real one of this build)
const BRAND_DIR = path.join(srcRoot, "components", "brand")
function clearBrandModules(): void {
    for (const key of Object.keys(require.cache)) if (key.startsWith(BRAND_DIR)) delete require.cache[key]
}

function loadComponent<T>(relativePath: string, exportName: string, routedLocales?: string[]): T {
    const loader = Module as unknown as Loader
    const originalLoad = loader._load
    const originalResolve = loader._resolveFilename
    const activeStubs: Record<string, unknown> = routedLocales ? { ...stubs, "@/lib/i18nRouting": { routing: { locales: routedLocales, defaultLocale: "en" } } } : stubs
    const transpile = (module: { _compile(code: string, filename: string): void }, filename: string) => {
        const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
            compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
        }).outputText
        module._compile(output, filename)
    }
    loader._load = function (request: string, parent: unknown, isMain: boolean) {
        if (Object.prototype.hasOwnProperty.call(activeStubs, request)) return activeStubs[request]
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
    clearBrandModules()
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        return (require(path.join(srcRoot, relativePath)) as Record<string, T>)[exportName]
    } finally {
        clearBrandModules()
        loader._load = originalLoad
        loader._resolveFilename = originalResolve
        if (!hadTs) delete loader._extensions[".ts"]
        if (!hadTsx) delete loader._extensions[".tsx"]
    }
}

function renderSwitchers(): string {
    const LocaleSwitcher = loadComponent<() => React.ReactElement>(path.join("components", "brand", "LocaleSwitcher.tsx"), "LocaleSwitcher", ["en", "de"])
    const LocaleSwitcherFallback = loadComponent<() => React.ReactElement>(path.join("components", "brand", "LocaleSwitcherFallback.tsx"), "LocaleSwitcherFallback", ["en", "de"])
    const parts: string[] = []
    for (const locale of ["en", "de"]) {
        activeLocale = locale
        parts.push(`<!-- LocaleSwitcher, active ${locale} -->`, renderToStaticMarkup(React.createElement(LocaleSwitcher)))
    }
    parts.push("<!-- LocaleSwitcherFallback -->", renderToStaticMarkup(React.createElement(LocaleSwitcherFallback)))
    return `${parts.join("\n")}\n`
}

test("the switcher and its fallback render exactly the v0.21.3 markup with two routed locales (en, de)", () => {
    const expected = fs.readFileSync(FIXTURE, "utf8").replace(/\r\n/g, "\n")
    assert.equal(renderSwitchers(), expected)
})

test("the fixture shows two pills with today's labels and flags", () => {
    const expected = fs.readFileSync(FIXTURE, "utf8")
    assert.equal((expected.match(/fi-gb/g) ?? []).length, 3)
    assert.equal((expected.match(/fi-de/g) ?? []).length, 3)
    assert.match(expected, /aria-label="Switch language to Deutsch"/)
    assert.match(expected, /aria-label="Sprache auf English wechseln"/)
})

test("the production configuration (v1.3.0: ten live locales, no preview variable) shows the menu: ten entries, no flags, no Preview tag", () => {
    const LocaleSwitcher = loadComponent<() => React.ReactElement>(path.join("components", "brand", "LocaleSwitcher.tsx"), "LocaleSwitcher")
    const LocaleSwitcherFallback = loadComponent<() => React.ReactElement>(path.join("components", "brand", "LocaleSwitcherFallback.tsx"), "LocaleSwitcherFallback")
    for (const locale of ["en", "de", "fr"]) {
        activeLocale = locale
        const markup = renderToStaticMarkup(React.createElement(LocaleSwitcher))
        assert.match(markup, /^<div class="relative"><button type="button" aria-expanded="false"/, locale)
        const entries = Array.from(markup.matchAll(/<a\b[^>]*data-locale-entry=""[^>]*>(.*?)<\/a>/g))
        assert.deepEqual(entries.map((match) => /href="([^"]+)"/.exec(match[0])?.[1]), ["en", "de", "fr", "es", "pt-BR", "it", "pl", "tr", "ja", "hu"].map((code) => `/${code}/consent?code=ABC123`), locale)
        assert.deepEqual(entries.map((match) => match[1].replace(/<[^>]+>/g, "")), ["English", "Deutsch", "Français", "Español", "Português (Brasil)", "Italiano", "Polski", "Türkçe", "日本語", "Magyar"], locale)
        assert.doesNotMatch(markup, /\bfi-|>Preview<\/span>/, locale)
        assert.equal(entries.filter((match) => /aria-current="true"/.test(match[0])).length, 1, locale)
    }
    activeLocale = "de"
    const fallback = renderToStaticMarkup(React.createElement(LocaleSwitcherFallback))
    assert.match(fallback, /^<span aria-hidden="true" class="inline-flex h-10 /)
    assert.doesNotMatch(fallback, /\bfi-/)
})
