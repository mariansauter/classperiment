import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { GLOBAL_ERROR_TEXTS, globalErrorLocale } from "../src/lib/globalErrorTexts"

// v0.26 (LANG-9): localised not-found and error pages instead of Next's
// English defaults, in all ten languages

type Tree = { [key: string]: string | Tree }
const LOCALES = ["en", "de", "fr", "es", "it", "pt-BR", "pl", "ja", "tr", "hu"] as const
const KEYS = ["notFoundTitle", "notFoundText", "errorTitle", "errorText", "retry", "home"]
const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/^﻿/, "")
const errorPages = (locale: string) => ((JSON.parse(read(`messages/${locale}.json`)) as Tree).common as Tree).errorPages as Record<string, string>

test("error pages: the texts exist in all ten languages, plain in English and German, machine drafts in the eight further ones", () => {
    for (const locale of LOCALES) {
        const texts = errorPages(locale)
        assert.deepEqual(Object.keys(texts), KEYS, locale)
        for (const key of KEYS) assert.ok(typeof texts[key] === "string" && texts[key].trim() !== "", `${locale}: ${key}`)
    }
    for (const locale of ["en", "de"]) {
        for (const key of KEYS) assert.doesNotMatch(errorPages(locale)[key], /—|–| - /, `${locale}: ${key}`)
    }
    for (const locale of ["fr", "es", "it", "pt-BR", "pl", "ja", "tr", "hu"]) {
        const status = JSON.parse(read(`scripts/i18n/status/${locale}.status.json`)) as Record<string, string>
        for (const key of KEYS) assert.equal(status[`common.errorPages.${key}`], "machine-draft", `${locale}: ${key}`)
    }
})

test("error pages: the last-resort page (no messages) carries exactly the messages' texts", () => {
    assert.deepEqual(Object.keys(GLOBAL_ERROR_TEXTS), [...LOCALES])
    for (const locale of LOCALES) {
        const texts = errorPages(locale)
        assert.deepEqual(GLOBAL_ERROR_TEXTS[locale], { title: texts.errorTitle, text: texts.errorText, retry: texts.retry, home: texts.home }, locale)
    }
})

test("error pages: the last-resort page takes the address's language, else the browser's, else English", () => {
    assert.equal(globalErrorLocale("/fr/try/flanker", "de-DE"), "fr")
    assert.equal(globalErrorLocale("/pt-BR/teach", "en"), "pt-BR")
    // an unknown segment: the browser decides (exact tag, then base language)
    assert.equal(globalErrorLocale("/pt-br", "pt-BR"), "pt-BR")
    assert.equal(globalErrorLocale("/xyz", "de-AT"), "de")
    assert.equal(globalErrorLocale("/xyz", "pt-PT"), "pt-BR")
    assert.equal(globalErrorLocale("/pl/try/flanker", "de-DE"), "pl")
    assert.equal(globalErrorLocale("/xyz", "ja-JP"), "ja")
    // a language the site does not have: English
    assert.equal(globalErrorLocale("/", "el"), "en")
    assert.equal(globalErrorLocale("/", "tr-TR"), "tr")
    assert.equal(globalErrorLocale("/", "hu-HU"), "hu")
    assert.equal(globalErrorLocale("", undefined), "en")
})

test("error pages: the routes exist and use the messages", () => {
    const localeNotFound = read("src/app/[locale]/not-found.tsx")
    assert.match(localeNotFound, /useTranslations\("common\.errorPages"\)/)
    assert.match(localeNotFound, /t\("notFoundTitle"\)/)
    const localeError = read("src/app/[locale]/error.tsx")
    assert.match(localeError, /^"use client"/)
    assert.match(localeError, /t\("errorTitle"\)/)
    assert.match(localeError, /reset\(\)/)
    // no catch-all under [locale]: it would match /api/ws (tests/wsRouteClear.test.ts),
    // so an unknown path under a language (/fr/xyz) reaches the root not-found
    assert.equal(fs.existsSync(path.resolve(process.cwd(), "src/app/[locale]/[...rest]")), false)
    const rootNotFound = read("src/app/not-found.tsx")
    assert.match(rootNotFound, /getTranslations\(\{ locale, namespace: "common\.errorPages" \}\)/)
    const globalError = read("src/app/global-error.tsx")
    assert.match(globalError, /^"use client"/)
    assert.match(globalError, /<html lang=\{locale\}>/)
})
