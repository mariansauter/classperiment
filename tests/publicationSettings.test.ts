import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
    differingSettings,
    formatPublicationSettings,
    isStandardSettings,
    onlyStandardSettings,
    publicationSettingsFor,
    publicationSettingsStatus,
    rankingsListingLimit,
    readStandardOnlyParam
} from "../src/lib/publicationSettings"
import { publishSession, type PublishInput } from "../src/lib/server/publish"
import { RANKING_CSV_COLUMNS, toRankingCsv, toRankingCsvRows, type RankingCsvSourceRow } from "../src/lib/server/rankingCsv"
import { publishedSessions } from "../src/lib/server/schema"
import { getTaskHeadline, IOR_DEFAULT_CONFIG, POSNER_DEFAULT_CONFIG, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// v0.25.0 (finding DATA-3, owner decision 4: "rank everything, with a
// checkbox for standard settings only"): a publication stores its session's
// validated settings, the rankings say whether they are the task's default
// settings, and the Posner benchmark holds for the default SOA and validity only.

const root = process.cwd()
const readText = (relative: string) => fs.readFileSync(path.join(root, relative), "utf8").replace(/^﻿/, "")

// --- migration -----------------------------------------------------------

test("migration 0008 adds one nullable jsonb column and touches no row", () => {
    const sql = readText("drizzle/0008_publication_settings.sql")
    const statements = sql
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith("--"))
        .join("\n")
        .split("--> statement-breakpoint")
        .map((statement) => statement.trim())
        .filter(Boolean)
    // nullable, no default (a volatile default would make Postgres rewrite
    // every row), no UPDATE of the existing rows: exactly this one statement
    assert.deepEqual(statements, ['ALTER TABLE "published_sessions" ADD COLUMN "settings" jsonb;'])
})

test("migration 0008 is in the journal and its snapshot follows 0007", () => {
    const journal = JSON.parse(readText("drizzle/meta/_journal.json")) as { entries: Array<{ idx: number; tag: string; when: number }> }
    // by its tag: later migrations follow it in the journal
    const at = journal.entries.findIndex((item) => item.tag === "0008_publication_settings")
    assert.ok(at > 0)
    const entry = journal.entries[at]
    assert.equal(entry.idx, 8)
    assert.ok(entry.when > journal.entries[at - 1].when)

    const previous = JSON.parse(readText("drizzle/meta/0007_snapshot.json"))
    const snapshot = JSON.parse(readText("drizzle/meta/0008_snapshot.json"))
    assert.equal(snapshot.prevId, previous.id)
    const columns = snapshot.tables["public.published_sessions"].columns
    assert.deepEqual(columns.settings, { name: "settings", type: "jsonb", primaryKey: false, notNull: false })
    // every other column of the table is unchanged
    const { settings: _settings, ...others } = columns
    assert.deepEqual(others, previous.tables["public.published_sessions"].columns)
})

test("the schema column matches the migration", () => {
    assert.equal(publishedSessions.settings.name, "settings")
    assert.equal(publishedSessions.settings.notNull, false)
    assert.equal(publishedSessions.settings.getSQLType(), "jsonb")
})

// --- publish stores the settings -----------------------------------------

type Captured = { inserted?: Record<string, unknown>; updated?: Record<string, unknown> }

// a stand-in for the drizzle client: getDb() returns globalThis.cogclassDb
// once DATABASE_URL is set (db.ts), so the real publishSession runs
function withFakeDb(run: (captured: Captured) => Promise<void>) {
    return async () => {
        const captured: Captured = {}
        const globalWithDb = globalThis as typeof globalThis & { cogclassDb?: unknown }
        const previousUrl = process.env.DATABASE_URL
        const previousDb = globalWithDb.cogclassDb
        process.env.DATABASE_URL = "postgres://fake/never-connected"
        globalWithDb.cogclassDb = {
            insert: () => ({
                values: (values: Record<string, unknown>) => {
                    captured.inserted = values
                    return { returning: async () => [{ id: "pub-1" }] }
                }
            }),
            update: () => ({
                set: (values: Record<string, unknown>) => {
                    captured.updated = values
                    return { where: () => ({ returning: async () => [{ id: "pub-1" }] }) }
                }
            })
        }
        try {
            await run(captured)
        } finally {
            if (previousUrl === undefined) delete process.env.DATABASE_URL
            else process.env.DATABASE_URL = previousUrl
            globalWithDb.cogclassDb = previousDb
        }
    }
}

const publishInput = (overrides: Partial<PublishInput>): PublishInput => ({
    taskName: "posner_cueing",
    taskVersion: taskDefinitions.posner_cueing.taskVersion,
    country: "DE",
    institution: "Ulm University",
    participantCount: 20,
    headlineLabel: "Cueing Effect (ms)",
    distribution: {},
    distributionValues: [10, 20, 30],
    ...overrides
})

test("publish stores the session's validated settings", withFakeDb(async (captured) => {
    // out of range, a string number and an unknown key: stored as the create route would keep them
    const result = await publishSession(publishInput({ config: { soaMs: 5000, validPct: "60", trialsCount: 48 } }))
    assert.equal(result.ok, true)
    const settings = captured.inserted?.settings as Record<string, unknown>
    assert.equal(settings.soaMs, 1000)
    assert.equal(settings.validPct, 60)
    assert.equal(settings.trialsCount, 48)
    assert.deepEqual(settings, publicationSettingsFor(taskDefinitions.posner_cueing, { soaMs: 5000, validPct: "60", trialsCount: 48 }))
}))

test("a republish stores the settings again", withFakeDb(async (captured) => {
    const result = await publishSession(publishInput({ config: POSNER_DEFAULT_CONFIG, manageToken: "11111111-2222-4333-8444-555555555555" }))
    assert.equal(result.ok && result.updated, true)
    assert.deepEqual(captured.updated?.settings, { ...POSNER_DEFAULT_CONFIG })
    assert.equal(captured.updated?.retractedAt, null)
}))

test("a session without a config stores the task's defaults", withFakeDb(async (captured) => {
    await publishSession(publishInput({}))
    assert.deepEqual(captured.inserted?.settings, { ...POSNER_DEFAULT_CONFIG })
}))

// --- the three states ----------------------------------------------------

const POSNER_VERSION = taskDefinitions.posner_cueing.taskVersion

test("standard: the stored settings equal the task's defaults", () => {
    const status = publicationSettingsStatus("posner_cueing", POSNER_VERSION, { ...POSNER_DEFAULT_CONFIG })
    assert.deepEqual(status, { kind: "standard" })
    assert.equal(isStandardSettings(status), true)
})

test("different: only the fields that differ are listed", () => {
    const status = publicationSettingsStatus("posner_cueing", POSNER_VERSION, { ...POSNER_DEFAULT_CONFIG, soaMs: 900, validPct: 50 })
    assert.equal(status.kind, "different")
    assert.deepEqual(status.kind === "different" ? status.fields.map((field) => [field.key, field.value]) : [], [["soaMs", 900], ["validPct", 50]])
    assert.equal(isStandardSettings(status), false)
})

test("not recorded: rows published before the settings were stored", () => {
    for (const settings of [null, undefined, "x", [1, 2]]) {
        const status = publicationSettingsStatus("posner_cueing", POSNER_VERSION, settings)
        assert.deepEqual(status, { kind: "notRecorded" })
        assert.equal(isStandardSettings(status), null)
    }
})

test("a setting the task gains after the publication reads as its default", () => {
    const { practiceTrials: _practice, ...withoutPractice } = POSNER_DEFAULT_CONFIG
    assert.deepEqual(publicationSettingsStatus("posner_cueing", POSNER_VERSION, withoutPractice), { kind: "standard" })
})

// v0.29.0: Posner cueing 1.2's cue type, read through the same mechanism
// (no list: the field is in configFields); the central arrow also has its
// own version, so its sessions are refused at publishing and never listed
test("Posner cueing 1.2: settings stored before the cue type read as the flash (standard); the arrow is not standard and names its setting", () => {
    const { cueType: _cueType, ...withoutCueType } = POSNER_DEFAULT_CONFIG
    assert.deepEqual(publicationSettingsStatus("posner_cueing", POSNER_VERSION, withoutCueType), { kind: "standard" })
    const centralSettings = publicationSettingsFor(taskDefinitions.posner_cueing, { ...POSNER_DEFAULT_CONFIG, cueType: 1, trialsCount: 64, soaMs: 500 })
    const central = publicationSettingsStatus("posner_cueing", POSNER_VERSION, centralSettings)
    assert.equal(central.kind, "different")
    assert.deepEqual(central.kind === "different" ? central.fields.map((field) => field.key) : [], ["cueType", "trialsCount", "soaMs"])
    assert.deepEqual(formatPublicationSettings(central.kind === "different" ? central.fields : [], {
        translate: (_key, fallback) => fallback,
        formatNumber: (value) => String(value)
    }), ["Cue Type: Central (arrow)", "Total Trials: 64", "Cue-Target SOA (ms): 500"])
    // a central SOA below 300 is stored as 300, as the runner reads it
    assert.equal(publicationSettingsFor(taskDefinitions.posner_cueing, { cueType: 1, soaMs: 150 }).soaMs, 300)
    // a row of the arrow's own version cannot be judged against the flash's defaults, and the filter hides it
    assert.equal(publicationSettingsStatus("posner_cueing", "1.2-central", centralSettings).kind, "unknown")
    assert.deepEqual(onlyStandardSettings([
        { id: "flash", taskName: "posner_cueing", taskVersion: POSNER_VERSION, settings: { ...POSNER_DEFAULT_CONFIG } },
        { id: "arrow", taskName: "posner_cueing", taskVersion: POSNER_VERSION, settings: centralSettings },
        { id: "arrow-version", taskName: "posner_cueing", taskVersion: "1.2-central", settings: centralSettings }
    ]).map((row) => row.id), ["flash"])
    assert.deepEqual(differingSettings({ taskName: "posner_cueing", settings: { ...POSNER_DEFAULT_CONFIG } }, { taskName: "posner_cueing", settings: centralSettings }), ["cueType", "trialsCount", "soaMs"])
})

test("stored settings without a default to compare with are listed, not judged", () => {
    const otherVersion = publicationSettingsStatus("posner_cueing", "0.9", { ...POSNER_DEFAULT_CONFIG })
    assert.equal(otherVersion.kind, "unknown")
    assert.equal(isStandardSettings(otherVersion), null)
    const retiredTask = publicationSettingsStatus("a_task_the_app_no_longer_has", "1.0", { trials: 40 })
    assert.deepEqual(retiredTask, { kind: "unknown", fields: [{ key: "trials", field: null, value: 40 }] })
})

test("every task: its defaults are standard and a changed field is different (task data only, no list)", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const defaults = publicationSettingsFor(definition, definition.defaultConfig)
        assert.deepEqual(publicationSettingsStatus(taskName, definition.taskVersion, defaults), { kind: "standard" }, taskName)
        for (const field of definition.configFields) {
            const candidate = defaults[field.key] === field.min ? field.max : field.min
            const changed = publicationSettingsFor(definition, { ...defaults, [field.key]: candidate })
            // a validator may tie a value to another (card sorting raises its
            // card cap); then the stored value is the default again
            if (changed[field.key] === defaults[field.key]) continue
            const status = publicationSettingsStatus(taskName, definition.taskVersion, changed)
            assert.equal(status.kind, "different", `${taskName}.${field.key}`)
            assert.ok(status.kind === "different" && status.fields.some((item) => item.key === field.key), `${taskName}.${field.key}`)
        }
    }
})

// --- the filter ----------------------------------------------------------

test("only standard settings: different, unknown and unrecorded rows are hidden, the order stays", () => {
    const rows = [
        { id: "a", taskName: "posner_cueing", taskVersion: POSNER_VERSION, settings: { ...POSNER_DEFAULT_CONFIG, soaMs: 900 } },
        { id: "b", taskName: "posner_cueing", taskVersion: POSNER_VERSION, settings: { ...POSNER_DEFAULT_CONFIG } },
        { id: "c", taskName: "posner_cueing", taskVersion: POSNER_VERSION, settings: null },
        { id: "d", taskName: "posner_cueing", taskVersion: POSNER_VERSION, settings: { ...POSNER_DEFAULT_CONFIG, trialsCount: 48 } },
        { id: "e", taskName: "posner_cueing", taskVersion: "0.9", settings: { ...POSNER_DEFAULT_CONFIG } }
    ]
    assert.deepEqual(onlyStandardSettings(rows).map((row) => row.id), ["b", "d"])
})

// v0.25.0 review (R25-X4): the filter runs after the query, so with the
// checkbox the listing asks for the existing maximum of 200 rows, not 100
test("only standard settings: the page, the CSV route and the JSON route fetch 200 rows, without it the default", () => {
    assert.equal(rankingsListingLimit(true), 200)
    assert.equal(rankingsListingLimit(false), undefined)
    // 200 is the cap listPublishedSessions already has
    // (v0.29: the usual 100 is a named constant, so the rankings page can tell a listing cut at it)
    assert.match(readText("src/lib/server/publish.ts"), /export const DEFAULT_LISTING_LIMIT = 100\b/)
    assert.match(readText("src/lib/server/publish.ts"), /\.limit\(Math\.min\(filters\.limit \?\? DEFAULT_LISTING_LIMIT, 200\)\)/)
    const squash = (text: string) => text.replace(/\s+/g, " ")
    const page = squash(readText("src/app/[locale]/rankings/page.tsx"))
    assert.match(page, /async \(taskName: string, country\?: string, institution\?: string, limit\?: number\) => \{ const rows = await listPublishedSessions\(\{ taskName, country, institution, limit \}\)/)
    assert.match(page, /const listingLimit = rankingsListingLimit\(standardOnly\) \?\? DEFAULT_LISTING_LIMIT const listedRows = await listRankings\(taskName, country, institution, listingLimit\)/)
    for (const route of ["src/app/api/rankings/csv/route.ts", "src/app/api/rankings/route.ts"]) {
        const source = squash(readText(route))
        assert.match(source, /const standardOnly = readStandardOnlyParam\(url\.searchParams\.get\(STANDARD_SETTINGS_PARAM\)\) const listed = await listPublishedSessions\(\{ taskName, country, institution, limit: rankingsListingLimit\(standardOnly\) \}\)/, route)
        assert.match(source, /const rows = standardOnly \? onlyStandardSettings\(listed\) : listed/, route)
    }
})

test("the checkbox lives in the URL as standard=1", () => {
    assert.equal(readStandardOnlyParam("1"), true)
    for (const value of [undefined, null, "", "0", "true", ["1"]]) assert.equal(readStandardOnlyParam(value), false)
})

// --- compare page --------------------------------------------------------

test("compare: the fields in which two publications differ", () => {
    const a = { taskName: "posner_cueing", settings: { ...POSNER_DEFAULT_CONFIG } }
    assert.deepEqual(differingSettings(a, { taskName: "posner_cueing", settings: { ...POSNER_DEFAULT_CONFIG, soaMs: 600 } }), ["soaMs"])
    assert.deepEqual(differingSettings(a, { taskName: "posner_cueing", settings: { ...POSNER_DEFAULT_CONFIG } }), [])
    assert.equal(differingSettings(a, { taskName: "posner_cueing", settings: null }), null)
    assert.equal(differingSettings(a, { taskName: "inhibition_of_return", settings: { ...IOR_DEFAULT_CONFIG } }), null)
})

test("display: labels through the translator, option names for choice settings, numbers formatted", () => {
    const status = publicationSettingsStatus("digit_span", taskDefinitions.digit_span.taskVersion, {
        ...publicationSettingsFor(taskDefinitions.digit_span, taskDefinitions.digit_span.defaultConfig),
        forwardBlock: 0
    })
    assert.equal(status.kind, "different")
    const pieces = formatPublicationSettings(status.kind === "different" ? status.fields : [], {
        translate: (key, fallback) => (key ? `[${fallback}]` : fallback),
        formatNumber: (value) => `#${value}`
    })
    assert.deepEqual(pieces, ["[Forward Block]: [Left out]"])

    const posner = publicationSettingsStatus("posner_cueing", POSNER_VERSION, { ...POSNER_DEFAULT_CONFIG, soaMs: 900 })
    assert.deepEqual(formatPublicationSettings(posner.kind === "different" ? posner.fields : [], {
        translate: (_key, fallback) => fallback,
        formatNumber: (value) => `#${value}`
    }), ["Cue-Target SOA (ms): #900"])
})

// --- the rankings CSV ----------------------------------------------------

const csvRow = (overrides: Partial<RankingCsvSourceRow>): RankingCsvSourceRow => ({
    taskName: "posner_cueing",
    taskVersion: POSNER_VERSION,
    country: "DE",
    institution: "Ulm University",
    sessionLabel: null,
    participantCount: 20,
    headlineMetric: 31.5,
    headlineLabel: "Cueing Effect (ms)",
    publishedAt: new Date("2026-11-20T10:00:00.000Z"),
    ...overrides
})

test("rankings CSV: settings as JSON and standard_settings true, false or empty, at the end", () => {
    assert.deepEqual(RANKING_CSV_COLUMNS.slice(-2), ["settings", "standard_settings"])
    const rows = toRankingCsvRows([
        csvRow({ settings: { ...POSNER_DEFAULT_CONFIG } }),
        csvRow({ settings: { ...POSNER_DEFAULT_CONFIG, soaMs: 900 } }),
        csvRow({ settings: null })
    ])
    assert.equal(rows[0].settings, JSON.stringify(POSNER_DEFAULT_CONFIG))
    assert.equal(rows[0].standard_settings, true)
    assert.equal(rows[1].standard_settings, false)
    assert.equal(rows[2].settings, "")
    assert.equal(rows[2].standard_settings, null)

    const comma = toRankingCsv([csvRow({ settings: { soaMs: 900 } }), csvRow({ settings: null })], { flavour: "comma" }).split(String.fromCharCode(13, 10))
    assert.ok(comma[1].endsWith(',"{""soaMs"":900}",false'), comma[1])
    assert.ok(comma[2].endsWith(",,"), comma[2])
    // the semicolon file keeps the JSON as it is (no decimal comma inside)
    const semicolon = toRankingCsv([csvRow({ settings: { ...POSNER_DEFAULT_CONFIG } })], { flavour: "semicolon" }).split(String.fromCharCode(13, 10))
    assert.ok(semicolon[1].endsWith(`;"${JSON.stringify(POSNER_DEFAULT_CONFIG).replace(/"/g, '""')}";true`), semicolon[1])
})

// --- the benchmark rule --------------------------------------------------

test("Posner cueing: no benchmark when the SOA or the validity differ from the default; label and publishing stay", () => {
    const definition = taskDefinitions.posner_cueing
    const standard = getTaskHeadline(definition, POSNER_DEFAULT_CONFIG)
    assert.deepEqual(standard?.benchmark, { min: 20, max: 50, source: "Chica et al., 2014" })
    assert.equal(standard?.isDefault, true)

    for (const config of [{ ...POSNER_DEFAULT_CONFIG, soaMs: 900 }, { ...POSNER_DEFAULT_CONFIG, validPct: 50 }]) {
        const headline = getTaskHeadline(definition, config)
        assert.equal(headline?.benchmark, undefined)
        assert.equal(headline?.label, definition.distribution.label)
        // the publish route refuses only a headline that is not the default
        assert.equal(headline?.isDefault, true)
    }
    // other settings keep the benchmark
    assert.deepEqual(getTaskHeadline(definition, { ...POSNER_DEFAULT_CONFIG, trialsCount: 96, practiceTrials: 0 })?.benchmark, standard?.benchmark)
    // the static band stays (the result hint and the /try page show it)
    assert.deepEqual(definition.distribution.benchmark, { min: 20, max: 50, source: "Chica et al., 2014" })
})

test("inhibition of return: a benchmark would hold for the default SOA only; label and publishing stay", () => {
    const definition = taskDefinitions.inhibition_of_return
    assert.deepEqual(definition.distribution.headlineFor?.({ ...IOR_DEFAULT_CONFIG }), {})
    assert.deepEqual(definition.distribution.headlineFor?.({ ...IOR_DEFAULT_CONFIG, soaMs: 1200 }), { benchmark: null })
    assert.deepEqual(definition.distribution.headlineFor?.({ ...IOR_DEFAULT_CONFIG, trialsCount: 100 }), {})
    const headline = getTaskHeadline(definition, { ...IOR_DEFAULT_CONFIG, soaMs: 1200 })
    assert.equal(headline?.isDefault, true)
    assert.equal(headline?.label, definition.distribution.label)
})
