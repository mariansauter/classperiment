import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { getTaskCatalogEntry, listTaskCatalogEntries } from "../src/lib/tasks/catalog"
import { TASK_LINK_PARAM, classLinkPath, readTaskLink } from "../src/lib/taskLink"

// v0.36.3: what seven lecturers stumbled over in the interviews of December
// 2026 (owner decisions of 2026-12-22). The header names its entries, the
// catalogue leads to a session, Start says what it does, the projector can
// start, and the tools section has a name that says what is in it.

const LOCALES = ["en", "de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"] as const
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8")
const messagesOf = (locale: string) => JSON.parse(read(`messages/${locale}.json`).replace(/^\uFEFF/, ""))
const isTask = (taskName: string) => Boolean(getTaskCatalogEntry(taskName))

test("the task link names the task and nothing else", () => {
    assert.equal(TASK_LINK_PARAM, "task")
    assert.equal(classLinkPath("flanker"), "/instructor?task=flanker")
    assert.equal(classLinkPath("navon_global_local"), "/instructor?task=navon_global_local")
})

test("a Create page address chooses a task only when it names one and carries no setup", () => {
    const none = { task: null, preset: null, template: null }
    assert.equal(readTaskLink({ ...none, task: "flanker" }, isTask), "flanker")
    assert.equal(readTaskLink(none, isTask), null)
    assert.equal(readTaskLink({ ...none, task: "" }, isTask), null)
    // a lesson link or a template carries a whole setup and wins
    assert.equal(readTaskLink({ task: "flanker", preset: "abc", template: null }, isTask), null)
    assert.equal(readTaskLink({ task: "flanker", preset: null, template: "ABC123" }, isTask), null)
    // an address is typed by anyone: no task, odd characters, a very long name
    assert.equal(readTaskLink({ ...none, task: "no_such_task" }, isTask), null)
    assert.equal(readTaskLink({ ...none, task: "Flanker" }, isTask), null)
    assert.equal(readTaskLink({ ...none, task: "flanker<script>" }, () => true), null)
    assert.equal(readTaskLink({ ...none, task: "../flanker" }, () => true), null)
    assert.equal(readTaskLink({ ...none, task: "a".repeat(65) }, () => true), null)
})

test("every task of the catalogue can be linked", () => {
    const tasks = listTaskCatalogEntries()
    assert.ok(tasks.length >= 80)
    for (const task of tasks) {
        const address = new URL(classLinkPath(task.taskName), "https://example.org")
        const linked = readTaskLink({ task: address.searchParams.get(TASK_LINK_PARAM), preset: null, template: null }, isTask)
        assert.equal(linked, task.taskName)
    }
})

test("the header names its three entries", () => {
    const en = messagesOf("en").common.nav
    const de = messagesOf("de").common.nav
    assert.deepEqual([en.student, en.try, en.instructor], ["Join", "Tasks", "Create session"])
    assert.deepEqual([de.student, de.try, de.instructor], ["Beitreten", "Aufgaben", "Sitzung erstellen"])
    for (const locale of LOCALES) {
        const nav = messagesOf(locale).common.nav
        // three different words, and short: the header holds them on a phone
        assert.equal(new Set([nav.student, nav.try, nav.instructor]).size, 3, locale)
        for (const label of [nav.student, nav.try, nav.instructor]) {
            assert.ok(label.length > 0 && label.length <= 18, `${locale}: ${label}`)
        }
        // the short form of the third entry on narrow phones: one word, and
        // part of the long form, so a voice command for what is seen still fits
        assert.ok(nav.instructorShort.length > 0 && nav.instructorShort.length <= 10, `${locale}: ${nav.instructorShort}`)
        assert.ok(nav.instructor.toLowerCase().includes(nav.instructorShort.toLowerCase()), `${locale}: ${nav.instructorShort} in ${nav.instructor}`)
    }
    const header = read("src/components/brand/HeaderNav.tsx")
    assert.match(header, /aria-hidden="true" className="min-\[400px\]:hidden"[^>]*>\{link\.shortLabel\}/)
    assert.match(header, /className="sr-only min-\[400px\]:not-sr-only"[^>]*>\{link\.label\}/)
})

test("the new texts stand in all ten languages", () => {
    for (const locale of LOCALES) {
        const messages = messagesOf(locale)
        const session = messages.pages.instructorSession
        const texts: Record<string, unknown> = {
            catalogueLink: messages.pages.try.catalog.classLink,
            taskLink: messages.pages.try.classLink,
            startHint: session.controls.startHint,
            toolsTitle: session.overview.utilities.title,
            toolsNewTab: session.overview.utilities.opensNewTab,
            projectorStart: session.projector.startButton,
            projectorExit: session.projector.exitButton,
            legendColours: messages.pages.instructor.library.legendColours,
            tryNewTab: messages.pages.instructor.preview.opensNewTab
        }
        for (const [name, text] of Object.entries(texts)) {
            assert.equal(typeof text, "string", `${locale}: ${name}`)
            assert.ok((text as string).trim().length > 0, `${locale}: ${name}`)
        }
        // the start sentence names the button as the button is named
        assert.ok((texts.startHint as string).includes(session.controls.start), `${locale}: the start sentence names "${session.controls.start}"`)
    }
    assert.equal(messagesOf("en").pages.instructorSession.overview.utilities.title, "Export and session")
    assert.equal(messagesOf("de").pages.instructorSession.overview.utilities.title, "Export und Sitzung")
    // German says du
    const de = messagesOf("de")
    assert.match(de.pages.try.catalog.classLink, /deinem Kurs/)
    assert.match(de.pages.try.classLink, /deinem Kurs/)
})

test("the catalogue and the task page lead to the Create page", () => {
    const catalogue = read("src/app/[locale]/try/page.tsx")
    assert.match(catalogue, /data-try-class-link=""/)
    assert.match(catalogue, /href=\{`\/\$\{locale\}\/instructor`\}/)
    assert.match(catalogue, /t\("classLink"\)/)

    const taskPage = read("src/app/_screens/try-task-page.tsx")
    assert.match(taskPage, /classLinkPath\(taskEntry\.taskName\)/)
    // not in a session's preview: its lecturer has a session already
    assert.match(taskPage, /\{!isPreview && !previewSessionCode && \(\s*<p[^>]*data-try-class-link=""/)

    const createPage = read("src/app/_screens/instructor-page.tsx")
    assert.match(createPage, /searchParams\.get\(TASK_LINK_PARAM\)/)
    assert.match(createPage, /readTaskLink\(\s*\{ task: taskParam, preset: presetParam, template: templateCode \}/)
    assert.match(createPage, /data-library-legend-colours=""/)
    assert.match(createPage, /title=\{t\("preview\.opensNewTab"\)\}/)
})

test("the dashboard explains Start, and the projector can start and lead back", () => {
    const dashboard = read("src/app/_screens/instructor/session/session-page.tsx")
    // the sentence stands only while the session waits and Start can be clicked
    assert.match(dashboard, /const showStartHint = meta\.status === "created" && !isReadOnly && !versionOutdated/)
    assert.match(dashboard, /\{showStartHint && \(\s*<p id="start-hint"[^>]*data-start-hint=""/)
    assert.match(dashboard, /aria-describedby=\{showStartHint \? "start-hint" : undefined\}/)
    assert.match(dashboard, /t\("overview\.utilities\.opensNewTab"\)/)
    // the projector starts under the same conditions as the dashboard's button
    assert.match(dashboard, /canStart=\{!isReadOnly && pendingAction === null && meta\.status === "created" && !versionOutdated\}/)
    assert.match(dashboard, /onStart=\{\(\) => void executeAction\("start"\)\}/)

    const projector = read("src/app/_screens/instructor/session/projector-view.tsx")
    assert.match(projector, /\{canStart && onStart && \(\s*<button/)
    assert.match(projector, /data-projector-start=""/)
    // a click on the start button never leaves the projector
    const startButton = projector.slice(projector.indexOf("{canStart && onStart && ("), projector.indexOf('data-projector-start=""'))
    assert.match(startButton, /event\.stopPropagation\(\)\s*onStart\(\)/)
    assert.match(projector, /t\("projector\.exitButton"\)/)
})
