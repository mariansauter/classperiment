import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { taskCodebook } from "../src/lib/codebook/codebookData"
import { differingSettings, publicationSettingsFor, publicationSettingsStatus } from "../src/lib/publicationSettings"
import { publishSession, type PublishInput } from "../src/lib/server/publish"
import { buildSessionCsv, type SessionCsvSession } from "../src/lib/server/sessionCsv"
import { buildClonedSession } from "../src/lib/session/sessionClone"
import { PRACTICE_DEFAULT_WHEN_MISSING, storedSessionConfig } from "../src/lib/tasks/storedSessionConfig"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { resolveTryConfig } from "../src/lib/tryPreview"

// v0.25.0 review (R1, R3-1, R3-2, R25-X1): a session stored before its task
// had practice trials has no practiceTrials key. Its runner reads that as 0
// and runs no practice, while the task's validateConfig fills in the default
// (4 for most tasks). Every place that shows, exports, stores or previews a
// stored session's settings reads the key as the runner does.

const root = process.cwd()
const readText = (relative: string) => fs.readFileSync(path.join(root, relative), "utf8").replace(/^﻿/, "")

const hasPractice = (taskName: string) => taskDefinitions[taskName].configFields.some((field) => field.key === "practiceTrials")

// a v0.24.0 Simon session: its settings without the practice field
const OLD_SIMON = { trialsCount: 40, timeoutMs: 1500 }

test("the helper: a missing practiceTrials is 0, a stored one stays, other keys are kept", () => {
    assert.deepEqual(storedSessionConfig("simon", OLD_SIMON), { ...OLD_SIMON, practiceTrials: 0 })
    assert.deepEqual(storedSessionConfig("simon", { ...OLD_SIMON, practiceTrials: 6 }), { ...OLD_SIMON, practiceTrials: 6 })
    assert.deepEqual(storedSessionConfig("trail_making", {}), { practiceTrials: 0 })
    // no config at all counts as an empty one
    assert.deepEqual(storedSessionConfig("simon", undefined), { practiceTrials: 0 })
    assert.deepEqual(storedSessionConfig("simon", null), { practiceTrials: 0 })
    // the input is not changed
    const stored = { ...OLD_SIMON }
    storedSessionConfig("simon", stored)
    assert.deepEqual(stored, OLD_SIMON)
})

test("the helper: tasks without the setting, unknown tasks and the tasks whose runner reads a missing value as the default stay as they are", () => {
    assert.ok(!hasPractice("digit_span"))
    assert.deepEqual(storedSessionConfig("digit_span", { sequencesPerLength: 2 }), { sequencesPerLength: 2 })
    assert.deepEqual(storedSessionConfig("a_task_the_app_does_not_have", { trials: 4 }), { trials: 4 })
    for (const taskName of PRACTICE_DEFAULT_WHEN_MISSING) {
        assert.ok(hasPractice(taskName), taskName)
        assert.deepEqual(storedSessionConfig(taskName, {}), {}, taskName)
    }
})

test("the helper: every other task with practice trials reads a missing value as 0, and 0 survives its validator", () => {
    const tasks = Object.keys(taskDefinitions).filter((taskName) => hasPractice(taskName) && !PRACTICE_DEFAULT_WHEN_MISSING.has(taskName))
    assert.ok(tasks.length >= 28, `${tasks.length} tasks`)
    for (const taskName of tasks) {
        const definition = taskDefinitions[taskName]
        assert.equal(storedSessionConfig(taskName, {}).practiceTrials, 0, taskName)
        assert.equal(publicationSettingsFor(definition, storedSessionConfig(taskName, {})).practiceTrials, 0, taskName)
        // and the task's own default is not 0, so the difference is real
        assert.notEqual(publicationSettingsFor(definition, {}).practiceTrials, 0, taskName)
    }
})

test("the runners of the exception list read the setting through the task's validator (with its default)", () => {
    const runners: Record<string, string> = {
        card_sorting: "src/lib/tasks/card_sorting.tsx",
        location_probability: "src/lib/tasks/location_probability.tsx",
        posner_cueing: "src/lib/tasks/posner_cueing.tsx",
        redundant_target: "src/lib/tasks/redundant_target.tsx",
        visual_search_2afc: "src/lib/tasks/visual_search.tsx"
    }
    assert.deepEqual([...PRACTICE_DEFAULT_WHEN_MISSING].sort(), Object.keys(runners).sort())
    for (const [taskName, file] of Object.entries(runners)) {
        const source = readText(file)
        assert.ok(!/clampPracticeTrials\(config\.practiceTrials, 0\)/.test(source), `${taskName} does not read a missing value as 0`)
    }
})

// --- the class CSV --------------------------------------------------------

function settingCell(csv: string, key: string): string {
    const [header, row] = csv.split("\r\n")
    const columns = header.split(",")
    const index = columns.indexOf(`setting_${key}`)
    assert.ok(index >= 0, key)
    return row.split(",")[index]
}

const summary = (taskName: string) => ({
    clientId: "c1",
    sessionCode: "OLD001",
    taskName,
    taskVersion: taskDefinitions[taskName].taskVersion,
    sentAtIso: "2026-11-20T10:00:00.000Z",
    summary: { trials: 40 }
})

test("class CSV: setting_practiceTrials of a stored session without the key is 0; a stored value is written as it is", () => {
    const build = (session: SessionCsvSession) => buildSessionCsv(session, [summary(session.taskName) as never], [], "comma")
    assert.equal(settingCell(build({ sessionCode: "OLD001", taskName: "simon", config: OLD_SIMON }), "practiceTrials"), "0")
    assert.equal(settingCell(build({ sessionCode: "NEW001", taskName: "simon", config: { ...OLD_SIMON, practiceTrials: 4 } }), "practiceTrials"), "4")
    // the other settings are unchanged
    assert.equal(settingCell(build({ sessionCode: "OLD001", taskName: "simon", config: OLD_SIMON }), "trialsCount"), "40")
    // a runner that reads a missing value as its default: the default
    assert.equal(settingCell(build({ sessionCode: "OLD002", taskName: "posner_cueing", config: { trialsCount: 48 } }), "practiceTrials"), "4")
})

test("codebook: the settings' defaults stay the task's defaults", () => {
    const codebook = taskCodebook("simon")!
    const practice = codebook.settings.find((setting) => setting.column === "setting_practiceTrials")
    assert.equal(practice?.defaultValue, taskDefinitions.simon.defaultConfig.practiceTrials)
    assert.notEqual(practice?.defaultValue, 0)
})

// --- publications ---------------------------------------------------------

type Captured = { inserted?: Record<string, unknown> }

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

const publishInput = (config: unknown): PublishInput => ({
    taskName: "simon",
    taskVersion: taskDefinitions.simon.taskVersion,
    country: "DE",
    institution: "Ulm University",
    participantCount: 20,
    headlineLabel: "Simon Effect (ms)",
    distribution: {},
    distributionValues: [10, 20, 30],
    config
})

test("publish: a stored session without practiceTrials stores 0 practice trials", withFakeDb(async (captured) => {
    const result = await publishSession(publishInput(OLD_SIMON))
    assert.equal(result.ok, true)
    const settings = captured.inserted?.settings as Record<string, unknown>
    assert.equal(settings.practiceTrials, 0)
    assert.equal(settings.trialsCount, 40)
}))

test("publish: a session with the task's defaults stores them and reads as standard", withFakeDb(async (captured) => {
    await publishSession(publishInput({ ...taskDefinitions.simon.defaultConfig }))
    const settings = captured.inserted?.settings
    assert.deepEqual(settings, publicationSettingsFor(taskDefinitions.simon, taskDefinitions.simon.defaultConfig))
    assert.deepEqual(publicationSettingsStatus("simon", taskDefinitions.simon.taskVersion, settings), { kind: "standard" })
}))

test("standard comparison: stored settings without practiceTrials are not standard, the practice field reads 0", () => {
    const defaults = publicationSettingsFor(taskDefinitions.simon, taskDefinitions.simon.defaultConfig)
    const { practiceTrials: _practice, ...withoutPractice } = defaults
    const status = publicationSettingsStatus("simon", taskDefinitions.simon.taskVersion, withoutPractice)
    assert.equal(status.kind, "different")
    assert.deepEqual(status.kind === "different" ? status.fields.map((field) => [field.key, field.value]) : [], [["practiceTrials", 0]])
    // the compare page agrees
    assert.deepEqual(differingSettings({ taskName: "simon", settings: withoutPractice }, { taskName: "simon", settings: defaults }), ["practiceTrials"])
    assert.deepEqual(differingSettings({ taskName: "simon", settings: withoutPractice }, { taskName: "simon", settings: { ...defaults, practiceTrials: 0 } }), [])
})

// --- the participant preview ----------------------------------------------

test("participant preview: a stored session without practiceTrials previews without practice", () => {
    const found = (config: unknown) => ({ code: "ABC234", status: "found" as const, serverConfig: { taskName: "simon", taskVersion: taskDefinitions.simon.taskVersion, config } })
    const old = resolveTryConfig(found(OLD_SIMON), "simon")
    assert.deepEqual(old, { source: "session", sessionCode: "ABC234", config: { ...OLD_SIMON, practiceTrials: 0 } })
    const current = resolveTryConfig(found({ ...OLD_SIMON, practiceTrials: 4 }), "simon")
    assert.equal(current.source === "session" ? (current.config as Record<string, unknown>).practiceTrials : null, 4)
    // /try without a session keeps the task's defaults
    assert.deepEqual(resolveTryConfig(null, "simon"), { source: "default" })
})

// v0.29.0: Posner cueing 1.2's central arrow, whose SOA default and minimum
// depend on the cue type: every place that reads a stored session reads its
// SOA as the runner does (validatePosnerCueingConfig), never below 300 ms
test("Posner cueing 1.2: a stored central session reads an SOA below 300 ms as 300 everywhere, a session from before 1.2 as the flash", () => {
    const stored = { cueType: 1, trialsCount: 64, timeoutMs: 1500, practiceTrials: 4, soaMs: 150, validPct: 75 }
    const definition = taskDefinitions.posner_cueing
    // the helper leaves it (posner_cueing reads a missing practice through its validator)
    assert.deepEqual(storedSessionConfig("posner_cueing", stored), stored)
    // the runner, the CSV, the publication, the duration estimate and the participant preview
    assert.equal(definition.validateConfig(storedSessionConfig("posner_cueing", stored)).soaMs, 300)
    const csv = buildSessionCsv({ sessionCode: "ARW001", taskName: "posner_cueing", config: stored }, [{ ...summary("posner_cueing"), sessionCode: "ARW001", taskVersion: "1.2-central" } as never], [], "comma")
    assert.equal(settingCell(csv, "soaMs"), "300")
    assert.equal(settingCell(csv, "cueType"), "1")
    assert.equal(publicationSettingsFor(definition, storedSessionConfig("posner_cueing", stored)).soaMs, 300)
    assert.equal(estimateTaskDurationMs("posner_cueing", storedSessionConfig("posner_cueing", stored)), estimateTaskDurationMs("posner_cueing", { ...stored, soaMs: 300 }))
    const preview = resolveTryConfig({ code: "ARW001", status: "found", serverConfig: { taskName: "posner_cueing", taskVersion: "1.2-central", config: stored } }, "posner_cueing")
    assert.equal(preview.source, "session")
    assert.equal(definition.validateConfig(preview.source === "session" ? preview.config : {}).soaMs, 300)
    // a 1.1 session's settings (no cue type) in the CSV: the flash, its SOA unchanged
    const old = buildSessionCsv({ sessionCode: "OLD003", taskName: "posner_cueing", config: { trialsCount: 48, timeoutMs: 1500, practiceTrials: 4, soaMs: 100, validPct: 75 } }, [summary("posner_cueing") as never], [], "comma")
    assert.equal(settingCell(old, "cueType"), "0")
    assert.equal(settingCell(old, "soaMs"), "100")
})

// --- the duration estimate ------------------------------------------------

test("duration: a stored session without practiceTrials is estimated without practice; new sessions keep the default", () => {
    const old = estimateTaskDurationMs("simon", storedSessionConfig("simon", OLD_SIMON))!
    const withoutPractice = estimateTaskDurationMs("simon", { ...OLD_SIMON, practiceTrials: 0 })!
    const withDefault = estimateTaskDurationMs("simon", OLD_SIMON)!
    assert.equal(old, withoutPractice)
    assert.ok(withDefault > old, "the default practice block adds time")
})

test("duration: the consent page and the dashboard estimate a stored session through the helper; the create form and /try do not", () => {
    const squash = (text: string) => text.replace(/\s+/g, " ")
    assert.match(squash(readText("src/app/_screens/consent-page.tsx")), /getTaskDurationLabel\(activeConfig\.taskName, storedSessionConfig\(activeConfig\.taskName, activeConfig\.config\)\)/)
    assert.match(squash(readText("src/app/_screens/instructor/session/session-page.tsx")), /getTaskDurationLabel\(liveData\.meta\.taskName, storedSessionConfig\(liveData\.meta\.taskName, liveData\.meta\.config\)\)/)
    assert.ok(!readText("src/app/_screens/instructor-page.tsx").includes("storedSessionConfig"))
    assert.ok(!readText("src/app/[locale]/try/page.tsx").includes("storedSessionConfig"))
})

// --- clones ----------------------------------------------------------------

test("a clone of a stored session without practiceTrials gets the task's default (it is a new session)", () => {
    const clone = buildClonedSession({ taskName: "simon", config: OLD_SIMON })
    assert.equal(clone?.config.practiceTrials, taskDefinitions.simon.defaultConfig.practiceTrials)
})
