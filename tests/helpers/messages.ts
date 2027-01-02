import fs from "node:fs"
import path from "node:path"

import { mergeLocaleMessages, type MessageTree } from "../../src/lib/i18nMessages"
import { BASE_LOCALES as REGISTRY_BASE_LOCALES, LIVE_LOCALES as REGISTRY_LIVE_LOCALES, LOCALE_REGISTRY, type AppLocale, type BaseLocale, type LiveLocale, type LocaleInfo, type LocaleStatus } from "../../src/lib/locale/registry"
import { runtimeCopyLocaleFor } from "../../src/lib/tasks/runtimeCopy/index"

// v0.22.0 (Batch 7, module C): one place for the tests that read message
// files. Outside the *.test.ts glob on purpose (like
// presenterRegressionFixtures.ts); relative imports only, because the test
// runner compiles without path aliases.
//
// - readMessages(locale): the file as committed (throws when it does not exist)
// - loadMerged(locale): the file merged over English, as the app loads it
//   (a locale without a file gets English throughout); typed loosely like
//   JSON.parse, for the tests that walk into it by property
// - BASE_LOCALES: en and de, the languages every text is written in first
//   (content rules: complete files, inline texts)
// - LIVE_LOCALES: the locales a production build routes (v1.3.0: en, de, fr,
//   es, pt-BR, it, pl, tr, ja, hu), for routing and search-engine rules
// - ALL_LOCALES: every registered locale, preview and pseudo included (key
//   existence, through loadMerged)
// - RUNTIME_COPY_LOCALES: every registered locale with its own runtime
//   dictionary (src/lib/tasks/runtimeCopy/<locale>/), then English, for the
//   tests that check the runtime copy never changes task material (today
//   ["de", "en"], as the lists these tests had)
// - localesWithMessages(): the registered locales that have a file
// - withTestLocale(code, status, run): the test-only locale (zz) in the
//   registry for the duration of run, removed afterwards

export const BASE_LOCALES: readonly BaseLocale[] = REGISTRY_BASE_LOCALES
export const LIVE_LOCALES: readonly LiveLocale[] = REGISTRY_LIVE_LOCALES
export const ALL_LOCALES: readonly AppLocale[] = Object.keys(LOCALE_REGISTRY) as AppLocale[]
export const RUNTIME_COPY_LOCALES: readonly string[] = [...ALL_LOCALES.filter((locale) => locale !== "en" && runtimeCopyLocaleFor(locale) === locale), "en"]

export const MESSAGES_DIR = path.resolve(process.cwd(), "messages")

export function messagesFile(locale: string): string {
    return path.join(MESSAGES_DIR, `${locale}.json`)
}

export function hasMessagesFile(locale: string): boolean {
    return fs.existsSync(messagesFile(locale))
}

export function readMessagesText(locale: string): string {
    return fs.readFileSync(messagesFile(locale), "utf8")
}

export function readMessages(locale: string): MessageTree {
    return JSON.parse(readMessagesText(locale).replace(/^﻿/, "")) as MessageTree
}

const english = (): MessageTree => readMessages("en")
let englishCache: MessageTree | null = null

export type LooseMessages = any

export function loadMerged(locale: string): LooseMessages {
    englishCache ??= english()
    if (locale === "en") return englishCache
    return mergeLocaleMessages(locale, hasMessagesFile(locale) ? readMessages(locale) : null, englishCache)
}

export function localesWithMessages(): AppLocale[] {
    return ALL_LOCALES.filter((locale) => hasMessagesFile(locale))
}

// every leaf as "a.b.c" -> text, in file order
export function flattenMessages(tree: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
    if (tree === null || typeof tree !== "object" || Array.isArray(tree)) return out
    for (const [key, value] of Object.entries(tree as Record<string, unknown>)) {
        const keyPath = prefix ? `${prefix}.${key}` : key
        if (typeof value === "string") out[keyPath] = value
        else flattenMessages(value, keyPath, out)
    }
    return out
}

// one leaf by its dotted path, or undefined
export function messageAt(tree: unknown, keyPath: string): string | undefined {
    let node: unknown = tree
    for (const segment of keyPath.split(".")) {
        if (node === null || typeof node !== "object" || !Object.prototype.hasOwnProperty.call(node, segment)) return undefined
        node = (node as Record<string, unknown>)[segment]
    }
    return typeof node === "string" ? node : undefined
}

// The test-only locale without data (conventions: "zz"), registered for the
// duration of `run` with English's values, then removed again.
export function withTestLocale<T>(code: string, status: LocaleStatus, run: () => T): T {
    const registry = LOCALE_REGISTRY as unknown as Record<string, LocaleInfo>
    if (Object.prototype.hasOwnProperty.call(registry, code)) throw new Error(`${code} is a registered locale`)
    registry[code] = { ...registry.en, code, bcp47: code, nativeName: code, flag: null, status }
    try {
        return run()
    } finally {
        delete registry[code]
    }
}
