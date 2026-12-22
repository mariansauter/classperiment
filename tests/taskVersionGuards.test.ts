import assert from "node:assert/strict"
import test from "node:test"
import { and } from "drizzle-orm"
import { PgDialect, QueryBuilder } from "drizzle-orm/pg-core"

import { coilPartnerMismatchCode } from "../src/lib/server/coil"
import { publicationListingColumns, publicationListingConditions } from "../src/lib/server/publicationListing"
import { RANKING_CSV_COLUMNS, toRankingCsv, toRankingCsvRows } from "../src/lib/server/rankingCsv"
import { MIN_PUBLISH_PARTICIPANTS } from "../src/lib/publishPolicy"
import { publishedSessions } from "../src/lib/server/schema"
import { buildClonedSession } from "../src/lib/session/sessionClone"
import { clampConfigToFields, getTaskDefinition, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { acceptedTaskVersions, currentTaskVersion, currentTaskVersions, isCurrentTaskVersion, isSessionTaskVersionAccepted, matchPublicationTasks } from "../src/lib/taskVersionCompat"
import { taskVersionForConfig } from "../src/lib/tasks/taskMetadata"

// A new taskVersion marks a rebuilt paradigm (card sorting and letter match
// 2.0) or a new unit (visual search 2.0). Clone, rankings, the compare page
// and COIL links must not carry old versions into new comparisons; for a task
// whose version did not change, nothing may change. The ingest side (version
// label, required keys, shape guards) is tested in taskVersionIngest.test.ts
// and summaryShapeGuards.test.ts.

const COMPLETION_URL = "https://app.prolific.com/submissions/complete?cc=C1A2B3C4"

function listingQuery(filters: Parameters<typeof publicationListingConditions>[0], taskVersions?: Record<string, string>) {
    const conditions = publicationListingConditions(filters, taskVersions)
    return new PgDialect().sqlToQuery(and(...conditions)!)
}

// The (task, version) pairs and the "retired task" names an unfiltered
// listing query lets through, read back from its SQL and parameters. The
// condition is built as (task_name in (...) and task_version = ...) or ...
// or task_name not in (...).
function unfilteredListingFilter(taskVersions?: Record<string, string>) {
    const query = listingQuery({}, taskVersions)
    const paramAt = (placeholder: string) => query.params[Number(placeholder.slice(1)) - 1]
    const listed: Record<string, string> = {}
    const groupPattern = /"published_sessions"\."task_name" in \(([^)]*)\) and "published_sessions"\."task_version" = (\$\d+)/g
    for (const match of query.sql.matchAll(groupPattern)) {
        const version = paramAt(match[2]) as string
        for (const placeholder of match[1].split(", ")) listed[paramAt(placeholder) as string] = version
    }
    const retiredMatch = query.sql.match(/"published_sessions"\."task_name" not in \(([^)]*)\)/)
    const notRetired = retiredMatch ? retiredMatch[1].split(", ").map((placeholder) => paramAt(placeholder) as string) : []
    return { query, listed, notRetired }
}

// --- Clone --------------------------------------------------------------------

test("a clone takes the task's current version, not the version of the old session", () => {
    const oldSession = {
        taskName: "flanker",
        taskVersion: "0.9",
        config: getTaskDefinition("flanker")!.defaultConfig
    }

    const cloned = buildClonedSession(oldSession)
    assert.ok(cloned)
    assert.equal(cloned.taskVersion, getTaskDefinition("flanker")!.taskVersion)

    // a task rebuilt as 2.0 since the session was created
    const rebuilt = buildClonedSession(oldSession, (taskName) => ({ ...getTaskDefinition(taskName)!, taskVersion: "2.0" }))
    assert.equal(rebuilt?.taskVersion, "2.0")
})

test("a clone re-validates and clamps the settings like the create route", () => {
    const definition = getTaskDefinition("flanker")!
    const trialsField = definition.configFields.find((field) => field.key === "trialsCount")
    assert.ok(trialsField)

    const cloned = buildClonedSession({ taskName: "flanker", config: { trialsCount: 9999.4 } })
    assert.ok(cloned)
    assert.equal(cloned.config.trialsCount, trialsField.max)
    // settings the old config lacked are filled in, exactly as "create" would
    assert.deepEqual(cloned.config, clampConfigToFields(definition, definition.validateConfig({ trialsCount: 9999.4 })))
    for (const field of definition.configFields) {
        assert.equal(typeof cloned.config[field.key], "number", `${field.key} is set`)
    }
})

test("a clone copies demographics and both links, and nothing else", () => {
    const cloned = buildClonedSession({
        taskName: "stroop_short",
        taskVersion: "1.0",
        config: getTaskDefinition("stroop_short")!.defaultConfig,
        collectDemographics: true,
        feedbackUrl: "https://example.org/survey",
        completionUrl: COMPLETION_URL,
        successorCode: "NEXT23",
        runId: "OLDRUN",
        isTest: true
    } as Parameters<typeof buildClonedSession>[0])

    assert.deepEqual(Object.keys(cloned ?? {}).sort(), ["collectDemographics", "completionUrl", "config", "feedbackUrl", "taskName", "taskVersion"])
    assert.equal(cloned?.collectDemographics, true)
    assert.equal(cloned?.feedbackUrl, "https://example.org/survey")
    assert.equal(cloned?.completionUrl, COMPLETION_URL)
})

test("a clone of a session from before a rebuild runs the new version with mapped settings", () => {
    // card sorting 1.0 stored { trialsCount, ruleRunLength, timeoutMs, practiceTrials }
    const cardSorting = buildClonedSession({
        taskName: "card_sorting",
        taskVersion: "1.0",
        config: { trialsCount: 24, ruleRunLength: 6, timeoutMs: 3500, practiceTrials: 4 }
    } as Parameters<typeof buildClonedSession>[0])
    assert.ok(cardSorting)
    assert.equal(cardSorting.taskVersion, "2.1")
    // the rule run length becomes the criterion, the trial count the card cap
    // (raised to the minimum for 6 categories), the speeded 3.5 s limit the default
    assert.deepEqual(cardSorting.config, { criterionRun: 6, maxCards: 48, timeoutMs: 15000, practiceTrials: 4 })

    // letter match 1.0 had no practice trials; the clone gets the default
    const letterMatch = buildClonedSession({
        taskName: "posner_letter_match",
        taskVersion: "1.0",
        config: { trialsCount: 40, timeoutMs: 1800 }
    } as Parameters<typeof buildClonedSession>[0])
    assert.ok(letterMatch)
    assert.equal(letterMatch.taskVersion, "2.0")
    assert.deepEqual(letterMatch.config, { trialsCount: 40, timeoutMs: 1800, practiceTrials: 4 })
})

test("for every task, a clone of a session from before today's settings gets every field within its bounds", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        // a session from before any of today's fields existed
        const cloned = buildClonedSession({ taskName, config: {} })
        assert.ok(cloned, taskName)
        for (const field of definition.configFields) {
            assert.equal(typeof cloned.config[field.key], "number", `${taskName}.${field.key}`)
            const value = cloned.config[field.key] as number
            assert.ok(value >= field.min && value <= field.max, `${taskName}.${field.key} = ${value}`)
        }
    }
})

test("for every task, a clone clamps an out-of-range config into the declared bounds", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const extreme = Object.fromEntries(definition.configFields.map((field) => [field.key, field.max * 1000 + 0.5]))
        const cloned = buildClonedSession({ taskName, config: extreme })
        assert.ok(cloned, taskName)
        for (const field of definition.configFields) {
            const value = cloned.config[field.key] as number
            assert.ok(Number.isInteger(value) && value >= field.min && value <= field.max, `${taskName}.${field.key} = ${value}`)
        }
        // and a second clone of the clone changes nothing
        assert.deepEqual(buildClonedSession({ taskName, config: cloned.config })?.config, cloned.config, taskName)
    }
})

test("a clone of a task the app no longer has is refused", () => {
    assert.equal(buildClonedSession({ taskName: "retired_task", config: {} }), null)
    assert.equal(buildClonedSession({ taskName: "__proto__", config: {} }), null)
})

test("for every task, a clone of a freshly created session has the same version and settings", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        // what the create route stores for the default settings
        const created = clampConfigToFields(definition, definition.validateConfig(definition.defaultConfig))

        const cloned = buildClonedSession({ taskName, config: created })
        assert.ok(cloned, taskName)
        assert.equal(cloned.taskVersion, definition.taskVersion, taskName)
        assert.deepEqual(cloned.config, created, taskName)
    }
})

// --- Comparability ------------------------------------------------------------

test("publications are comparable only with the same task and the same task version", () => {
    assert.equal(matchPublicationTasks({ taskName: "flanker", taskVersion: "1.0" }, { taskName: "flanker", taskVersion: "1.0" }), "comparable")
    assert.equal(matchPublicationTasks({ taskName: "flanker", taskVersion: "1.0" }, { taskName: "stroop_short", taskVersion: "1.0" }), "differentTasks")
    assert.equal(matchPublicationTasks({ taskName: "card_sorting", taskVersion: "1.0" }, { taskName: "card_sorting", taskVersion: "2.0" }), "differentVersions")
    // a different task wins over a different version
    assert.equal(matchPublicationTasks({ taskName: "flanker", taskVersion: "1.0" }, { taskName: "stroop_short", taskVersion: "2.0" }), "differentTasks")
})

test("currentTaskVersion reads the task definition and knows no retired tasks", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        assert.equal(currentTaskVersion(taskName), definition.taskVersion, taskName)
    }
    assert.equal(currentTaskVersion("retired_task"), undefined)
    assert.equal(currentTaskVersion("constructor"), undefined)
})

test("the rebuilt tasks run version 2.0, so their 1.0 publications are not comparable", () => {
    for (const taskName of ["posner_letter_match", "visual_search_2afc"]) {
        assert.equal(currentTaskVersion(taskName), "2.0", taskName)
        assert.equal(matchPublicationTasks({ taskName, taskVersion: "2.0" }, { taskName, taskVersion: "1.0" }), "differentVersions", taskName)
    }
    // card sorting 2.1 (v0.33.3) counts perseverative errors differently from 2.0
    assert.equal(currentTaskVersion("card_sorting"), "2.1")
    for (const older of ["1.0", "2.0"]) {
        assert.equal(matchPublicationTasks({ taskName: "card_sorting", taskVersion: "2.1" }, { taskName: "card_sorting", taskVersion: older }), "differentVersions", older)
    }
})

test("COIL linking refuses a partner of another task or another task version, each with its own code", () => {
    const own = { taskName: "posner_letter_match", taskVersion: "2.0" }
    assert.equal(coilPartnerMismatchCode({ taskName: "posner_letter_match", taskVersion: "2.0" }, own), null)
    // same task, earlier paradigm: refused with its own code, so the copy can
    // say "another version" instead of "another task"
    assert.equal(coilPartnerMismatchCode({ taskName: "posner_letter_match", taskVersion: "1.0" }, own), "task_version_mismatch")
    assert.equal(coilPartnerMismatchCode({ taskName: "card_sorting", taskVersion: "1.0" }, { taskName: "card_sorting", taskVersion: "2.0" }), "task_version_mismatch")
    assert.equal(coilPartnerMismatchCode({ taskName: "posner_cueing", taskVersion: "1.0" }, own), "task_mismatch")
    // a different task wins over a different version
    assert.equal(coilPartnerMismatchCode({ taskName: "posner_cueing", taskVersion: "2.0" }, { taskName: "flanker", taskVersion: "1.0" }), "task_mismatch")
})

// --- Publishing ---------------------------------------------------------------

test("only a session of the task's current version can be published", () => {
    // a session created now, for every task
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        assert.equal(isCurrentTaskVersion(taskName, definition.taskVersion), true, taskName)
    }
    // a visual search session from before 2.0, restored after the update
    assert.equal(isCurrentTaskVersion("visual_search_2afc", "1.0"), false)
    // card sorting and letter match sessions from before their rebuild
    assert.equal(isCurrentTaskVersion("card_sorting", "1.0"), false)
    assert.equal(isCurrentTaskVersion("posner_letter_match", "1.0"), false)
    // a task the app no longer has keeps listing its rows, so it stays publishable
    assert.equal(isCurrentTaskVersion("retired_task", "1.0"), true)
})

// v0.29.0: Posner cueing 1.2 (the release with the cue type) and its central
// arrow, a variant with its own version. The flash keeps its stored version
// 1.1, as every task that gained a settings variant kept its standard version
// (Sperling 1.0 / 1.0-set, DRM 1.0 / 1.0-a10): a 1.1 session that is open
// at the update continues, and the published 1.1 rows stay listed.
test("Posner cueing 1.2: the flash stays version 1.1 (open sessions continue, rankings rows stay), the central arrow a variant that is not published, ranked or compared with it", () => {
    const definition = getTaskDefinition("posner_cueing")!
    assert.equal(currentTaskVersion("posner_cueing"), "1.1")
    assert.deepEqual(acceptedTaskVersions("posner_cueing"), ["1.1", "1.2-central"])
    // a session created before the update (1.1, no cue type) is still accepted: its students' results are taken, Start works
    assert.equal(isSessionTaskVersionAccepted("posner_cueing", "1.1"), true)
    assert.equal(isSessionTaskVersionAccepted("posner_cueing", "1.2-central"), true)
    // the create route stores the version of the settings; a 1.1 session's settings (no cue type) give 1.1
    const central = clampConfigToFields(definition, definition.validateConfig({ cueType: 1 }))
    assert.equal(taskVersionForConfig(definition, central), "1.2-central")
    assert.equal(taskVersionForConfig(definition, clampConfigToFields(definition, definition.validateConfig({}))), "1.1")
    assert.equal(taskVersionForConfig(definition, { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75 }), "1.1")
    // the publish route: an accepted version that is not the current one is a variant (variant_not_ranked); 1.1 publishes as before
    assert.equal(isCurrentTaskVersion("posner_cueing", "1.2-central"), false)
    assert.equal(isCurrentTaskVersion("posner_cueing", "1.1"), true)
    // the rankings keep listing the 1.1 rows, with and without the task filter
    assert.equal(currentTaskVersions().posner_cueing, "1.1")
    assert.equal(unfilteredListingFilter().listed.posner_cueing, "1.1")
    assert.deepEqual(listingQuery({ taskName: "posner_cueing" }).params.slice(1), ["posner_cueing", "1.1"])
    // published 1.1 rows and new flash rows share an axis and may be COIL partners; the arrow never
    assert.equal(matchPublicationTasks({ taskName: "posner_cueing", taskVersion: "1.1" }, { taskName: "posner_cueing", taskVersion: "1.1" }), "comparable")
    assert.equal(matchPublicationTasks({ taskName: "posner_cueing", taskVersion: "1.1" }, { taskName: "posner_cueing", taskVersion: "1.2-central" }), "differentVersions")
    assert.equal(coilPartnerMismatchCode({ taskName: "posner_cueing", taskVersion: "1.2-central" }, { taskName: "posner_cueing", taskVersion: "1.1" }), "task_version_mismatch")
    // a clone keeps the arrow and its version; a clone of a 1.1 session stays the flash, 1.1
    const clonedCentral = buildClonedSession({ taskName: "posner_cueing", taskVersion: "1.2-central", config: central } as Parameters<typeof buildClonedSession>[0])
    assert.equal(clonedCentral?.taskVersion, "1.2-central")
    assert.deepEqual(clonedCentral?.config, central)
    const clonedOld = buildClonedSession({ taskName: "posner_cueing", taskVersion: "1.1", config: { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75 } } as Parameters<typeof buildClonedSession>[0])
    assert.equal(clonedOld?.taskVersion, "1.1")
    assert.deepEqual(clonedOld?.config, { ...definition.defaultConfig })
})

// --- Rankings listing ---------------------------------------------------------

test("every listing row says which version of the task it is", () => {
    const query = new QueryBuilder().select(publicationListingColumns).from(publishedSessions).toSQL()
    assert.match(query.sql, /"task_name", "task_version"/)
    // the manage token never leaves the server
    assert.doesNotMatch(query.sql, /manage_token/)
})

test("without a task filter every task is listed in its current version only", () => {
    const { query, listed, notRetired } = unfilteredListingFilter()
    // the existing conditions stay first and unchanged
    assert.match(query.sql, /^\("published_sessions"\."retracted_at" is null and "published_sessions"\."participant_count" >= \$1 and \(/)
    assert.equal(query.params[0], MIN_PUBLISH_PARTICIPANTS)
    // each task the app has, in the version new sessions of it run
    assert.deepEqual(listed, currentTaskVersions())
    assert.equal(listed.visual_search_2afc, getTaskDefinition("visual_search_2afc")!.taskVersion)
    assert.equal(listed.visual_search_2afc, "2.0")
    assert.equal(listed.card_sorting, "2.1")
    assert.equal(listed.posner_letter_match, "2.0")
    assert.equal(listed.flanker, "1.0")
    // and nothing else of a known task: the only other branch is for tasks the app no longer has
    assert.deepEqual([...notRetired].sort(), Object.keys(taskDefinitions).sort())
    assert.equal((query.sql.match(/ or /g) ?? []).length, new Set(Object.values(currentTaskVersions())).size)
})

test("without a task filter a task with a new version lists the new version, the others are unchanged", () => {
    const rebuilt: Record<string, string> = { ...currentTaskVersions(), card_sorting: "2.0", posner_letter_match: "2.0" }
    const { listed } = unfilteredListingFilter(rebuilt)
    assert.deepEqual(listed, rebuilt)
    assert.equal(listed.card_sorting, "2.0")
    assert.equal(listed.stroop_short, "1.0")
})

test("without a task filter a retired task keeps listing its rows", () => {
    const { query, notRetired } = unfilteredListingFilter({ flanker: "1.0", stroop_short: "1.0" })
    // rows of any task outside the app's task list pass, whatever their version
    assert.deepEqual(notRetired, ["flanker", "stroop_short"])
    assert.match(query.sql, /\) or "published_sessions"\."task_name" not in \(/)
})

test("country and institution filters still apply without a task filter", () => {
    const query = listingQuery({ country: "de", institution: "Uni" })
    assert.match(query.sql, /"published_sessions"\."country" = \$\d+ and "published_sessions"\."institution" ilike \$\d+\)$/)
    assert.deepEqual(query.params.slice(-2), ["DE", "%Uni%"])
})

test("a task filter lists only the task's current version", () => {
    const query = listingQuery({ taskName: "flanker" })
    assert.match(query.sql, /"published_sessions"\."task_name" = \$2/)
    assert.match(query.sql, /"published_sessions"\."task_version" = \$3/)
    assert.deepEqual(query.params.slice(1), ["flanker", getTaskDefinition("flanker")!.taskVersion])
})

test("every task's ranking lists only publications of its current version", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const query = listingQuery({ taskName })
        assert.match(query.sql, /"published_sessions"\."task_version" = \$3/, taskName)
        assert.deepEqual(query.params.slice(1), [taskName, definition.taskVersion], taskName)
    }
    assert.deepEqual(listingQuery({ taskName: "card_sorting" }).params.slice(1), ["card_sorting", "2.1"])
    assert.deepEqual(listingQuery({ taskName: "posner_letter_match" }).params.slice(1), ["posner_letter_match", "2.0"])
})

test("after a rebuild the task filter lists the new version only", () => {
    const query = listingQuery({ taskName: "card_sorting" }, { ...currentTaskVersions(), card_sorting: "2.0" })
    assert.deepEqual(query.params.slice(1), ["card_sorting", "2.0"])
})

test("a retired task keeps listing its rows under the task filter", () => {
    const query = listingQuery({ taskName: "retired_task" })
    assert.match(query.sql, /task_name/)
    assert.doesNotMatch(query.sql, /task_version/)
    assert.deepEqual(query.params.slice(1), ["retired_task"])
})

test("country and institution filters are unchanged", () => {
    const query = listingQuery({ taskName: "flanker", country: "de", institution: "  Uni_Göttingen%  " })
    assert.match(query.sql, /"published_sessions"\."country" = \$4/)
    assert.match(query.sql, /"published_sessions"\."institution" ilike \$5/)
    assert.deepEqual(query.params.slice(3), ["DE", "%UniGöttingen%"])
})

// --- Rankings CSV --------------------------------------------------------------

test("the rankings CSV has a taskVersion column next to the task", () => {
    assert.deepEqual(RANKING_CSV_COLUMNS.slice(0, 3), ["rank", "task", "taskVersion"])

    const rows = toRankingCsvRows([
        {
            taskName: "visual_search_2afc", taskVersion: "2.0", country: "DE", institution: "Uni A", sessionLabel: null,
            participantCount: 12, headlineMetric: 14, headlineLabel: "Gap Effect (ms/item)", publishedAt: new Date("2026-10-03T10:00:00.000Z")
        },
        {
            taskName: "flanker", taskVersion: "1.0", country: "AT", institution: "Uni B", sessionLabel: "Lecture 3",
            participantCount: 30, headlineMetric: null, headlineLabel: null, publishedAt: new Date("2026-10-02T10:00:00.000Z")
        }
    ])
    assert.deepEqual(rows[0], {
        rank: 1, task: "visual_search_2afc", taskVersion: "2.0", country: "DE", institution: "Uni A", sessionLabel: "",
        participants: 12, headlineMetric: 14, headlineLabel: "Gap Effect (ms/item)", publishedAt: "2026-10-03T10:00:00.000Z",
        // v0.25.0: a row without stored settings (published before they were stored)
        settings: "", standard_settings: null
    })
    assert.equal(rows[1].rank, 2)
    assert.equal(rows[1].taskVersion, "1.0")
    // every column has a value in every row, and no row has more
    for (const row of rows) assert.deepEqual(Object.keys(row), RANKING_CSV_COLUMNS)
})

test("the German rankings CSV keeps the version label and swaps only real decimals", () => {
    const source = [{
        taskName: "stroop_short", taskVersion: "1.0", country: "DE", institution: "Uni", sessionLabel: null,
        participantCount: 12, headlineMetric: 44.5, headlineLabel: "Stroop", publishedAt: new Date("2026-10-03T10:00:00.000Z")
    }, {
        taskName: "visual_search_2afc", taskVersion: "2.0", country: "DE", institution: "Uni", sessionLabel: null,
        participantCount: 12, headlineMetric: 14.25, headlineLabel: "Gap", publishedAt: new Date("2026-10-03T10:00:00.000Z")
    }]

    const [germanHeader, stroopDe, searchDe] = toRankingCsv(source, { germanLocale: true }).split("\r\n")
    assert.equal(germanHeader, RANKING_CSV_COLUMNS.join(";"))
    // v0.25.0: the two settings cells at the end are empty for a row without stored settings
    assert.equal(stroopDe, "1;stroop_short;1.0;DE;Uni;;12;\"44,5\";Stroop;2026-10-03T10:00:00.000Z;;")
    assert.equal(searchDe.split(";")[2], "2.0")
    assert.equal(searchDe.split(";")[7], "\"14,25\"")

    // the English file and the JSON API say the same
    const [, stroopEn, searchEn] = toRankingCsv(source, { germanLocale: false }).split("\r\n")
    assert.equal(stroopEn, "1,stroop_short,1.0,DE,Uni,,12,44.5,Stroop,2026-10-03T10:00:00.000Z,,")
    assert.equal(searchEn.split(",")[2], "2.0")
})
