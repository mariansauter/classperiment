import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    anyBelowRange,
    closeRankingsMenu,
    defaultRankingsTask,
    MAX_NUMBERED_DOTS,
    MAX_RANKINGS_TABS,
    rankingsPlot,
    rankingsRangeText,
    rankingsStatsFromRows,
    rankingsSwitcher,
    showRankingsCount,
    showRankingsPlot,
    tallyRankingsEntries
} from "../src/lib/rankingsView"
import { localiseDecimal } from "../src/lib/locale"
import { countPublishedSessionsByTaskAndCountry } from "../src/lib/server/publish"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.29: the rankings page redesign (owner decisions of 2026-11-17)
//
// The behaviour is tested through the plain functions of rankingsView.ts
// (tabs, default task, plot, count line, lab range). The checks that read
// page.tsx are structural pins: they show that the page wires those
// functions and texts in, not how the rendered page behaves; a refactor that
// keeps the behaviour may need to update them. The rendered page is checked
// with the browser against a local server.

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")
type Messages = Record<string, unknown>
const messages = (locale: string): Messages => JSON.parse(read(`messages/${locale}.json`))
function lookup(tree: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), tree)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}

const RANKED = ["stroop_short", "flanker", "visual_search_2afc", "simon", "navon_global_local", "posner_cueing", "digit_span", "n_back"]

// the public entries of 2026-11-16: visual search 4, Stroop 2, Navon 1
const LIVE = [
    { taskName: "visual_search_2afc", country: "DE", count: 3 },
    { taskName: "visual_search_2afc", country: "GB", count: 1 },
    { taskName: "stroop_short", country: "GB", count: 2 },
    { taskName: "navon_global_local", country: "GB", count: 1 }
]

test("the counts per task: summed over countries, only tasks the page offers", () => {
    const stats = tallyRankingsEntries([...LIVE, { taskName: "retired_task", country: "DE", count: 5 }, { taskName: "simon", country: "DE", count: 0 }], RANKED)
    assert.deepEqual([...stats.keys()].sort(), ["navon_global_local", "stroop_short", "visual_search_2afc"])
    assert.deepEqual(stats.get("visual_search_2afc"), { count: 4, countries: [{ code: "DE", count: 3 }, { code: "GB", count: 1 }] })
    assert.equal(stats.get("simon"), undefined)
    assert.deepEqual(rankingsStatsFromRows([{ country: "GB" }, { country: "DE" }, { country: "DE" }]), { count: 3, countries: [{ code: "DE", count: 2 }, { code: "GB", count: 1 }] })
})

test("decision 4: without ?task= the task with the most entries opens; ties keep the registry's order; none: the fallback", () => {
    const stats = tallyRankingsEntries(LIVE, RANKED)
    assert.equal(defaultRankingsTask(stats, RANKED, "stroop_short"), "visual_search_2afc")
    const tie = tallyRankingsEntries([{ taskName: "simon", country: "DE", count: 2 }, { taskName: "flanker", country: "DE", count: 2 }], RANKED)
    assert.equal(defaultRankingsTask(tie, RANKED, "stroop_short"), "flanker", "flanker comes before simon in the registry")
    assert.equal(defaultRankingsTask(new Map(), RANKED, "stroop_short"), "stroop_short")
    // the page's fallback is a task the rankings list
    const page = read("src/app/[locale]/rankings/page.tsx")
    assert.match(page, /const DEFAULT_TASK = "stroop_short"/)
    assert.notEqual(taskDefinitions.stroop_short.notRanked, true)
    assert.match(page, /const taskName = rankedTask\(searchParams\.task\) \?\? defaultRankingsTask\(stats, RANKED_TASK_NAMES, DEFAULT_TASK\)/)
})

test("decision 3: tabs for the tasks with entries, most first, at most six; the rest in the menu, each group alphabetical", () => {
    const name = (taskName: string) => taskName
    const stats = tallyRankingsEntries(LIVE, RANKED)
    const switcher = rankingsSwitcher(stats, RANKED, "visual_search_2afc", name, "de")
    assert.deepEqual(switcher.tabs, [
        { taskName: "visual_search_2afc", count: 4 },
        { taskName: "stroop_short", count: 2 },
        { taskName: "navon_global_local", count: 1 }
    ])
    assert.deepEqual(switcher.moreWithEntries, [])
    assert.deepEqual(switcher.withoutEntries, ["digit_span", "flanker", "n_back", "posner_cueing", "simon"])
    assert.equal(switcher.currentInMenu, false)
    assert.equal(rankingsSwitcher(stats, RANKED, "flanker", name, "de").currentInMenu, true)

    assert.equal(MAX_RANKINGS_TABS, 6)
    const many = tallyRankingsEntries(RANKED.map((taskName, index) => ({ taskName, country: "DE", count: index + 1 })), RANKED)
    const capped = rankingsSwitcher(many, RANKED, "stroop_short", name, "de")
    assert.equal(capped.tabs.length, 6)
    assert.deepEqual(capped.tabs.map((tab) => tab.count), [8, 7, 6, 5, 4, 3])
    assert.deepEqual(capped.moreWithEntries.map((task) => task.taskName), ["flanker", "stroop_short"])
    assert.deepEqual(capped.withoutEntries, [])
    assert.equal(capped.currentInMenu, true)
})

test("decision 5: the plot from two classes, for one class only with a lab range, never for the delay scale", () => {
    assert.equal(showRankingsPlot({ dotCount: 2, hasBenchmark: false, delayStage: false }), true)
    assert.equal(showRankingsPlot({ dotCount: 1, hasBenchmark: true, delayStage: false }), true)
    assert.equal(showRankingsPlot({ dotCount: 1, hasBenchmark: false, delayStage: false }), false)
    assert.equal(showRankingsPlot({ dotCount: 0, hasBenchmark: true, delayStage: false }), false)
    assert.equal(showRankingsPlot({ dotCount: 5, hasBenchmark: false, delayStage: true }), false)
    assert.equal(taskDefinitions.delay_discounting.distribution.valueFormat, "delayStage")
})

test("the plot: axis over the values and the band with 14 % air, nice ticks, numbered dots stacked when they touch", () => {
    // visual search: 13, 13, 17.5, 20.75 against 15–40
    const plot = rankingsPlot({
        dots: [13, 13, 17.5, 20.75].map((value, index) => ({ rank: index + 1, value, selected: index === 2 })),
        domainValues: [13, 13, 17.5, 20.75],
        benchmark: { min: 15, max: 40 }
    })
    // span 13..40 = 27, air 3.78 on each side: 9.22 .. 43.78
    const position = (value: number) => ((value - (13 - 27 * 0.14)) / (27 * 1.28)) * 100
    assert.ok(Math.abs(plot.dots[0].left - position(13)) < 1e-9)
    assert.ok(Math.abs(plot.band!.left - position(15)) < 1e-9)
    assert.ok(Math.abs(plot.band!.width - (position(40) - position(15))) < 1e-9)
    assert.deepEqual(plot.ticks.map((tick) => tick.value), [10, 15, 20, 25, 30, 35, 40])
    assert.ok(plot.ticksNarrow.length < plot.ticks.length, "fewer ticks on a phone")
    // equal values stack upwards; the dots keep their places in the list
    assert.deepEqual(plot.dots.map((dot) => [dot.rank, dot.level]), [[1, 0], [2, 1], [3, 0], [4, 0]])
    assert.equal(plot.dots[2].selected, true)
    assert.equal(plot.dotBottom(0), 36)
    assert.equal(plot.dotBottom(1), 58)
    assert.equal(plot.height, 104)
    assert.equal(plot.small, false)
    // on a phone dots stack earlier
    assert.ok(plot.dots.some((dot) => dot.levelNarrow > dot.level))
    assert.ok(plot.heightNarrow >= plot.height)
})

test("the plot: from 0 unless a value is negative; ticks without binary noise; many classes get small dots", () => {
    const positive = rankingsPlot({ dots: [{ rank: 1, value: 0.2, selected: false }, { rank: 2, value: 0.5, selected: false }], domainValues: [0.2, 0.5] })
    assert.ok(positive.ticks.every((tick) => String(tick.value).length <= 4), positive.ticks.map((tick) => tick.value).join())
    assert.ok(positive.ticks[0].value >= 0)
    const negative = rankingsPlot({ dots: [{ rank: 1, value: -12, selected: false }, { rank: 2, value: 30, selected: false }], domainValues: [-12, 30] })
    assert.ok(negative.ticks[0].value < 0)
    const many = rankingsPlot({
        dots: Array.from({ length: MAX_NUMBERED_DOTS + 1 }, (_, index) => ({ rank: index + 1, value: index, selected: false })),
        domainValues: []
    })
    assert.equal(many.small, true)
})

test("decision 6: the caption's extra sentence when a class lies below the lab range", () => {
    assert.equal(anyBelowRange([18, 31], { min: 100 }), true)
    assert.equal(anyBelowRange([100, 150], { min: 100 }), false)
    assert.equal(anyBelowRange([1], null), false)
    assert.equal(lookup(messages("de"), "pages.rankings.plot.below"), "Werte darunter sind bei kurzen Browser-Durchläufen üblich.")
})

test("the lab range in one notation: the page's decimal mark, no trailing zeros, as the tick labels", () => {
    // the page's formatNumber
    const format = (locale: string) => (value: number) => localiseDecimal(String(Math.round(value * 100) / 100), locale)
    assert.equal(rankingsRangeText({ min: 15, max: 40 }, format("de")), "15–40")
    assert.equal(rankingsRangeText({ min: 40, max: 120 }, format("de")), "40–120")
    assert.equal(rankingsRangeText({ min: 0.5, max: 1.25 }, format("de")), "0,5–1,25")
    assert.equal(rankingsRangeText({ min: 0.5, max: 1.25 }, format("en")), "0.5–1.25")
    const page = read("src/app/[locale]/rankings/page.tsx")
    assert.match(page, /const bandRange = benchmark \? rankingsRangeText\(benchmark, formatNumber\) : ""/)
    assert.doesNotMatch(page, /formatPresenterHistogramValue/)
})

test("the count line: while a filter is set, and when the listing stopped at its row limit", () => {
    assert.equal(showRankingsCount({ filtersActive: true, listed: 3, limit: 100, shown: 3, total: 7 }), true)
    // no filter, the whole list shown: no line
    assert.equal(showRankingsCount({ filtersActive: false, listed: 7, limit: 100, shown: 7, total: 7 }), false)
    // no filter, the listing cut at 100 of 150: the line says so
    assert.equal(showRankingsCount({ filtersActive: false, listed: 100, limit: 100, shown: 100, total: 150 }), true)
    // a count a moment newer than the cached list is no cut
    assert.equal(showRankingsCount({ filtersActive: false, listed: 7, limit: 100, shown: 7, total: 8 }), false)
    const page = read("src/app/[locale]/rankings/page.tsx")
    assert.match(page, /showRankingsCount\(\{ filtersActive, listed: listedRows\?\.length \?\? 0, limit: listingLimit, shown: rows\.length, total: taskStats\.count \}\)/)
    // the reset only with a filter
    assert.match(page, /\{filtersActive && \(\s*<a href=\{resetQuery\}/)
})

test("the task menu closes on Escape and on a click outside it; the switcher stays when the count query fails", () => {
    let focused = false
    const summary = { focus: () => { focused = true } }
    const details = { open: true, querySelector: () => summary }
    assert.equal(closeRankingsMenu(details, true), true)
    assert.equal(details.open, false)
    assert.equal(focused, true, "focus back on the summary after Escape")
    assert.equal(closeRankingsMenu(details, true), false, "a closed menu stays as it is")
    const client = read("src/components/rankings/RankingsMenuDismiss.tsx")
    assert.match(client, /event\.key !== "Escape"/)
    assert.match(client, /document\.addEventListener\("pointerdown", onPointerDown\)/)
    assert.match(client, /!details\.contains\(event\.target\)/)
    const page = read("src/app/[locale]/rankings/page.tsx")
    assert.match(page, /<details id=\{TASK_MENU_ID\}/)
    assert.match(page, /<RankingsMenuDismiss menuId=\{TASK_MENU_ID\} \/>/)
    // the counts' own failure hides only the tabs and the menu's groups, not the way to another task
    assert.match(page, /\{!serviceDown && \(\s*<nav aria-label=\{t\("taskLabel"\)\}/)
    assert.match(page, /\{countsKnown && \(\s*<p[^>]*>\{t\("withoutEntries"\)\}<\/p>/)
    const unknown = rankingsSwitcher(new Map(), RANKED, "flanker", (name) => name, "en")
    assert.deepEqual(unknown.tabs, [])
    assert.equal(unknown.withoutEntries.length, RANKED.length, "every ranked task stays in the menu")
    assert.equal(unknown.currentInMenu, true)
})

test("the page on phones: touch targets of 44 px, the switch label wraps, long column heads hyphenate", () => {
    const page = read("src/app/[locale]/rankings/page.tsx")
    // section 11: below md every link and control is at least min-h-11; the
    // desktop sizes of the canvas (32, 38, 40 px) only from md up. The table's
    // compare buttons (38 px) are shown from lg only.
    assert.doesNotMatch(page, /(?<![:\w-])min-h-(8|10)\b/, "32 and 40 px only as md: sizes")
    assert.equal((page.match(/(?<![:\w-])min-h-\[38px\]/g) ?? []).length, 2, "only the table's two compare links (lg) are 38 px without a phone size")
    assert.equal((page.match(/min-h-11 [^"`]*md:min-h-\[38px\]/g) ?? []).length, 2, "both menu groups")
    assert.match(page, /inline-flex min-h-11 items-center self-start md:min-h-8/, "the intro link")
    assert.match(page, /group\/coil inline-flex min-h-11 items-center no-underline md:min-h-0/, "the COIL link")
    // the switch's label: no shrink-0, its text wraps next to the switch (Spanish at 320 px)
    assert.match(page, /<label className="inline-flex min-h-11 min-w-0 max-w-full cursor-pointer items-center gap-2[^"]*">/)
    assert.match(page, /<span className="min-w-0 break-words">\{t\("settings\.filterLabel"\)\}<\/span>/)
    // the measure's column head breaks with a hyphen ("Gleichwertigkeits-zeit")
    assert.match(page, /<th scope="col" className="w-\[168px\] hyphens-auto break-words/)
})

test("the page: tabs and menu are links, filters apply without a button, countries in the page's language", () => {
    const page = read("src/app/[locale]/rankings/page.tsx")
    // each task is its own page: links with aria-current, not role="tab"
    assert.match(page, /<nav aria-label=\{t\("taskLabel"\)\}/)
    assert.match(page, /aria-current=\{active \? "page" : undefined\}/)
    assert.doesNotMatch(page, /role="tab"/)
    assert.match(page, /<details id=\{TASK_MENU_ID\} className="group relative/)
    // the GET form stays; its button only without JavaScript
    assert.match(page, /<form id=\{FILTER_FORM_ID\} method="get"/)
    assert.match(page, /<noscript>\s*<button type="submit"/)
    assert.match(page, /<RankingsFilterAutoSubmit formId=\{FILTER_FORM_ID\} \/>/)
    assert.match(read("src/components/rankings/RankingsFilterAutoSubmit.tsx"), /const SEARCH_PAUSE_MS = 400/)
    // only the countries that occur, named by Intl.DisplayNames
    assert.match(page, /new Intl\.DisplayNames\(\[intlTag\(locale\)\], \{ type: "region" \}\)/)
    assert.match(page, /const countryOptions = taskStats\.countries\.map/)
    assert.doesNotMatch(page, /COUNTRIES\.map\(/)
    // the flag (v0.34.0: or the globe of "International") has a text alternative
    assert.equal((page.match(/<CountryMark code=\{row\.country\} name=\{countryName\(row\.country\)\} \/>/g) ?? []).length, 2)
    const mark = read("src/components/rankings/CountryMark.tsx")
    assert.match(mark, /decorative \? \{ "aria-hidden": true as const \} : \{ role: "img" as const, "aria-label": name \}/)
    assert.match(page, /if \(code === INTERNATIONAL_COUNTRY_CODE\) return t\("auto\.international"\)/)
    // the switch's note only while it is on, tied to it
    assert.match(page, /aria-describedby=\{standardOnly \? "rankings-standard-note" : undefined\}/)
    assert.match(page, /\{standardOnly && \(\s*<p id="rankings-standard-note"/)
    // the count after filtering is a status region
    assert.match(page, /<p role="status"/)
    // the decimal mark of the page's language
    assert.match(page, /localiseDecimal\(String\(Math\.round\(value \* 100\) \/ 100\), locale\)/)
    assert.doesNotMatch(page, /: String\(Math\.round/)
})

test("the page: compare and COIL in words, the how-to section, and nothing of the two points the owner left out", () => {
    const page = read("src/app/[locale]/rankings/page.tsx")
    for (const key of ["compare.pick", "compare.open", "compare.selected", "compare.intro", "compare.chosen", "compare.hintActive", "compare.clear", "coil.linkedLabel", "coil.pendingLabel", "how.title", "createSession", "notVerified", "howLink", "tryTask", "summary", "otherTask", "withEntries", "withoutEntries"]) {
        assert.ok(page.includes(`t("${key}"`), key)
    }
    assert.match(page, /t\(`how\.step\$\{step\}Title`\)/)
    assert.match(page, /t\(`how\.step\$\{step\}Text`, \{ min: MIN_PUBLISH_PARTICIPANTS \}\)/)
    assert.match(page, /tExperimental\("resultNote"\)/)
    // decisions 10 and 11: no "Dein Eintrag", no empty-task block with a button
    assert.doesNotMatch(page, /ownEntry|emptyTask|readStoredPublications/)
    for (const locale of ["en", "de"]) {
        const rankings = (messages(locale).pages as Messages).rankings as Messages
        assert.equal(rankings.ownEntry, undefined, locale)
        assert.equal(rankings.emptyTask, undefined, locale)
    }
    // the dashboard's link to an entry (?task=…&a=…) still marks it
    assert.match(page, /const selectedId = UUID_PATTERN\.test\(rawSelected\) \? rawSelected : undefined/)
    assert.match(page, /href=\{withParams\(\{ a: row\.id \}\)\}/)
})

test("the count per task and country: the listing's conditions, grouped; null without a database or on an error", async () => {
    const globalWithDb = globalThis as typeof globalThis & { cogclassDb?: unknown }
    const previousUrl = process.env.DATABASE_URL
    const previousDb = globalWithDb.cogclassDb
    const captured: { where?: unknown; groupBy?: unknown[] } = {}
    try {
        delete process.env.DATABASE_URL
        assert.equal(await countPublishedSessionsByTaskAndCountry(), null)
        process.env.DATABASE_URL = "postgres://fake/never-connected"
        globalWithDb.cogclassDb = {
            select: () => ({
                from: () => ({
                    where: (condition: unknown) => {
                        captured.where = condition
                        return {
                            groupBy: async (...columns: unknown[]) => {
                                captured.groupBy = columns
                                // count(*) is a bigint: the driver hands a string
                                return [{ taskName: "visual_search_2afc", country: "DE", count: "3" }]
                            }
                        }
                    }
                })
            })
        }
        assert.deepEqual(await countPublishedSessionsByTaskAndCountry(), [{ taskName: "visual_search_2afc", country: "DE", count: 3 }])
        assert.equal(captured.groupBy?.length, 2)
        const source = read("src/lib/server/publish.ts")
        assert.match(source, /\.where\(and\(\.\.\.publicationListingConditions\(\{\}\)\)\)\s*\.groupBy\(publishedSessions\.taskName, publishedSessions\.country\)/)
        globalWithDb.cogclassDb = { select: () => { throw new Error("connection refused") } }
        const originalError = console.error
        console.error = () => {}
        try {
            assert.equal(await countPublishedSessionsByTaskAndCountry(), null)
        } finally {
            console.error = originalError
        }
    } finally {
        if (previousUrl === undefined) delete process.env.DATABASE_URL
        else process.env.DATABASE_URL = previousUrl
        globalWithDb.cogclassDb = previousDb
    }
})

test("the new texts, word for word from the handoff, in German and English", () => {
    const de = messages("de")
    const en = messages("en")
    assert.equal(lookup(de, "pages.rankings.compare.pick"), "Vergleichen")
    assert.equal(lookup(de, "pages.rankings.compare.open"), "Mit dieser vergleichen")
    assert.equal(lookup(en, "pages.rankings.compare.open"), "Compare with this one")
    assert.equal(lookup(de, "pages.rankings.coil.linkedLabel"), "COIL-Partner vergleichen")
    assert.equal(lookup(de, "pages.rankings.coil.pendingLabel"), "COIL: wartet auf den Partnerkurs")
    assert.equal(lookup(de, "pages.rankings.otherTask"), "Andere Aufgabe wählen")
    assert.equal(lookup(de, "pages.rankings.how.title"), "So kommt deine Klasse auf die Liste")
    assert.equal(lookup(de, "pages.rankings.how.step3Text"), "Innerhalb einer Minute. Du kannst ihn wieder zurückziehen.")
    assert.equal(lookup(de, "common.experimental.resultNote"), "Aufgabe in Erprobung: Ergebnisse bitte entsprechend vorsichtig einordnen.")
})
