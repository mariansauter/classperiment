import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { publishBlock } from "../src/lib/publishEligibility"
import { PRIVACY_AS_OF, RESEARCH_CLAUSE_FROM } from "../src/content/privacyDates"
import { PROMO_DURATION_SECONDS } from "../src/lib/media"
import { toRankingCsvRows } from "../src/lib/server/rankingCsv"
import { getTaskDefinition, taskVersionForConfig } from "../src/lib/tasks/taskMetadata"

// v0.34.0: the surface of the anonymous, automatic entry (owner decisions of
// 2026-12-11): which sessions get the option, what the pages say and send,
// and what stays as it was. The store's behaviour is in
// serverStoreAutoPublish.test.ts, the rules in autoPublishRules.test.ts.

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")
const LOCALES = ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"] as const
type Tree = { [key: string]: Tree | string }
const messages = (code: string) => JSON.parse(read(`messages/${code}.json`)) as { pages: Tree }
const at = (tree: Tree, dotted: string): unknown => dotted.split(".").reduce<unknown>((node, key) => (node && typeof node === "object" ? (node as Tree)[key] : undefined), tree)

const standard = (taskName: string) => {
    const definition = getTaskDefinition(taskName)!
    const config = { ...(definition.defaultConfig as Record<string, unknown>) }
    return { taskName, taskVersion: taskVersionForConfig(definition, config)!, config }
}

test("one rule for the lecturer's Publish and for the automatic entry: which sessions the rankings list", () => {
    assert.equal(publishBlock(standard("stroop_short")), null)
    assert.equal(publishBlock({ ...standard("stroop_short"), isTest: true })?.code, "test_session")
    assert.equal(publishBlock({ ...standard("stroop_short"), taskVersion: "0.1" })?.code, "task_version_outdated")
    // a between-subjects session compares its groups
    assert.equal(publishBlock(standard("anchoring"))?.code, "design_not_ranked")
    // both callers ask this one function
    const route = read("src/app/api/instructor/session/route.ts")
    assert.match(route, /publishBlock\(/)
    assert.match(read("src/lib/serverStore.ts"), /publishBlock\(/)
    assert.match(read("src/app/_screens/instructor-page.tsx"), /publishBlock\(\{ taskName[^}]*\}\) === null/)
})

test("the Create page: the option is pre-selected, shown only where an entry is possible, and sent only then", () => {
    const page = read("src/app/_screens/instructor-page.tsx")
    assert.match(page, /const \[autoPublish, setAutoPublish\] = useState\(true\)/)
    assert.match(page, /autoPublish: autoPublishOffered && autoPublish,/)
    assert.match(page, /\{autoPublishOffered && \(/)
    assert.match(page, /data-auto-publish-option/)
    // the research line stands whether or not the option is offered
    assert.match(page, /data-research-note=""/)
    assert.match(page, /<Link href="\/privacy"[^>]*>\{t\("selected\.autoPublish\.researchLink"\)\}<\/Link>/)
    // the server takes the option only as an explicit true
    const route = read("src/app/api/instructor/session/route.ts")
    assert.match(route, /autoPublish: body\.autoPublish === true,/)
    assert.match(route, /"unpublish", "autoPublishOff", "exportCsv"/)
    assert.match(route, /await serverStore\.autoPublishAtEnd\(sessionCode\)/)
    // a follow-up session keeps what its lecturer chose
    assert.match(route, /autoPublish: serverStore\.getAutoPublication\(sessionCode\)\?\.enabled === true,/)
})

test("the dashboard: one panel with five states, and the link that manages the entry afterwards", () => {
    const page = read("src/app/_screens/instructor/session/session-page.tsx")
    assert.match(page, /const autoState: "pending" \| "published" \| "held" \| "tooFew" \| "off" \| null = !autoPublication/)
    assert.match(page, /data-auto-publication=\{autoState\}/)
    for (const key of ["pending", "published", "held", "tooFew", "offNote", "offButton", "viewButton", "unpublishButton", "addInstitutionButton", "linkLabel", "linkHint", "copyLinkButton"]) {
        assert.ok(page.includes(`"publish.auto.${key}"`), key)
    }
    // the token is not put into the browser's storage: the link is the way (privacy policy section 8)
    const manageLines = page.split(/\r?\n/).filter((line) => line.includes("manageToken") && /localStorage|sessionStorage|rememberPublication/.test(line))
    assert.deepEqual(manageLines.filter((line) => line.includes("autoPublication")), [])
})

test("the rankings: the anonymous class, its mark, the month, and the panel behind the link", () => {
    const page = read("src/app/[locale]/rankings/page.tsx")
    assert.match(page, /<AutoEntryManager \/>/)
    // v0.34.1: the panel comes before the list, not below everything else
    assert.ok(page.indexOf("<AutoEntryManager />") < page.indexOf('aria-labelledby="rankings-task-title"'))
    assert.ok(page.indexOf("<AutoEntryManager />") < page.indexOf("<YourPublications />"))
    // v0.34.1: an entry that got its institution shows the day of that step
    assert.match(read("src/lib/server/publish.ts"), /auto: false, publishedAt: new Date\(\) \}/)
    assert.match(page, /data-auto-entry/)
    assert.match(page, /month: "long", year: "numeric", timeZone: "UTC"/)
    const manager = read("src/components/rankings/AutoEntryManager.tsx")
    assert.match(manager, /^"use client"/)
    // the token comes from behind the #, which neither the server nor the analytics script sees
    assert.match(manager, /#manage=/)
    assert.match(manager, /"\/api\/rankings\/manage"/)
    assert.match(manager, /"\/api\/rankings\/retract"/)
    assert.doesNotMatch(manager, /localStorage|sessionStorage/)
    const route = read("src/app/api/rankings/manage/route.ts")
    assert.match(route, /export async function POST\(/)
    assert.doesNotMatch(route, /export async function GET\(/)
    assert.match(route, /"cache-control": "no-store"/)
    // the log line names no token
    assert.match(route, /console\.log\("\[PUBLICATION_COMPLETED\] institution added by manage token"\)/)
})

test("the rankings CSV keeps its twelve columns", () => {
    const rows = toRankingCsvRows([{ taskName: "stroop_short", taskVersion: "1.0", country: "ZZ", institution: "", sessionLabel: null, participantCount: 12, headlineMetric: 55, headlineLabel: "Stroop effect (ms)", publishedAt: new Date("2026-12-01T00:00:00.000Z") }])
    assert.deepEqual(Object.keys(rows[0]), ["rank", "task", "taskVersion", "country", "institution", "sessionLabel", "participants", "headlineMetric", "headlineLabel", "publishedAt", "settings", "standard_settings"])
    assert.deepEqual([rows[0].country, rows[0].institution, rows[0].publishedAt], ["ZZ", "", "2026-12-01T00:00:00.000Z"])
})

test("the texts: every key in ten languages, the approved names in German and English", () => {
    const keys = [
        ...["label", "help", "research", "researchLink"].map((key) => `instructor.selected.autoPublish.${key}`),
        ...["pending", "offButton", "published", "viewButton", "unpublishButton", "addInstitutionButton", "held", "tooFew", "offNote", "linkHint", "linkLabel", "copyLinkButton", "addInstitutionHint"].map((key) => `instructorSession.publish.auto.${key}`),
        ...["name", "tag", "tagHint", "international"].map((key) => `rankings.auto.${key}`),
        ...["title", "description", "none", "retractLabel", "addLabel", "saveButton", "completedNote", "invalidNote", "errorNote", "confirmDescription"].map((key) => `rankings.manage.${key}`),
        "consent.moreInfo.classValues",
        "landing.video.posterAlt"
    ]
    assert.equal(keys.length, 33)
    for (const code of LOCALES) {
        const pages = messages(code).pages
        for (const key of keys) {
            const value = at(pages, key)
            assert.ok(typeof value === "string" && value.trim().length > 0, `${code} ${key}`)
            // a placeholder a text carries is one its English text carries too
            assert.deepEqual(((value as string).match(/\{[a-z]+\}/g) ?? []).sort(), ((at(messages("en").pages, key) as string).match(/\{[a-z]+\}/g) ?? []).sort(), `${code} ${key}`)
        }
    }
    const de = messages("de").pages
    const en = messages("en").pages
    assert.equal(at(de, "instructor.selected.autoPublish.label"), "Klassenergebnis anonym veröffentlichen")
    assert.equal(at(en, "instructor.selected.autoPublish.label"), "Publish the class result anonymously")
    assert.deepEqual([at(de, "rankings.auto.name"), at(en, "rankings.auto.name")], ["Anonyme Klasse", "Anonymous class"])
    assert.deepEqual([at(de, "rankings.auto.international"), at(en, "rankings.auto.international")], ["International", "International"])
    // German says du, also to lecturers (the poster's text quotes the film, where "Ihre" is the discipline's)
    for (const key of keys.filter((key) => key !== "landing.video.posterAlt")) assert.doesNotMatch(at(de, key) as string, /\b(Sie|Ihre[mnrs]?|Ihnen)\b/, key)
    // the consent page tells the students
    assert.match(read("src/app/_screens/consent-page.tsx"), /<p>\{t\("moreInfo\.classValues"\)\}<\/p>/)
})

test("the privacy page: the research clause and the automatic entry in both languages, the two dates in one file", () => {
    const german = read("src/content/privacy/de.ts")
    const english = read("src/content/privacy/en.ts")
    for (const source of [german, english]) {
        assert.match(source, /import \{ PRIVACY_AS_OF, RESEARCH_CLAUSE_FROM \} from "\.\.\/privacyDates"/)
    }
    assert.ok(german.includes("Klassenwerte aus Sitzungen mit mindestens 5 Studierenden mit auswertbarem Ergebnis kann der Betreiber in anonymisierter Form wissenschaftlich auswerten und in Fachveröffentlichungen verwenden"))
    assert.ok(german.includes("Das gilt für Sitzungen, die ab dem ${RESEARCH_CLAUSE_FROM.de} angelegt werden."))
    assert.ok(english.includes("This applies to sessions created from ${RESEARCH_CLAUSE_FROM.en} onwards."))
    assert.ok(german.includes("Ein solcher Eintrag steht unter „Anonyme Klasse“, nennt keine Institution und keine Sitzungsbezeichnung"))
    assert.ok(english.includes("Such an entry is listed as “Anonymous class”, names no institution and no session label"))
    assert.ok(german.includes("steht dort stattdessen „International“.") && english.includes("the entry says “International” instead."))
    assert.ok(german.includes("${PRIVACY_AS_OF.de}") && german.includes("updatedValue: PRIVACY_AS_OF.de"))
    assert.ok(english.includes("updatedValue: PRIVACY_AS_OF.en"))
    // the legal page keeps "Sie": the new paragraphs address nobody with du
    for (const paragraph of german.split(/\r?\n/).filter((line) => /Anonyme Klasse|Klassenwerte aus Sitzungen/.test(line))) {
        assert.doesNotMatch(paragraph, /\b(du|dein|deine|dir|dich)\b/)
    }
    // both dates are dates, in both wordings
    for (const dates of [PRIVACY_AS_OF, RESEARCH_CLAUSE_FROM]) {
        assert.match(dates.de, /^\d{1,2}\. (Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember) 20\d\d$/)
        assert.match(dates.en, /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 20\d\d$/)
    }
    // the clause's start never lies after the page's own date
    assert.ok(new Date(RESEARCH_CLAUSE_FROM.en).getTime() <= new Date(PRIVACY_AS_OF.en).getTime())
})

test("the migration adds two columns to the publications and rewrites no row", () => {
    const statements = read("drizzle/0010_publication_auto.sql").split(/\r?\n/).filter((line) => line.trim() && !line.startsWith("--"))
    assert.deepEqual(statements, [
        "ALTER TABLE \"published_sessions\" ADD COLUMN \"auto\" boolean DEFAULT false NOT NULL;--> statement-breakpoint",
        "ALTER TABLE \"published_sessions\" ADD COLUMN \"recorded_at\" timestamp with time zone;"
    ])
    const journal = JSON.parse(read("drizzle/meta/_journal.json")) as { entries: Array<{ idx: number; tag: string; when: number }> }
    const index = journal.entries.findIndex((item) => item.tag === "0010_publication_auto")
    assert.equal(journal.entries[index].idx, 10)
    assert.ok(journal.entries[index].when > journal.entries[index - 1].when)
    const previous = JSON.parse(read("drizzle/meta/0009_snapshot.json"))
    const snapshot = JSON.parse(read("drizzle/meta/0010_snapshot.json"))
    assert.equal(snapshot.prevId, previous.id)
    const { auto, recorded_at: recordedAt, ...others } = snapshot.tables["public.published_sessions"].columns
    assert.deepEqual(auto, { name: "auto", type: "boolean", primaryKey: false, notNull: true, default: false })
    assert.deepEqual(recordedAt, { name: "recorded_at", type: "timestamp with time zone", primaryKey: false, notNull: false })
    assert.deepEqual(others, previous.tables["public.published_sessions"].columns)
})

test("the promo lengths are those of the new film, and the database watch is in the repository without a secret", () => {
    assert.deepEqual(PROMO_DURATION_SECONDS, { de: 121, en: 117, fr: 113, es: 124, it: 127, "pt-BR": 126 })
    const watch = read("scripts/ops/db-watch.sh")
    assert.match(watch, /^#!\/(usr\/)?bin\/(env )?bash/)
    assert.ok(!watch.includes("\r"), "a shell script keeps LF line ends")
    // the bot's token and the chat come from the environment file, never from the script
    assert.doesNotMatch(watch, /\b\d{8,10}:[A-Za-z0-9_-]{30,}\b/)
    assert.match(read("docs/DEPLOY-SPRINT1.md"), /## Database watch by Telegram|### Database watch by Telegram/)
})
