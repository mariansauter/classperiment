import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { createTranslator } from "next-intl"

import { listLocalizedTaskCatalogGroups } from "../src/lib/tasks/catalog"
import { matchesTaskQuery, normalizeSearchValue, searchLibraryGroups } from "../src/lib/tasks/libraryView"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { searchKeywordText, TASK_SEARCH_KEYWORDS } from "../src/lib/tasks/taskSearchKeywords"
import { filterTrySections, matchesTryQuery, type TryCatalogSection } from "../src/lib/tasks/tryCatalogView"
import { loadMerged } from "./helpers/messages"

// v0.32.0 (a lecturer's wish): the Gabor task could not be found under /try,
// whose search read only the neutral student name ("Spot the Stripes"), and
// "Psychophysik" found nothing there (the Create page found the perception
// category, whose name holds the word). Both searches now also read the
// scientific name (on /try, where it is not shown) and keywords per task.

function groupsOf(locale: "en" | "de") {
    const translator = createTranslator({ locale, messages: loadMerged(locale) as never })
    return listLocalizedTaskCatalogGroups((key) => translator(key as never), locale)
}

// the rows of /try as the page builds them (src/app/[locale]/try/page.tsx)
function trySections(locale: "en" | "de"): TryCatalogSection[] {
    return groupsOf(locale).map((group) => ({
        categoryId: group.categoryId,
        label: group.label,
        tasks: group.tasks.map((task) => ({
            taskName: task.taskName,
            name: task.displayName,
            description: task.description,
            duration: null,
            durationSpoken: null,
            isCoreTask: task.isCoreTask,
            experimental: task.experimental,
            materialBadge: null,
            ...(task.instructorName && task.instructorName !== task.displayName ? { scientificName: task.instructorName, studentNameLine: `Students see: ${task.displayName}` } : {}),
            searchTerms: [task.instructorName ?? "", group.label, searchKeywordText(task.taskName)].filter(Boolean).join(" ")
        }))
    }))
}

const foundOnTry = (locale: "en" | "de", query: string) => filterTrySections(trySections(locale), query, false).flatMap((section) => section.visibleTasks.map((task) => task.taskName))
const foundOnCreate = (locale: "en" | "de", query: string) => searchLibraryGroups(groupsOf(locale), query).flatMap((group) => group.visibleTasks.map((task) => task.taskName))

test("every registered task has search keywords, and no entry names a task that does not exist", () => {
    const registered = Object.keys(taskDefinitions).sort()
    assert.deepEqual(Object.keys(TASK_SEARCH_KEYWORDS).sort(), registered)
    for (const [taskName, keywords] of Object.entries(TASK_SEARCH_KEYWORDS)) {
        assert.ok(keywords.length >= 5, `${taskName}: ${keywords.length} keywords`)
        assert.equal(new Set(keywords.map((keyword) => normalizeSearchValue(keyword))).size, keywords.length, `${taskName}: a keyword twice`)
        for (const keyword of keywords) {
            assert.ok(keyword.trim() === keyword && keyword.length >= 2 && keyword.length <= 40, `${taskName}: ${JSON.stringify(keyword)}`)
            // a keyword must be findable as typed: the search compares normalised text
            assert.ok(normalizeSearchValue(keyword).length >= 2, `${taskName}: ${JSON.stringify(keyword)} is empty after normalising`)
        }
    }
    assert.equal(searchKeywordText("no_such_task"), "")
    assert.equal(searchKeywordText("constructor"), "")
})

test("the wish itself: \"Gabor\" and \"Psychophysik\" find the Gabor task in both searches and both languages", () => {
    for (const locale of ["en", "de"] as const) {
        for (const query of ["Gabor", "gabor", "Psychophysik", "psychophysics", "Kontrastschwelle", "psychometric function"]) {
            assert.ok(foundOnTry(locale, query).includes("gabor_contrast"), `/try ${locale}: ${query}`)
            assert.ok(foundOnCreate(locale, query).includes("gabor_contrast"), `create ${locale}: ${query}`)
        }
    }
    // owner decision of 2026-12-06: the row's heading is the scientific name, the students' name stands under it
    const row = trySections("de").flatMap((section) => section.tasks).find((task) => task.taskName === "gabor_contrast")!
    assert.equal(row.name, "Streifen erkennen")
    assert.equal(row.scientificName, "Gabor-Muster: Kontrast und Erkennbarkeit")
    assert.ok(row.studentNameLine!.includes("Streifen erkennen"))
    assert.ok(row.searchTerms!.includes("Gabor-Muster"))
    // a task with one name for everyone has no second line
    const stroop = trySections("de").flatMap((section) => section.tasks).find((task) => task.taskName === "stroop_short")!
    assert.equal(stroop.scientificName, undefined)
    assert.equal(stroop.studentNameLine, undefined)
})

test("a field finds its tasks: psychophysics lists more than one, and a search stays narrow", () => {
    const psychophysics = foundOnTry("de", "Psychophysik")
    for (const taskName of ["gabor_contrast", "signal_detection", "motion_decision", "mueller_lyer", "visual_masking", "prior_entry", "color_report"]) {
        assert.ok(psychophysics.includes(taskName), taskName)
    }
    assert.ok(psychophysics.length < 15, String(psychophysics.length))
    // classic names and abbreviations
    assert.deepEqual(foundOnTry("en", "Zhang Luck"), ["color_report"])
    assert.ok(foundOnTry("en", "Treisman").includes("visual_search_2afc"))
    assert.ok(foundOnTry("de", "Wechselkosten").includes("task_switching"))
    assert.ok(foundOnTry("en", "WCST").includes("card_sorting"))
    assert.ok(foundOnTry("de", "Linda").includes("representativeness"))
    assert.ok(foundOnCreate("en", "pseudoneglect").includes("line_bisection"))
    // the scientific name on /try, where the row shows another one
    assert.ok(foundOnTry("en", "Stroop").includes("stroop_short"))
    assert.ok(foundOnTry("de", "Flanker").includes("flanker"))
    // nonsense finds nothing
    assert.deepEqual(foundOnTry("de", "qqqzzz"), [])
    assert.deepEqual(foundOnCreate("en", "qqqzzz"), [])
})

test("the two match functions: keywords count, and a row without search terms behaves as before", () => {
    const task = { taskName: "gabor_contrast", instructorName: "X", displayName: "Y", principle: "", studentAction: "", projectorOutput: "", isCoreTask: false, experimental: true }
    assert.ok(matchesTaskQuery(task, "Perception", normalizeSearchValue("Psychophysik")))
    assert.ok(!matchesTaskQuery({ ...task, taskName: "no_such_task" }, "Perception", normalizeSearchValue("Psychophysik")))
    assert.ok(matchesTryQuery({ name: "Spot the Stripes", description: "", searchTerms: "Gabor patches psychophysics" }, "gabor"))
    assert.ok(!matchesTryQuery({ name: "Spot the Stripes", description: "" }, "gabor"))
    assert.ok(matchesTryQuery({ name: "Spot the Stripes", description: "" }, "stripes"))
})

test("the catalogue page hands both names and the search terms to its rows; the search terms are never shown", () => {
    const page = fs.readFileSync(path.resolve(process.cwd(), "src/app/[locale]/try/page.tsx"), "utf8")
    assert.match(page, /searchTerms: \[task\.instructorName \?\? "", categoryLabel, searchKeywordText\(task\.taskName\)\]\.filter\(Boolean\)\.join\(" "\)/)
    assert.match(page, /tasks: group\.tasks\.map\(\(task\) => toRow\(task, group\.label\)\)/)
    assert.match(page, /scientificName: task\.instructorName, studentNameLine: translateTask\("pages\.instructor\.library\.studentsSee" as never, \{ name: task\.displayName \} as never\)/)
    const browser = fs.readFileSync(path.resolve(process.cwd(), "src/components/try/TryCatalogBrowser.tsx"), "utf8")
    assert.match(browser, /\{task\.scientificName \?\? task\.name\}/)
    assert.match(browser, /data-try-student-name="">\{task\.studentNameLine\}/)
    // no component renders the search terms
    for (const file of fs.readdirSync(path.resolve(process.cwd(), "src/components/try"))) {
        const source = fs.readFileSync(path.resolve(process.cwd(), "src/components/try", file), "utf8")
        assert.ok(!source.includes("searchTerms"), file)
    }
})
