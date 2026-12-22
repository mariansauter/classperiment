import assert from "node:assert/strict"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { buildGroupedClassResultsSnapshot } from "../src/lib/classResults"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { computeFramingSummary, contentAt, reconcileSimulatedFramingSummary, type FramingRecord } from "../src/lib/tasks/framingLogic"
import { getFramingMaterial } from "../src/lib/tasks/framingMaterials"
import { buildGroupComparison, buildInstructorPresenterData, buildPairedContrast, type AssignedDevice, type GroupRow } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("framing") as readonly ("de" | "en")[]

// v0.14.0: risky-choice framing, the first between-subjects task

function decision(frame: "gain" | "loss", optionOrder: "SR" | "RS", choice: "A" | "B" | null, rtMs = 9000): FramingRecord {
    return {
        kind: "decision",
        frame,
        optionOrder,
        choice,
        content: choice === null ? null : contentAt(choice, optionOrder),
        skipped: choice === null,
        rtMs,
        language: "en",
        materialVersion: "1",
        timestampIso: "2026-10-13T10:00:00.000Z"
    }
}

test("the chosen programme is recoded from its position to its content", () => {
    // in the SR order the safe programme is A; in RS it is B
    assert.equal(contentAt("A", "SR"), "safe")
    assert.equal(contentAt("B", "SR"), "risky")
    assert.equal(contentAt("A", "RS"), "risky")
    assert.equal(contentAt("B", "RS"), "safe")

    const risky = computeFramingSummary([decision("loss", "SR", "B", 7400)])
    assert.equal(risky.frame, "loss")
    assert.equal(risky.optionOrder, "SR")
    assert.equal(risky.choice, "risky")
    assert.equal(risky.riskyPct, 100)
    assert.equal(risky.safePct, 0)
    assert.equal(risky.skippedPct, 0)
    assert.equal(risky.decisionMs, 7400)
    assert.equal(risky.language, "en")
    assert.equal(risky.materialVersion, "1")

    const safe = computeFramingSummary([decision("gain", "RS", "B")])
    assert.equal(safe.choice, "safe")
    assert.equal(safe.riskyPct, 0)
    assert.equal(safe.safePct, 100)

    // a skipped decision is missing, not a safe choice; it still has a record
    const skipped = computeFramingSummary([decision("gain", "SR", null)])
    assert.equal(skipped.choice, "skipped")
    assert.equal(skipped.riskyPct, null)
    assert.equal(skipped.safePct, null)
    assert.equal(skipped.skippedPct, 100)
    assert.equal(skipped.decisionMs !== null, true)

    // no record at all (never finished): nothing
    const none = computeFramingSummary([])
    assert.equal(none.frame, null)
    assert.equal(none.choice, null)
    assert.equal(none.riskyPct, null)
    assert.equal(none.skippedPct, 0)
})

test("the task is registered as experimental, neutral for students, with a two-level condition and a balanced order", () => {
    const definition = taskDefinitions.framing
    assert.ok(definition)
    assert.equal(definition.status, "experimental")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.displayName, "A decision about two programmes")
    assert.equal(definition.instructorName, "Risky-choice framing")
    assert.equal(definition.distribution.measure, undefined)
    assert.equal(definition.distribution.getValue({ riskyPct: 100 }), 100)
    assert.equal(definition.distribution.getValue({ riskyPct: null }), null)
    assert.deepEqual(definition.assignmentFor?.({}), {
        condition: { key: "frame", levels: ["gain", "loss"] },
        counterbalance: [{ key: "optionOrder", levels: ["SR", "RS"] }]
    })
    // the student-visible texts give neither the wording nor the effect away
    const library = taskLibraryInfo.framing
    assert.equal(library.categoryId, "judgement_decision")
    for (const text of [definition.displayName, definition.description, library.principle]) {
        assert.doesNotMatch(text, /framing|gain|loss|die|saved|risk/i, text)
    }
    assert.ok((library.teachingNote?.length ?? 0) > 100 && (library.discussionQuestions?.length ?? 0) >= 3)
    // both materials carry the whole structure
    for (const locale of MATERIAL_LANGUAGES) {
        const material = getFramingMaterial(locale)
        assert.equal(material.situation.length, 2)
        assert.match(material.options.gain.safe, /200/)
        assert.match(material.options.gain.risky, /1\/3/)
        assert.match(material.options.loss.safe, /400/)
        assert.match(material.options.loss.risky, /2\/3/)
        assert.equal(material.equivalences.length, 3)
    }
    assert.deepEqual(getTaskDurationLabel("framing"), { kind: "minutes", minutes: 1 })
    assert.equal(estimateTaskDurationMs("framing"), 46_000)
    // the wishes are built
    for (const id of ["framing_loss_aversion", "between_subjects"]) {
        const wish = FEATURE_REQUESTS.find((entry) => entry.id === id)
        assert.equal(wish?.status, "built", id)
        assert.equal(wish?.taskName, "framing", id)
    }
})

function rows(gainRisky: number, gainSafe: number, lossRisky: number, lossSafe: number, skipped = 0): { rows: GroupRow[]; assigned: AssignedDevice[] } {
    const list: GroupRow[] = []
    const assigned: AssignedDevice[] = []
    const push = (frame: "gain" | "loss", choice: "A" | "B" | null, index: number) => {
        const optionOrder = index % 2 === 0 ? "SR" : "RS"
        const content = choice === null ? null : contentAt(choice, optionOrder)
        const wanted = choice === null ? null : content
        void wanted
        const assignment = { frame, optionOrder }
        list.push({ summary: { ...computeFramingSummary([decision(frame, optionOrder, choice)]) }, assignment, excluded: false })
        assigned.push({ assignment, started: true })
    }
    let index = 0
    const pick = (frame: "gain" | "loss", content: "safe" | "risky") => {
        const optionOrder = index % 2 === 0 ? "SR" : "RS"
        const choice: "A" | "B" = contentAt("A", optionOrder) === content ? "A" : "B"
        push(frame, choice, index)
        index += 1
    }
    for (let i = 0; i < gainRisky; i++) pick("gain", "risky")
    for (let i = 0; i < gainSafe; i++) pick("gain", "safe")
    for (let i = 0; i < lossRisky; i++) pick("loss", "risky")
    for (let i = 0; i < lossSafe; i++) pick("loss", "safe")
    for (let i = 0; i < skipped; i++) { push("gain", null, index); index += 1 }
    return { rows: list, assigned }
}

test("group comparison: 3 of 10 against 7 of 20 reads 30 % against 35 % and 5 percentage points", () => {
    const { rows: list, assigned } = rows(3, 7, 7, 13)
    const groups = buildGroupComparison("framing", list, assigned)
    assert.ok(groups)
    assert.equal(groups.factorKey, "frame")
    const gain = groups.groups.find((group) => group.id === "gain")!
    const loss = groups.groups.find((group) => group.id === "loss")!
    assert.equal(groups.outcomes.length, 1)
    const outcome = groups.outcomes[0]
    assert.equal(outcome.statistic, "proportion")
    const gainData = outcome.groups.find((group) => group.id === "gain")!
    const lossData = outcome.groups.find((group) => group.id === "loss")!
    assert.equal(gainData.metric?.mean, 30)
    assert.equal(lossData.metric?.mean, 35)
    assert.deepEqual(gain.counts, { assigned: 10, started: 10, completed: 10, evaluable: 10, complete: 10, partial: 0, noneValid: 0 })
    assert.deepEqual(loss.counts, { assigned: 20, started: 20, completed: 20, evaluable: 20, complete: 20, partial: 0, noneValid: 0 })
    assert.equal(outcome.difference.minuend, "loss")
    assert.equal(outcome.difference.subtrahend, "gain")
    assert.equal(Math.round((outcome.difference.estimate ?? NaN) * 1000) / 1000, 5)
    assert.ok((outcome.difference.ciLow ?? 0) < 5 && (outcome.difference.ciHigh ?? 0) > 5)
    // Newcombe's interval lies inside the possible range of a difference
    assert.ok((outcome.difference.ciLow ?? -200) >= -100 && (outcome.difference.ciHigh ?? 200) <= 100)
    assert.equal(groups.smallGroups, false)
    assert.equal(groups.emptyGroup, false)
    assert.equal(outcome.plot.showCounts, true)
    assert.deepEqual(outcome.plot.series.map((item) => item.metric?.count), [10, 20])
    assert.equal(outcome.plot.domain, "percent")
    // the cells: both orders within each wording
    assert.equal(outcome.cells?.length, 4)
    assert.equal(outcome.cells?.reduce((sum, cell) => sum + cell.evaluable, 0), 30)
    assert.ok(groups.directionKeys?.positive.endsWith("direction.positive"))
    assert.ok(groups.directionKeys?.always.endsWith("direction.always"))
})

test("group comparison: skipped and excluded answers count as completed but not evaluable, an empty group has no difference, small groups warn", () => {
    const { rows: list, assigned } = rows(2, 1, 0, 0, 2)
    // one excluded row in the gain wording
    list[0] = { ...list[0], excluded: true }
    // a device that was assigned but never finished, and one that never started
    assigned.push({ assignment: { frame: "loss", optionOrder: "SR" }, started: true })
    assigned.push({ assignment: { frame: "loss", optionOrder: "RS" }, started: false })
    const groups = buildGroupComparison("framing", list, assigned)
    assert.ok(groups)
    const gain = groups.groups.find((group) => group.id === "gain")!
    const loss = groups.groups.find((group) => group.id === "loss")!
    assert.deepEqual(gain.counts, { assigned: 5, started: 5, completed: 5, evaluable: 2, complete: 2, partial: 0, noneValid: 2 })
    assert.deepEqual(loss.counts, { assigned: 2, started: 1, completed: 0, evaluable: 0, complete: 0, partial: 0, noneValid: 0 })
    const outcome = groups.outcomes[0]
    assert.equal(outcome.groups.find((group) => group.id === "loss")?.metric, null)
    assert.equal(outcome.groups.find((group) => group.id === "gain")?.missing, 3)
    assert.equal(outcome.difference.estimate, null)
    assert.equal(groups.emptyGroup, true)
    assert.equal(groups.smallGroups, true)
    // a row the server never assigned belongs to no group
    const stray = buildGroupComparison("framing", [{ summary: { frame: "loss", riskyPct: 100 }, assignment: null, excluded: false }], [])
    assert.ok(stray)
    assert.equal(stray.groups.every((group) => group.counts.completed === 0), true)
    // zero risky choices with answers is a valid 0 %
    const zero = buildGroupComparison("framing", rows(0, 6, 0, 6).rows, rows(0, 6, 0, 6).assigned)
    assert.equal(zero?.outcomes[0].groups[0].metric?.mean, 0)
    assert.equal(zero?.outcomes[0].difference.estimate, 0)
})

test("the generic presenter still builds (everyone's risky share, the skipped card) and the paired panel stays off", () => {
    const { rows: list } = rows(3, 7, 7, 13, 2)
    const summaries = list.map((row) => row.summary)
    const presenter = buildInstructorPresenterData("framing", summaries)
    assert.ok(presenter)
    assert.equal(presenter.plot, null)
    assert.equal(presenter.hero.metric?.count, 30)
    assert.equal(presenter.cards.find((item) => item.id === "skipped")?.metric?.count, 32)
    assert.equal(buildPairedContrast("framing", summaries), null)
    // the student view of the class result: shares per version, none under the floor
    const groups = buildGroupComparison("framing", list, rows(3, 7, 7, 13, 2).assigned)!
    const snapshot = buildGroupedClassResultsSnapshot(groups, 32)
    assert.equal(snapshot.median, null)
    assert.equal(snapshot.bins, null)
    assert.equal(snapshot.scoredCount, 30)
    assert.deepEqual(snapshot.groups?.levels.map((level) => level.id), ["gain", "loss"])
    assert.deepEqual(snapshot.groups?.outcomes[0].values, { gain: { value: 30, count: 10 }, loss: { value: 35, count: 20 } })
    assert.equal(snapshot.groups?.outcomes[0].format, "percent")
    const few = buildGroupedClassResultsSnapshot(buildGroupComparison("framing", rows(1, 2, 3, 3).rows, rows(1, 2, 3, 3).assigned)!, 9)
    assert.deepEqual([few.groups?.outcomes[0].values.gain.value, few.groups?.outcomes[0].values.loss.value], [null, 50])
})

test("rehearsal: synthetic students decide afresh in their assigned wording, more risky in the loss wording", () => {
    let state = 7
    const rng = () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "framing",
        taskVersion: "1.0",
        clientId: "seed",
        summaryId: "seed-summary",
        summary: { ...computeFramingSummary([decision("gain", "SR", "A")]) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 1, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const counts = { gain: { risky: 0, total: 0 }, loss: { risky: 0, total: 0 } }
    for (let index = 0; index < 400; index++) {
        const frame = index % 2 === 0 ? "gain" : "loss"
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, rng, assignment: { frame, optionOrder: index % 4 < 2 ? "SR" : "RS" } }).summary as Record<string, unknown>
        assert.equal(summary.frame, frame)
        assert.ok(["safe", "risky", "skipped"].includes(summary.choice as string))
        assert.ok(summary.riskyPct === 100 || summary.riskyPct === 0 || summary.riskyPct === null)
        if (summary.riskyPct !== null) {
            counts[frame].total += 1
            if (summary.riskyPct === 100) counts[frame].risky += 1
        }
    }
    assert.ok(counts.loss.risky / counts.loss.total > counts.gain.risky / counts.gain.total + 0.15)
    // the reconciler alone keeps a seed's wording when none is assigned
    const kept = reconcileSimulatedFramingSummary({ frame: "loss" }, { frame: "gain" }, rng)
    assert.equal(kept.frame, "loss")
})
