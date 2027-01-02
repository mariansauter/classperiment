import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { PAGE_MODULES } from "../src/content"
import { splitEmphasis } from "../src/content/support/emphasis"
import { PAYPAL_URL, SUPPORT_CONTACT_EMAIL, SUPPORT_PAGE_PATH, SUPPORT_SIGNATURE, SUPPORT_URL } from "../src/lib/supportLink"
import { BASE_LOCALES } from "./helpers/messages"

// v0.19.6 added a footer link straight to the Ko-fi page; v0.19.7 puts a
// /support page in between: the footer links there, and the page holds the
// outgoing links (Ko-fi, PayPal once set). Support is voluntary, not a
// donation in the tax sense, so the texts must never call it one.
// v0.27 redesign: the support card first, the texts split into rows
// and cards, the contact address in a constant, one client component (the
// copy button), no analytics event on the page.
// v1.0.1: the funding ended with 2026 and the operator pays the running
// costs privately, so the page names them (at least 45 euros a month, v1.0.2) in the
// first person with his name under it, and three more places lead to the
// page: the header menu, the note above the Create page and the support
// card on the dashboard of an ended session (tests/supportCard.test.ts).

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
    assert.match(screen, /import \{ PAYPAL_URL, SUPPORT_CONTACT_EMAIL, SUPPORT_SIGNATURE, SUPPORT_URL \} from "@\/lib\/supportLink"/)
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

test("support page: the running costs in the first person, the owner's paragraph word for word, with his name under it", () => {
    assert.equal(SUPPORT_SIGNATURE, "Marian Sauter")
    const screen = read("src/app/_screens/support-page.tsx")
    const introAt = screen.indexOf("{content.what.intro}")
    const signatures = screen.match(/<p[^>]*data-support-signature=""[^>]*>\{SUPPORT_SIGNATURE\}<\/p>/g)
    assert.equal(signatures?.length, 1)
    const signatureAt = screen.indexOf(signatures[0])
    assert.ok(introAt > 0 && signatureAt > introAt && signatureAt < screen.indexOf("{content.what.items.map"), "the name follows the paragraph, before the rows")
    assert.doesNotMatch(screen, /Marian|Sauter/, "the name comes from the constant")
    const en = PAGE_MODULES.support.en.content.what
    const de = PAGE_MODULES.support.de.content.what
    // the owner's paragraph of 2026-12-23 (German approved, English its counterpart); the closing sentence is v1.0.0's.
    // v1.0.2: "at least 45 euros" ("mindestens"), since the share of the AI tool is not settled yet
    assert.equal(de.intro, "Betrieb und Pflege kosten mich mindestens 45 € im Monat, also 540 € im Jahr. Etwa 20 € davon sind Server und Domain. Etwa 25 € kostet das KI-Werkzeug, mit dem ich Fehler behebe, die knapp 90 Aufgaben auf neuen Browsern und Handys prüfe und gewünschte Experimente baue. Die Förderung ist Ende 2026 ausgelaufen, seitdem zahle ich das privat. Wenn 9 Lehrende 5 € im Monat beitragen, ist es gedeckt.")
    assert.equal(en.intro, "Running and maintaining Classperiment costs me at least €45 a month, or €540 a year. About €20 of that is the server and the domain. About €25 is the AI tool I use to fix bugs, check the almost 90 tasks on new browsers and phones, and build the experiments people ask for. The funding ended in 2026, and I have paid for this privately since then. If 9 lecturers contribute €5 a month, it is covered.")
    assert.equal(de.closing, "Ein freiwilliger Beitrag hilft, diese Kosten zu tragen.")
    assert.equal(en.closing, "A voluntary contribution helps to carry those costs.")
    // every language names the same amounts, in the same order: per month, per year, server and domain, the AI
    // tool, the number of tasks, the year the funding ended, how many contributions of how much cover the month
    for (const [code, entry] of Object.entries(PAGE_MODULES.support)) {
        const { intro } = entry.content.what
        assert.deepEqual(intro.match(/\d+/g), ["45", "540", "20", "25", "90", "2026", "9", "5"], `${code}: the numbers of the paragraph`)
        assert.doesNotMatch(intro, /\d €|€ \d/, `${code}: a no-break space between the number and the euro sign`)
        assert.match(intro, /(mindestens|at least|au moins|al menos|almeno|pelo menos|τουλάχιστον|co najmniej|przynajmniej|en az|(?:legalább|minimum)(?: havi| havonta)?) (45\u00a0€|€45|€\u00a045)|(?:legalább|minimum)(?: havi| havonta)? 45[\u00a0 ]euró|(至少|不低于|少なくとも|最低でも|最低)[^\d€]{0,12}(45[\u00a0 ]?(€|欧元|ユーロ)|€\u00a0?45)|45[\u00a0 ]?(€|欧元|ユーロ)以上|((?:ما )?لا [يت]قل عن|حداقل|دست\u200c?کم|לפחות)[^\d€]{0,16}(45[\u00a0 ]?(€|يورو|یورو|אירו)|€\u00a0?45)|(45[\u00a0 ]?(€|يورو|یورو|אירו)|€\u00a0?45)[^\d€.]{0,20}(على الأقل|לפחות)/, `${code}: the month's amount is a lower bound`)
        const [month, year, server, tool, , , people, each] = (intro.match(/\d+/g) ?? []).map(Number)
        assert.equal(server + tool, month, `${code}: the two parts add up to the month`)
        assert.equal(month * 12, year, `${code}: twelve months`)
        assert.equal(people * each, month, `${code}: the contributions cover the month`)
    }
})

test("support link: the header menu has the entry, last of its links, with the footer link's words", () => {
    const menu = read("src/components/brand/HeaderMenu.tsx")
    assert.match(menu, /\{ href: "\/rankings", label: t\("footerRankingsLink"\), icon: Trophy \},\s*(\/\/[^\n]*\s*)?\{ href: "\/support", label: t\("footerSupportLink"\), icon: Heart \}\s*\]/)
    assert.doesNotMatch(menu, /SUPPORT_URL|PAYPAL_URL|ko-fi\.com|paypal/i)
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
const TRANSLATED_DONATION_WORDING = /(?<![a-z\u00e0-\u017e])dons?(?![a-z\u00e0-\u017e])|donateur|donaci[oó]n|donativo|donaz|doaç|\bdoar\b|\bimpôts?\b|fiscal|impuesto|imposto|déduc|deduc|desgrav|δωρεά(?!ν)|δωρεές|δωρεών|δωρίζ|δωρητ|χορηγ|φορολογ|φόρο|φόρω|εκπίπτ|darowizn|darczy|(?<![a-z\u00e0-\u017e])dat(?:ek|k[iou\u00f3])|podat(?:ek|k)|odlicze|bağ[ıI]ş|(?<![a-z\u00e0-\u017e])h[i\u0130]be(?!r)|verg[i\u0130]|捐|税|寄付|寄附|寄贈|募金|献金|控除|تبرع|تبرّع|زكاة|ضريب|ضرائب|خصم ضريبي|(?<![\u0620-\u06d3])(?:[وبلف]?(?:ال)?)(?:هبة|صدقة|صدقات)(?![\u0620-\u06d3])|(?<![\u0620-\u06d3])(?:اهدا|اهدای|اهداء|هبه|نذری|صدقه)(?![\u0620-\u06d3])|اعانه|خیریه|دونیت|مالیات|(?<![\u05d0-\u05ea])[והבלכמש]{0,3}(?:תרומה|תרומות|תרומת|תרום|תרמו|נדבה|נדבות|צדקה|מסים|מיסים|מס הכנסה|זיכוי ממס|פטור ממס)(?![\u05d0-\u05ea])|adomány|adakoz|(?<![a-z\u00e0-\u017e])adó(?!d)/i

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
