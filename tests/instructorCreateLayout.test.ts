import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { listLocalizedTaskCatalogGroups } from "../src/lib/tasks/catalog"
import {
    changedSettingKeys,
    countLibrary,
    DEFAULT_LIBRARY_FILTER,
    filterLibraryGroups,
    isLibraryFiltered,
    isLibraryGroupOpen,
    matchesTested,
    nextRovingIndex,
    normalizeSearchValue,
    previewParagraph,
    resolveRovingTaskName,
    searchLibraryGroups,
    starterTasks,
    type LibraryFilter
} from "../src/lib/tasks/libraryView"

// v0.28.0 (the Create page redesign, owner decisions of 2026-11-16): two
// panes, the list with a category select and the switch "tested tasks only",
// the task list as one tab stop, the start view with the core tasks and one
// stable task view with the start bar at its foot. (v0.18.14 had a category
// rail with a kind switch and a preview that followed the pointer.)

type Messages = Record<string, unknown>

function readMessages(locale: "en" | "de"): Messages {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "messages", `${locale}.json`), "utf8").replace(/^﻿/, ""))
}

function lookup(messages: Messages, key: string): unknown {
    return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
}

function readSource(relativePath: string) {
    return fs.readFileSync(path.resolve(process.cwd(), relativePath), "utf8")
}

// the English catalog texts (the translator falls back to the built-in ones)
const groups = listLocalizedTaskCatalogGroups(() => {
    throw new Error("no messages")
})
const allTasks = groups.flatMap((group) => group.tasks)
const searched = searchLibraryGroups(groups, "")
const inTesting = allTasks.filter((entry) => entry.experimental)
const tested = allTasks.filter((entry) => !entry.experimental)

test("the unfiltered library: every task, a count per category, the whole library as the total", () => {
    const counts = countLibrary(searched, DEFAULT_LIBRARY_FILTER)
    assert.equal(counts.total, allTasks.length)
    assert.equal(counts.shown, allTasks.length)
    assert.equal(counts.allCategories, allTasks.length)
    for (const group of groups) {
        assert.equal(counts.categories[group.categoryId], group.tasks.length, group.categoryId)
    }
    const shown = filterLibraryGroups(searched, DEFAULT_LIBRARY_FILTER)
    assert.deepEqual(shown.map((group) => group.categoryId), groups.map((group) => group.categoryId))
    assert.equal(shown.reduce((sum, group) => sum + group.visibleTasks.length, 0), allTasks.length)
    assert.equal(isLibraryFiltered("", DEFAULT_LIBRARY_FILTER), false)
    assert.equal(isLibraryFiltered("   ", DEFAULT_LIBRARY_FILTER), false)
})

test("the switch 'tested tasks only' leaves out the tasks in testing; the select's numbers follow it, the total does not", () => {
    assert.ok(inTesting.length > 0 && tested.length > 0, "the catalog has tasks in testing and tested ones")
    assert.equal(matchesTested({ experimental: true }, true), false)
    assert.equal(matchesTested({ experimental: true }, false), true)
    assert.equal(matchesTested({ experimental: false }, true), true)

    const filter: LibraryFilter = { onlyTested: true, category: null }
    const shown = filterLibraryGroups(searched, filter)
    const names = shown.flatMap((group) => group.visibleTasks.map((entry) => entry.taskName))
    assert.deepEqual([...names].sort(), tested.map((entry) => entry.taskName).sort())
    assert.ok(shown.every((group) => group.visibleTasks.length > 0), "no empty group")

    const counts = countLibrary(searched, filter)
    assert.equal(counts.shown, tested.length)
    assert.equal(counts.allCategories, tested.length)
    assert.equal(counts.total, allTasks.length)
    for (const group of groups) {
        assert.equal(counts.categories[group.categoryId], group.tasks.filter((entry) => !entry.experimental).length, group.categoryId)
    }
    assert.equal(isLibraryFiltered("", filter), true)
})

test("a category narrows the rows; its option keeps the number a choice would show, the status counts against the library", () => {
    const attention = groups.find((group) => group.categoryId === "attention_selection")
    assert.ok(attention)
    const filter: LibraryFilter = { onlyTested: false, category: "attention_selection" }
    const shown = filterLibraryGroups(searched, filter)
    assert.deepEqual(shown.map((group) => group.categoryId), ["attention_selection"])
    assert.equal(shown[0].visibleTasks.length, attention.tasks.length)

    const counts = countLibrary(searched, filter)
    assert.equal(counts.shown, attention.tasks.length)
    assert.equal(counts.total, allTasks.length)
    // the other options do not change with the chosen category
    assert.deepEqual(counts.categories, countLibrary(searched, DEFAULT_LIBRARY_FILTER).categories)
    assert.equal(counts.allCategories, allTasks.length)
    assert.equal(isLibraryFiltered("", filter), true)

    // category and switch combine
    const both = countLibrary(searched, { onlyTested: true, category: "attention_selection" })
    assert.equal(both.shown, attention.tasks.filter((entry) => !entry.experimental).length)
    assert.equal(both.total, allTasks.length)
})

test("the search narrows rows and the select's numbers but never the total", () => {
    const stroopSearch = searchLibraryGroups(groups, "  STROOP ")
    const counts = countLibrary(stroopSearch, DEFAULT_LIBRARY_FILTER)
    assert.ok(counts.shown > 0)
    assert.ok(counts.shown < allTasks.length)
    assert.equal(counts.allCategories, counts.shown)
    assert.equal(counts.total, allTasks.length)
    assert.equal(isLibraryFiltered("  STROOP ", DEFAULT_LIBRARY_FILTER), true)
    const names = filterLibraryGroups(stroopSearch, DEFAULT_LIBRARY_FILTER).flatMap((group) => group.visibleTasks.map((entry) => entry.taskName))
    assert.ok(names.includes("stroop_short"))
    // the category label is searched too
    const byCategory = searchLibraryGroups(groups, "vigilance")
    assert.equal(byCategory.find((group) => group.categoryId === "attention_selection")?.visibleTasks.length, groups.find((group) => group.categoryId === "attention_selection")?.tasks.length)
    assert.equal(countLibrary(stroopSearch, { onlyTested: false, category: "conflict_control" }).categories.conflict_control, stroopSearch.find((group) => group.categoryId === "conflict_control")?.visibleTasks.length)
    // nothing matches: no rows, zero counts, no empty groups
    const none = searchLibraryGroups(groups, "zzzz-no-such-task")
    assert.deepEqual(filterLibraryGroups(none, DEFAULT_LIBRARY_FILTER), [])
    assert.equal(countLibrary(none, DEFAULT_LIBRARY_FILTER).shown, 0)
    assert.equal(countLibrary(none, DEFAULT_LIBRARY_FILTER).allCategories, 0)
    assert.equal(countLibrary(none, DEFAULT_LIBRARY_FILTER).total, allTasks.length)
    assert.equal(normalizeSearchValue("  Mental-Rotation (Letters) "), "mental rotation letters")
    // v0.29: umlauts and accents count as their plain letter, they no longer split the word
    assert.equal(normalizeSearchValue("Wörter"), normalizeSearchValue("worter"))
    assert.equal(normalizeSearchValue("mémoire"), "memoire")
})

test("the list is one tab stop: the focused or selected row, else the first", () => {
    const names = ["a", "b", "c"]
    assert.equal(resolveRovingTaskName(names, ["b", "c"]), "b")
    // a candidate filtered out of the list gives way to the next one
    assert.equal(resolveRovingTaskName(names, ["gone", "c"]), "c")
    assert.equal(resolveRovingTaskName(names, [null, undefined]), "a")
    assert.equal(resolveRovingTaskName([], ["a"]), null)
})

test("the arrow keys, Home and End move between the rows without wrapping", () => {
    assert.equal(nextRovingIndex(0, "ArrowDown", 3), 1)
    assert.equal(nextRovingIndex(2, "ArrowDown", 3), 2)
    assert.equal(nextRovingIndex(1, "ArrowUp", 3), 0)
    assert.equal(nextRovingIndex(0, "ArrowUp", 3), 0)
    assert.equal(nextRovingIndex(1, "Home", 3), 0)
    assert.equal(nextRovingIndex(0, "End", 3), 2)
    // other keys stay with the browser (Tab, Enter, Space, letters)
    for (const key of ["Tab", "Enter", " ", "a", "ArrowLeft"]) {
        assert.equal(nextRovingIndex(1, key, 3), null, key)
    }
    // the focus is not on a row, or there are none
    assert.equal(nextRovingIndex(-1, "ArrowDown", 3), null)
    assert.equal(nextRovingIndex(0, "ArrowDown", 0), null)
})

test("a category group: the lecturer's toggle wins; else open on a desktop, closed on a phone, open while the list is narrowed", () => {
    assert.equal(isLibraryGroupOpen(undefined, false, false), true)
    assert.equal(isLibraryGroupOpen(undefined, false, true), false)
    assert.equal(isLibraryGroupOpen(undefined, true, true), true)
    assert.equal(isLibraryGroupOpen(undefined, true, false), true)
    for (const filtered of [true, false]) {
        for (const compact of [true, false]) {
            assert.equal(isLibraryGroupOpen(true, filtered, compact), true)
            assert.equal(isLibraryGroupOpen(false, filtered, compact), false)
        }
    }
})

test("the start view holds the core tasks in the list's order", () => {
    const starters = starterTasks(groups)
    assert.deepEqual(starters.map((entry) => entry.taskName), allTasks.filter((entry) => entry.isCoreTask).map((entry) => entry.taskName))
    assert.equal(starters.length, 12)
    assert.ok(starters.every((entry) => entry.isCoreTask))
})

test("a changed setting is one whose value is not the task's default", () => {
    const defaults = { trials: 20, setSize: 8, practice: 1 }
    assert.deepEqual(changedSettingKeys({ ...defaults }, defaults), [])
    assert.deepEqual(changedSettingKeys({ ...defaults, trials: 24 }, defaults), ["trials"])
    assert.deepEqual(changedSettingKeys({ trials: 24, setSize: 12, practice: 1 }, defaults), ["trials", "setSize"])
    // a key the form does not hold yet counts as the default; one the task does not know is ignored
    assert.deepEqual(changedSettingKeys({ trials: 20, other: 3 }, defaults), [])
    assert.deepEqual(changedSettingKeys({}, defaults), [])
})

test("the paragraph under the name: description and principle, once when one says the other", () => {
    assert.equal(
        previewParagraph({ description: "Alerting, orienting, and conflict in one task", principle: "Attention is multi-component rather than unitary." }),
        "Alerting, orienting, and conflict in one task. Attention is multi-component rather than unitary."
    )
    // the principle repeats the description: the principle alone
    assert.equal(
        previewParagraph({ description: "Four knowledge questions", principle: "Four knowledge questions answered as whole-number estimates." }),
        "Four knowledge questions answered as whole-number estimates."
    )
    // the description holds the principle: the description alone, with a full stop
    assert.equal(previewParagraph({ description: "Colour words in coloured ink, named quickly", principle: "Colour words" }), "Colour words in coloured ink, named quickly.")
    assert.equal(previewParagraph({ description: "", principle: "Only a principle." }), "Only a principle.")
    assert.equal(previewParagraph({ description: "Only a description", principle: " " }), "Only a description.")
    // every task of the catalog gets a paragraph
    for (const entry of allTasks) {
        assert.ok(previewParagraph(entry).length > 0, entry.taskName)
    }
})

test("the page's texts exist in both languages; the owner's wordings stand", () => {
    const keys = [
        "library.title", "library.searchPlaceholder", "library.noMatches", "library.coreBadge", "library.coreExplainer",
        "library.allCategories", "library.categoryFilterLabel", "library.categoryOption", "library.onlyTested", "library.count",
        "library.countFiltered", "library.resetFilters", "library.legendCore", "library.backToList",
        "library.listLabel", "library.listHint", "library.studentsSee", "library.designRandom",
        "start.title", "start.text", "start.listNote", "start.step1", "start.step2", "start.step3",
        "selected.regionLabel", "selected.settingsTitle", "selected.noSettings", "selected.resetSettings", "selected.changedValue",
        "selected.optionsTitle", "selected.createButton", "selected.createHint", "selected.creatingButton", "selected.addLink",
        "selected.removeLink", "selected.showAll", "selected.showLess", "selected.teachingNotes",
        "selected.collectDemographics.label", "selected.collectDemographics.short", "selected.collectDemographics.hint",
        "selected.feedbackUrl.label", "selected.feedbackUrl.short", "selected.feedbackUrl.hint", "selected.feedbackUrl.placeholder",
        "selected.completionUrl.label", "selected.completionUrl.short", "selected.completionUrl.hint", "selected.completionUrl.placeholder",
        "selected.lessonLink.copyButton", "selected.lessonLink.copied", "selected.lessonLink.hint",
        "preview.studentsDo", "preview.classSees", "preview.tryFirst",
        "resume.titleShort", "resume.description", "resume.placeholder", "resume.button", "resume.storedTitle", "resume.storedCreated"
    ]
    const en = readMessages("en")
    const de = readMessages("de")
    for (const key of keys) {
        const english = lookup(en, `pages.instructor.${key}`)
        const german = lookup(de, `pages.instructor.${key}`)
        assert.equal(typeof english, "string", `en ${key}`)
        assert.equal(typeof german, "string", `de ${key}`)
        assert.ok((english as string).length > 0 && (german as string).length > 0, key)
    }
    for (const group of groups) {
        assert.equal(typeof lookup(en, `pages.instructor.library.categoryShort.${group.categoryId}`), "string", group.categoryId)
        assert.equal(typeof lookup(de, `pages.instructor.library.categoryShort.${group.categoryId}`), "string", group.categoryId)
    }
    // the German explainer names the badge it explains
    assert.match(lookup(de, "pages.instructor.library.coreExplainer") as string, new RegExp(`^${lookup(de, "pages.instructor.library.coreBadge") as string} `))
    // owner decisions of 2026-11-16: the switch, the button, the status word
    assert.equal(lookup(de, "pages.instructor.library.onlyTested"), "Nur erprobte Aufgaben")
    assert.equal(lookup(de, "pages.instructor.selected.createButton"), "Sitzung erstellen")
    assert.equal(lookup(en, "pages.instructor.selected.createButton"), "Create session")
    assert.equal(lookup(de, "common.experimental.badge"), "In Erprobung")
    assert.equal(lookup(en, "common.experimental.badge"), "In testing")
    // the button creates the session, the run starts on the dashboard: no "start" on it
    assert.doesNotMatch(lookup(de, "pages.instructor.selected.createButton") as string, /start/i)
    assert.doesNotMatch(lookup(en, "pages.instructor.selected.createButton") as string, /start/i)
    // the list's key hint does not promise a setup step any more
    assert.doesNotMatch(lookup(de, "pages.instructor.library.listHint") as string, /einrichten/i)
    assert.doesNotMatch(lookup(en, "pages.instructor.library.listHint") as string, /sets? (one|it) up/i)
    // the two link options are named without "(optional)": the row's button says "Add"
    for (const key of ["selected.feedbackUrl.label", "selected.completionUrl.label"]) {
        assert.doesNotMatch(lookup(de, `pages.instructor.${key}`) as string, /optional/i, key)
        assert.doesNotMatch(lookup(en, `pages.instructor.${key}`) as string, /optional/i, key)
    }
})

test("the create page: two panes, a click selects, nothing follows the pointer", () => {
    const source = readSource("src/app/_screens/instructor-page.tsx")
    // Tailwind only sees written-out classes: no interpolated variant prefixes
    assert.doesNotMatch(source, /\$\{[A-Za-z_]+\}:/)
    assert.match(source, /data-workspace="wide"/)
    // the list's width per window width, the task view takes the rest
    assert.match(source, /lg:w-\[clamp\(330px,30vw,410px\)\]/)
    // no hover preview, no rail, no "Set up this task"
    assert.doesNotMatch(source, /onMouseEnter|onPointerEnter|onMouseOver/)
    assert.doesNotMatch(source, /rail-folded|rail-expanded|rail-toggle|data-rail-expanded|data-task-setup/)
    assert.doesNotMatch(source, /preview\.setUp|preview\.heading|selected\.startButton|selected\.lifetimeHint|teachingLevelLabel/)
    // a row is a button that says whether it is chosen
    assert.match(source, /aria-pressed=\{selected\}/)
    assert.match(source, /data-task-row=\{task\.taskName\}/)
    // the filters: a native select with a name, a switch
    assert.match(source, /<select\s+value=\{libraryFilter\.category \?\? ""\}/)
    assert.match(source, /aria-label=\{t\("library\.categoryFilterLabel"\)\}/)
    assert.match(source, /role="switch"\s+aria-checked=\{libraryFilter\.onlyTested\}/)
    // the count is a status region
    assert.match(source, /<span role="status"/)
    // the start bar holds the primary button, the lesson link and the task time
    const bar = source.slice(source.indexOf("data-start-bar"))
    assert.match(bar, /t\("selected\.createButton"\)/)
    assert.match(bar, /handleCopyLessonLink/)
    assert.match(bar, /aria-live="polite"/)
    assert.match(bar, /role="alert"/)
    // below lg the start bar keeps to the foot of the window, above the home indicator; the tall backup-code
    // block stays in the flow instead (it would cover a phone's whole view)
    assert.match(bar, /pb-\[max\(0\.75rem,env\(safe-area-inset-bottom\)\)\][^"]*lg:static/)
    assert.match(bar, /unsavedKey \? "static" : "sticky bottom-0"/)
    // how long a created session waits stands next to the button on every screen (v0.28.1): once, in the bar,
    // with no breakpoint that hides it
    assert.equal(source.split('t("selected.createHint"').length - 1, 1)
    assert.match(bar, /<p data-create-hint="" className="text-\[13px\] leading-snug text-muted-foreground">\{t\("selected\.createHint", \{ hours: CREATED_MAX_AGE_HOURS \}\)\}<\/p>/)
    // below sm the buttons take a row of their own at full width, from sm the bar is one row
    assert.match(bar, /gap-y-2\.5 sm:flex-nowrap"/)
    assert.match(bar, /flex-\[1_1_100%\] items-center gap-2\.5 sm:flex-\[0_0_auto\]/)
    // a field that takes the focus is scrolled clear of the bar (WCAG 2.2, 2.4.11); the bar's height is
    // measured, since its hint wraps differently per width and language
    assert.match(readSource("src/app/globals.css"), /@media \(max-width: 1023\.98px\) \{\s*html:has\(\[data-workspace\]\[data-task-open\]\) \{\s*scroll-padding-bottom: calc\(var\(--start-bar-height, 6\.5rem\) \+ 2rem\);/)
    assert.match(source, /ref=\{startBarRef\}\s+data-start-bar=""/)
    assert.match(source, /root\.style\.setProperty\("--start-bar-height", `\$\{Math\.round\(element\.getBoundingClientRect\(\)\.height\)\}px`\)/)
    assert.match(source, /data-task-open=\{taskOnly \? "" : undefined\}/)
    // "Try it first" opens a new tab: the form lives in memory
    assert.match(source, /href=\{`\/\$\{locale\}\/try\/\$\{activeTaskDef\.taskName\}`\}\s+target="_blank"/)
})

test("the create page keeps each task's settings while it is open, and offers the defaults back", () => {
    const source = readSource("src/app/_screens/instructor-page.tsx")
    assert.match(source, /const \[taskConfigs, setTaskConfigs\] = useState<Record<string, Record<string, number>>>\(\{\}\)/)
    // choosing a task does not reset anything
    const change = source.slice(source.indexOf("const handleTaskChange"), source.indexOf("const handleBackToList"))
    assert.doesNotMatch(change, /setTaskConfigs|cloneDefaultConfig|setMaterialChoices/)
    // "Restore defaults" drops the task's own settings and its material language;
    // v0.29.0: and the values entered for a task with dependent defaults (Posner cueing's cue type)
    const reset = source.slice(source.indexOf("const handleResetSettings"), source.indexOf("const filtered ="))
    assert.match(reset, /delete next\[selectedTask\]/)
    assert.equal(reset.match(/delete next\[selectedTask\]/g)?.length, 3)
    assert.match(reset, /setEditedSettings\(/)
    assert.match(source, /\{settingsChanged && \(/)
    assert.match(source, /changed=\{changedKeys\.includes\(field\.key\)\}/)
    // nothing of it is stored in the browser
    assert.doesNotMatch(source, /sessionStorage/)
    assert.equal(source.match(/localStorage\.setItem/g)?.length, 1, "only the what's-new dismissal is stored")
})

test("review fixes: the next task opens at its top, a task without material languages has no material choice, one session per click", () => {
    const source = readSource("src/app/_screens/instructor-page.tsx")
    // the scrolling body is one node for every task: its position must not carry over
    assert.match(source, /useEffect\(\(\) => \{\s*if \(taskBodyRef\.current\) taskBodyRef\.current\.scrollTop = 0\s*\}, \[selectedTask\]\)/)
    assert.match(source, /<div ref=\{taskBodyRef\}[^>]*data-task-body=""/)
    // a template of a task without the setting brings "device": no choice, no "Restore defaults", nothing in the request
    assert.match(source, /const hasMaterialSetting = selectedTask \? sessionMaterialLanguagesOf\(selectedTask\)\.length > 0 : false/)
    assert.match(source, /const materialChoiceValue = selectedTask && hasMaterialSetting\s*\?/)
    // while the dashboard opens the button stays off; it comes back should the navigation fail
    const create = source.slice(source.indexOf("const handleCreateSession"), source.indexOf("const handleJoinSession"))
    assert.match(create, /dashboardOpens = true\s*router\.push\(/)
    assert.match(create, /if \(dashboardOpens\) \{[\s\S]*?window\.setTimeout\(\(\) => setLoading\(false\), 8000\)[\s\S]*?\} else \{\s*setLoading\(false\)/)
    // choosing another task keeps a create error (it may be about the links, which stay)
    const change = source.slice(source.indexOf("const handleTaskChange"), source.indexOf("const handleBackToList"))
    assert.doesNotMatch(change, /setCreateError/)
    // a start tile leaves with the start view: the task's name takes the focus
    assert.match(change, /else if \(pickedFrom === "tile"\) \{\s*focusTaskTitleRef\.current = true/)
    // the two reset buttons leave the page under the focus: it moves to something that stays
    assert.match(source, /searchInputRef\.current\?\.focus\(\)/)
    assert.match(source, /settingsTitleRef\.current\?\.focus\(\)/)
    // the popover closes when the focus moves on by Tab
    assert.match(source, /if \(resumeOpen && event\.relatedTarget instanceof Node && !event\.currentTarget\.contains\(event\.relatedTarget\)\) setResumeOpen\(false\)/)
    // the hint is inside the label: no second reading through aria-describedby
    assert.doesNotMatch(source, /collect-demographics-hint/)
    // the legend's in-testing line is the status' own short text
    const legend = source.slice(source.indexOf("data-library-legend"))
    // v0.31.4: the legend is the last part of the scrolling list, not a fixed foot of the card
    const scrolling = source.slice(source.indexOf('data-library-scroll=""'), source.indexOf("data-library-legend"))
    assert.ok(scrolling.length > 0 && !scrolling.includes("</section>"))
    assert.match(source, /className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-y-auto" data-library-scroll=""/)
    assert.match(source, /text-muted-foreground lg:mt-auto" data-library-legend="">/)
    assert.match(legend, /^data-library-legend="">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/)
    assert.match(legend, /\{formatLabelColon\(translateTask, inTestingLabel\)\} \{inTestingTitle\}/)
    assert.equal(lookup(readMessages("de"), "pages.instructor.library.legendInTesting"), undefined)
})

test("the demographic questions are on for a fresh page; a lesson link or a template sets them as its session had them", () => {
    const source = readSource("src/app/_screens/instructor-page.tsx")
    assert.match(source, /const \[collectDemographics, setCollectDemographics\] = useState\(true\)/)
    assert.match(source, /setCollectDemographics\(incomingCollectDemographics === true\)/)
    // the lesson link carries the choice only when it is on, as before: a link without it opens with the box off
    assert.match(source, /collectDemographics: collectDemographics \|\| undefined/)
})

test("the pinned workspace follows what stands above it and has a floor; the rail's variants are gone from the Tailwind config", () => {
    const experience = readSource("src/components/ui/experience.tsx")
    // v0.31.4: a floor of 36rem (30rem squeezed the task list to less than one row in a window of 1024 x 600)
    assert.match(experience, /VIEWPORT_PINNED_WORKSPACE = "lg:h-\[max\(calc\(100dvh_-_var\(--workspace-top,104px\)_-_17px\),36rem\)\] lg:flex-none lg:min-h-0"/)
    // the page measures its own top (a notice band above it must not push the start bar below the fold)
    const page = readSource("src/app/_screens/instructor-page.tsx")
    assert.match(page, /element\.style\.setProperty\("--workspace-top", `\$\{top\}px`\)/)
    assert.match(page, /observer\?\.observe\(document\.body\)/)
    assert.match(page, /<div\s+ref=\{workspaceRef\}\s+data-workspace="wide"/)
    const config = readSource("tailwind.config.ts")
    assert.doesNotMatch(config, /rail-folded|rail-expanded|rail-toggle|addVariant/)
    const css = readSource("src/app/globals.css")
    assert.match(css, /body:has\(\[data-workspace="wide"\]\) main \{\s*max-width: 1440px;/)
})

test("the in-testing mark: one drawing, a text alternative where it stands alone", () => {
    const mark = readSource("src/components/ui/in-testing.tsx")
    assert.match(mark, /role=\{label \? "img" : undefined\}/)
    assert.match(mark, /aria-hidden=\{label \? undefined : true\}/)
    // the half that is filled
    assert.match(mark, /<path d="M12 3\.5a8\.5 8\.5 0 0 1 0 17Z" fill="currentColor" stroke="none" \/>/)
    const source = readSource("src/app/_screens/instructor-page.tsx")
    // in a row the mark stands alone and carries the status word
    assert.match(source, /<InTestingIcon label=\{inTestingLabel\} \/>/)
    // in the task's head the word is written out
    assert.match(source, /<InTestingBadge label=\{inTestingLabel\}/)
    assert.doesNotMatch(source, /FlaskConical/)
})
