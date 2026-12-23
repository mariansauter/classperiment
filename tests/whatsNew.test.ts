import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { listTaskCatalogEntries } from "../src/lib/tasks/catalog"
import { TASK_LIBRARY_CATEGORIES } from "../src/lib/tasks/taskLibrary"
import { SUPPORT_PAGE_PATH, SUPPORT_SIGNATURE } from "../src/lib/supportLink"
import { shouldShowWhatsNew, WHATS_NEW_CATEGORIES, WHATS_NEW_ID, WHATS_NEW_SIGNED, WHATS_NEW_STORAGE_KEY, WHATS_NEW_SUPPORT_LINK, WHATS_NEW_TITLE_VISIBLE } from "../src/lib/whatsNew"
import { BASE_LOCALES } from "./helpers/messages"

// v0.18.15: the what's-new note above the Create page's heading. It shows
// until it is closed in this browser (no expiry date), and a later release
// retires or replaces it by changing WHATS_NEW_ID.
// v0.28.0 (owner decision 7 of the Create page redesign): the note is one
// line, a sentence without placeholders; the 2026-11 note keeps its id, so a
// browser that closed it does not see it again.
// v1.0.1: the 2026-12 note (1.0 is out, the source is public, the funding
// ended in 2026 and the operator pays the running costs privately) uses the
// sentences the owner approved on 2026-12-23 word for word: a title that is
// shown, three sentences in the first person, the operator's name after
// them and a link to the support page.

type Messages = Record<string, unknown>

function readMessages(locale: "en" | "de"): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

function message(messages: Messages, key: string): string {
    const value = lookup(messages, key)
    assert.equal(typeof value, "string", `missing message ${key}`)
    assert.ok((value as string).trim().length > 0, `empty message ${key}`)
    return value as string
}

const LOCALES = BASE_LOCALES
const NOTE_KEYS = ["badge", "title", "body", "dismiss"] as const
// the body's placeholders: the 2026-10 note named the three new categories and the badge word; the 2026-11 note
// is one sentence without placeholders since v0.28.0 (it says the status word in the sentence's own case)
const CATEGORY_PLACEHOLDERS = ["decisions", "emotion", "evaluation"]
const BODY_PLACEHOLDERS: string[] = WHATS_NEW_ID === "2026-10" ? [...CATEGORY_PLACEHOLDERS, "experimental"] : []
// the library categories of the deployed v0.12.7, before the new ones
const CATEGORIES_BEFORE = ["attention_selection", "conflict_control", "working_memory", "learning_exec", "perception_spatial"]
// the 35 tasks of the deployed v0.12.7: the note's "new" is everything else
const TASKS_BEFORE = [
    "attentional_blink", "attentional_network", "card_sorting", "change_detection", "digit_span", "donders_response_types",
    "flanker", "hearts_and_flowers", "inhibition_of_return", "left_right", "location_probability", "mental_rotation_letters",
    "mental_rotation_objects", "motion_decision", "mueller_lyer", "n_back", "navon_global_local", "negative_priming",
    "popout_search", "posner_cueing", "posner_letter_match", "psychomotor_vigilance", "rapid_visual_processing", "redundant_target",
    "serial_reaction_time", "signal_detection", "simon", "spatial_working_memory", "stimulus_quality", "stop_signal",
    "stroop_short", "symbol_digit_substitution", "task_switching", "trail_making", "visual_search_2afc"
]
// the tasks added after the 2026-10 note (Batch 5, v0.19.1 to v0.19.5) are not among its "40 new tasks in
// six categories": each task adds its id between its own pair (whether the note is replaced for v0.19, with a
// new WHATS_NEW_ID that skips the facts test below, is the integrator's decision)
const TASKS_AFTER_NOTE: string[] = [
    // >>> b5:43
    "paired_associate_interference",
    // <<< b5:43
    // >>> b5:44
    "retrieval_induced_forgetting",
    // <<< b5:44
    // >>> b5:45
    "wason_selection",
    // <<< b5:45
    // >>> b5:46
    "psychological_refractory_period",
    // <<< b5:46
    // >>> b5:47
    "habituation_sensitisation",
    // <<< b5:47
    // >>> b6:48
    "risky_lotteries",
    // <<< b6:48
    // >>> b6:49
    "mouselab_search",
    // <<< b6:49
    // >>> b6:50
    "oddball",
    // <<< b6:50
    // >>> b6:51
    "response_priming",
    // <<< b6:51
    // >>> b6:52
    "prior_entry",
    // <<< b6:52
    // >>> b6:53
    "counting_bounces",
    // <<< b6:53
    // >>> b6:54
    "change_blindness",
    // <<< b6:54
    // >>> b6:55
    "snarc",
    // <<< b6:55
    "visual_foraging",
]

test("shouldShowWhatsNew: nothing stored or another id shows the note, the current id hides it", () => {
    assert.equal(typeof WHATS_NEW_ID, "string")
    assert.ok(WHATS_NEW_ID && WHATS_NEW_ID.length > 0)
    assert.equal(shouldShowWhatsNew(null), true)
    assert.equal(shouldShowWhatsNew(""), true)
    assert.equal(shouldShowWhatsNew("2025-01"), true)
    assert.equal(shouldShowWhatsNew(`${WHATS_NEW_ID} `), true)
    assert.equal(shouldShowWhatsNew(WHATS_NEW_ID), false)
})

test("shouldShowWhatsNew: a new id shows the note again, a retired note (null) shows nowhere", () => {
    assert.equal(shouldShowWhatsNew("2026-10", "2027-01"), true)
    assert.equal(shouldShowWhatsNew("2027-01", "2027-01"), false)
    assert.equal(shouldShowWhatsNew(null, null), false)
    assert.equal(shouldShowWhatsNew("2026-10", null), false)
})

test("the dismissal is stored under one fixed key", () => {
    assert.equal(WHATS_NEW_STORAGE_KEY, "classperiment.whatsNew.dismissed")
})

test("the note names every category that is new in the list, by the rail's own ids", () => {
    const ids = TASK_LIBRARY_CATEGORIES.map((category) => category.id)
    const named = Object.values(WHATS_NEW_CATEGORIES)
    for (const id of named) {
        assert.ok(ids.includes(id), `${id} is a library category`)
    }
    assert.deepEqual(
        [...named].sort(),
        ids.filter((id) => !CATEGORIES_BEFORE.includes(id)).sort()
    )
    assert.deepEqual(Object.keys(WHATS_NEW_CATEGORIES).sort(), CATEGORY_PLACEHOLDERS)
})

// the facts of the 2026-10 note against the catalog; a later note brings
// its own facts (and this check is skipped once the id changes)
const NEW_TASK_COUNT = 40
test("the 2026-10 note's facts: 40 new tasks in six categories, all Experimental, all holding the student's result until the reveal", { skip: WHATS_NEW_ID !== "2026-10" }, () => {
    const entries = listTaskCatalogEntries()
    const names = entries.map((entry) => entry.taskName)
    for (const name of TASKS_BEFORE) {
        assert.ok(names.includes(name), `${name} is still in the catalog`)
    }
    const fresh = entries.filter((entry) => !TASKS_BEFORE.includes(entry.taskName) && !TASKS_AFTER_NOTE.includes(entry.taskName))
    assert.equal(fresh.length, NEW_TASK_COUNT)
    assert.equal(new Set(fresh.map((entry) => entry.categoryId)).size, 6)
    for (const entry of fresh) {
        assert.equal(entry.experimental, true, `${entry.taskName} is Experimental`)
        assert.equal(entry.holdResultUntilReveal, true, `${entry.taskName} holds the student's result until the reveal`)
    }
    for (const [locale, six] of [["en", "six"], ["de", "sechs"]] as const) {
        const body = message(readMessages(locale), "pages.instructor.whatsNew.body")
        assert.ok(body.startsWith(`${NEW_TASK_COUNT} `), `${locale}: the body starts with the count`)
        assert.ok(body.includes(` ${six} `), `${locale}: six categories`)
    }
})

for (const locale of LOCALES) {
    test(`the note's texts in ${locale}: four keys, a short text without placeholders`, () => {
        const messages = readMessages(locale)
        for (const key of NOTE_KEYS) {
            message(messages, `pages.instructor.whatsNew.${key}`)
        }
        const body = message(messages, "pages.instructor.whatsNew.body")
        const placeholders = Array.from(body.matchAll(/\{(\w+)\}/g), (match) => match[1]).sort()
        assert.deepEqual(placeholders, BODY_PLACEHOLDERS)

        // short enough for the row above the heading: one sentence in a line (the notes up to
        // 2026-11), three sentences that wrap on a laptop (the 2026-12 note)
        const sentences = WHATS_NEW_ID === "2026-12" ? 3 : 1
        assert.ok(body.length <= (sentences === 3 ? 280 : 110), `${locale}: ${body.length} characters`)
        assert.equal(body.match(/[.!?](\s|$)/g)?.length, sentences, `${locale}: ${sentences} sentence(s)`)
        if (WHATS_NEW_ID !== "2026-12") {
            // the status word of the tasks' mark, in the sentence's own case
            const status = message(messages, "common.experimental.badge")
            assert.ok(body.toLocaleLowerCase(locale).includes(status.toLocaleLowerCase(locale)), `${locale}: the note says "${status}"`)
        }
        // no position: the list is on the left from 1024 px and above the task on phones
        assert.doesNotMatch(body, /\b(left|right|links|rechts)\b/i)
    })
}

test("the note's wording in both languages", () => {
    const en = readMessages("en")
    const de = readMessages("de")
    // the owner's title of the 2026-12 note; it is shown (the titles before, "New in Classperiment",
    // were the section's name for screen readers only)
    assert.equal(message(en, "pages.instructor.whatsNew.title"), "Classperiment 1.0 is here")
    assert.equal(message(de, "pages.instructor.whatsNew.title"), "Classperiment 1.0 ist da")
    assert.equal(WHATS_NEW_TITLE_VISIBLE, true)
    assert.equal(message(en, "pages.instructor.whatsNew.dismiss"), "Got it")
    assert.equal(message(de, "pages.instructor.whatsNew.dismiss"), "Verstanden")
    // the German create page says "du" (Wähle, Öffne): no "Sie"/"Ihre" here
    assert.doesNotMatch(message(de, "pages.instructor.whatsNew.body"), /\b(Sie|Ihre[nmrs]?)\b/)
    assert.match(message(de, "pages.instructor.hero.subtitle"), /^Wähle /)
    // the 2026-12 note (v1.0.1): the German sentences as the owner approved them on 2026-12-23, word for word
    assert.equal(message(de, "pages.instructor.whatsNew.body"), "Die offene Beta ist abgeschlossen und der Quellcode ist öffentlich. Die Förderung ist Ende 2026 ausgelaufen, seit Januar zahle ich Server und Betrieb privat. Wenn Classperiment deine Lehre voranbringt, kannst du das Projekt unterstützen.")
    assert.equal(message(en, "pages.instructor.whatsNew.body"), "The open beta is complete and the source code is public. The funding ended in 2026, and since January I have paid for the server and running costs privately. If Classperiment helps your teaching, you can support the project.")
    assert.equal(message(de, "pages.instructor.whatsNew.badge"), "1.0")
    assert.equal(message(en, "pages.instructor.whatsNew.badge"), "1.0")
})

test("the Create page renders the note above its heading as a labelled section with a real button", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "app", "_screens", "instructor-page.tsx"), "utf8")
    const noteAt = source.indexOf("<WhatsNewNote")
    const headingAt = source.indexOf("<h1")
    assert.ok(noteAt > 0 && headingAt > noteAt, "the note comes before the heading")
    assert.match(source, /<section\s+aria-labelledby="whats-new-title"/)
    assert.match(source, /id="whats-new-title"/)
    assert.doesNotMatch(source, /role="alert"[^>]*data-whats-new/)
    // v0.28.0: one sentence without placeholders, so the page passes none
    assert.match(source, /\{t\("whatsNew\.body"\)\}/)
    assert.doesNotMatch(source, /WHATS_NEW_CATEGORIES/)
    assert.match(source, /t\(`library\.categoryShort\.\$\{categoryId\}`/)
    // decided after mounting: the server snapshot keeps the note out
    assert.match(source, /useSyncExternalStore\(subscribeWhatsNew, readWhatsNewVisible, readWhatsNewVisibleOnServer\)/)

    // the note itself: no heading before the page's h1, the badge hidden
    // from screen readers (the title says the same), the arrival target
    const noteStart = source.indexOf("function WhatsNewNote(")
    const noteEnd = source.indexOf("\nfunction ", noteStart + 1)
    assert.ok(noteStart > 0 && noteEnd > noteStart)
    const note = source.slice(noteStart, noteEnd)
    assert.doesNotMatch(note, /<h[1-6]\b/)
    assert.match(note, /<span aria-hidden="true"[^>]*>\s*\{t\("whatsNew\.badge"\)\}/)
    assert.match(note, /<section\s+aria-labelledby="whats-new-title"\s+data-whats-new=""\s+data-route-focus=""/)
    // the title is the section's name for screen readers only; closing is a real button named by the dismiss text
    assert.match(note, /<span id="whats-new-title" className=\{WHATS_NEW_TITLE_VISIBLE \? "font-semibold text-foreground" : "sr-only"\}>/)
    assert.match(note, /<button\s+type="button"\s+aria-label=\{t\("whatsNew\.dismiss"\)\}/)
})

// the 2026-12 note speaks in the operator's first person and asks for nothing itself: his name stands
// after the text and a link leads to the support page, in the page's language, before the link to all news
test("the 2026-12 note: version 1, the operator's name after the text, the link to the support page before all news", { skip: WHATS_NEW_ID !== "2026-12" }, () => {
    const version = (JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "package.json"), "utf8")) as { version: string }).version
    assert.match(version, /^1\./, "the note says 1.0 is out")
    assert.equal(WHATS_NEW_SIGNED, true)
    assert.equal(WHATS_NEW_SUPPORT_LINK, true)
    assert.equal(SUPPORT_SIGNATURE, "Marian Sauter")
    assert.equal(SUPPORT_PAGE_PATH, "support")
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "app", "_screens", "instructor-page.tsx"), "utf8")
    const noteStart = source.indexOf("function WhatsNewNote(")
    const note = source.slice(noteStart, source.indexOf("\nfunction ", noteStart + 1))
    assert.match(note, /\{WHATS_NEW_SIGNED && <span[^>]*data-whats-new-signature=""[^>]*>\{SUPPORT_SIGNATURE\}<\/span>\}/)
    const supportAt = note.indexOf("href={`/${locale}/${SUPPORT_PAGE_PATH}`}")
    const newsAt = note.indexOf("href={newsPagePath(locale)}")
    assert.ok(supportAt > 0 && newsAt > supportAt, "support link, then all news")
    assert.match(note, /\{WHATS_NEW_SUPPORT_LINK && \(/)
    assert.match(note, /\{translate\("common\.footerSupportLink"\)\}/)
    // no analytics event and no new tab: the Create page holds nothing that a visit to the support page loses
    assert.doesNotMatch(note, /track\(|data-umami|target="_blank"/)
    for (const [locale, first] of [["en", / I have paid /], ["de", / zahle ich /]] as const) {
        assert.match(message(readMessages(locale), "pages.instructor.whatsNew.body"), first, `${locale}: first person`)
    }
})

test("after an in-app navigation the focus starts on a data-route-focus element above the h1", () => {
    const template = fs.readFileSync(path.resolve(process.cwd(), "src", "app", "template.tsx"), "utf8")
    // one selector list: the first match in document order wins, so the
    // note (above the heading) takes the focus while it is shown
    assert.match(template, /querySelector<HTMLElement>\("\[data-route-focus\], h1"\)/)
})

// the facts of the 2026-11 note (v0.20.8): the tasks added after the 2026-10 note (Batch 5 and Batch 6: thirteen;
// since v0.31.0 fourteen with visual_foraging, the note's two numbers follow), all Experimental, all holding the
// student's result until the reveal, 89 tasks in the catalog
test("the 2026-11 note's facts: fourteen new tasks in testing since the October note, 89 in the catalog", { skip: WHATS_NEW_ID !== "2026-11" }, () => {
    const entries = listTaskCatalogEntries()
    assert.equal(entries.length, 89)
    assert.equal(TASKS_AFTER_NOTE.length, 14)
    for (const name of TASKS_AFTER_NOTE) {
        const entry = entries.find((candidate) => candidate.taskName === name)
        assert.ok(entry, `${name} is in the catalog`)
        assert.equal(entry.experimental, true, `${name} is Experimental`)
        assert.equal(entry.holdResultUntilReveal, true, `${name} holds the student's result until the reveal`)
    }
    for (const [locale, fourteen] of [["en", "Fourteen"], ["de", "Vierzehn"]] as const) {
        const body = message(readMessages(locale), "pages.instructor.whatsNew.body")
        assert.ok(body.startsWith(`${fourteen} `), `${locale}: the body starts with the count`)
        assert.ok(body.includes(" 89 "), `${locale}: 89 experiments`)
    }
})
