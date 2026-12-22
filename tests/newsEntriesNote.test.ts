import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { NEWS_ENTRIES } from "../src/lib/news"

// v0.23 (Batch 8, W2 module T3): the news entries (release notes) stay
// English in a preview language. The page marks each English entry with
// lang="en" (since v0.22.0) and says once, in the page's language, that
// entries without a translation are shown in English. On /en and /de every
// entry has its text, so the note never appears there and the section keeps
// its heading as its first child exactly as before.

const ROOT = process.cwd()

function messages(code: string): { pages: Record<string, Record<string, string>> } {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "messages", `${code}.json`), "utf8").replace(/^﻿/, ""))
}

test("news entries note: the message exists in English and German", () => {
    assert.equal(messages("en").pages.news.entriesInEnglish, "Entries without a translation are shown in English.")
    assert.equal(messages("de").pages.news.entriesInEnglish, "Einträge ohne Übersetzung erscheinen auf Englisch.")
})

test("news entries note: every entry has English and German texts, so /en and /de never show the note", () => {
    for (const entry of NEWS_ENTRIES) {
        for (const text of [entry.title, entry.summary, ...(entry.items ?? [])]) {
            assert.ok(typeof text.en === "string" && text.en.length > 0, `${entry.id}: en`)
            assert.ok(typeof text.de === "string" && text.de.length > 0, `${entry.id}: de`)
        }
    }
})

test("news entries note: the page shows it only when an entry falls back to English, right under the heading", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "app", "_screens", "news-page.tsx"), "utf8")
    assert.match(source, /const entriesNote = NEWS_ENTRIES\.some\(\(entry\) => textLang\(entry\.title, locale\) \|\| textLang\(entry\.summary, locale\)\)\s+\? \(await getTranslations\(\{ locale, namespace: "pages\.news" \}\)\)\("entriesInEnglish"\)\s+: null/)
    assert.match(source, /\{entriesNote \? \(\s+<>\s+\{entriesHeading\}\s+<p [^>]*data-news-entries-note="">\{entriesNote\}<\/p>\s+<\/>\s+\) : \(\s+entriesHeading\s+\)\}/)
    // textLang names English for a text without its own wording in the locale
    assert.match(source, /function textLang\(text: NewsEntry\["title"\], locale: AppLocale\): string \| undefined \{\s+return Object\.prototype\.hasOwnProperty\.call\(text, locale\) \? undefined : localeInfo\("en"\)\.bcp47/)
})
