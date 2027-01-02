import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import {
    FEATURE_REQUESTS,
    FEATURE_REQUEST_AREAS,
    countFeatureRequests,
    getFeatureRequestsByArea,
    type FeatureRequestEntry,
    type FeatureRequestStatus
} from "../src/lib/featureRequests"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { BASE_LOCALES } from "./helpers/messages"

// every status of the wishlist (v0.18.16 added "notPlanned": a wish the
// platform cannot fulfil; since v0.29 it has a section of its own, shown only
// while such a wish exists)
const STATUSES: readonly FeatureRequestStatus[] = ["requested", "planned", "built", "notPlanned"]
const LOCALES = BASE_LOCALES
const FURTHER = ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"] as const

type Messages = Record<string, unknown>

function read(...parts: string[]): string {
    return fs.readFileSync(path.resolve(process.cwd(), ...parts), "utf8")
}

function readMessages(locale: string): Messages {
    return JSON.parse(read("messages", `${locale}.json`).replace(/^﻿/, ""))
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

test("feature requests: ids are unique, every entry has both languages and at least one request", () => {
    const ids = new Set<string>()
    for (const entry of FEATURE_REQUESTS) {
        assert.ok(!ids.has(entry.id), `duplicate id ${entry.id}`)
        ids.add(entry.id)
        assert.match(entry.id, /^[a-z0-9_]+$/, entry.id)
        assert.ok(STATUSES.includes(entry.status), `${entry.id}: status ${entry.status}`)
        for (const locale of LOCALES) {
            assert.ok(entry.title[locale].trim().length > 0, `${entry.id} title ${locale}`)
            assert.ok(entry.description[locale].trim().length > 0, `${entry.id} description ${locale}`)
            if (entry.buildNote) assert.ok(entry.buildNote[locale].trim().length > 0, `${entry.id} buildNote ${locale}`)
        }
        assert.ok(Number.isInteger(entry.requests) && entry.requests >= 1, `${entry.id} requests`)
        assert.match(entry.since, /^\d{4}-(0[1-9]|1[0-2])$/, `${entry.id} since`)
    }
})

test("feature requests: every entry belongs to a listed area, and no listed area is empty", () => {
    const areaIds = new Set(FEATURE_REQUEST_AREAS.map((area) => area.id))
    assert.equal(areaIds.size, FEATURE_REQUEST_AREAS.length, "area ids are unique")
    for (const entry of FEATURE_REQUESTS) {
        assert.ok(areaIds.has(entry.area), `${entry.id}: area ${entry.area}`)
    }
    for (const area of FEATURE_REQUEST_AREAS) {
        assert.ok(getFeatureRequestsByArea(area.id).length > 0, `area ${area.id} has entries`)
        for (const locale of LOCALES) {
            assert.ok(area.label[locale].trim().length > 0)
        }
    }
    // the old anchors stay on the areas (/requests#decision)
    assert.deepEqual(FEATURE_REQUEST_AREAS.map((area) => area.id), ["memory", "language", "learning", "decision", "emotion", "social", "attention", "perception", "platform"])
})

test("feature requests: a built wish names its release and an existing task; the others name none", () => {
    for (const entry of FEATURE_REQUESTS) {
        if (entry.status === "built") {
            assert.match(entry.builtIn ?? "", /^v\d+\.\d+\.\d+$/, `${entry.id} builtIn`)
            // a platform wish (v0.15.0: results by device) may belong to no single task
            if (entry.taskName !== undefined || entry.area !== "platform") {
                assert.ok(entry.taskName && Object.prototype.hasOwnProperty.call(taskDefinitions, entry.taskName), `${entry.id}: task ${entry.taskName} is registered`)
            }
        } else {
            assert.equal(entry.builtIn, undefined, `${entry.id} has no release yet`)
            assert.equal(entry.taskName, undefined, `${entry.id} links to no task yet`)
        }
    }
    const counts = countFeatureRequests()
    assert.equal(counts.total, FEATURE_REQUESTS.length)
    assert.equal(counts.built, FEATURE_REQUESTS.filter((entry) => entry.status === "built").length)
    // the first built wish
    assert.equal(FEATURE_REQUESTS.find((entry) => entry.id === "redundant_target")?.status, "built")
})

test("feature requests: the serial reaction time wish is built, by the core task in the library since the first deployed release", () => {
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "serial_reaction_time")!
    assert.equal(wish.status, "built")
    // the CHANGELOG's baseline: v0.2.1, the first deployed release
    assert.equal(wish.builtIn, "v0.2.1")
    assert.equal(wish.taskName, "serial_reaction_time")
    assert.ok(Object.prototype.hasOwnProperty.call(taskDefinitions, "serial_reaction_time"))
    assert.equal(taskDefinitions.serial_reaction_time.displayName, "Serial Reaction Time Task")
    assert.equal(getTaskLibraryInfo("serial_reaction_time")?.isCoreTask, true)
    // the wish itself stays as it was asked
    assert.equal(wish.area, "learning")
    assert.equal(wish.requests, 1)
    assert.equal(wish.since, "2026-10")
    assert.equal(wish.reason, undefined)
    // v0.29: the sentence on the catalogue is the build note, apart from the wish
    assert.equal(wish.buildNote?.en, "In the catalog since the first release as the Serial Reaction Time Task, a core task.")
    assert.equal(wish.buildNote?.de, "Seit der ersten Version im Katalog als Serial-Reaction-Time-Aufgabe, eine Kernaufgabe.")
    assert.match(wish.description.en, /^Responses to a repeating sequence of positions get faster than to a random one/)
    const changelog = read("CHANGELOG.md")
    assert.match(changelog, /first deployed release \(v0\.2\.1\)/)
})

test("feature requests: a not-planned wish gives its reason in both languages, and only such a wish has one", () => {
    // the loop holds with no such wish too (none since v0.29); the status stays (decision 1)
    for (const entry of FEATURE_REQUESTS) {
        if (entry.status === "notPlanned") {
            assert.ok(entry.reason, `${entry.id} names its reason`)
            for (const locale of LOCALES) {
                const reason = entry.reason![locale].trim()
                assert.ok(reason.length > 0, `${entry.id} reason ${locale}`)
                // one sentence of its own, not a repetition of the description
                assert.match(reason, /^[A-ZÄÖÜ].*\.$/, `${entry.id} reason ${locale} is a sentence`)
                assert.ok(!entry.description[locale].includes(reason), `${entry.id} reason ${locale} is not in the description`)
            }
        } else {
            assert.equal(entry.reason, undefined, `${entry.id}: only a not-planned wish has a reason`)
        }
    }
})

test("feature requests: the physiological wish is gone from the list, the overlays of the eight further live languages and their status files (owner decision of 2026-11-15)", () => {
    const id = "physiological_classical_conditioning"
    assert.equal(FEATURE_REQUESTS.some((entry) => entry.id === id), false)
    for (const locale of FURTHER) {
        assert.doesNotMatch(read("src", "content", "featureRequests", `${locale}.ts`), new RegExp(id), `overlay ${locale}`)
        for (const kind of ["status", "source"]) {
            assert.doesNotMatch(read("scripts", "i18n", "status", `${locale}.${kind}.json`), new RegExp(id), `${locale}.${kind}.json`)
        }
    }
    // the page showed 59 wishes after the removal; v0.29.0 added the central arrow of Posner cueing
    assert.equal(FEATURE_REQUESTS.length, 60)
})

test("feature requests: the wish and what was built are two fields (decision 2), split word for word, in every language the overlays have", () => {
    let notes = 0
    for (const entry of FEATURE_REQUESTS) {
        for (const locale of LOCALES) {
            // the wish no longer carries the sentence on what was built
            assert.doesNotMatch(entry.description[locale], /(?:^|[.!?] )(?:Built|Gebaut)(?: as| with| nur| only| mit| als|:)/, `${entry.id} description ${locale}`)
        }
        if (!entry.buildNote) {
            assert.equal(Object.keys(entry).includes("buildNote"), false, entry.id)
            continue
        }
        notes += 1
        assert.equal(entry.status, "built", `${entry.id}: only a built wish has a build note`)
        // a further language has a build note exactly where it has a description
        for (const code of Object.keys(entry.description).filter((code) => code !== "en" && code !== "de")) {
            assert.ok(Object.prototype.hasOwnProperty.call(entry.buildNote, code), `${entry.id}: ${code} build note`)
        }
    }
    assert.equal(notes, 55)
    assert.equal(FEATURE_REQUESTS.filter((entry) => entry.buildNote && /^Built\b/.test(entry.buildNote.en)).length, 45)
    assert.equal(FEATURE_REQUESTS.filter((entry) => entry.buildNote && /^Gebaut\b/.test(entry.buildNote.de)).length, 45)
    // the cut sits after the wish
    const sperling = FEATURE_REQUESTS.find((entry) => entry.id === "sperling_partial_report")!
    assert.equal(sperling.description.en, "A letter array is flashed, then a cue names one row; the partial report shows that more was available than the whole report suggests.")
    assert.match(sperling.buildNote!.en, /^Built as a comparison of two cue delays: .* Whole report and tone cues are still open\.$/)
    assert.match(sperling.buildNote!.de, /^Gebaut als Vergleich zweier Hinweisverzögerungen: /)
    assert.match(sperling.buildNote!.fr ?? "", /^Réalisé sous forme de comparaison entre deux délais/)
    // a suggestion of the person who asked stays with the wish
    const priming = FEATURE_REQUESTS.find((entry) => entry.id === "semantic_priming_lexical_decision")!
    assert.equal(priming.buildNote, undefined)
    assert.match(priming.description.en, /Stimuli could come from the SPAML project\.$/)
    // the overlays carry the field: the type, the merge and the exchange row
    assert.match(read("src", "content", "featureRequests", "types.ts"), /buildNote\?: string/)
    assert.match(read("src", "lib", "featureRequests.ts"), /set\(entry\.buildNote, locale, own\.buildNote\)/)
    assert.match(read("scripts", "i18n", "content.cjs"), /entry\.buildNote \? \["buildNote"\]/)
})

test("feature requests: the counts keep the statuses apart, and a not-planned wish counts as a wish but never as requested or planned", () => {
    const counts = countFeatureRequests()
    assert.equal(counts.total, counts.requested + counts.planned + counts.built + counts.notPlanned)
    for (const status of STATUSES) {
        assert.equal(counts[status], FEATURE_REQUESTS.filter((entry) => entry.status === status).length, status)
    }

    const entry = (id: string, status: FeatureRequestStatus): FeatureRequestEntry => ({
        id,
        area: "learning",
        status,
        title: { en: id, de: id },
        description: { en: id, de: id },
        requests: 1,
        since: "2026-10"
    })
    assert.deepEqual(
        countFeatureRequests([entry("a", "requested"), entry("b", "planned"), entry("c", "built"), entry("d", "notPlanned"), entry("e", "notPlanned")]),
        { total: 5, requested: 1, planned: 1, built: 1, notPlanned: 2 }
    )
    assert.deepEqual(countFeatureRequests([]), { total: 0, requested: 0, planned: 0, built: 0, notPlanned: 0 })
})

test("feature requests: the page's texts in en and de are the handoff's drafts (decision 8), the old ones are gone in every language", () => {
    const drafts: Record<"en" | "de", Record<string, string>> = {
        en: {
            lead: "Tell us which experiment you would like to show with your own students' data. Every wish goes on this list, without names.",
            submit: "Submit a wish",
            orEmail: "or by email to <email></email>",
            statusLabel: "State of the wishlist",
            legendBuilt: "{count} built",
            legendOpen: "{count} open",
            legendNotPlanned: "{count} not planned",
            searchLabel: "Search the wishlist",
            searchPlaceholder: "Already there? Search for a paradigm",
            countFiltered: "{shown} of {total} wishes",
            emptyTitle: "Not on the list yet.",
            emptyBody: "Then this is the wish that is missing.",
            emptySubmit: "Submit it as a wish",
            emptyReset: "Clear the search",
            openTitle: "Open",
            openHint: "requested or already planned",
            openEmpty: "No wish is open at the moment. New wishes appear here as soon as they come in.",
            builtHint: "available in the catalogue",
            expandAll: "Expand all",
            collapseAll: "Collapse all",
            details: "Details",
            less: "Less",
            notPlannedHint: "beyond what the platform can do",
            closingTitle: "Something missing for your teaching?",
            closingBody: "One sentence about the paradigm is enough."
        },
        de: {
            lead: "Sag uns, welches Experiment du gern mit den Daten deiner eigenen Studierenden zeigen würdest. Jeder Wunsch landet auf dieser Liste, ohne Namen.",
            submit: "Wunsch einreichen",
            orEmail: "oder per E-Mail an <email></email>",
            statusLabel: "Stand der Wunschliste",
            legendBuilt: "{count} umgesetzt",
            legendOpen: "{count} offen",
            legendNotPlanned: "{count} nicht vorgesehen",
            searchLabel: "Wunschliste durchsuchen",
            searchPlaceholder: "Schon dabei? Paradigma suchen",
            countFiltered: "{shown} von {total} Wünschen",
            emptyTitle: "Noch nicht auf der Liste.",
            emptyBody: "Dann fehlt genau dieser Wunsch.",
            emptySubmit: "Als Wunsch einreichen",
            emptyReset: "Suche zurücksetzen",
            openTitle: "Offen",
            openHint: "gewünscht oder schon geplant",
            openEmpty: "Zurzeit ist kein Wunsch offen. Neue Wünsche erscheinen hier, sobald sie eingehen.",
            builtHint: "im Katalog verfügbar",
            expandAll: "Alle aufklappen",
            collapseAll: "Alle zuklappen",
            details: "Details",
            less: "Weniger",
            notPlannedHint: "mit der Plattform nicht umsetzbar",
            closingTitle: "Fehlt etwas für deine Lehre?",
            closingBody: "Ein Satz zum Paradigma genügt."
        }
    }
    const statusNames: Record<"en" | "de", Record<FeatureRequestStatus, string>> = {
        en: { requested: "Requested", planned: "Planned", built: "Built", notPlanned: "Not planned" },
        de: { requested: "Gewünscht", planned: "Geplant", built: "Umgesetzt", notPlanned: "Nicht vorgesehen" }
    }
    for (const locale of LOCALES) {
        const messages = readMessages(locale)
        for (const [key, text] of Object.entries(drafts[locale])) assert.equal(message(messages, `pages.requests.${key}`), text, `${locale} ${key}`)
        for (const status of STATUSES) assert.equal(message(messages, `pages.requests.status.${status}`), statusNames[locale][status], `${locale} ${status}`)
        assert.equal(message(messages, "pages.requests.reasonLabel"), locale === "en" ? "Reason:" : "Grund:")
    }
    // the status card: the words of the drafts, the number marked for its size
    // ("59 wishes built", "59 of 61 wishes built"), one wish in the singular
    assert.equal(message(readMessages("de"), "pages.requests.builtAll"), "{built, plural, one {<number>#</number> Wunsch umgesetzt} other {<number>#</number> Wünsche umgesetzt}}")
    assert.equal(message(readMessages("en"), "pages.requests.builtAll"), "{built, plural, one {<number>#</number> wish built} other {<number>#</number> wishes built}}")
    assert.equal(message(readMessages("de"), "pages.requests.builtOf"), "<number>{built}<of> von {total}</of></number> Wünschen umgesetzt")
    assert.equal(message(readMessages("en"), "pages.requests.builtOf"), "<number>{built}<of> of {total}</of></number> wishes built")
    assert.equal(message(readMessages("de"), "pages.requests.count"), "{total, plural, one {# Wunsch} other {# Wünsche}}")
    assert.equal(message(readMessages("en"), "pages.requests.count"), "{total, plural, one {# wish} other {# wishes}}")
    // decision 6: "I would like this too" is not built, and has no text
    for (const locale of ["en", "de", ...FURTHER]) {
        const own = lookup(readMessages(locale), "pages.requests") as Record<string, unknown>
        assert.equal("meToo" in own, false, locale)
        for (const gone of ["eyebrow", "subtitle", "howTo", "overviewTitle", "summary", "areaCount", "legend"]) assert.equal(gone in own, false, `${locale} ${gone}`)
    }
})

// the page and the dialog are rendered and their rules checked in
// tests/requestsWishlist.test.ts; here only what a render cannot show
test("feature requests: the page stays a server page with a client part, the old call-to-action links gone", () => {
    const page = read("src", "app", "[locale]", "requests", "page.tsx")
    const component = read("src", "components", "requests", "RequestsWishlist.tsx")
    assert.doesNotMatch(page, /"use client"/)
    assert.doesNotMatch(page, /CallToActionLinks|Lightbulb/)
    assert.match(page, /countFeatureRequests\(\)/)
    assert.match(page, /orderOpenWishes\(FEATURE_REQUESTS\)/)
    assert.match(component, /^"use client"/)
    // no analytics event on this page
    assert.doesNotMatch(component, /track\(|ANALYTICS_EVENTS/)
})

test("feature requests: the feedback dialog applies its seeds through seedOnOpen; the other callers pass none", () => {
    const dialog = read("src", "components", "feedback", "FeedbackDialog.tsx")
    assert.match(dialog, /seedOnOpen\(\{ type, message, lastSeed \}, \{ initialType, initialMessage \}\)/)
    for (const caller of ["src/components/brand/HeaderMenu.tsx", "src/components/feedback/FooterFeedbackTrigger.tsx", "src/app/_screens/result-page.tsx", "src/app/_screens/instructor/session/session-page.tsx"]) {
        assert.doesNotMatch(read(...caller.split("/")), /initialType|initialMessage/, caller)
    }
})
