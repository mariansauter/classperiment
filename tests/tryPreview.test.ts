import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import en from "../messages/en.json"
import de from "../messages/de.json"
import { designFactors, getAssignmentDesign, isValidAssignment } from "../src/lib/assignment"
import { fcProgressKey, loadFcProgress, saveFcProgress, type FcProgress } from "../src/lib/tasks/falseConsensusLogic"
import { FDL_PROGRESS_PREFIX, fdlProgressKey } from "../src/lib/tasks/fourDeckLearningLogic"
import { ANCHORING_TASK_VERSION, DIGIT_SPAN_LEGACY_VERSION, DIGIT_SPAN_TASK_VERSION, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import {
    PREVIEW_SESSION_PARAM,
    clearTryProgress,
    describePreviewVersion,
    drawPreviewAssignment,
    normalizePreviewCode,
    participantPreviewPath,
    previewVersionFactors,
    previewVersionPicked,
    readPreviewSessionState,
    resolveTryConfig,
    type MessageLookup,
    type PreviewSessionState
} from "../src/lib/tryPreview"

// v0.20.9 (a lecturer's wish): the participant preview of a session. The dashboard
// opens /try/<task>?session=<CODE>; the try page reads the session state
// like the student pages and runs the task with the session's settings,
// sending nothing back.

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/^﻿/, "")
const squash = (text: string) => text.replace(/\s+/g, " ").trim()

function found(taskName: string, taskVersion: string, config: unknown, extra: { experimental?: boolean } = {}): PreviewSessionState {
    return { code: "ABC234", status: "found", serverConfig: { taskName, taskVersion, config, ...extra } }
}

test("the session code from the URL: six letters or digits, upper case", () => {
    assert.equal(normalizePreviewCode("abc234"), "ABC234")
    assert.equal(normalizePreviewCode("  XYZ789 "), "XYZ789")
    // older codes may hold letters outside today's alphabet
    assert.equal(normalizePreviewCode("OIL010"), "OIL010")
    for (const bad of [null, undefined, "", "ABC23", "ABC2345", "ABC-23", "ÄBC234", "<b>x</b>"]) {
        assert.equal(normalizePreviewCode(bad), null, String(bad))
    }
})

test("no session in the URL: the defaults", () => {
    assert.deepEqual(resolveTryConfig(null, "flanker"), { source: "default" })
})

test("a session of this task: its settings, and its experimental flag where it has one", () => {
    const config = { trialsCount: 80, timeoutMs: 1000, practiceTrials: 0 }
    assert.deepEqual(resolveTryConfig(found("flanker", "1.0", config), "flanker"), { source: "session", sessionCode: "ABC234", config })
    assert.deepEqual(
        resolveTryConfig(found("anchoring", ANCHORING_TASK_VERSION, {}, { experimental: true }), "anchoring"),
        { source: "session", sessionCode: "ABC234", config: {}, experimental: true }
    )
})

test("a task with two protocols accepts both versions (digit span)", () => {
    assert.equal(resolveTryConfig(found("digit_span", DIGIT_SPAN_TASK_VERSION, { sequencesPerLength: 2 }), "digit_span").source, "session")
    assert.equal(resolveTryConfig(found("digit_span", DIGIT_SPAN_LEGACY_VERSION, { sequencesPerLength: 1 }), "digit_span").source, "session")
})

test("fallbacks: another task, an earlier version, an unknown code, no answer", () => {
    assert.deepEqual(
        resolveTryConfig(found("simon", taskDefinitions.simon.taskVersion, {}), "flanker"),
        { source: "fallback", sessionCode: "ABC234", reason: "otherTask", sessionTaskName: "simon" }
    )
    assert.deepEqual(resolveTryConfig(found("anchoring", "1.0", {}), "anchoring"), { source: "fallback", sessionCode: "ABC234", reason: "outdated" })
    assert.deepEqual(resolveTryConfig({ code: "ABC234", status: "notFound" }, "flanker"), { source: "fallback", sessionCode: "ABC234", reason: "notFound" })
    assert.deepEqual(resolveTryConfig({ code: "ABC234", status: "unavailable" }, "flanker"), { source: "fallback", sessionCode: "ABC234", reason: "unavailable" })
})

test("a session with versions keeps the design of its settings (the preview draws from it)", () => {
    const resolution = resolveTryConfig(found("anchoring", ANCHORING_TASK_VERSION, {}), "anchoring")
    assert.equal(resolution.source, "session")
    const design = getAssignmentDesign(taskDefinitions.anchoring, resolution.source === "session" ? resolution.config : null)
    assert.ok(design?.condition)
    assert.deepEqual(designFactors(design).map((factor) => factor.key), ["anchorGroup", "itemOrder"])
    assert.ok(isValidAssignment(design, { anchorGroup: "high", itemOrder: "BCAD" }))
})

test("the dashboard's link to the preview", () => {
    assert.equal(PREVIEW_SESSION_PARAM, "session")
    assert.equal(participantPreviewPath("en", "flanker", "ABC234"), "/en/try/flanker?session=ABC234")
    assert.equal(participantPreviewPath("de", "anchoring", "XYZ789"), "/de/try/anchoring?session=XYZ789")
})

type FakeResponse = { ok: boolean; status: number; json: () => Promise<unknown> }
const respond = (status: number, body: unknown): FakeResponse => ({ ok: status >= 200 && status < 300, status, json: async () => body })

test("the state read: the student pages' GET with intent=sync, mapped to a state", async () => {
    const urls: string[] = []
    const fetchWith = (response: FakeResponse | Error) => async (url: string) => {
        urls.push(url)
        if (response instanceof Error) throw response
        return response
    }
    const ok = await readPreviewSessionState("ABC234", fetchWith(respond(200, {
        ok: true,
        serverConfig: { taskName: "flanker", taskVersion: "1.0", config: { trialsCount: 80 }, experimental: false, runId: "r1", status: "created" }
    })))
    assert.deepEqual(ok, { code: "ABC234", status: "found", serverConfig: { taskName: "flanker", taskVersion: "1.0", config: { trialsCount: 80 }, experimental: false } })
    assert.equal(urls[0], "/api/session?code=ABC234&intent=sync")
    assert.deepEqual(await readPreviewSessionState("ABC234", fetchWith(respond(404, { ok: false, code: "session_not_found" }))), { code: "ABC234", status: "notFound" })
    assert.deepEqual(await readPreviewSessionState("ABC234", fetchWith(respond(429, { ok: false }))), { code: "ABC234", status: "unavailable" })
    assert.deepEqual(await readPreviewSessionState("ABC234", fetchWith(respond(200, { ok: true }))), { code: "ABC234", status: "unavailable" })
    assert.deepEqual(await readPreviewSessionState("ABC234", fetchWith(new TypeError("network"))), { code: "ABC234", status: "unavailable" })
    const abort = Object.assign(new Error("aborted"), { name: "AbortError" })
    await assert.rejects(readPreviewSessionState("ABC234", fetchWith(abort)), /aborted/)
})

type PreviewTexts = { [key: string]: string | PreviewTexts }
const previewOf = (messages: unknown) => (messages as { pages: { try: { preview: PreviewTexts } } }).pages.try.preview
const dashboardOf = (messages: unknown) => (messages as { pages: { instructorSession: { participantPreview: Record<string, string> } } }).pages.instructorSession.participantPreview
const args = (text: string) => [...text.matchAll(/\{(\w+)/g)].map((match) => match[1]).sort()
function flatten(texts: PreviewTexts, prefix = ""): Record<string, string> {
    const flat: Record<string, string> = {}
    for (const [key, value] of Object.entries(texts)) {
        if (typeof value === "string") flat[prefix + key] = value
        else Object.assign(flat, flatten(value, `${prefix}${key}.`))
    }
    return flat
}

test("the banner and the preview texts in both messages files", () => {
    assert.equal(previewOf(en).banner, "Preview of session {code} with its settings. Nothing you do here is recorded.")
    assert.equal(previewOf(de).banner, "Vorschau der Sitzung {code} mit ihren Einstellungen. Nichts davon wird gespeichert.")
    const enTexts = flatten(previewOf(en))
    const deTexts = flatten(previewOf(de))
    assert.deepEqual(Object.keys(deTexts), Object.keys(enTexts))
    for (const key of ["banner", "loading", "runnerEyebrow", "summaryTitle", "versionNote", "versionChosenNote", "versionRedrawNote", "conditionLabel", "fallback.retryButton", "fallback.notFound", "fallback.otherTask", "fallback.outdated", "fallback.unavailable", "fallback.defaults", "fallback.otherTaskLink"]) {
        assert.ok(enTexts[key] && deTexts[key], key)
    }
    for (const [key, text] of Object.entries(enTexts)) {
        assert.deepEqual(args(deTexts[key]), args(text), key)
        assert.ok(!text.includes("!") && !deTexts[key].includes("!"), `no exclamation marks: ${key}`)
    }
    for (const key of ["banner", "loading", "runnerEyebrow", "fallback.notFound", "fallback.otherTask", "fallback.outdated", "fallback.unavailable"]) {
        assert.ok(args(enTexts[key]).includes("code"), key)
    }
    // the result says "preview" too
    assert.match(enTexts.summaryTitle, /Preview/)
    assert.match(deTexts.summaryTitle, /Vorschau/)
})

test("the dashboard button and its help text in both messages files", () => {
    assert.deepEqual(dashboardOf(en), {
        button: "View as a participant",
        hint: "Opens the task with this session's settings in a new tab; it does not count as a participant."
    })
    assert.equal(dashboardOf(de).button, "Aus Sicht der Teilnehmenden ansehen")
    assert.ok(dashboardOf(de).hint.length > 0)
})

test("the dashboard opens the preview in a new tab; the projector view has no button", () => {
    const page = squash(read("src/app/_screens/instructor/session/session-page.tsx"))
    assert.match(page, /href=\{participantPreviewPath\(locale, meta\.taskName, sessionCode\)\} target="_blank" rel="noopener"/)
    assert.match(page, /t\("participantPreview\.button"\)/)
    assert.match(page, /t\("participantPreview\.hint"\)/)
    assert.doesNotMatch(read("src/app/_screens/instructor/session/projector-view.tsx"), /participantPreview|tryPreview/)
})

test("the preview runs with the try context and sends nothing to the session", () => {
    const page = read("src/app/_screens/try-task-page.tsx")
    assert.match(page, /const TRY_RUN_CONTEXT = \{ kind: "try" \} as const/)
    assert.equal(page.match(/runContext=\{TRY_RUN_CONTEXT\}/g)?.length, 2)
    // the one request is the state read of tryPreview.ts
    assert.equal(page.match(/\bfetch\b/g)?.length, 1)
    assert.match(page, /readPreviewSessionState\(previewCode, fetch, controller\.signal\)/)
    for (const forbidden of [/api\/summary/, /intent: "joined"/, /taskStarted/, /useExperimentStore/, /sessionSync/]) {
        assert.doesNotMatch(page, forbidden)
    }
    // only a plain /try visit is a playground start: a preview, also one
    // that fell back to the defaults, is not counted
    assert.match(page, /if \(!previewRequested\) track\(ANALYTICS_EVENTS\.tryStart/)
    assert.doesNotMatch(page, /if \(!isPreview\) track\(/)
})

test("the redirect without a locale keeps the session code", () => {
    const redirect = squash(read("src/app/try/[taskId]/page.tsx"))
    // a malformed code is passed on too (trimmed, capped, encoded), so the
    // try page shows its "no session with this code" notice
    assert.doesNotMatch(redirect, /normalizePreviewCode/)
    assert.match(redirect, /\.trim\(\)\.slice\(0, PREVIEW_SESSION_PARAM_MAX\)/)
    assert.match(redirect, /\?\$\{PREVIEW_SESSION_PARAM\}=\$\{encodeURIComponent\(code\)\}/)
})

// --- the versions of a preview (review fixes) --------------------------------

const lookupIn = (messages: unknown): MessageLookup => (key) => {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    return typeof value === "string" ? value : undefined
}

test("every registered design: the preview names the condition and only fully named balanced factors, never a raw key", () => {
    let designs = 0
    for (const [messages, conditionLabel] of [[en, "Version"], [de, "Variante"]] as const) {
        assert.equal(previewOf(messages).conditionLabel, conditionLabel)
        for (const [taskName, definition] of Object.entries(taskDefinitions)) {
            const design = getAssignmentDesign(definition, definition.defaultConfig)
            if (!design) continue
            designs++
            const shown = previewVersionFactors(design, taskName, lookupIn(messages), conditionLabel)
            const factors = designFactors(design)
            // the condition always, with a name for every level
            if (design.condition) {
                assert.equal(shown[0]?.key, design.condition.key, `${taskName}: condition shown`)
                assert.equal(shown[0].label, conditionLabel)
                assert.equal(shown[0].levels.length, design.condition.levels.length, `${taskName}: every condition level named`)
            }
            for (const factor of shown) {
                const declared = factors.find((entry) => entry.key === factor.key)
                assert.ok(declared, `${taskName}.${factor.key}`)
                assert.deepEqual(factor.levels.map((level) => level.value), declared.levels, `${taskName}.${factor.key}: all levels`)
                assert.ok(factor.label && factor.label !== factor.key, `${taskName}.${factor.key}: label is a name`)
                for (const level of factor.levels) {
                    // the dashboard's own name for the level ("left" may be its English name), never a code
                    assert.equal(level.name, lookupIn(messages)(`pages.instructorSession.design.${taskName}.levels.${level.value}.name`), `${taskName}.${factor.key}.${level.value}`)
                    assert.doesNotMatch(level.name, /^[a-z]+(?:[A-Z_][a-z0-9]*)+$/, `${taskName}.${factor.key}.${level.value}: no internal key`)
                }
            }
        }
    }
    assert.ok(designs > 20, "designs checked")
})

test("framing and digit span: the unnamed balanced factors stay out of the preview", () => {
    const framing = getAssignmentDesign(taskDefinitions.framing, taskDefinitions.framing.defaultConfig)!
    const shown = previewVersionFactors(framing, "framing", lookupIn(en), "Version")
    assert.deepEqual(shown.map((factor) => factor.key), ["frame"])
    assert.equal(describePreviewVersion(shown, { frame: "gain", optionOrder: "SR" }), "Gain wording")
    assert.equal(
        describePreviewVersion(previewVersionFactors(framing, "framing", lookupIn(de), "Variante"), { frame: "loss", optionOrder: "RS" }),
        lookupIn(de)("pages.instructorSession.design.framing.levels.loss.name")
    )
    const digitSpan = getAssignmentDesign(taskDefinitions.digit_span, taskDefinitions.digit_span.defaultConfig)!
    assert.deepEqual(previewVersionFactors(digitSpan, "digit_span", lookupIn(en), "Version"), [])
    // a counterbalance-only design with names: each factor as "name: level"
    const fc = getAssignmentDesign(taskDefinitions.false_consensus, taskDefinitions.false_consensus.defaultConfig)!
    const fcShown = previewVersionFactors(fc, "false_consensus", lookupIn(en), "Version")
    assert.equal(fcShown[0].key, "itemOrder")
    assert.match(describePreviewVersion(fcShown, { itemOrder: "P2P3P4P1", sideP1: "AB", sideP2: "BA", sideP3: "AB", sideP4: "BA" }), /^Question order: [^;]+; Side P1 \(holiday\): /)
})

test("the preview's assignment: the shown factors keep the draw or the pick, the others follow the run's draw", () => {
    const anchoring = getAssignmentDesign(taskDefinitions.anchoring, {})!
    const shownKeys = previewVersionFactors(anchoring, "anchoring", lookupIn(en), "Version").map((factor) => factor.key)
    assert.deepEqual(shownKeys, ["anchorGroup"])
    const first = drawPreviewAssignment(anchoring, shownKeys, 7, 7, {})
    assert.ok(isValidAssignment(anchoring, first))
    // the same inputs, the same assignment (the page memoises on them)
    assert.deepEqual(drawPreviewAssignment(anchoring, shownKeys, 7, 7, {}), first)
    // a new start draws the order again and keeps the version
    const orders = new Set<string>()
    for (let runSeed = 1; runSeed <= 40; runSeed++) {
        const run = drawPreviewAssignment(anchoring, shownKeys, 7, runSeed, {})
        assert.equal(run.anchorGroup, first.anchorGroup)
        orders.add(run.itemOrder)
    }
    assert.ok(orders.size > 1)
    // a pick wins, a level outside the factor does not
    const other = first.anchorGroup === "low" ? "high" : "low"
    assert.equal(drawPreviewAssignment(anchoring, shownKeys, 7, 7, { anchorGroup: other }).anchorGroup, other)
    assert.equal(drawPreviewAssignment(anchoring, shownKeys, 7, 7, { anchorGroup: "middle" }).anchorGroup, first.anchorGroup)
    // "chosen" only when the pick differs from the draw
    assert.equal(previewVersionPicked(anchoring, shownKeys, 7, {}), false)
    assert.equal(previewVersionPicked(anchoring, shownKeys, 7, { anchorGroup: first.anchorGroup }), false)
    assert.equal(previewVersionPicked(anchoring, shownKeys, 7, { anchorGroup: other }), true)
    // a pick on a factor the preview does not show counts for nothing
    const otherOrder = anchoring.counterbalance!.find((factor) => factor.key === "itemOrder")!.levels.find((level) => level !== first.itemOrder)!
    assert.equal(previewVersionPicked(anchoring, shownKeys, 7, { itemOrder: otherOrder }), false)
})

class MemoryStorage {
    private items = new Map<string, string>()
    get length() { return this.items.size }
    key(index: number) { return [...this.items.keys()][index] ?? null }
    getItem(key: string) { return this.items.get(key) ?? null }
    setItem(key: string, value: string) { this.items.set(key, value) }
    removeItem(key: string) { this.items.delete(key) }
    clear() { this.items.clear() }
}

test("a preview start drops a stored try progress, so a changed pick is the version that runs (false consensus, four decks)", () => {
    const storage = new MemoryStorage()
    const location = { pathname: "/en/try/false_consensus", search: "?session=ABC234" }
    const key = fcProgressKey({ kind: "try" }, location.pathname) as string
    // a run in question order A, left by Exit after the first commit
    const stored: FcProgress = {
        v: 1, itemOrder: "P1P2P3P4", sides: { P1: "AB", P2: "AB", P3: "AB", P4: "AB" }, language: "en",
        records: [], pending: null, repeat: false, resumeCount: 0
    }
    saveFcProgress(key, stored, storage as unknown as Storage)
    assert.equal(loadFcProgress(key, storage as unknown as Storage)?.itemOrder, "P1P2P3P4")
    // the lecturer picks order B and starts: the page clears before the runner mounts
    const fc = getAssignmentDesign(taskDefinitions.false_consensus, taskDefinitions.false_consensus.defaultConfig)!
    const shownKeys = previewVersionFactors(fc, "false_consensus", lookupIn(en), "Version").map((factor) => factor.key)
    const assignment = drawPreviewAssignment(fc, shownKeys, 3, 3, { itemOrder: "P3P4P1P2" })
    assert.equal(assignment.itemOrder, "P3P4P1P2")
    clearTryProgress("false_consensus", location, storage)
    // nothing left to resume (neither in the tab's storage nor in the page's memory)
    assert.equal(loadFcProgress(key, storage as unknown as Storage), null)
    assert.equal(loadFcProgress(key, null), null)

    // four decks: the key of the page with its query
    const fdlLocation = { pathname: "/de/try/four_deck_learning", search: "?session=ABC234" }
    const fdlKey = fdlProgressKey({ kind: "try" }, `${fdlLocation.pathname}${fdlLocation.search}`)
    assert.ok(fdlKey.startsWith(FDL_PROGRESS_PREFIX))
    storage.setItem(fdlKey, "{}")
    storage.setItem("classperiment.other", "kept")
    clearTryProgress("four_deck_learning", fdlLocation, storage)
    assert.equal(storage.getItem(fdlKey), null)
    assert.equal(storage.getItem("classperiment.other"), "kept")
    // another task: nothing touched
    storage.setItem(key, "x")
    clearTryProgress("flanker", location, storage)
    assert.equal(storage.getItem(key), "x")
    // blocked storage: no throw
    clearTryProgress("four_deck_learning", fdlLocation, null)
})

test("the try page clears the progress and draws afresh on every preview start; a picked version says so", () => {
    const page = squash(read("src/app/_screens/try-task-page.tsx"))
    assert.match(page, /clearTryProgress\(taskName, \{ pathname: window\.location\.pathname, search: window\.location\.search \}, storage\)/)
    assert.match(page, /if \(isPreview\) preparePreviewRun\(\) else setAssignment/)
    assert.equal(page.match(/if \(isPreview\) preparePreviewRun\(\)/g)?.length, 2)
    assert.match(page, /picked \? t\("versionChosenNote", \{ version: shown \}\) : t\("versionNote", \{ version: shown \}\)/)
    // the picker's controls reach the touch target
    assert.match(page, /className="min-h-11 w-full rounded-lg/)
    // no raw key fallback in the page any more
    assert.doesNotMatch(page, /factors\.\$\{key\}/)
    // "Load again" after no answer re-reads the state
    assert.match(page, /\}, \[previewCode, previewAttempt\]\)/)
    assert.match(page, /t\("preview\.fallback\.retryButton"\)/)
})
