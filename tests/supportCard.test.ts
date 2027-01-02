import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import {
    EMPTY_SUPPORT_CARD_RECORD,
    isSupportCardQuiet,
    parseSupportCardRecord,
    serializeSupportCardRecord,
    SUPPORT_CARD_COUNT_FROM,
    SUPPORT_CARD_QUIET_DAYS,
    SUPPORT_CARD_SESSIONS_NEEDED,
    SUPPORT_CARD_STORAGE_KEY,
    supportCardView,
    withDismissal,
    withEndedSession
} from "../src/lib/supportCard"

// v1.0.1: the support card on the dashboard of an ended session. The
// operator pays the running costs privately from 2027; the dashboard says
// so to the lecturer once a session has worked: a card from the second
// ended session of this browser, one line after the download in the first,
// and nothing for 90 days after "Not now". Never where students or a class
// see it, and without any analytics event.

const DAY = 24 * 60 * 60 * 1000
const NOW = Date.UTC(2027, 0, 15, 10, 0, 0)

function read(rel: string): string {
    return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8")
}

function readMessages(locale: string): Record<string, unknown> {
    return JSON.parse(read(`messages/${locale}.json`).replace(/^\uFEFF/, ""))
}

function lookup(messages: Record<string, unknown>, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

test("support card: the record is read tolerantly and written back as it was read", () => {
    assert.equal(SUPPORT_CARD_STORAGE_KEY, "classperiment.supportCard")
    assert.equal(SUPPORT_CARD_SESSIONS_NEEDED, 2)
    assert.equal(SUPPORT_CARD_QUIET_DAYS, 90)
    for (const raw of [null, "", "1", "null", "[]", "{", "{\"sessions\":7}", "not json"]) {
        assert.deepEqual(parseSupportCardRecord(raw), EMPTY_SUPPORT_CARD_RECORD, String(raw))
    }
    // only session codes, no doubles, at most two; a time that is no positive number is none
    assert.deepEqual(
        parseSupportCardRecord(JSON.stringify({ sessions: ["ABC234", "ABC234", "x", 5, "DEF567", "GHJ789"], dismissedAt: "soon" })),
        { sessions: ["ABC234", "DEF567"], dismissedAt: null }
    )
    assert.deepEqual(parseSupportCardRecord(JSON.stringify({ sessions: [], dismissedAt: -1 })), EMPTY_SUPPORT_CARD_RECORD)
    const record = { sessions: ["ABC234"], dismissedAt: NOW }
    assert.deepEqual(parseSupportCardRecord(serializeSupportCardRecord(record)), record)
    // nothing but the two fields is kept
    assert.deepEqual(Object.keys(JSON.parse(serializeSupportCardRecord(record))).sort(), ["dismissedAt", "sessions"])
})

test("support card: an ended session is remembered once, and only as many as the rule needs", () => {
    const one = withEndedSession(EMPTY_SUPPORT_CARD_RECORD, "ABC234")
    assert.deepEqual(one.sessions, ["ABC234"])
    assert.equal(withEndedSession(one, "ABC234"), one, "the same session again changes nothing")
    const two = withEndedSession(one, "DEF567")
    assert.deepEqual(two.sessions, ["ABC234", "DEF567"])
    assert.equal(withEndedSession(two, "GHJ789"), two, "a third code is not kept")
    assert.equal(withEndedSession(one, ""), one)
    assert.equal(withEndedSession(one, "abc 234"), one, "not a session code")
    assert.deepEqual(EMPTY_SUPPORT_CARD_RECORD, { sessions: [], dismissedAt: null }, "the empty record is never changed in place")
})

test("support card: nothing in the first ended session, the line after its download, the card from the second session", () => {
    const first = withEndedSession(EMPTY_SUPPORT_CARD_RECORD, "ABC234")
    assert.equal(supportCardView(first, { sessionCode: "ABC234", nowMs: NOW, downloaded: false }), "none")
    assert.equal(supportCardView(first, { sessionCode: "ABC234", nowMs: NOW, downloaded: true }), "line")
    // before the session is remembered (the first render) the answer is the same
    assert.equal(supportCardView(EMPTY_SUPPORT_CARD_RECORD, { sessionCode: "ABC234", nowMs: NOW, downloaded: false }), "none")
    // the second session: the card, before and after it is remembered, with and without a download
    assert.equal(supportCardView(first, { sessionCode: "DEF567", nowMs: NOW, downloaded: false }), "card")
    const second = withEndedSession(first, "DEF567")
    assert.equal(supportCardView(second, { sessionCode: "DEF567", nowMs: NOW, downloaded: true }), "card")
    // going back to the first session's dashboard shows the card too, and so does every later session
    assert.equal(supportCardView(second, { sessionCode: "ABC234", nowMs: NOW, downloaded: false }), "card")
    assert.equal(supportCardView(second, { sessionCode: "GHJ789", nowMs: NOW, downloaded: false }), "card")
})

test("support card: \"Not now\" keeps card and line away for 90 days, then they return", () => {
    const record = withDismissal({ sessions: ["ABC234", "DEF567"], dismissedAt: null }, NOW)
    assert.equal(record.dismissedAt, NOW)
    for (const days of [0, 1, 45, 89.9]) {
        assert.equal(isSupportCardQuiet(record, NOW + days * DAY), true, `${days} days`)
        assert.equal(supportCardView(record, { sessionCode: "GHJ789", nowMs: NOW + days * DAY, downloaded: true }), "none", `${days} days`)
    }
    for (const days of [90, 91, 400]) {
        assert.equal(isSupportCardQuiet(record, NOW + days * DAY), false, `${days} days`)
        assert.equal(supportCardView(record, { sessionCode: "GHJ789", nowMs: NOW + days * DAY, downloaded: false }), "card", `${days} days`)
    }
    // a clock that runs a few hours behind keeps it quiet; a stored time far ahead of the clock is ignored
    assert.equal(isSupportCardQuiet(record, NOW - 3 * 60 * 60 * 1000), true)
    assert.equal(isSupportCardQuiet(record, NOW - 2 * DAY), false)
    assert.equal(isSupportCardQuiet({ sessions: [], dismissedAt: null }, NOW), false)
})

test("support card: the dashboard shows it only for an ended session with results, never to a class, and under the export row", () => {
    const session = read("src/app/_screens/instructor/session/session-page.tsx")
    assert.match(session, /import \{ SupportCard \} from "@\/components\/support\/SupportCard"/)
    const block = session.match(/\{meta\.status === "ended" && !showProjector && !isReadOnly && !meta\.isTest && participantCount > 0 && \(\s*<SupportCard locale=\{locale\} sessionCode=\{sessionCode\} participantCount=\{participantCount\} downloaded=\{classFileDownloaded\} \/>\s*\)\}/)
    assert.ok(block, "ended, not under the projector overlay, not read-only, not a rehearsal, at least one result")
    const cardAt = session.indexOf(block[0])
    assert.ok(session.indexOf("data-export-deadline=") < cardAt, "after the export row")
    assert.ok(cardAt < session.indexOf("<NewsCard placement="), "before the news card")
    // the line follows the class file only (the trial file sets nothing)
    assert.match(session, /if \(kind === "exportCsv"\) setClassFileDownloaded\(true\)/)
    assert.equal(session.match(/setClassFileDownloaded\(/g)?.length, 1)
    assert.doesNotMatch(read("src/app/_screens/instructor/session/projector-view.tsx"), /SupportCard|supportCard/)
    // no screen a student sees carries it
    for (const screen of ["consent-page.tsx", "instructions-page.tsx", "task-page.tsx", "result-page.tsx", "try-task-page.tsx"]) {
        assert.doesNotMatch(read(`src/app/_screens/${screen}`), /SupportCard|supportCard/, screen)
    }
})

test("support card: links to the support page of the dashboard's language in a new tab, names the operator, sends no event", () => {
    const card = read("src/components/support/SupportCard.tsx")
    assert.match(card, /^"use client"\r?$/m)
    assert.doesNotMatch(card, /@\/lib\/analytics|\btrack\(|data-umami|fetch\(/)
    assert.doesNotMatch(card, /SUPPORT_URL|PAYPAL_URL|ko-fi\.com|paypal/i, "the outgoing links stay on the support page")
    assert.match(card, /const supportHref = `\/\$\{locale\}\/\$\{SUPPORT_PAGE_PATH\}`/)
    assert.equal(card.match(/href=\{supportHref\}/g)?.length, 2, "the card's button and the line's link")
    assert.equal(card.match(/target="_blank"/g)?.length, 2)
    assert.equal(card.match(/rel="noopener noreferrer"/g)?.length, 2)
    assert.equal(card.match(/\{common\("footerSupportLink"\)\}/g)?.length, 2, "the footer link's words")
    assert.match(card, /data-support-signature="">\s*\{SUPPORT_SIGNATURE\}/)
    assert.doesNotMatch(card, /Marian|Sauter/, "the name comes from the constant")
    // decided after mounting, like the news card
    assert.match(card, /useSyncExternalStore\(subscribe, readView, readViewOnServer\)/)
    assert.match(card, /function readViewOnServer\(\): SupportCardView \{\s*return "none"/)
    // the sentence with the number of students only from five results on
    assert.equal(SUPPORT_CARD_COUNT_FROM, 5)
    assert.match(card, /participantCount >= SUPPORT_CARD_COUNT_FROM && <>\{t\("count", \{ count: participantCount \}\)\}/)
})

const KEYS = ["title", "count", "body", "dismiss", "downloaded"] as const
const NO_DONATION_WORDING = /spende|donat|steuer\b|steuerlich|\btax\b|absetz|deduct|\bdons?\b|donateur|donaci[oó]n|donativo|donaz|doaç|\bdoar\b|\bimpôts?\b|fiscal|impuesto|imposto|déduc|deduc|desgrav|darowi|podat(?:ek|k)|odlicz|bağış|vergi|adomány|adakoz|(?<!\p{L})adó(?!d)|寄付|寄附|税|控除/iu

test("support card: five texts in each of the ten languages, one placeholder, 45 euros a month, no word for a donation or for tax", () => {
    for (const locale of ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = readMessages(locale)
        const texts = Object.fromEntries(KEYS.map((key) => {
            const value = lookup(messages, `pages.instructorSession.supportCard.${key}`)
            assert.equal(typeof value, "string", `${locale}: ${key}`)
            assert.ok((value as string).trim().length > 0 && value === (value as string).trim(), `${locale}: ${key}`)
            return [key, value as string]
        }))
        assert.deepEqual(texts.count.match(/\{\w+\}/g), ["{count}"], `${locale}: the count sentence`)
        for (const key of ["title", "body", "dismiss", "downloaded"] as const) assert.doesNotMatch(texts[key], /[{}]/, `${locale}: ${key} has no placeholder`)
        assert.deepEqual(texts.body.match(/\d+/g), ["45", "2026"], `${locale}: the amount and the year the funding ended`)
        // v1.0.2: a lower bound, not "about"
        assert.match(texts.body, /(mindestens|at least|au moins|al menos|almeno|pelo menos|co najmniej|en az) (45\u00a0€|€45|€\u00a045)|legalább 45 euró|少なくとも月 45 ユーロ/, `${locale}: at least 45 euros`)
        assert.doesNotMatch(texts.body, /\d €|€ \d/, `${locale}: a no-break space between the number and the euro sign`)
        for (const key of KEYS) assert.doesNotMatch(texts[key], NO_DONATION_WORDING, `${locale}: ${key}`)
        const note = lookup(messages, "pages.instructor.whatsNew.body")
        assert.equal(typeof note, "string", `${locale}: the note`)
        assert.doesNotMatch(note as string, NO_DONATION_WORDING, `${locale}: the note`)
    }
    const en = readMessages("en")
    const de = readMessages("de")
    assert.equal(lookup(de, "pages.instructorSession.supportCard.title"), "Hat die Sitzung geklappt?")
    assert.equal(lookup(en, "pages.instructorSession.supportCard.title"), "Did the session work out?")
    assert.equal(lookup(de, "pages.instructorSession.supportCard.dismiss"), "Nicht jetzt")
    assert.equal(lookup(en, "pages.instructorSession.supportCard.dismiss"), "Not now")
    assert.match(lookup(de, "pages.instructorSession.supportCard.body") as string, /freiwillig/)
    assert.match(lookup(en, "pages.instructorSession.supportCard.body") as string, /voluntary/)
    // the German dashboard says "du"
    for (const key of KEYS) assert.doesNotMatch(lookup(de, `pages.instructorSession.supportCard.${key}`) as string, /\b(Sie|Ihre[nmrs]?)\b/)
})
