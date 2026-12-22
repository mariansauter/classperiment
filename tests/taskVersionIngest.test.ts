import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test, { after } from "node:test"

import { ACK_SUMMARY_OUTDATED_APP, type SummaryEvent } from "../src/lib/apiContract"
import { getTaskDefinition, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    computeVisualSearchSummary,
    VISUAL_SEARCH_RT_KEYS,
    VISUAL_SEARCH_TASK_VERSION,
    VS_SET_SIZES,
    type VisualSearchTrial,
    type VSSearchType
} from "../src/lib/tasks/visualSearchLogic"
import { missingRequiredSummaryKeys } from "../src/lib/taskVersionCompat"

// A phone labels its summary with the version of the task code that computed
// it (result page), and the store accepts a summary only into a session of
// the same version. So a visual search session created before version 2.0,
// which keeps 1.0 across the restart of the update, takes no values per item
// on the screen and never holds two units.
//
// Isolation as in tests/serverStoreReset.test.ts: the store rehydrates from
// and writes to <cwd>/.data/session-state.json, so the test changes into a
// fresh temporary directory before the store loads.
const originalCwd = process.cwd()
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cogclass-version-test-"))
process.chdir(tempDir)
// no database in this test: usage statistics stay a silent no-op
delete process.env.DATABASE_URL

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { serverStore } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")

type TimerHolder = { timer: NodeJS.Timeout | null }
const globalWithControllers = globalThis as typeof globalThis & {
    cogclassStatePersistence?: TimerHolder
    cogclassUsageController?: TimerHolder
}

process.on("exit", () => {
    try {
        process.chdir(originalCwd)
        fs.rmSync(tempDir, { recursive: true, force: true })
    } catch {
        // best effort: a leftover lives in the OS temp directory
    }
})

after(() => {
    for (const controller of [globalWithControllers.cogclassStatePersistence, globalWithControllers.cogclassUsageController]) {
        if (controller?.timer) {
            clearTimeout(controller.timer)
            controller.timer = null
        }
    }
})

function createVisualSearchSession(code: string, taskVersion: string) {
    serverStore.createSession(code, {
        taskName: "visual_search_2afc",
        taskVersion,
        config: { trialsCount: 24, timeoutMs: 4000, practiceTrials: 4 }
    })
    serverStore.updateSessionState(code, { status: "running", startedAtIso: new Date().toISOString() })
}

// the same search: a conjunction slope of 24 ms per item of one box (1.0) is
// 12 ms per item on the screen (2.0); only 2.0 summaries carry the per-size fields
const PER_SIZE_FIELDS = {
    featureRt8: 500, featureRt16: 510, featureRt24: 530, featureRt32: 540,
    conjunctionRt8: 600, conjunctionRt16: 700, conjunctionRt24: 800, conjunctionRt32: 900
}

function visualSearchSummary(sessionCode: string, clientId: string, taskVersion: string, sentAtIso: string): SummaryEvent {
    const perScreen = taskVersion === VISUAL_SEARCH_TASK_VERSION
    return {
        version: "1.0",
        sessionCode,
        clientId,
        summaryId: `summary-${clientId}-${taskVersion}`,
        taskName: "visual_search_2afc",
        taskVersion,
        summary: {
            featureSlope: perScreen ? 2 : 4,
            conjunctionSlope: perScreen ? 12 : 24,
            medFeatureRt: 520,
            medConjunctionRt: 760,
            ...(perScreen ? PER_SIZE_FIELDS : {}),
            errFeature: "0.0",
            errConjunction: "4.2",
            suspectCount: 0,
            suspectWarning: false,
            timeoutRate: 0,
            timeoutWarning: false
        },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "task-version-test", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso
    }
}

test("a visual search session of version 1.0 refuses the summary of the updated app", () => {
    createVisualSearchSession("VSOLD2", "1.0")

    // a phone that still runs the earlier app computes per box and says 1.0
    assert.equal(serverStore.addSummary(visualSearchSummary("VSOLD2", "phone-old-app", "1.0", "2026-10-03T10:00:00.000Z")), true)
    // a phone with the updated app computes per item on the screen and says 2.0
    assert.equal(serverStore.addSummary(visualSearchSummary("VSOLD2", "phone-new-app", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:01:00.000Z")), false)

    const summaries = serverStore.getSummaries("VSOLD2")
    assert.deepEqual(summaries.map((event) => event.clientId), ["phone-old-app"])
})

test("a result sent again by the updated app does not replace the value sent before", () => {
    createVisualSearchSession("VSOLD3", "1.0")
    assert.equal(serverStore.addSummary(visualSearchSummary("VSOLD3", "phone-a", "1.0", "2026-10-03T10:00:00.000Z")), true)

    // the same phone after the update: the result page computes again and re-sends
    assert.equal(serverStore.addSummary(visualSearchSummary("VSOLD3", "phone-a", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T11:00:00.000Z")), false)

    const [stored] = serverStore.getSummaries("VSOLD3")
    assert.equal(stored.taskVersion, "1.0")
    assert.equal(stored.summary.conjunctionSlope, 24)
})

test("a visual search session created now accepts the updated app's summary", () => {
    createVisualSearchSession("VSNEW4", VISUAL_SEARCH_TASK_VERSION)

    assert.equal(serverStore.addSummary(visualSearchSummary("VSNEW4", "phone-new-app", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:00:00.000Z")), true)
    assert.equal(serverStore.getSummaries("VSNEW4")[0].summary.conjunctionSlope, 12)
})

// --- Outdated app: the summary shape of a version -----------------------------
//
// A page loaded before visual search 2.0 labels its summary with the
// session's version (2.0 for a session created after the update) but computes
// it per box, without the RT per number of items on the screen. The store
// refuses it with its own reason, which the summary route answers with
// summary_rejected_outdated_app; after a reload the page computes the summary
// again from the stored trials, and that one is accepted.

// what such a page sends: the 2.0 label, the summary of version 1.0
function outdatedAppSummary(sessionCode: string, clientId: string, sentAtIso: string, extra: Partial<SummaryEvent> = {}): SummaryEvent {
    const event = visualSearchSummary(sessionCode, clientId, "1.0", sentAtIso)
    return { ...event, taskVersion: VISUAL_SEARCH_TASK_VERSION, summaryId: `outdated-${clientId}-${sentAtIso}`, ...extra }
}

// trials as the page before 2.0 stored them on the phone: no itemsOnScreen
function storedTrialsOfTheOldPage(): VisualSearchTrial[] {
    const trials: VisualSearchTrial[] = []
    let trialIndex = 0
    for (const condition of ["feature", "conjunction"] as VSSearchType[]) {
        for (const setSize of VS_SET_SIZES) {
            for (let rep = 0; rep < 3; rep++) {
                trials.push({
                    trialIndex: trialIndex++,
                    isPractice: false,
                    condition,
                    setSize,
                    targetSide: rep % 2 === 0 ? "left" : "right",
                    response: rep % 2 === 0 ? "left" : "right",
                    correct: true,
                    // 2 ms (feature) or 12 ms (conjunction) per item on the screen
                    rtMs: 480 + (condition === "feature" ? 2 : 12) * 2 * setSize + rep,
                    timeout: false,
                    suspectRT: false,
                    timestampIso: "2026-10-03T09:00:00.000Z"
                })
            }
        }
    }
    return trials
}

test("the ack code of an outdated app is wire-stable", () => {
    assert.equal(ACK_SUMMARY_OUTDATED_APP, "summary_rejected_outdated_app")
})

test("visual search 2.0 requires the RT per number of items on the screen; digit span 2.0 its protocol and counts; no other task requires keys", () => {
    assert.deepEqual(getTaskDefinition("visual_search_2afc")!.requiredSummaryKeys, { [VISUAL_SEARCH_TASK_VERSION]: VISUAL_SEARCH_RT_KEYS })
    assert.deepEqual([...VISUAL_SEARCH_RT_KEYS], [
        "featureRt8", "featureRt16", "featureRt24", "featureRt32",
        "conjunctionRt8", "conjunctionRt16", "conjunctionRt24", "conjunctionRt32"
    ])
    assert.deepEqual(getTaskDefinition("digit_span")!.requiredSummaryKeys, { "2.0": ["protocol", "forwardCorrect", "backwardCorrect", "headlineSpan"] })
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        if (taskName === "visual_search_2afc" || taskName === "digit_span") continue
        assert.equal("requiredSummaryKeys" in definition, false, taskName)
    }
})

test("the summary the current app computes has every required key", () => {
    const summary = computeVisualSearchSummary(storedTrialsOfTheOldPage())
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", VISUAL_SEARCH_TASK_VERSION, summary), [])
    // also with empty cells: a key is there with null
    const empty = computeVisualSearchSummary(storedTrialsOfTheOldPage().map((trial) => ({ ...trial, correct: false })))
    for (const key of VISUAL_SEARCH_RT_KEYS) assert.equal(empty[key], null, key)
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", VISUAL_SEARCH_TASK_VERSION, empty), [])
})

test("missingRequiredSummaryKeys: presence counts, null is allowed, other versions and tasks require nothing", () => {
    const allNull = Object.fromEntries(VISUAL_SEARCH_RT_KEYS.map((key) => [key, null]))
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", "2.0", allNull), [])
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", "2.0", { featureSlope: 2 }), [...VISUAL_SEARCH_RT_KEYS])
    const { conjunctionRt24: _dropped, ...withoutOne } = PER_SIZE_FIELDS
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", "2.0", withoutOne), ["conjunctionRt24"])
    // version 1.0 had no such keys, and no other task declares any
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", "1.0", {}), [])
    assert.deepEqual(missingRequiredSummaryKeys("stroop_short", "1.0", {}), [])
    assert.deepEqual(missingRequiredSummaryKeys("retired_task", "2.0", {}), [])
    assert.deepEqual(missingRequiredSummaryKeys("__proto__", "2.0", {}), [])
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", "__proto__", {}), [])
    assert.deepEqual(missingRequiredSummaryKeys("visual_search_2afc", "2.0", null), [...VISUAL_SEARCH_RT_KEYS])
})

test("a 2.0 session refuses a 2.0 summary without the per-size keys as an outdated app", () => {
    createVisualSearchSession("VSOUT5", VISUAL_SEARCH_TASK_VERSION)

    const result = serverStore.ingestSummary(outdatedAppSummary("VSOUT5", "phone-cached", "2026-10-03T10:00:00.000Z"))
    assert.deepEqual(result, { ok: false, reason: "outdatedApp" })
    assert.equal(serverStore.getSummaries("VSOUT5").length, 0)

    // addSummary, the boolean form, says no as well
    assert.equal(serverStore.addSummary(outdatedAppSummary("VSOUT5", "phone-cached", "2026-10-03T10:00:01.000Z")), false)
    assert.equal(serverStore.getSummaries("VSOUT5").length, 0)
})

test("every per-size key must be present; null values are accepted", () => {
    createVisualSearchSession("VSKEY6", VISUAL_SEARCH_TASK_VERSION)

    const { conjunctionRt32: _dropped, ...withoutOne } = PER_SIZE_FIELDS
    const missingOne = visualSearchSummary("VSKEY6", "phone-one-missing", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:00:00.000Z")
    missingOne.summary = { ...missingOne.summary, ...withoutOne }
    delete missingOne.summary.conjunctionRt32
    assert.deepEqual(serverStore.ingestSummary(missingOne), { ok: false, reason: "outdatedApp" })

    const nulls = visualSearchSummary("VSKEY6", "phone-empty-cells", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:00:00.000Z")
    nulls.summary = { ...nulls.summary, ...Object.fromEntries(VISUAL_SEARCH_RT_KEYS.map((key) => [key, null])) }
    assert.deepEqual(serverStore.ingestSummary(nulls), { ok: true })
    assert.deepEqual(serverStore.getSummaries("VSKEY6").map((event) => event.clientId), ["phone-empty-cells"])
})

test("the test lane refuses an outdated summary too", () => {
    createVisualSearchSession("VSTST7", VISUAL_SEARCH_TASK_VERSION)

    const rehearsal = outdatedAppSummary("VSTST7", "rehearsal-device", "2026-10-03T10:00:00.000Z", { isTest: true })
    assert.deepEqual(serverStore.ingestSummary(rehearsal), { ok: false, reason: "outdatedApp" })
    assert.equal(serverStore.getAggregates("VSTST7")?.testSummaryCount, 0)
})

test("after a reload the summary computed again from the stored trials is accepted", () => {
    createVisualSearchSession("VSRLD8", VISUAL_SEARCH_TASK_VERSION)

    // the cached page sends the per-box summary under the session's label
    assert.deepEqual(serverStore.ingestSummary(outdatedAppSummary("VSRLD8", "phone-r", "2026-10-03T10:00:00.000Z")), { ok: false, reason: "outdatedApp" })

    // the reloaded page computes the summary again from the trials the old
    // page stored, labels it with its own version and sends it with a new id
    const recomputed = computeVisualSearchSummary(storedTrialsOfTheOldPage())
    const resend: SummaryEvent = {
        ...visualSearchSummary("VSRLD8", "phone-r", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:05:00.000Z"),
        summaryId: "recomputed-phone-r",
        summary: recomputed
    }
    assert.deepEqual(serverStore.ingestSummary(resend), { ok: true })

    const [stored] = serverStore.getSummaries("VSRLD8")
    assert.equal(stored.summaryId, "recomputed-phone-r")
    assert.equal(stored.summary.conjunctionSlope, 12)
    assert.equal(stored.summary.featureSlope, 2)
    assert.equal(typeof stored.summary.conjunctionRt32, "number")
})

test("an outdated summary does not replace a value accepted before", () => {
    createVisualSearchSession("VSKEP9", VISUAL_SEARCH_TASK_VERSION)
    assert.equal(serverStore.addSummary(visualSearchSummary("VSKEP9", "phone-k", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:00:00.000Z")), true)

    // a later summary of a cached page on the same phone
    assert.deepEqual(serverStore.ingestSummary(outdatedAppSummary("VSKEP9", "phone-k", "2026-10-03T11:00:00.000Z")), { ok: false, reason: "outdatedApp" })

    const [stored] = serverStore.getSummaries("VSKEP9")
    assert.equal(stored.summary.conjunctionSlope, 12)
    assert.equal(stored.summary.conjunctionRt32, 900)
})

// --- Outdated app: the version label of a page from this update on ----------
//
// Pages from this update on label the summary with the version they computed
// in. When a task gets its next version, such a page still open in a session
// of the new (current) version sends the old label; the store answers it as
// an outdated app, so that the page asks for a reload instead of saying that
// the session takes no summaries. A session of an earlier version refuses
// the updated app for good, as before.

test("a session of the current version answers another version label as an outdated app", () => {
    createVisualSearchSession("VSLBL1", VISUAL_SEARCH_TASK_VERSION)

    // complete summary of the page before 2.0, labelled with its own version
    const ownLabel = visualSearchSummary("VSLBL1", "phone-own-label", "1.0", "2026-10-03T10:00:00.000Z")
    assert.deepEqual(serverStore.ingestSummary(ownLabel), { ok: false, reason: "outdatedApp" })
    // also with the per-size keys, and in the test lane
    assert.deepEqual(serverStore.ingestSummary({ ...ownLabel, summary: { ...ownLabel.summary, ...PER_SIZE_FIELDS } }), { ok: false, reason: "outdatedApp" })
    assert.deepEqual(serverStore.ingestSummary({ ...ownLabel, clientId: "rehearsal-own-label", isTest: true }), { ok: false, reason: "outdatedApp" })
    assert.equal(serverStore.getSummaries("VSLBL1").length, 0)
    assert.equal(serverStore.getAggregates("VSLBL1")?.testSummaryCount, 0)

    // after the reload the page computes in the session's version
    assert.deepEqual(serverStore.ingestSummary(visualSearchSummary("VSLBL1", "phone-own-label", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:05:00.000Z")), { ok: true })
})

test("the rule holds for every task, without requiredSummaryKeys", () => {
    const stroopVersion = getTaskDefinition("stroop_short")!.taskVersion
    serverStore.createSession("STRLB2", { taskName: "stroop_short", taskVersion: stroopVersion, config: { trialsCount: 24, timeoutMs: 2000 } })
    serverStore.updateSessionState("STRLB2", { status: "running", startedAtIso: new Date().toISOString() })

    // a page that computed in a version the server no longer runs
    const stroop: SummaryEvent = {
        ...visualSearchSummary("STRLB2", "phone-stroop-old", "0.9", "2026-10-03T10:00:00.000Z"),
        taskName: "stroop_short",
        summary: { trials: 24, medCongruent: 520, medIncongruent: 580, stroopEffect: 60, suspectCount: 0, timeoutRate: 0 }
    }
    assert.deepEqual(serverStore.ingestSummary(stroop), { ok: false, reason: "outdatedApp" })
    assert.deepEqual(serverStore.ingestSummary({ ...stroop, taskVersion: stroopVersion }), { ok: true })
})

test("a session of an earlier version and a summary of another task stay plain rejections", () => {
    createVisualSearchSession("VSOLDB", "1.0")
    assert.deepEqual(serverStore.ingestSummary(visualSearchSummary("VSOLDB", "phone-updated", VISUAL_SEARCH_TASK_VERSION, "2026-10-03T10:00:00.000Z")), { ok: false, reason: "rejected" })

    createVisualSearchSession("VSTSKC", VISUAL_SEARCH_TASK_VERSION)
    const otherTask = { ...visualSearchSummary("VSTSKC", "phone-other-task", "1.0", "2026-10-03T10:00:00.000Z"), taskName: "stroop_short" }
    assert.deepEqual(serverStore.ingestSummary(otherTask), { ok: false, reason: "rejected" })
})

test("a version 1.0 session still takes the summary of the page before the update", () => {
    createVisualSearchSession("VSV10A", "1.0")
    assert.deepEqual(serverStore.ingestSummary(visualSearchSummary("VSV10A", "phone-v1", "1.0", "2026-10-03T10:00:00.000Z")), { ok: true })
})

test("other tasks are not affected by the shape check", () => {
    serverStore.createSession("STRP1B", {
        taskName: "stroop_short",
        taskVersion: getTaskDefinition("stroop_short")!.taskVersion,
        config: { trialsCount: 24, timeoutMs: 2000 }
    })
    serverStore.updateSessionState("STRP1B", { status: "running", startedAtIso: new Date().toISOString() })

    const stroop: SummaryEvent = {
        ...visualSearchSummary("STRP1B", "phone-stroop", "1.0", "2026-10-03T10:00:00.000Z"),
        taskName: "stroop_short",
        summary: { trials: 24, medCongruent: 520, medIncongruent: 580, stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0", suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false }
    }
    assert.deepEqual(serverStore.ingestSummary(stroop), { ok: true })
})

// v0.24.0 (REL-M1): a session created before an update that gave its task a
// new version refuses every summary of the updated app. The dashboard learns
// it from the session read (taskVersionAccepted) and offers a clone; the
// counters-only read of a device without the key carries it too.
test("the session read says whether the running app still accepts the session's task version", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { toRestrictedAggregates } = require("../src/lib/serverStore") as typeof import("../src/lib/serverStore")
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { isSessionTaskVersionAccepted } = require("../src/lib/taskVersionCompat") as typeof import("../src/lib/taskVersionCompat")
    const current = getTaskDefinition("stroop_short")!.taskVersion
    assert.equal(isSessionTaskVersionAccepted("stroop_short", current), true)
    assert.equal(isSessionTaskVersionAccepted("stroop_short", "0.9"), false)
    // a variant version the settings give is accepted (digit span's protocols)
    for (const version of getTaskDefinition("digit_span")?.versions ?? []) {
        assert.equal(isSessionTaskVersionAccepted("digit_span", version), true)
    }

    serverStore.createSession("RELM01", { taskName: "stroop_short", taskVersion: "0.9", config: { trialsCount: 24, timeoutMs: 2000 } })
    const outdated = serverStore.getAggregates("RELM01")
    assert.equal(outdated?.taskVersionAccepted, false)
    assert.equal(outdated && toRestrictedAggregates(outdated).taskVersionAccepted, false)

    serverStore.createSession("RELM02", { taskName: "stroop_short", taskVersion: current, config: { trialsCount: 24, timeoutMs: 2000 } })
    assert.equal(serverStore.getAggregates("RELM02")?.taskVersionAccepted, true)
    // with summaries (the computed and the cached read)
    serverStore.updateSessionState("RELM02", { status: "running", startedAtIso: new Date().toISOString() })
    const stroop: SummaryEvent = {
        ...visualSearchSummary("RELM02", "phone-relm", current, "2026-10-03T10:00:00.000Z"),
        taskName: "stroop_short",
        taskVersion: current,
        summary: { trials: 24, medCongruent: 520, medIncongruent: 580, stroopEffect: 60, errCongruent: "2.0", errIncongruent: "4.0", suspectCount: 0, timeoutRate: 0, suspectWarning: false, timeoutWarning: false }
    }
    assert.deepEqual(serverStore.ingestSummary(stroop), { ok: true })
    assert.equal(serverStore.getAggregates("RELM02")?.taskVersionAccepted, true)
    assert.equal(serverStore.getAggregates("RELM02")?.taskVersionAccepted, true)
})
