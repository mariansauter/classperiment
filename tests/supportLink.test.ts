import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { PAGE_MODULES } from "../src/content"
import { splitEmphasis } from "../src/content/support/emphasis"
import { PAYPAL_URL, SUPPORT_CONTACT_EMAIL, SUPPORT_PAGE_PATH, SUPPORT_URL } from "../src/lib/supportLink"
import { BASE_LOCALES } from "./helpers/messages"

// v0.19.6 added a footer link straight to the Ko-fi page; v0.19.7 puts a
// /support page in between: the footer links there, and the page holds the
// outgoing links (Ko-fi, PayPal once set). Support is voluntary, not a
// donation in the tax sense, so the texts must never call it one.
// v0.27 redesign: the support card first, the texts split into rows
// and cards, the contact address in a constant, one client component (the
// copy button), no analytics event on the page.

const LOCALES = BASE_LOCALES

type Messages = Record<string, unknown>

function readMessages(locale: (typeof LOCALES)[number]): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function message(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    assert.equal(typeof value, "string", `missing message ${key}`)
    assert.ok((value as string).trim().length > 0, `empty message ${key}`)
    return value as string
}

function read(rel: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8")
}

const NO_DONATION_WORDING = /spende|donat|steuer\b|steuerlich|\btax\b|absetz|deduct/i

test("support link: one https URL to the Ko-fi page, PayPal optional", () => {
    const url = new URL(SUPPORT_URL)
    assert.equal(url.protocol, "https:")
    assert.equal(url.hostname, "ko-fi.com")
    assert.match(url.pathname, /^\/[a-z0-9]+$/, "the page itself, no query or sub-page")
    assert.equal(url.search, "")
    assert.equal(url.hash, "")
    assert.equal(SUPPORT_PAGE_PATH, "support")
    if (PAYPAL_URL !== null) {
        const paypal = new URL(PAYPAL_URL)
        assert.equal(paypal.protocol, "https:")
        assert.match(paypal.hostname, /(^|\.)paypal\.(com|me)$/)
    }
})

test("support link: the footer links to the /support page of the same locale, not to an external site", () => {
    const layout = read("src/app/[locale]/layout.tsx")
    assert.match(layout, /import \{ SUPPORT_PAGE_PATH \} from "@\/lib\/supportLink"/)
    const anchor = layout.match(/<a\s+href=\{`\/\$\{locale\}\/\$\{SUPPORT_PAGE_PATH\}`\}[\s\S]*?<\/a>/)
    assert.ok(anchor, "footer anchor with href={`/${locale}/${SUPPORT_PAGE_PATH}`}")
    assert.doesNotMatch(anchor[0], /target="_blank"/)
    assert.match(anchor[0], /\{t\("footerSupportLink"\)\}/)
    assert.doesNotMatch(layout, /SUPPORT_URL|PAYPAL_URL|ko-fi\.com|paypal/i)
})

test("support page: route and screen exist, the Ko-fi button uses the constant, PayPal only when set", () => {
    const route = read("src/app/[locale]/support/page.tsx")
    assert.match(route, /import SupportPage from "\.\.\/\.\.\/_screens\/support-page"/)
    // the title lives in the hand keys meta.pages.support since v0.22.0 (Batch 7, module E)
    assert.match(route, /getTranslations\(\{ locale, namespace: "meta\.pages\.support" \}\)/)
    assert.equal(message(readMessages("de"), "meta.pages.support.title"), "Projekt unterstützen")
    assert.equal(message(readMessages("en"), "meta.pages.support.title"), "Support the project")
    const screen = read("src/app/_screens/support-page.tsx")
    assert.match(screen, /import \{ PAYPAL_URL, SUPPORT_CONTACT_EMAIL, SUPPORT_URL \} from "@\/lib\/supportLink"/)
    const kofi = screen.match(/<a\s+href=\{SUPPORT_URL\}[\s\S]*?<\/a>/)
    assert.ok(kofi, "Ko-fi anchor with href={SUPPORT_URL}")
    assert.match(kofi[0], /target="_blank"/)
    assert.match(kofi[0], /rel="noopener noreferrer"/)
    assert.match(kofi[0], /data-support-link="kofi"/)
    const paypal = screen.match(/\{PAYPAL_URL && \(\s*<a\s+href=\{PAYPAL_URL\}[\s\S]*?<\/a>\s*\)\}/)
    assert.ok(paypal, "PayPal anchor rendered only when PAYPAL_URL is set")
    assert.match(paypal[0], /target="_blank"/)
    assert.match(paypal[0], /rel="noopener noreferrer"/)
    assert.match(paypal[0], /data-support-link="paypal"/)
    // both buttons point at the new-tab note
    for (const anchor of [kofi[0], paypal[0]]) assert.match(anchor, /aria-describedby="support-new-tab-note"/)
    assert.match(screen, /<p id="support-new-tab-note"/)
    // the addresses are written out nowhere but in the constants' file
    assert.doesNotMatch(screen, /ko-fi\.com|paypal\.(com|me)/)
    assert.doesNotMatch(screen, /[\w.+-]+@[\w-]+\.[\w.-]+/, "the contact address comes from SUPPORT_CONTACT_EMAIL")
    assert.match(screen, /href=\{`mailto:\$\{SUPPORT_CONTACT_EMAIL\}`\}/)
})

test("support page: the contact address is a constant, not a text of any language", () => {
    assert.match(SUPPORT_CONTACT_EMAIL, /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/)
    for (const [code, entry] of Object.entries(PAGE_MODULES.support)) {
        assert.doesNotMatch(JSON.stringify(entry.content), /@/, `${code}: no address in the texts`)
    }
})

test("support page: server-rendered, the copy button is the only client component, no analytics event", () => {
    const screen = read("src/app/_screens/support-page.tsx")
    assert.doesNotMatch(screen, /^["']use client["']/m)
    assert.doesNotMatch(screen, /@\/lib\/analytics|\btrack\(|data-umami/)
    const copy = read("src/components/content/CopyLinkButton.tsx")
    assert.match(copy, /^"use client"\r?$/m)
    assert.doesNotMatch(copy, /@\/lib\/analytics|\btrack\(|data-umami|fetch\(/)
    for (const file of ["src/components/brand/KofiLogo.tsx", "src/components/brand/PayPalLogo.tsx"]) {
        const logo = read(file)
        assert.doesNotMatch(logo, /^["']use client["']/m, file)
        assert.match(logo, /aria-hidden="true"/, `${file}: decorative`)
        assert.match(logo, /INTERIM ARTWORK/, `${file}: marked for replacement by the official file`)
    }
    // the copy button copies the lecturers' page of the page's language, on
    // the origin of the canonical addresses (one constant, src/lib/seo.ts)
    assert.match(screen, /import \{ absoluteUrl, localizedPath \} from "@\/lib\/seo"/)
    assert.match(screen, /absoluteUrl\(localizedPath\("\/teach", locale\)\)/)
    assert.doesNotMatch(screen, /classperiment\.com/)
    assert.match(screen, /<CopyLinkButton url=\{teachUrl\}/)
    // the wish list stays on the site, in the page's language
    assert.match(screen, /href=\{`\/\$\{locale\}\/requests`\}/)
})

test("support page: every language's emphasis is part of one of its paragraphs; a missing one leaves the paragraph plain", () => {
    for (const [code, entry] of Object.entries(PAGE_MODULES.support)) {
        const { paragraphs, emphasis } = entry.content.why
        assert.ok(emphasis.trim().length > 0, `${code}: an emphasis`)
        const hits = paragraphs.filter((paragraph) => splitEmphasis(paragraph, emphasis) !== null)
        assert.equal(hits.length, 1, `${code}: "${emphasis}" occurs in exactly one paragraph`)
        const parts = splitEmphasis(hits[0], emphasis)
        assert.ok(parts)
        assert.equal(parts.before + parts.emphasis + parts.after, hits[0], `${code}: the split keeps the paragraph`)
    }
    assert.equal(splitEmphasis("A plain paragraph.", "not in it"), null)
    assert.equal(splitEmphasis("A plain paragraph.", ""), null)
    assert.deepEqual(splitEmphasis("one two three", "two"), { before: "one ", emphasis: "two", after: " three" })
})

test("support page: every language has the same shape (four rows, three cards) and no empty text", () => {
    const english = PAGE_MODULES.support.en.content
    const shape = (node: unknown): unknown => (typeof node === "string" ? "s" : Array.isArray(node) ? node.map(shape) : Object.fromEntries(Object.entries(node as object).map(([key, value]) => [key, shape(value)])))
    const leaves = (node: unknown): string[] => (typeof node === "string" ? [node] : Array.isArray(node) ? node.flatMap(leaves) : Object.values(node as object).flatMap(leaves))
    for (const [code, entry] of Object.entries(PAGE_MODULES.support)) {
        assert.deepEqual(shape(entry.content), shape(english), `${code}: the shape of the English texts`)
        for (const text of leaves(entry.content)) assert.ok(text.trim().length > 0 && text === text.trim(), `${code}: "${text}"`)
    }
})

test("support page: free for lecturers and students in both languages, voluntary wording, no donation or tax words", () => {
    // the page's texts, in their own modules since v0.22.0
    const screen = read("src/content/support/en.ts") + read("src/content/support/de.ts")
    assert.match(screen, /free for lecturers and students/)
    assert.match(screen, /für Lehrende und Studierende kostenlos/)
    assert.match(screen, /voluntar/i)
    assert.match(screen, /freiwillig/i)
    assert.match(screen, /Support via Ko-fi/)
    assert.match(screen, /Über Ko-fi unterstützen/)
    // v0.27: the keys of the redesigned page too (list rows are lines of their own)
    const texts = screen
        .split("\n")
        .filter((line) => /^\s*(title|subtitle|howTitle|howIntro|kofiLabel|paypalLabel|newTabNote|privacyLead|privacyNote|externalNote|emphasis|intro|closing|text|action|done|failed):|^\s*"/.test(line))
        .join("\n")
    assert.ok(texts.length > 1000, "the page texts were found")
    // every text of both languages is on one of the collected lines
    const leaves = (node: unknown): string[] => (typeof node === "string" ? [node] : Array.isArray(node) ? node.flatMap(leaves) : Object.values(node as object).flatMap(leaves))
    for (const code of ["en", "de"] as const) {
        for (const text of leaves(PAGE_MODULES.support[code].content)) assert.ok(texts.includes(JSON.stringify(text)), `${code}: "${text}" is checked`)
    }
    assert.doesNotMatch(texts, NO_DONATION_WORDING)
})

// The words a further language has for a donation and for tax. The French
// page said "don" until the review of 2026-11-11.
const TRANSLATED_DONATION_WORDING = /\bdons?\b|donateur|donaci[oó]n|donativo|donaz|doaç|\bdoar\b|\bimpôts?\b|fiscal|impuesto|imposto|déduc|deduc|desgrav/i

test("support page in every further language: no word for a donation or for tax, in the page texts and in the page description", () => {
    const dir = path.resolve(process.cwd(), "src", "content", "support")
    const translated = fs.readdirSync(dir).filter((name) => /^[a-z]{2}(-[A-Z]{2})?\.ts$/.test(name) && name !== "en.ts" && name !== "de.ts")
    assert.ok(translated.includes("fr.ts") && translated.includes("es.ts"), "the French and the Spanish page texts exist")
    for (const name of translated) {
        const code = name.replace(/\.ts$/, "")
        const text = fs.readFileSync(path.join(dir, name), "utf8")
        assert.doesNotMatch(text, NO_DONATION_WORDING, `${code}: page texts`)
        assert.doesNotMatch(text, TRANSLATED_DONATION_WORDING, `${code}: page texts`)
        const messages = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${code}.json`), "utf8").replace(/^﻿/, "")) as Messages
        for (const key of ["meta.pages.support.title", "meta.pages.support.description", "common.footerSupportLink"]) {
            const value = message(messages, key)
            assert.doesNotMatch(value, NO_DONATION_WORDING, `${code}: ${key}`)
            assert.doesNotMatch(value, TRANSLATED_DONATION_WORDING, `${code}: ${key}`)
        }
    }
})

test("support link: the footer text in both languages, voluntary wording", () => {
    for (const locale of LOCALES) {
        const text = message(readMessages(locale), "common.footerSupportLink")
        assert.ok(text.length <= 24, `${locale}: short enough for the footer row (${text.length})`)
        assert.doesNotMatch(text, NO_DONATION_WORDING, `${locale}: no donation or tax wording`)
    }
    assert.equal(message(readMessages("en"), "common.footerSupportLink"), "Support the project")
    assert.equal(message(readMessages("de"), "common.footerSupportLink"), "Projekt unterstützen")
})
