import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { codebookTaskNames, descriptionText, showsEnglishDescriptions, taskCodebook } from "../src/lib/codebook/codebookData"
import { TASK_COLUMN_DESCRIPTIONS } from "../src/lib/codebook/columnDescriptions"
import { GENERIC_COLUMNS, SUMMARY_COLUMNS_AFTER } from "../src/lib/codebook/genericColumns"
import { TASK_SUMMARY_COLUMNS } from "../src/lib/codebook/summaryColumns"
import { buildSessionCsv } from "../src/lib/server/sessionCsv"
import { PUBLIC_PAGE_PATHS, SITEMAP_PAGE_PATHS } from "../src/lib/seo"
import { getTaskDefinition, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { readMessages } from "./helpers/messages"

// v0.25.0 (owner decisions 1 and 2, LEC-7): the codebook pages
// /<locale>/codebook and /<locale>/codebook/<task>. Their content comes from
// the task data and the export module; these tests keep the two in step.

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")

function header(taskName: string, isTest: boolean): string[] {
    return buildSessionCsv({ sessionCode: "ABC123", taskName, config: {}, isTest }, [], [], "comma").split("\r\n")[0].split(",")
}

// the codebook name of a fixed column of the file (a prefix for the per-factor
// and per-setting columns), or null for a summary column
function genericName(column: string): string | null {
    if (column.startsWith("assigned_")) return "assigned_"
    if (column.startsWith("setting_")) return "setting_"
    return GENERIC_COLUMNS.some((generic) => generic.name === column) ? column : null
}

test("codebook pages: the columns of every file are the export's fixed columns, in the file's order", () => {
    // a test session of a task with a random assignment, a closing reveal and settings has every fixed column
    const full = Object.keys(taskDefinitions).find((taskName) => {
        const definition = taskDefinitions[taskName]
        return definition.closesAtReveal === true && definition.configFields.length > 0 && header(taskName, false).some((column) => column.startsWith("assigned_"))
    })
    assert.ok(full, "a task with every kind of fixed column")
    const columns = header(full, true)
    const fixed = [...new Set(columns.map(genericName).filter((name): name is string => name !== null))]
    assert.deepEqual(fixed, GENERIC_COLUMNS.map((column) => column.name))
    // a live session of a task without either has the rest, still in this order
    const plain = [...new Set(header("stroop_short", false).map(genericName).filter((name): name is string => name !== null))]
    assert.deepEqual(plain, GENERIC_COLUMNS.filter((column) => !column.onlyIn || column.onlyIn === "settings").map((column) => column.name))
    for (const column of GENERIC_COLUMNS) {
        assert.equal(column.onlyIn === "testSessions", column.name === "simulated", column.name)
        assert.ok(column.en.length > 40 && column.de.length > 40, column.name)
        assert.doesNotMatch(column.en + column.de, /—|–| - /, column.name)
        assert.doesNotMatch(column.de, /\d( )?%/, column.name)
    }
    // the summary columns sit after material_language, before the quality columns
    const names = GENERIC_COLUMNS.map((column) => column.name)
    assert.equal(names[names.indexOf(SUMMARY_COLUMNS_AFTER) + 1], "quality_suspectRate")
})

test("codebook pages: every task has a page with its version, its summary columns and its settings columns", () => {
    assert.deepEqual(codebookTaskNames(), Object.keys(taskDefinitions).sort())
    assert.deepEqual(codebookTaskNames(), Object.keys(TASK_SUMMARY_COLUMNS).sort())
    for (const taskName of codebookTaskNames()) {
        const codebook = taskCodebook(taskName)
        assert.ok(codebook, taskName)
        const definition = getTaskDefinition(taskName)!
        assert.equal(codebook.version, definition.taskVersion, taskName)
        assert.ok(codebook.summary.versions.includes(definition.taskVersion), taskName)
        assert.equal(codebook.total, codebook.summary.columns.length, taskName)
        assert.equal(codebook.closesAtReveal, definition.closesAtReveal === true, taskName)
        // the settings columns the page lists are the ones the file writes, in its order
        const settingColumns = header(taskName, false).filter((column) => column.startsWith("setting_"))
        assert.deepEqual(codebook.settings.map((setting) => setting.column), settingColumns, taskName)
        for (const setting of codebook.settings) assert.notEqual(setting.defaultValue, undefined, `${taskName}.${setting.column}`)
        // so are the assignment columns of a session with the default settings
        const assignmentColumns = header(taskName, false).filter((column) => column.startsWith("assigned_"))
        assert.deepEqual(codebook.assignment.map((factor) => factor.column), assignmentColumns, taskName)
        assert.ok(codebook.materialLanguages.length > 0, taskName)
    }
    assert.equal(taskCodebook("no_such_task"), undefined)
    assert.equal(taskCodebook("__proto__"), undefined)
})

test("codebook pages: a description shows only for the version it was checked against", () => {
    let described = 0
    for (const taskName of codebookTaskNames()) {
        const codebook = taskCodebook(taskName)!
        const entry = TASK_COLUMN_DESCRIPTIONS[taskName]
        const expected = entry ? codebook.summary.columns.filter((column) => Object.prototype.hasOwnProperty.call(entry.columns, column.key)).length : 0
        assert.equal(codebook.described, expected, taskName)
        described += codebook.described
        for (const set of codebook.otherSets) {
            if (entry && set.versions.includes(entry.version)) continue
            const others = entry?.otherVersions
            const version = others ? set.versions.find((candidate) => Object.prototype.hasOwnProperty.call(others, candidate)) : undefined
            if (others && version !== undefined) {
                // an other version's set with descriptions is described completely, with its own descriptions
                for (const column of set.columns) {
                    assert.ok(column.description, `${taskName} ${version}: ${column.key} not described`)
                    assert.equal(column.description.en, others[version].columns[column.key].en, `${taskName} ${version}: ${column.key}`)
                }
            } else {
                assert.ok(set.columns.every((column) => !column.description), `${taskName} ${set.versions}`)
            }
        }
    }
    // the described tasks are described completely
    for (const [taskName, entry] of Object.entries(TASK_COLUMN_DESCRIPTIONS)) {
        assert.equal(taskCodebook(taskName)!.described, taskCodebook(taskName)!.total, taskName)
        assert.ok(Object.keys(entry.columns).length > 0, taskName)
    }
    assert.ok(described >= 270)
    const stroop = taskCodebook("stroop_short")!
    const medCongruent = stroop.summary.columns.find((column) => column.key === "medCongruent")!
    assert.equal(medCongruent.unit, "ms")
    assert.match(descriptionText(medCongruent.description!, "en"), /^Median reaction time, congruent trials/)
    assert.match(descriptionText(medCongruent.description!, "de"), /^Median der Reaktionszeit, kongruente Durchgänge/)
    assert.equal(descriptionText(medCongruent.description!, "fr"), medCongruent.description!.en)
    // a percentage the summary keeps as a text with one decimal is a number in the file
    assert.equal(stroop.summary.columns.find((column) => column.key === "errCongruent")!.kind, "number")
    // digit span: the one-sequence protocol's columns as a set of their own
    const digitSpan = taskCodebook("digit_span")!
    assert.deepEqual(digitSpan.otherSets.map((set) => set.versions), [["1.0"]])
    // ... described from the code of that version, while the counts stay those of version 2.0
    const oneSequence = digitSpan.otherSets[0]
    assert.ok(oneSequence.columns.length > 0 && oneSequence.columns.every((column) => column.description), "digit span 1.0 described completely")
    assert.notEqual(oneSequence.columns.find((column) => column.key === "forwardSpan")!.description!.en, digitSpan.summary.columns.find((column) => column.key === "forwardSpan")!.description!.en)
    // the combined span exists in the one-sequence protocol only
    assert.ok(oneSequence.columns.some((column) => column.key === "combinedSpan"))
    assert.ok(!digitSpan.summary.columns.some((column) => column.key === "combinedSpan"))
    assert.equal(digitSpan.total, digitSpan.summary.columns.length)
    assert.equal(digitSpan.described, digitSpan.total)
})

test("codebook pages: English descriptions on every page that is neither English nor German, and the page says so", () => {
    assert.equal(showsEnglishDescriptions("en"), false)
    assert.equal(showsEnglishDescriptions("de"), false)
    for (const locale of ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu", "fr-XA"]) assert.equal(showsEnglishDescriptions(locale), true, locale)
    const screen = read("src/app/_screens/codebook-page.tsx")
    assert.match(screen, /englishDescriptions && <p[^>]*>\{t\("pages\.codebook\.englishNote"\)\}/)
    assert.match(read("src/app/_screens/codebook-task-page.tsx"), /englishDescriptions && codebook\.described > 0 && <p[^>]*>\{t\("pages\.codebook\.englishNote"\)\}/)
})

type Tree = Record<string, unknown>
function leafKeys(node: Tree, prefix = ""): string[] {
    return Object.entries(node).flatMap(([key, value]) => typeof value === "string" ? [`${prefix}${key}`] : leafKeys(value as Tree, `${prefix}${key}.`))
}

test("codebook pages: the page texts exist in all ten languages, and the new keys are machine drafts in the eight further ones", () => {
    const en = (readMessages("en").pages as Tree).codebook as Tree
    const keys = leafKeys(en)
    for (const locale of ["de", "fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const messages = readMessages(locale)
        assert.deepEqual(leafKeys((messages.pages as Tree).codebook as Tree), keys, locale)
        const utilities = (((messages.pages as Tree).instructorSession as Tree).overview as Tree).utilities as Tree
        assert.equal(typeof utilities.codebook, "string", locale)
    }
    // every type, unit and marker the pages ask for has its words
    const units = new Set<string>([...GENERIC_COLUMNS.flatMap((column) => column.unit ? [column.unit] : []), ...Object.values(TASK_COLUMN_DESCRIPTIONS).flatMap((entry) => [entry.columns, ...Object.values(entry.otherVersions ?? {}).map((other) => other.columns)].flatMap((columns) => Object.values(columns).flatMap((column) => column.unit ? [column.unit] : [])))])
    for (const unit of units) assert.ok(keys.includes(`unit.${unit}`), unit)
    for (const kind of ["number", "text", "boolean"]) assert.ok(keys.includes(`kind.${kind}`), kind)
    for (const column of GENERIC_COLUMNS) if (column.onlyIn) assert.ok(keys.includes(`onlyIn.${column.onlyIn}`), column.onlyIn)
    for (const locale of ["fr", "es", "it", "pt-BR", "pl", "tr", "ja", "hu"]) {
        const status = JSON.parse(read(`scripts/i18n/status/${locale}.status.json`)) as Record<string, string>
        for (const key of [...keys.map((key) => `pages.codebook.${key}`), "pages.instructorSession.overview.utilities.codebook"]) {
            assert.equal(status[key], "machine-draft", `${locale}: ${key}`)
        }
    }
    // English and German: no dash as punctuation
    for (const locale of ["en", "de"]) {
        const codebook = ((readMessages(locale).pages as Tree).codebook as Tree)
        for (const key of leafKeys(codebook)) {
            const value = key.split(".").reduce<unknown>((node, part) => (node as Tree)[part], codebook) as string
            assert.doesNotMatch(value, /—|–| - /, `${locale}: ${key}`)
        }
    }
})

// v0.25.0 (the orchestrator's decision after the review): the sitemap lists
// the codebook index per language, not the task pages; this test pinned the
// task pages in the sitemap and was changed on purpose
test("codebook pages: public, the index in the sitemap (the task pages are not), linked from the dashboard next to the CSV download", () => {
    assert.ok((PUBLIC_PAGE_PATHS as readonly string[]).includes("/codebook"))
    assert.ok(SITEMAP_PAGE_PATHS.includes("/codebook"))
    const sitemap = read("src/app/sitemap.ts")
    assert.doesNotMatch(sitemap, /codebookTaskNames|`\/codebook\//)
    assert.match(sitemap, /const paths = \[\.\.\.SITEMAP_PAGE_PATHS, \.\.\.Object\.keys\(taskDefinitions\)\.map\(\(taskId\) => `\/try\/\$\{taskId\}`\)\]/)
    // the task pages keep their metadata and alternates
    assert.match(read("src/app/[locale]/codebook/[task]/page.tsx"), /alternates: pageAlternates\(`\/codebook\/\$\{task\}`, segment\)/)
    const taskRoute = read("src/app/[locale]/codebook/[task]/page.tsx")
    assert.match(taskRoute, /generateStaticParams/)
    assert.match(taskRoute, /if \(!codebook\) notFound\(\)/)
    // the locale-less addresses redirect into the visitor's language
    assert.match(read("src/app/codebook/page.tsx"), /redirect\(`\/\$\{locale\}\/codebook`\)/)
    assert.match(read("src/app/codebook/[task]/page.tsx"), /redirect\(`\/\$\{locale\}\/codebook\/\$\{encodeURIComponent\(task\)\}`\)/)
    // the dashboard: in the utilities next to "Download Class CSV", and in the ended banner
    const dashboard = read("src/app/_screens/instructor/session/session-page.tsx")
    const links = dashboard.match(/href=\{`\/\$\{locale\}\/codebook\/\$\{encodeURIComponent\(meta\.taskName\)\}`\}/g) ?? []
    assert.equal(links.length, 2)
    const utilities = dashboard.indexOf('t("overview.utilities.exportCsv")')
    // v0.32.0: the trial file's button (a task that has one) stands between the two
    const trialButton = dashboard.indexOf('t("overview.utilities.exportTrialCsv")', utilities)
    assert.ok(utilities > 0 && trialButton > utilities && trialButton - utilities < 800, "the trial file right after the class CSV")
    assert.ok(dashboard.indexOf('t("overview.utilities.codebook")', trialButton) - trialButton < 800, "right after the download buttons")
})
