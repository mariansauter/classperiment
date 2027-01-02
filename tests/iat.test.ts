import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, countAssignmentBlocks, countLevels, createAssignmentState, getAssignmentDesign, isAssignmentDesign, scopeKey } from "../src/lib/assignment"
import { buildClassResultsSnapshot, classCentreValue } from "../src/lib/classResults"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import {
    allIatTrialsRecorded,
    buildIatRunPlan,
    buildIatTrial,
    buildSectionItems,
    buildSectionLayouts,
    computeIatD,
    computeIatSummary,
    freshIatWordState,
    iatInterruptionEffect,
    pressIatWord,
    IAT_REASON_KEYS,
    IAT_REASONS,
    reasonsOf,
    reconcileSimulatedIatSummary,
    sampleSd,
    satisfiesIatConstraints,
    scoreIat,
    sectionLabels,
    sideForKey,
    type IatEndRecord,
    type IatItem,
    type IatRecord,
    type IatRole,
    type IatSectionLayout,
    type IatTrial
} from "../src/lib/tasks/iatLogic"
import { allIatMaterialStrings, IAT_CATEGORIES, IAT_MATERIAL, IAT_MATERIAL_SPEC, IAT_MATERIALS, iatMaterialFor, iatMaterialOf, iatSwapNotice, type IatLanguage } from "../src/lib/tasks/iatMaterials"
import { buildInstructorPresenterData, buildPairedContrast, deriveMainResultCounts, evenlySpacedSample, mainResultFinished, stripPresenterIndividuals } from "../src/lib/tasks/instructorPresenter"
import { createKeyPressTracker, STALE_HELD_MS } from "../src/lib/tasks/keyPressGuard"
import { materialBadgeFor, materialNoticeFor } from "../src/lib/tasks/material/notices"
import { resolveMaterial } from "../src/lib/tasks/material/resolve"
import { withSummaryLocaleFields } from "../src/lib/tasks/material/summaryFields"
import { isTaskCoveredDetail } from "../src/lib/tasks/taskCover"
import { hasRepeatMarker, repeatMarkerKey, setRepeatMarker } from "../src/lib/tasks/repeatMarker"
import { applyRuntimeReplacements, getRuntimeReplacementTable, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { provideAllRuntimeCopy } from "../src/lib/tasks/runtimeCopy/all"
import { lookupRuntimeReplacementTable } from "../src/lib/tasks/runtimeCopy/index"
import { tQuantile975 } from "../src/lib/tasks/statUtils"
import { estimateTaskDurationMs } from "../src/lib/tasks/taskDuration"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { IAT_STRUCTURE, taskDefinitions, type IatSide, type IatStartOrder, type TaskAssignmentDesign } from "../src/lib/tasks/taskMetadata"
import { isRailLabelsDetail } from "../src/lib/tasks/taskRails"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

// --- helpers ------------------------------------------------------------------

type Answer = Partial<Pick<IatTrial, "rtMs" | "firstSide" | "firstMs" | "errors" | "technical" | "inputMode" | "reminderShown">>

const CELLS: Array<[IatStartOrder, IatSide]> = [["AB", "left"], ["AB", "right"], ["BA", "left"], ["BA", "right"]]

function trialOf(item: IatItem, layout: IatSectionLayout, trialIndex: number, position: number, answer: Answer = {}): IatTrial {
    return {
        kind: "trial",
        ...item,
        trialIndex,
        section: layout.section,
        position,
        combination: layout.combination,
        role: layout.role,
        firstSide: item.correctSide,
        firstMs: 600,
        errors: 0,
        rtMs: 600,
        inputMode: "key",
        reminderShown: false,
        technical: null,
        timestampIso: "2026-10-14T10:00:00.000Z",
        ...answer
    }
}

function endOf(startOrder: IatStartOrder, pleasantSide: IatSide, overrides: Partial<IatEndRecord> = {}): IatEndRecord {
    return { kind: "end", startOrder, pleasantSide, orderSeed: 7, materialVersion: "de-1", uiLanguage: "en", stopped: false, stoppedSection: null, pauses: 0, ...overrides }
}

// a whole run of the plan; answer(item, layout, indexInRole) gives each trial's answer
function runRecords(startOrder: IatStartOrder, pleasantSide: IatSide, answer: (item: IatItem, layout: IatSectionLayout, roleIndex: number) => Answer, seed = 7): IatRecord[] {
    const plan = buildIatRunPlan(seed, startOrder, pleasantSide)
    const records: IatRecord[] = []
    const roleCounters: Record<string, number> = {}
    let index = 0
    for (const { layout, items } of plan.sections) {
        items.forEach((item, at) => {
            const key = layout.role ?? `s${layout.section}`
            const roleIndex = roleCounters[key] ?? 0
            roleCounters[key] = roleIndex + 1
            records.push(trialOf(item, layout, index++, at + 1, answer(item, layout, roleIndex)))
        })
    }
    records.push(endOf(startOrder, pleasantSide))
    return records
}

// A faster than B by `gap` ms, with some spread
function effectAnswer(gap: number, base = 700) {
    return (_item: IatItem, layout: IatSectionLayout, roleIndex: number): Answer => {
        const jitter = ((roleIndex * 37) % 120) - 60
        if (layout.combination === "A") return { rtMs: base + jitter }
        if (layout.combination === "B") return { rtMs: base + gap + jitter }
        return { rtMs: 650 + jitter }
    }
}

// the combined trials of one person, built directly by role (for the rules)
function combinedTrials(times: Record<IatRole, Array<number | Answer>>): IatTrial[] {
    const layouts = buildSectionLayouts("AB", "left")
    const byRole = Object.fromEntries(layouts.filter((layout) => layout.role).map((layout) => [layout.role, layout])) as Record<IatRole, IatSectionLayout>
    const trials: IatTrial[] = []
    for (const role of ["A1", "A2", "B1", "B2"] as IatRole[]) {
        const layout = byRole[role]
        const items = buildSectionItems(layout)
        times[role].forEach((entry, index) => {
            const answer = typeof entry === "number" ? { rtMs: entry } : entry
            const item = items[index % items.length]
            // a wrong first answer: the other side
            const first = (answer.errors ?? 0) > 0 && answer.firstSide === undefined ? { firstSide: (item.correctSide === "left" ? "right" : "left") as IatSide } : {}
            trials.push(trialOf(item, layout, trials.length, index + 1, { ...answer, ...first }))
        })
    }
    return trials
}

function spread(count: number, base: number, step = 37, span = 211): number[] {
    return Array.from({ length: count }, (_, index) => base + ((index * step) % span))
}

// the independently computed fixture (Python statistics.stdev, N - 1)
const FIXTURE = {
    A1: Array.from({ length: 20 }, (_, i) => 600 + ((i * 37) % 211)),
    B1: Array.from({ length: 20 }, (_, i) => 700 + ((i * 53) % 263)),
    A2: Array.from({ length: 40 }, (_, i) => 620 + ((i * 29) % 197)),
    B2: Array.from({ length: 40 }, (_, i) => 680 + ((i * 41) % 251)),
    d: 1.176256926466389,
    sd1: 89.71194643598662,
    sd2: 79.65566719609909
}

// --- material -------------------------------------------------------------------

test("material: the specification's 20 words, five per category, with its labels", () => {
    assert.deepEqual(IAT_MATERIAL.words, {
        flowers: ["Rose", "Tulpe", "Nelke", "Lilie", "Orchidee"],
        insects: ["Ameise", "Fliege", "Mücke", "Wespe", "Käfer"],
        pleasant: ["Freude", "Liebe", "Frieden", "Glück", "Vergnügen"],
        unpleasant: ["Schmerz", "Hass", "Krieg", "Leid", "Ekel"]
    })
    assert.equal(new Set(Object.values(IAT_MATERIAL.words).flat()).size, 20)
    assert.equal(IAT_MATERIAL.version, "de-1")
    assert.deepEqual(sectionLabels({ left: ["flowers", "pleasant"], right: ["insects", "unpleasant"] }), ["Blumen oder angenehm", "Insekten oder unangenehm"])
    assert.deepEqual(sectionLabels({ left: ["insects", "pleasant"], right: ["flowers", "unpleasant"] }), ["Insekten oder angenehm", "Blumen oder unangenehm"])
    assert.deepEqual(sectionLabels({ left: ["pleasant"], right: ["unpleasant"] }), ["Angenehm", "Unangenehm"])
})

test("material: no runtime replacement ever changes a word or a label, in either language and section", () => {
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of sections) {
            const table = getRuntimeReplacementTable(locale, "iat_flowers_insects", section)
            for (const value of allIatMaterialStrings()) {
                assert.equal(applyRuntimeReplacements(value, table), value, `${locale}/${section}: ${value}`)
            }
        }
    }
    // the German copy is the specification's
    const runner = getRuntimeReplacementTable("de", "iat_flowers_insects", "runner")
    assert.equal(applyRuntimeReplacements("Please sort the word to one of the two sides.", runner), "Bitte ordne das Wort einer der beiden Seiten zu.")
    assert.equal(applyRuntimeReplacements("When you are ready, start section 5 of 7.", runner), "Wenn du bereit bist, starte Abschnitt 5 von 7.")
    assert.equal(applyRuntimeReplacements("The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.", runner), "Die Seiten für Blumen und Insekten sind jetzt vertauscht. Die Bewertungen behalten ihre Seiten.")
    const summary = getRuntimeReplacementTable("de", "iat_flowers_insects", "summary")
    assert.equal(applyRuntimeReplacements("Your observed D score is ", summary), "Dein beobachteter D-Wert beträgt ")
})

// --- sections and sides -----------------------------------------------------------

test("sections: A first with pleasant on the left is the specification's table", () => {
    const labels = buildSectionLayouts("AB", "left").map((layout) => sectionLabels(layout))
    assert.deepEqual(labels, [
        ["Blumen", "Insekten"],
        ["Angenehm", "Unangenehm"],
        ["Blumen oder angenehm", "Insekten oder unangenehm"],
        ["Blumen oder angenehm", "Insekten oder unangenehm"],
        ["Insekten", "Blumen"],
        ["Insekten oder angenehm", "Blumen oder unangenehm"],
        ["Insekten oder angenehm", "Blumen oder unangenehm"]
    ])
    assert.deepEqual(buildSectionLayouts("AB", "left").map((layout) => [layout.trials, layout.kind, layout.combination, layout.role]), [
        [20, "target", null, null],
        [20, "attribute", null, null],
        [20, "combined", "A", "A1"],
        [40, "combined", "A", "A2"],
        [30, "target", null, null],
        [20, "combined", "B", "B1"],
        [40, "combined", "B", "B2"]
    ])
})

test("sections: B first starts flowers opposite pleasant, pleasant right mirrors, only the targets swap at section 5", () => {
    const abLeft = buildSectionLayouts("AB", "left")
    const baLeft = buildSectionLayouts("BA", "left")
    assert.deepEqual(sectionLabels(baLeft[0]), ["Insekten", "Blumen"])
    assert.deepEqual(sectionLabels(baLeft[2]), ["Insekten oder angenehm", "Blumen oder unangenehm"])
    assert.deepEqual(baLeft.map((layout) => layout.role), [null, null, "B1", "B2", null, "A1", "A2"])
    for (const [startOrder, pleasantSide] of CELLS) {
        const layouts = buildSectionLayouts(startOrder, pleasantSide)
        const mirror = buildSectionLayouts(startOrder, pleasantSide === "left" ? "right" : "left")
        for (const [index, layout] of layouts.entries()) {
            // the mirror swaps every side
            assert.deepEqual(layout.left, mirror[index].right)
            assert.deepEqual(layout.right, mirror[index].left)
            // the evaluation sides never change
            if (layout.kind !== "target") {
                assert.equal(layout.sides.pleasant, pleasantSide)
                assert.equal(layout.sides.unpleasant, pleasantSide === "left" ? "right" : "left")
            }
        }
        // the target sides: the same in 1, 3, 4; swapped in 5, 6, 7
        const flowers = layouts.map((layout) => layout.sides.flowers)
        assert.equal(flowers[0], flowers[2])
        assert.equal(flowers[0], flowers[3])
        assert.notEqual(flowers[3], flowers[4])
        assert.equal(flowers[4], flowers[5])
        assert.equal(flowers[4], flowers[6])
        assert.equal(flowers[0], startOrder === "AB" ? pleasantSide : pleasantSide === "left" ? "right" : "left")
        // the content combination of the first combined sections follows the start order
        assert.equal(layouts[2].combination, startOrder === "AB" ? "A" : "B")
        assert.equal(layouts[5].combination, startOrder === "AB" ? "B" : "A")
    }
})

test("plan: 190 trials with the specified frequencies, slots, no repeat and side runs of at most 3 (4 cells x 2000 seeds)", () => {
    const random = seededRandom(2026)
    for (const [startOrder, pleasantSide] of CELLS) {
        for (let run = 0; run < 2000; run++) {
            const seed = 1 + Math.floor(random() * 2147483646)
            const plan = buildIatRunPlan(seed, startOrder, pleasantSide)
            assert.deepEqual(plan.sections.map((section) => section.items.length), [20, 20, 20, 40, 30, 20, 40])
            for (const { layout, items } of plan.sections) {
                assert.ok(satisfiesIatConstraints(layout.kind, items), `${startOrder}/${pleasantSide}/${seed}/${layout.section}`)
                const counts = new Map<string, number>()
                for (const item of items) {
                    counts.set(item.word, (counts.get(item.word) ?? 0) + 1)
                    assert.equal(item.correctSide, layout.sides[item.category])
                }
                const expected = layout.section === 5 ? 3 : layout.section === 3 || layout.section === 6 ? 1 : 2
                const words = layout.kind === "target" ? 10 : layout.kind === "attribute" ? 10 : 20
                assert.equal(counts.size, words)
                for (const count of counts.values()) assert.equal(count, expected)
                if (layout.kind === "combined") {
                    items.forEach((item, index) => assert.equal(item.wordType, index % 2 === 0 ? "target" : "attribute"))
                }
            }
        }
    }
    // one seed rebuilds the same plan
    assert.deepEqual(buildIatRunPlan(99, "BA", "right"), buildIatRunPlan(99, "BA", "right"))
})

// --- the D score --------------------------------------------------------------------

test("D: the fixture matches the independently computed value (N - 1 SD over the pooled sections)", () => {
    const parts = computeIatD(FIXTURE)
    assert.ok(Math.abs((parts.d as number) - FIXTURE.d) < 1e-9, String(parts.d))
    assert.ok(Math.abs((parts.sd1 as number) - FIXTURE.sd1) < 1e-9)
    assert.ok(Math.abs((parts.sd2 as number) - FIXTURE.sd2) < 1e-9)
    assert.equal(sampleSd([1]), null)
    assert.equal(sampleSd([2, 4]), Math.sqrt(2))
    // the same through the records and the summary
    const trials = combinedTrials({ A1: FIXTURE.A1, A2: FIXTURE.A2, B1: FIXTURE.B1, B2: FIXTURE.B2 })
    const score = scoreIat(trials, true)
    assert.deepEqual(score.reasons, [])
    assert.ok(Math.abs((score.d as number) - FIXTURE.d) < 1e-9)
})

test("D: A faster gives a positive D in all four cells, B faster a negative one", () => {
    for (const [startOrder, pleasantSide] of CELLS) {
        const positive = computeIatSummary(runRecords(startOrder, pleasantSide, effectAnswer(150)))
        assert.ok((positive.dScore as number) > 0, `${startOrder}/${pleasantSide}: ${positive.dScore}`)
        assert.ok((positive.meanB as number) > (positive.meanA as number))
        const negative = computeIatSummary(runRecords(startOrder, pleasantSide, effectAnswer(-150, 850)))
        assert.ok((negative.dScore as number) < 0, `${startOrder}/${pleasantSide}: ${negative.dScore}`)
        assert.equal(positive.completedTrials, 190)
        assert.equal(positive.complete, true)
        assert.equal(positive.startOrder, startOrder)
        assert.equal(positive.pleasantSide, pleasantSide)
        // the start-order values
        assert.equal(positive.dAFirst, startOrder === "AB" ? positive.dScore : null)
        assert.equal(positive.dBFirst, startOrder === "BA" ? positive.dScore : null)
    }
})

test("D: 10 000 ms stays, 10 001 is dropped (whole ms after rounding)", () => {
    const base = { A1: spread(20, 600), A2: spread(40, 620), B1: spread(20, 700), B2: spread(40, 680) }
    const kept = scoreIat(combinedTrials({ ...base, B2: [...base.B2.slice(0, 39), 10000] }), true)
    assert.equal(kept.kept.B2, 40)
    assert.equal(kept.over10sCount, 0)
    const keptRounded = scoreIat(combinedTrials({ ...base, B2: [...base.B2.slice(0, 39), 10000.4] }), true)
    assert.equal(keptRounded.kept.B2, 40)
    const dropped = scoreIat(combinedTrials({ ...base, B2: [...base.B2.slice(0, 39), 10001] }), true)
    assert.equal(dropped.kept.B2, 39)
    assert.equal(dropped.over10sCount, 1)
    assert.notEqual(dropped.d, null)
    const droppedRounded = scoreIat(combinedTrials({ ...base, B2: [...base.B2.slice(0, 39), 10000.6] }), true)
    assert.equal(droppedRounded.kept.B2, 39)
})

test("D: exactly 10 % under 300 ms keeps D, one more removes it", () => {
    const fast = (count: number) => Array.from({ length: count }, (_, index) => 200 + index)
    // 120 remaining trials: 12 fast is exactly 10 %
    const twelve = scoreIat(combinedTrials({ A1: [...fast(6), ...spread(14, 600)], A2: [...fast(6), ...spread(34, 620)], B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.equal(twelve.fastCount, 12)
    assert.equal(twelve.fastPct, 10)
    assert.deepEqual(twelve.reasons, [])
    assert.notEqual(twelve.d, null)
    const thirteen = scoreIat(combinedTrials({ A1: [...fast(7), ...spread(13, 600)], A2: [...fast(6), ...spread(34, 620)], B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.equal(thirteen.fastCount, 13)
    assert.deepEqual(thirteen.reasons, ["fast"])
    assert.equal(thirteen.d, null)
    // the share is of the REMAINING trials: with 10 trials over 10 s dropped, 11 fast of 110 is exactly 10 %
    const remaining = scoreIat(combinedTrials({ A1: [...fast(6), ...spread(14, 600)], A2: [...fast(5), ...spread(25, 620), ...Array(10).fill(12000)], B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.equal(remaining.fastCount, 11)
    assert.equal(remaining.kept.A2, 30)
    assert.ok(remaining.reasons.includes("tooFew"))
    assert.ok(!remaining.reasons.includes("fast"))
})

test("D: 16 of 20 and 32 of 40 pass, 15 and 31 fail with the cause named", () => {
    const technical = (count: number, total: number, base: number) => [...Array.from({ length: count }, (): Answer => ({ rtMs: null, technical: "blur" })), ...spread(total - count, base)]
    const over = (count: number, total: number, base: number) => [...Array.from({ length: count }, () => 12000), ...spread(total - count, base)]
    const pass = scoreIat(combinedTrials({ A1: technical(4, 20, 600), A2: over(8, 40, 620), B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.equal(pass.kept.A1, 16)
    assert.equal(pass.kept.A2, 32)
    assert.deepEqual(pass.reasons, [])
    assert.notEqual(pass.d, null)
    const failShort = scoreIat(combinedTrials({ A1: technical(5, 20, 600), A2: spread(40, 620), B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.equal(failShort.kept.A1, 15)
    assert.deepEqual(failShort.reasons, ["technical", "tooFew"])
    assert.equal(failShort.d, null)
    const failLong = scoreIat(combinedTrials({ A1: spread(20, 600), A2: spread(40, 620), B1: spread(20, 700), B2: over(9, 40, 680) }), true)
    assert.equal(failLong.kept.B2, 31)
    assert.deepEqual(failLong.reasons, ["over10s", "tooFew"])
    // both causes in one failing section: both named, the person counted once per reason
    const both = scoreIat(combinedTrials({ A1: spread(20, 600), A2: [...over(5, 20, 620), ...technical(4, 20, 640)], B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.equal(both.kept.A2, 31)
    assert.deepEqual(both.reasons, ["technical", "over10s", "tooFew"])
    // technically invalid trials in a section that passes are no reason
    const fine = scoreIat(combinedTrials({ A1: technical(2, 20, 600), A2: spread(40, 620), B1: spread(20, 700), B2: spread(40, 680) }), true)
    assert.deepEqual(fine.reasons, [])
    assert.equal(fine.technicalCount, 2)
})

test("D: no spread, a stopped run and the error correction rule", () => {
    const flat = scoreIat(combinedTrials({ A1: Array(20).fill(700), A2: spread(40, 620), B1: Array(20).fill(700), B2: spread(40, 680) }), true)
    assert.deepEqual(flat.reasons, ["noSpread"])
    assert.equal(flat.d, null)
    assert.equal(flat.sd1, 0)
    // a stopped run: no D, only the stop is named
    const records = runRecords("AB", "left", effectAnswer(150))
    const stopped = computeIatSummary([...records.filter((record) => record.kind === "trial").slice(0, 100), endOf("AB", "left", { stopped: true, stoppedSection: 4 })])
    assert.equal(stopped.dScore, null)
    assert.deepEqual(reasonsOf(stopped as unknown as Record<string, unknown>), ["stopped"])
    assert.equal(stopped.complete, false)
    assert.equal(stopped.stoppedSection, 4)
    assert.equal(stopped.completedTrials, 100)
    // errors: the time to the correct answer counts as it is, no 600 ms penalty
    const withErrors = combinedTrials({
        A1: FIXTURE.A1.map((rt, index): Answer => (index % 5 === 0 ? { rtMs: rt, errors: 1 } : { rtMs: rt })),
        A2: FIXTURE.A2, B1: FIXTURE.B1, B2: FIXTURE.B2
    })
    const score = scoreIat(withErrors, true)
    assert.ok(Math.abs((score.d as number) - FIXTURE.d) < 1e-9)
    // first errors over the technically valid trials of the combination
    assert.equal(score.firstErrors.A, 4)
    assert.equal(score.validTrials.A, 60)
})

test("first-answer errors: the denominator is the technically valid trials of the combination", () => {
    const a1: Array<number | Answer> = [
        ...Array.from({ length: 3 }, (): Answer => ({ rtMs: 900, errors: 1 })),
        ...Array.from({ length: 2 }, (): Answer => ({ rtMs: null, technical: "hidden" })),
        { rtMs: 11000 },
        ...spread(14, 600)
    ]
    const summary = computeIatSummary([...combinedTrials({ A1: a1, A2: spread(40, 620), B1: spread(20, 700), B2: spread(40, 680) }), endOf("AB", "left")])
    // 3 wrong first answers of 58 technically valid A trials (the one over 10 s included)
    assert.equal(summary.errorsA, 3)
    assert.equal(summary.errPctA, Number(((3 / 58) * 100).toFixed(1)))
    assert.equal(summary.errPctB, 0)
    assert.equal(summary.invalidHidden, 2)
})

test("summary: flat, under 60 keys, every reason in its own key, no platform quality rates", () => {
    const summary = computeIatSummary(runRecords("BA", "right", effectAnswer(120))) as unknown as Record<string, unknown>
    assert.ok(Object.keys(summary).length <= 60, String(Object.keys(summary).length))
    for (const value of Object.values(summary)) assert.ok(value === null || ["number", "string", "boolean"].includes(typeof value))
    for (const key of ["suspectCount", "timeoutRate"]) assert.ok(!(key in summary), key)
    // only a repeated run is left out by the quality rule (the first participation counts)
    assert.equal(summary.repeat, false)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summary.invalidEndDialog, 0)
    for (const reason of IAT_REASONS) assert.equal(summary[IAT_REASON_KEYS[reason]], false)
    assert.equal(summary.materialSet, "de-1")
    assert.equal(summary.inputMode, "key")
    assert.equal(summary.keptA1, 20)
    assert.equal(summary.keptB2, 40)
    assert.equal(typeof summary.fastPct, "number")
})

// --- input ---------------------------------------------------------------------------

test("input: F is left, J is right; a press while the other response key is held is a parallel press", () => {
    assert.equal(sideForKey("f"), "left")
    assert.equal(sideForKey("J"), "right")
    assert.equal(sideForKey("k"), null)
    const tracker = createKeyPressTracker()
    const isResponse = (key: string) => sideForKey(key) !== null
    assert.equal(tracker.keyDown({ key: "j", code: "KeyJ", isTrusted: true }), true)
    // F while J is down: fresh, but parallel
    assert.equal(tracker.keyDown({ key: "f", code: "KeyF", isTrusted: true }), true)
    assert.equal(tracker.isOtherHeld({ key: "f", code: "KeyF", isTrusted: true }, isResponse), true)
    tracker.keyUp({ key: "j", code: "KeyJ", isTrusted: true })
    assert.equal(tracker.isOtherHeld({ key: "f", code: "KeyF", isTrusted: true }, isResponse), false)
    // a side button's press while a response key is held counts as parallel too
    assert.equal(tracker.isOtherHeld({ key: "J", isTrusted: false }, isResponse), true)
    tracker.keyUp({ key: "f", code: "KeyF", isTrusted: true })
    assert.equal(tracker.isOtherHeld({ key: "J", isTrusted: false }, isResponse), false)
    // another held key (not a response key) is no parallel press
    tracker.keyDown({ key: "Shift", code: "ShiftLeft", isTrusted: true })
    assert.equal(tracker.isOtherHeld({ key: "f", code: "KeyF", isTrusted: true }, isResponse), false)
    // the rail labels channel accepts two labels or null
    assert.ok(isRailLabelsDetail({ labels: ["Blumen", "Insekten"], lang: "de" }))
    assert.ok(isRailLabelsDetail({ labels: null }))
    assert.ok(!isRailLabelsDetail({ labels: ["only one"] }))
})

// --- assignment -------------------------------------------------------------------------

test("assignment: start order in blocks of two, the side of pleasant in blocks of two within each order", () => {
    const design = getAssignmentDesign(taskDefinitions.iat_flowers_insects, {}) as TaskAssignmentDesign
    assert.ok(design)
    assert.equal(design.condition, undefined)
    assert.deepEqual(design.counterbalance?.map((factor) => [factor.key, factor.within ?? null]), [["startOrder", null], ["pleasantSide", "startOrder"]])
    assert.equal(scopeKey(design.counterbalance![1], null, "AB"), "pleasantSide@startOrder=AB")
    assert.equal(scopeKey(design.counterbalance![0], null, "AB"), "startOrder")
    for (let seed = 1; seed <= 60; seed++) {
        const random = seededRandom(seed)
        const state = createAssignmentState(design)
        for (let index = 0; index < 12; index++) {
            allocateAssignment(design, state, `c${index}`, random)
            const orders = countLevels(state, design.counterbalance![0])
            assert.ok(Math.abs(orders.AB - orders.BA) <= 1, `seed ${seed}, start ${index + 1}`)
            for (const order of ["AB", "BA"]) {
                const sides = countLevels(state, design.counterbalance![1], { key: "startOrder", level: order })
                assert.ok(Math.abs(sides.left - sides.right) <= 1, `seed ${seed}, start ${index + 1}, ${order}`)
            }
        }
        assert.deepEqual(countLevels(state, design.counterbalance![0]), { AB: 6, BA: 6 })
        for (const order of ["AB", "BA"]) {
            assert.deepEqual(countLevels(state, design.counterbalance![1], { key: "startOrder", level: order }), { left: 3, right: 3 })
        }
        // the dashboard's counts carry the nested ones
        const counts = countAssignmentBlocks(design, state)
        assert.equal(counts.assigned, 12)
        const nested = counts.factors.find((factor) => factor.key === "pleasantSide")
        assert.equal(nested?.within?.key, "startOrder")
        assert.deepEqual(nested?.within?.byLevel.map((group) => [group.parentLevel, group.levels.map((level) => level.count), group.completeBlocks, group.openBlockUsed]), [["AB", [3, 3], 3, 0], ["BA", [3, 3], 3, 0]])
        // idempotent per device
        assert.deepEqual(allocateAssignment(design, state, "c3", random), state.byClient.c3)
    }
})

test("assignment: a nested factor must name an earlier counterbalance factor", () => {
    const factor = (key: string, within?: string) => ({ key, levels: ["x", "y"], ...(within ? { within } : {}) })
    assert.ok(isAssignmentDesign({ counterbalance: [factor("a"), factor("b", "a")] }))
    assert.ok(!isAssignmentDesign({ counterbalance: [factor("a", "a")] }), "itself")
    assert.ok(!isAssignmentDesign({ counterbalance: [factor("b", "a"), factor("a")] }), "a later factor")
    assert.ok(!isAssignmentDesign({ counterbalance: [factor("a"), factor("b", "zzz")] }), "unknown")
    assert.ok(!isAssignmentDesign({ condition: factor("c"), counterbalance: [factor("a", "c")] }), "the condition")
    assert.ok(!isAssignmentDesign({ condition: factor("c", "a"), counterbalance: [factor("a")] }), "a nested condition")
    assert.ok(!isAssignmentDesign({ counterbalance: [factor("a"), { key: "b", levels: ["x", "y"], within: 3 }] }), "not a key")
    // every registered design is still valid
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        if (!definition.assignmentFor) continue
        assert.ok(isAssignmentDesign(definition.assignmentFor(definition.defaultConfig ?? {})), taskName)
    }
})

// --- the class view ------------------------------------------------------------------------

function classSummaries(gaps: number[]): Array<Record<string, unknown>> {
    return gaps.map((gap, index) => {
        const [startOrder, pleasantSide] = CELLS[index % 4]
        return computeIatSummary(runRecords(startOrder, pleasantSide, effectAnswer(gap), index + 3)) as unknown as Record<string, unknown>
    })
}

test("presenter: the class mean of the valid D with a t-interval, the dots, the paired B − A and the start-order cards", () => {
    const valid = classSummaries([150, 90, 40, -30, 120, 60])
    const stopped = computeIatSummary([...runRecords("AB", "left", effectAnswer(100)).filter((record) => record.kind === "trial").slice(0, 50), endOf("AB", "left", { stopped: true, stoppedSection: 3 })]) as unknown as Record<string, unknown>
    const presenter = buildInstructorPresenterData("iat_flowers_insects", [...valid, stopped])
    assert.ok(presenter)
    const ds = valid.map((summary) => summary.dScore as number)
    const mean = ds.reduce((sum, value) => sum + value, 0) / ds.length
    const sd = Math.sqrt(ds.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (ds.length - 1))
    const margin = tQuantile975(ds.length - 1) * sd / Math.sqrt(ds.length)
    assert.ok(Math.abs((presenter.hero.metric?.mean as number) - mean) < 1e-9)
    assert.ok(Math.abs((presenter.hero.metric?.ciLow as number) - (mean - margin)) < 1e-9)
    assert.equal(presenter.hero.metric?.count, 6)
    assert.equal(presenter.hero.value.decimals, 2)
    assert.equal(presenter.hero.value.signed, true)
    // the dots: every valid D, the zero line
    assert.deepEqual([...(presenter.heroDots?.values ?? [])].sort(), [...ds].sort())
    assert.equal(presenter.heroDots?.reference, 0)
    // no small-group line at six
    assert.equal(presenter.smallGroup, undefined)
    // the plot: A and B of the same six people
    assert.deepEqual(presenter.plot?.series.map((series) => [series.id, series.metric?.count]), [["meanA", 6], ["meanB", 6]])
    // start-order cards with their n
    const cards = Object.fromEntries(presenter.cards.map((card) => [card.id, card.metric?.count ?? 0]))
    const abCount = valid.filter((summary) => summary.startOrder === "AB").length
    assert.equal(cards.dAFirst, abCount)
    assert.equal(cards.dBFirst, valid.length - abCount)
    // counts line and the reason card: the stopped run without D
    assert.deepEqual(presenter.mainResult && { finished: presenter.mainResult.finished, valid: presenter.mainResult.valid, notInMain: presenter.mainResult.notInMain }, { finished: 7, valid: 6, notInMain: 1 })
    assert.equal(presenter.mainResult?.reasons?.find((reason) => reason.id === "stopped")?.count, 1)
    assert.equal(presenter.reasonCounts?.received, 7)
    assert.equal(presenter.reasonCounts?.complete, 6)
    assert.equal(presenter.reasonCounts?.valid, 6)
    // the paired panel: B − A, the sign of D
    const paired = buildPairedContrast("iat_flowers_insects", [...valid, stopped])
    assert.equal(paired?.pairs.length, 6)
    assert.ok((paired?.stats?.meanDiff as number) > 0)
    // a publication keeps no single person's value
    const published = stripPresenterIndividuals(presenter)
    assert.equal(published?.heroDots, undefined)
    assert.ok(published?.hero.metric)
})

test("presenter: the empty text without a valid D, the small-group line at one to four, several reasons per run", () => {
    const tooFast = computeIatSummary(runRecords("AB", "left", (item, layout, index) => (layout.role === "A2" && index < 20 ? { rtMs: 250 } : effectAnswer(100)(item, layout, index)))) as unknown as Record<string, unknown>
    assert.equal(tooFast.exFast, true)
    const interrupted = computeIatSummary(runRecords("BA", "left", (item, layout, index) => (layout.role === "B1" && index < 5 ? { rtMs: null, technical: "hidden" } : layout.role === "B1" && index < 7 ? { rtMs: 12000 } : effectAnswer(100)(item, layout, index)))) as unknown as Record<string, unknown>
    assert.deepEqual(reasonsOf(interrupted), ["technical", "over10s", "tooFew"])
    const empty = buildInstructorPresenterData("iat_flowers_insects", [tooFast, interrupted])
    assert.equal(empty?.emptyKey, "pages.instructorSession.results.presenter.emptyStates.iat_flowers_insects")
    assert.equal(empty?.hero.metric, null)
    assert.equal(empty?.heroDots, undefined)
    // every reason counts each run it applies to; the counts line names each run once
    const reasons = Object.fromEntries((empty?.reasonCounts?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 0, stopped: 0, technical: 1, over10s: 1, fast: 1, tooFew: 1, noSpread: 0 })
    const firstReasons = (empty?.mainResult?.reasons ?? []).reduce((sum, reason) => sum + reason.count, 0)
    assert.equal(firstReasons, 2)
    // missing D is never a zero
    assert.equal(taskDefinitions.iat_flowers_insects.distribution.getValue(tooFast), null)
    for (let count = 1; count <= 5; count++) {
        const presenter = buildInstructorPresenterData("iat_flowers_insects", classSummaries([150, 90, 40, -30, 120].slice(0, count)))
        assert.equal(presenter?.smallGroup === true, count < 5, String(count))
    }
})

test("student class card: centred on the class mean for this task, with the floor of 5", () => {
    const values = [0.5, 0.1, -0.2, 0.8, 0.3]
    const snapshot = buildClassResultsSnapshot(values, 5, undefined, { centre: taskDefinitions.iat_flowers_insects.distribution.classCentre })
    assert.equal(snapshot.centre, "mean")
    assert.ok(Math.abs((snapshot.mean as number) - 0.3) < 1e-12)
    assert.ok(snapshot.bins)
    const few = buildClassResultsSnapshot(values.slice(0, 4), 4, undefined, { centre: "mean" })
    assert.equal(few.mean, null)
    assert.equal(few.bins, null)
    // other tasks keep the median card
    assert.equal(buildClassResultsSnapshot(values, 5).centre, undefined)
})

// --- simulation, duration, catalog ---------------------------------------------------------

test("Simulate class: D follows the section means, the assigned order and the reasons", () => {
    const seedSummary = computeIatSummary(runRecords("AB", "left", effectAnswer(150))) as unknown as Record<string, unknown>
    const seed = { version: "1.0", sessionCode: "T", clientId: "s", summaryId: "x", taskName: "iat_flowers_insects", taskVersion: "1.0", summary: seedSummary, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 190, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "x", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-14T10:00:00.000Z" } as SummaryEvent
    const random = seededRandom(11)
    const ds: number[] = []
    for (let index = 0; index < 40; index++) {
        const assignment = { startOrder: index % 2 ? "BA" : "AB", pleasantSide: index % 4 < 2 ? "left" : "right" }
        const summary = buildSimulatedSummaryEvent(seed, { assignment, rng: random }).summary as Record<string, unknown>
        assert.equal(summary.startOrder, assignment.startOrder)
        assert.equal(summary.pleasantSide, assignment.pleasantSide)
        const d = summary.dScore as number
        const expected = 0.5 * (((summary.mB1 as number) - (summary.mA1 as number)) / (summary.sd1 as number) + ((summary.mB2 as number) - (summary.mA2 as number)) / (summary.sd2 as number))
        assert.ok(Math.abs(d - expected) < 0.01, `${d} vs ${expected}`)
        assert.equal(summary.dAFirst, assignment.startOrder === "AB" ? d : null)
        assert.equal(summary.dBFirst, assignment.startOrder === "BA" ? d : null)
        assert.equal(summary.keptA1, 20)
        assert.equal(summary.completedTrials, 190)
        ds.push(d)
    }
    // a spread of values around a positive class mean
    assert.ok(ds.reduce((sum, value) => sum + value, 0) / ds.length > 0)
    assert.ok(Math.max(...ds) - Math.min(...ds) > 0.2)
    // a seed without D gives none
    const noD = reconcileSimulatedIatSummary({ ...seedSummary, exFast: true, dScore: 0.4 }, { ...seedSummary, exFast: true, dScore: null }, seededRandom(3))
    assert.equal(noD.dScore, null)
    assert.equal(noD.dAFirst, null)
})

test("duration, catalog and status: a 6-9 minute experimental task in the social category, published as an observed difference", () => {
    const seconds = (estimateTaskDurationMs("iat_flowers_insects") as number) / 1000
    assert.ok(seconds >= 330 && seconds <= 390, String(seconds))
    assert.equal(estimateTaskDurationMs("iat_flowers_insects", undefined, "limit"), estimateTaskDurationMs("iat_flowers_insects"))
    const definition = taskDefinitions.iat_flowers_insects
    assert.equal(definition.experimental, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.railPressGuard, true)
    assert.equal(definition.mobileInputMode, "shared_pad")
    assert.equal(definition.landscapeRequired, true)
    assert.deepEqual(definition.configFields, [])
    // never called a preference: an observed difference, listed without medals
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    // a phone turned upright keeps the run (the task page keeps the runner mounted)
    assert.equal(definition.keepMountedWhenRotated, true)
    assert.equal(taskDefinitions.color_report.keepMountedWhenRotated, undefined)
    assert.equal(definition.displayName, "Sorting words")
    assert.equal(definition.instructorName, "IAT: flowers and insects")
    assert.equal(getTaskLibraryInfo("iat_flowers_insects")?.categoryId, "social_affective")
    assert.equal(IAT_STRUCTURE.TOTAL_TRIALS, IAT_STRUCTURE.SECTION_TRIALS.reduce((sum, count) => sum + count, 0))
})

// --- review fixes (v0.16.3) ------------------------------------------------------------

test("one word: a press before the word is on screen is ignored; the time runs from the onset to the correct side", () => {
    const layout = buildSectionLayouts("AB", "left")[2]
    const item = buildSectionItems(layout)[0]
    const wrong: IatSide = item.correctSide === "left" ? "right" : "left"
    const state = freshIatWordState()
    // not committed yet: no trace, no error, no first answer
    assert.equal(pressIatWord(state, item.correctSide, item.correctSide, "key", 1000), "ignored")
    assert.deepEqual([state.firstSide, state.firstMs, state.errors, state.modes.size], [null, null, 0, 0])
    state.onset = 1000
    assert.equal(pressIatWord(state, item.correctSide, wrong, "key", 1420.4), "wrong")
    assert.equal(pressIatWord(state, item.correctSide, item.correctSide, "key", 1903.6), "correct")
    const trial = buildIatTrial({ item, layout, position: 4, trialIndex: 44, state, end: { correct: true, at: 1903.6 }, timestampIso: "2026-10-14T10:00:00.000Z" })
    // the correction time is inside rtMs; the first (wrong) answer is kept apart
    assert.equal(trial.rtMs, 904)
    assert.equal(trial.firstSide, wrong)
    assert.equal(trial.firstMs, 420)
    assert.equal(trial.errors, 1)
    assert.equal(trial.technical, null)
    assert.equal(trial.inputMode, "key")
    assert.equal(trial.position, 5)
    assert.equal(trial.trialIndex, 44)
    assert.equal(trial.role, layout.role)
    assert.equal(trial.word, item.word)
    assert.equal(trial.correctSide, item.correctSide)
})

test("one word: an interrupted word has no time and names its cause; keys and side buttons together keep the time", () => {
    const layout = buildSectionLayouts("BA", "right")[5]
    const item = buildSectionItems(layout)[3]
    const wrong: IatSide = item.correctSide === "left" ? "right" : "left"
    for (const cause of ["hidden", "blur", "endDialog"] as const) {
        const state = freshIatWordState()
        state.onset = 500
        pressIatWord(state, item.correctSide, wrong, "rail", 900)
        const trial = buildIatTrial({ item, layout, position: 0, trialIndex: 120, state, end: { interrupted: cause }, timestampIso: "x" })
        assert.equal(trial.rtMs, null)
        assert.equal(trial.technical, cause)
        assert.equal(trial.errors, 1)
        assert.equal(trial.firstMs, 400)
    }
    // interrupted before its onset: nothing pressed, no time
    const untouched = buildIatTrial({ item, layout, position: 0, trialIndex: 0, state: freshIatWordState(), end: { interrupted: "hidden" }, timestampIso: "x" })
    assert.deepEqual([untouched.rtMs, untouched.firstSide, untouched.inputMode, untouched.technical], [null, null, null, "hidden"])
    // keys and side buttons for one word: technically invalid, the time kept
    const mixed = freshIatWordState()
    mixed.onset = 0
    pressIatWord(mixed, item.correctSide, wrong, "key", 300)
    pressIatWord(mixed, item.correctSide, item.correctSide, "rail", 750)
    const switched = buildIatTrial({ item, layout, position: 1, trialIndex: 121, state: mixed, end: { correct: true, at: 750 }, timestampIso: "x" })
    assert.equal(switched.technical, "inputSwitch")
    assert.equal(switched.inputMode, "mixed")
    assert.equal(switched.rtMs, 750)
    // an End-run dialog opened on a word counts by its own cause
    const records = runRecords("AB", "right", (item2, layout2, index) => (layout2.role === "B2" && index === 3 ? { rtMs: null, technical: "endDialog" } : effectAnswer(120)(item2, layout2, index)))
    const summary = computeIatSummary(records)
    assert.equal(summary.invalidEndDialog, 1)
    assert.equal(summary.technicalCount, 1)
    assert.notEqual(summary.dScore, null)
})

test("covered or hidden mid-section: the word on screen is void, the run pauses and goes on with the next planned word", () => {
    assert.equal(iatInterruptionEffect("WORD"), "voidWord")
    assert.equal(iatInterruptionEffect("BLANK"), "pause")
    assert.equal(iatInterruptionEffect("ITI"), "pause")
    for (const phase of ["OVERVIEW", "INTRO", "PAUSED", "ENDING", "THANKS"]) assert.equal(iatInterruptionEffect(phase), "none", phase)
    // the page's covered channel
    assert.ok(isTaskCoveredDetail({ covered: true }))
    assert.ok(isTaskCoveredDetail({ covered: false }))
    assert.ok(!isTaskCoveredDetail({ covered: "yes" }))
    assert.ok(!isTaskCoveredDetail(null))
    // turned upright on word 7 of section 6: that word is void ("hidden"),
    // each planned word appears once, the run stays complete with its D
    const records = runRecords("AB", "left", (item, layout, index) => (layout.section === 6 && index === 6 ? { rtMs: null, technical: "hidden", firstSide: null, firstMs: null } : effectAnswer(130)(item, layout, index)))
    const section6 = records.filter((record): record is IatTrial => record.kind === "trial" && record.section === 6)
    assert.deepEqual(section6.map((trial) => trial.position), Array.from({ length: 20 }, (_, index) => index + 1))
    const summary = computeIatSummary(records)
    assert.equal(summary.completedTrials, 190)
    assert.equal(summary.complete, true)
    assert.equal(summary.invalidHidden, 1)
    assert.notEqual(summary.dScore, null)
})

test("a stop after the last word: all 190 trials recorded is a complete run whatever the stop flag", () => {
    const records = runRecords("BA", "left", effectAnswer(140))
    const trials = records.filter((record): record is IatTrial => record.kind === "trial")
    assert.ok(allIatTrialsRecorded(records))
    assert.ok(!allIatTrialsRecorded(trials.slice(0, 189)))
    // the last word interrupted, then "End run" on the pause (a page that still offered it wrote stopped: true)
    const lastVoid: IatTrial[] = [...trials.slice(0, 189), { ...trials[189], rtMs: null, technical: "blur" }]
    const summary = computeIatSummary([...lastVoid, endOf("BA", "left", { stopped: true, stoppedSection: 7 })])
    assert.equal(summary.complete, true)
    assert.equal(summary.exStopped, false)
    assert.equal(summary.stoppedSection, null)
    assert.equal(summary.completedTrials, 190)
    assert.notEqual(summary.dScore, null)
    // one word short stays a stop, named without a section
    const short = computeIatSummary([...trials.slice(0, 189), endOf("BA", "left", { stopped: true, stoppedSection: 7 })])
    assert.equal(short.complete, false)
    assert.deepEqual(reasonsOf(short as unknown as Record<string, unknown>), ["stopped"])
    assert.equal(short.stoppedSection, 7)
    const summaryCopy = getRuntimeReplacementTable("de", "iat_flowers_insects", "summary")
    assert.equal(applyRuntimeReplacements("The run was ended early.", summaryCopy), "Der Durchgang wurde vorzeitig beendet.")
})

test("held keys: a key whose keyup was lost stops blocking the other key once it has been silent too long", () => {
    let clock = 0
    const tracker = createKeyPressTracker(() => clock)
    const isResponse = (key: string) => sideForKey(key) !== null
    const f = { key: "f", code: "KeyF", isTrusted: true }
    const j = { key: "j", code: "KeyJ", isTrusted: true }
    assert.equal(tracker.keyDown(f), true)
    // F's keyup never comes (macOS: released while Cmd was down); J soon after is still a parallel press
    clock = 400
    assert.equal(tracker.keyDown(j), true)
    assert.equal(tracker.isOtherHeld(j, isResponse), true)
    tracker.keyUp(j)
    // F silent for longer than the limit: the next J clears it and may answer
    clock = STALE_HELD_MS + 1
    assert.equal(tracker.keyDown(j), true)
    assert.equal(tracker.isOtherHeld(j, isResponse), false)
    assert.equal(tracker.isHeld(f), false)
    tracker.keyUp(j)
    // and F answers again
    assert.equal(tracker.keyDown(f), true)
    // a key really held down repeats its keydown and keeps blocking
    clock = 10_000
    const held = createKeyPressTracker(() => clock)
    assert.equal(held.keyDown(f), true)
    for (let step = 1; step <= 40; step++) {
        clock = 10_000 + step * 100
        assert.equal(held.keyDown({ ...f, repeat: true }), false)
    }
    clock += 50
    assert.equal(held.keyDown(j), true)
    assert.equal(held.isOtherHeld(j, isResponse), true)
})

test("first participation: a later run of the device is a repeat, left out of the class figures and counted as such", () => {
    // the marker: per session run, none on /try, its own key per task
    assert.equal(repeatMarkerKey("iat_flowers_insects", { kind: "try" }), null)
    const key = repeatMarkerKey("iat_flowers_insects", { kind: "session", sessionCode: "IAT001", runId: "r1" })
    assert.notEqual(key, repeatMarkerKey("font_size_jol", { kind: "session", sessionCode: "IAT001", runId: "r1" }))
    assert.equal(hasRepeatMarker(key), false)
    setRepeatMarker(key)
    assert.equal(hasRepeatMarker(key), true)
    assert.equal(hasRepeatMarker(repeatMarkerKey("iat_flowers_insects", { kind: "session", sessionCode: "IAT001", runId: "r2" })), false)
    // the end record carries the flag into the summary
    const records = runRecords("AB", "left", effectAnswer(60))
    records[records.length - 1] = endOf("AB", "left", { repeat: true })
    const repeat = computeIatSummary(records) as unknown as Record<string, unknown>
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.notEqual(repeat.dScore, null)
    // the class figures leave it out; the counts name it
    const valid = classSummaries([150, 90, 40, -30, 120, 60])
    const presenter = buildInstructorPresenterData("iat_flowers_insects", valid, {}, [repeat])
    assert.equal(presenter?.hero.metric?.count, 6)
    assert.equal(presenter?.mainResult?.reasons?.find((reason) => reason.id === "repeat")?.count, 1)
    assert.equal(presenter?.reasonCounts?.received, 7)
    assert.equal(presenter?.reasonCounts?.reasons.find((reason) => reason.id === "repeat")?.count, 1)
    // "Simulate class" copies the flag
    const seed = { version: "1.0", sessionCode: "T", clientId: "s", summaryId: "x", taskName: "iat_flowers_insects", taskVersion: "1.0", summary: repeat, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 190, focusLostRate: 0, isLowPrecision: false }, meta: { userAgent: "x", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-14T10:00:00.000Z" } as SummaryEvent
    const simulated = buildSimulatedSummaryEvent(seed, { assignment: { startOrder: "BA", pleasantSide: "left" }, rng: seededRandom(4) }).summary as Record<string, unknown>
    assert.equal(simulated.repeat, true)
    assert.equal(simulated.qualityExclude, true)
})

test("counts line: with the reason card, finished counts the runs with all 190 trials; a stopped run is not finished", () => {
    const valid = classSummaries([150, 90, 40, -30, 120])
    const stopped = computeIatSummary([...runRecords("AB", "left", effectAnswer(100)).filter((record) => record.kind === "trial").slice(0, 50), endOf("AB", "left", { stopped: true, stoppedSection: 3 })]) as unknown as Record<string, unknown>
    const tooFast = computeIatSummary(runRecords("AB", "left", (item, layout, index) => (layout.role === "A2" && index < 20 ? { rtMs: 250 } : effectAnswer(100)(item, layout, index)))) as unknown as Record<string, unknown>
    const presenter = buildInstructorPresenterData("iat_flowers_insects", [...valid, stopped, tooFast])
    assert.equal(presenter?.reasonCounts?.complete, 6)
    assert.equal(presenter?.reasonCounts?.completeLabelKey, "pages.instructorSession.results.presenter.labels.iatComplete")
    // received 7 (dashboard: participants + repeats), complete 6
    const finished = mainResultFinished(presenter, 7)
    assert.equal(finished, 6)
    assert.deepEqual(deriveMainResultCounts({ started: 8, finished, valid: presenter?.mainResult?.valid ?? 0 }), { started: 8, finished: 6, valid: 5, notFinished: 2, withoutValid: 1, afterReveal: 0 })
    // runs after a closing reveal keep their own count
    assert.equal(mainResultFinished(presenter, 9, 2), 8)
    // a task without a reason card: every received run, as before
    assert.equal(mainResultFinished({}, 7), 7)
    assert.equal(mainResultFinished(null, 7), 7)
})

test("published class value: the mean of D for the IAT (as on the dashboard), the median elsewhere", () => {
    const values = [-0.3, 0.2, 0.6, 0.7, 0.8]
    assert.ok(Math.abs((classCentreValue(values, taskDefinitions.iat_flowers_insects.distribution.classCentre) as number) - 0.4) < 1e-12)
    assert.equal(classCentreValue(values, taskDefinitions.delay_discounting.distribution.classCentre), 0.6)
    assert.equal(classCentreValue([], "mean"), null)
    // the student card and the publication use the same centre
    assert.equal(buildClassResultsSnapshot(values, 5, undefined, { centre: "mean" }).mean, classCentreValue(values, "mean"))
    // and the dashboard's hero is that mean
    const summaries = values.map((d) => ({ dScore: d, meanA: 700, meanB: 760, complete: true, startOrder: "AB" }))
    const presenter = buildInstructorPresenterData("iat_flowers_insects", summaries)
    assert.ok(Math.abs((presenter?.hero.metric?.mean as number) - (classCentreValue(values, "mean") as number)) < 1e-12)
})

test("hero dots: above 200 values an evenly spaced sample of the sorted values; the count stays the hero's", () => {
    const values = Array.from({ length: 260 }, (_, index) => ((index * 7919) % 260) / 100 - 1.3)
    const sorted = [...values].sort((left, right) => left - right)
    const sample = evenlySpacedSample(values, 200)
    assert.equal(sample.length, 200)
    assert.equal(sample[0], sorted[0])
    assert.equal(sample[199], sorted[259])
    for (let index = 1; index < sample.length; index++) assert.ok(sample[index] >= sample[index - 1])
    assert.deepEqual(evenlySpacedSample([3, 1, 2], 200), [1, 2, 3])
    const summaries = values.map((d) => ({ dScore: d, meanA: 700, meanB: 760, complete: true, startOrder: "AB" }))
    const presenter = buildInstructorPresenterData("iat_flowers_insects", summaries)
    assert.equal(presenter?.hero.metric?.count, 260)
    assert.equal(presenter?.heroDots?.values.length, 200)
    assert.equal(presenter?.heroDots?.sampled, true)
    // below the cap: every value, no sample
    const few = buildInstructorPresenterData("iat_flowers_insects", summaries.slice(0, 20))
    assert.equal(few?.heroDots?.values.length, 20)
    assert.equal(few?.heroDots?.sampled, undefined)
})

test("German copy: one word for the 190 classifications (Zuordnungen), Durchgang only for the run", () => {
    const instructions = getRuntimeReplacementTable("de", "iat_flowers_insects", "instructions")
    assert.equal(applyRuntimeReplacements("Total trials: 190 in 7 sections", instructions), "Zuordnungen gesamt: 190 in 7 Abschnitten")
    const summary = getRuntimeReplacementTable("de", "iat_flowers_insects", "summary")
    assert.equal(applyRuntimeReplacements("of the valid trials", summary), "der gültigen Zuordnungen")
    assert.match(applyRuntimeReplacements("Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.", summary), /technisch ungültige Zuordnungen/)
    const runner = getRuntimeReplacementTable("de", "iat_flowers_insects", "runner")
    assert.equal(applyRuntimeReplacements("End run", runner), "Durchgang beenden")
    assert.equal(applyRuntimeReplacements("The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.", runner), "Die Aufgabe wurde angehalten, weil das Handy hochkant gedreht wurde. Dieses Wort wird nicht gewertet. Weiter, sobald du bereit bist.")
})

// --- the further material languages (Batch 10) ---------------------------------------------------------

// the delivered sets (el, pl, tr, zh, ja: December 2026; ar, fa, he, hu: January 2027): the material language (pt: the Brazilian set, the
// material of a pt-BR page) and the version id as delivered
const IAT_FURTHER: ReadonlyArray<{ locale: string; language: IatLanguage; version: string }> = [
    { locale: "fr", language: "fr", version: "fr-1" },
    { locale: "es", language: "es", version: "es-1" },
    { locale: "it", language: "it", version: "it-1" },
    { locale: "pt-BR", language: "pt", version: "pt-BR-1" },
    { locale: "el", language: "el", version: "el-1" },
    { locale: "pl", language: "pl", version: "pl-1" },
    { locale: "tr", language: "tr", version: "tr-1" },
    { locale: "zh-CN", language: "zh", version: "zh-1" },
    { locale: "ja", language: "ja", version: "ja-1" },
    { locale: "ar", language: "ar", version: "ar-1" },
    { locale: "fa", language: "fa", version: "fa-1" },
    { locale: "he", language: "he", version: "he-1" },
    { locale: "hu", language: "hu", version: "hu-1" }
]

// batch 11: the English set (internal/batch11-english); kept out of IAT_FURTHER, whose swap-sentence test needs a
// translation (on an English page the English sentence stands as it is), and joined to it where the shape is checked
const IAT_ENGLISH: { locale: string; language: IatLanguage; version: string } = { locale: "en", language: "en", version: "en-1" }
const IAT_OWN: ReadonlyArray<{ locale: string; language: IatLanguage; version: string }> = [IAT_ENGLISH, ...IAT_FURTHER]

// the swap sentence of section 5 as the runner renders it for the German set (de pages; en pages until batch 11)
const GERMAN_SWAP = "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides."

test("material languages: a page in en, fr, es, it, pt-BR, el, pl, tr, zh-CN, ja, ar, fa, he or hu gets its own set, labels and version, de and every other locale the German one", () => {
    assert.deepEqual(IAT_MATERIAL_SPEC.variants.map((variant) => [variant.language, variant.version]), [["de", "de-1"], ["en", "en-1"], ["fr", "fr-1"], ["es", "es-1"], ["it", "it-1"], ["pt", "pt-BR-1"], ["el", "el-1"], ["pl", "pl-1"], ["tr", "tr-1"], ["zh", "zh-1"], ["ja", "ja-1"], ["ar", "ar-1"], ["fa", "fa-1"], ["he", "he-1"], ["hu", "hu-1"]])
    assert.equal(IAT_MATERIAL_SPEC.fallback, "de")
    for (const variant of IAT_MATERIAL_SPEC.variants) {
        assert.equal(variant.material.version, variant.version)
        assert.equal(variant.material.language, variant.language)
    }
    for (const { locale, language, version } of IAT_OWN) {
        const resolved = resolveMaterial(IAT_MATERIAL_SPEC, locale)
        assert.equal(resolved.materialLanguage, language, locale)
        assert.equal(resolved.version, version, locale)
        assert.equal(resolved.isFallback, false, locale)
        assert.equal(iatMaterialFor(locale), IAT_MATERIALS[language], locale)
        assert.equal(iatMaterialOf(language), IAT_MATERIALS[language], language)
    }
    for (const locale of ["de", "de-AT", "zz", "", undefined, null, 7]) {
        assert.equal(iatMaterialFor(locale), IAT_MATERIAL, String(locale))
        assert.equal(iatMaterialFor(locale).version, "de-1")
    }
    assert.equal(resolveMaterial(IAT_MATERIAL_SPEC, "de").isFallback, false)
    // batch 11: an English page (en-US too) runs the English set, no longer the German one
    assert.equal(iatMaterialFor("en-US"), IAT_MATERIALS.en)
    assert.equal(resolveMaterial(IAT_MATERIAL_SPEC, "en").isFallback, false)
    assert.equal(iatMaterialOf("nl"), IAT_MATERIAL)
    // the "Task language" notice names the set's language (the hand-edited message of the page), no
    // "Material in ..." badge; the English page says "Task language: English." (batch 11; until then
    // "Task language: German. Please take part ..."), the German page keeps its German sentence
    for (const { locale, language } of IAT_FURTHER) {
        assert.deepEqual(materialNoticeFor("iat_flowers_insects", locale), { kind: "message", materialLanguage: language }, locale)
        assert.equal(materialBadgeFor("iat_flowers_insects", locale), null, locale)
    }
    assert.deepEqual(materialNoticeFor("iat_flowers_insects", "en"), { kind: "text", text: "Task language: English.", materialLanguage: "en" })
    assert.equal(materialBadgeFor("iat_flowers_insects", "en"), null)
    // the English set as delivered: labels capitalised, words lower case, the swap sentence plain English
    assert.deepEqual(IAT_MATERIALS.en.labels, { flowers: "Flowers", insects: "Insects", pleasant: "Pleasant", unpleasant: "Unpleasant" })
    assert.deepEqual(IAT_MATERIALS.en.words.flowers, ["sunflower", "tulip", "carnation", "daffodil", "orchid"])
    assert.deepEqual(IAT_MATERIALS.en.words.insects, ["ant", "cockroach", "mosquito", "wasp", "beetle"])
    assert.equal(iatSwapNotice(IAT_MATERIALS.en), "The sides for Flowers and Insects are now swapped. Pleasant and Unpleasant keep their sides.")
    assert.deepEqual(materialNoticeFor("iat_flowers_insects", "de"), { kind: "text", text: "Aufgabensprache: Deutsch. Bitte nimm teil, wenn du gewöhnliche Wörter in dieser Sprache gut erkennst.", materialLanguage: "de" })
})

test("material languages: every set has the German set's shape (5 words per category, 20 distinct, 4 labels, 4 combined labels, 28 distinct strings), no word in a label, lower-case NFC words", () => {
    for (const { language } of IAT_OWN) {
        const material = IAT_MATERIALS[language]
        for (const category of IAT_CATEGORIES) assert.equal(material.words[category].length, 5, `${language}/${category}`)
        const words = IAT_CATEGORIES.flatMap((category) => material.words[category])
        assert.equal(new Set(words).size, 20, language)
        assert.equal(new Set(words.map((word) => word.toLocaleLowerCase(language))).size, 20, language)
        assert.deepEqual(Object.keys(material.labels).sort(), [...IAT_CATEGORIES].sort())
        assert.deepEqual(Object.keys(material.combinedLabels).sort(), Object.keys(IAT_MATERIAL.combinedLabels).sort())
        const strings = allIatMaterialStrings(material)
        assert.equal(strings.length, 28, language)
        assert.equal(new Set(strings).size, 28, language)
        const labels = [...Object.values(material.labels), ...Object.values(material.combinedLabels)].map((label) => label.toLocaleLowerCase(language))
        for (const word of words) {
            assert.match(word, /^\p{L}+$/u, `${language}: ${word}`)
            assert.equal(word, word.normalize("NFC"), `${language}: ${word}`)
            assert.equal(word, word.toLocaleLowerCase(language), `${language}: ${word}`)
            assert.ok(!labels.includes(word), `${language}: ${word} is a label`)
        }
        for (const label of strings.slice(20)) assert.equal(label, label.normalize("NFC"), `${language}: ${label}`)
        // the combined labels follow the German pattern "<target> <or> <evaluation in lower case>", one "or" word per set
        const or = new Set<string>()
        // Chinese writes no spaces between the words
        const gap = language === "zh" ? "" : " "
        for (const target of ["flowers", "insects"] as const) {
            for (const attribute of ["pleasant", "unpleasant"] as const) {
                const combined = material.combinedLabels[`${target}+${attribute}`]
                const head = `${material.labels[target]}${gap}`
                const tail = `${gap}${material.labels[attribute].toLocaleLowerCase(language)}`
                assert.ok(combined.startsWith(head) && combined.endsWith(tail), `${language}: ${combined}`)
                or.add(combined.slice(head.length, combined.length - tail.length))
            }
        }
        assert.equal(or.size, 1, `${language}: ${[...or].join(", ")}`)
        // the side labels of a section come from the set
        assert.deepEqual(sectionLabels({ left: ["flowers", "pleasant"], right: ["insects", "unpleasant"] }, material), [material.combinedLabels["flowers+pleasant"], material.combinedLabels["insects+unpleasant"]])
        assert.deepEqual(sectionLabels({ left: ["pleasant"], right: ["unpleasant"] }, material), [material.labels.pleasant, material.labels.unpleasant])
    }
})

test("material languages: the plan works the same with every set (190 trials, frequencies, no repeat, side runs of at most 3; 4 cells x 150 seeds)", () => {
    const random = seededRandom(2027)
    for (const { language } of IAT_OWN) {
        const material = IAT_MATERIALS[language]
        const own = new Set(IAT_CATEGORIES.flatMap((category) => material.words[category]))
        for (const [startOrder, pleasantSide] of CELLS) {
            for (let run = 0; run < 150; run++) {
                const seed = 1 + Math.floor(random() * 2147483646)
                const plan = buildIatRunPlan(seed, startOrder, pleasantSide, material)
                assert.deepEqual(plan.sections.map((section) => section.items.length), [20, 20, 20, 40, 30, 20, 40])
                for (const { layout, items } of plan.sections) {
                    assert.ok(satisfiesIatConstraints(layout.kind, items), `${language}/${startOrder}/${pleasantSide}/${seed}/${layout.section}`)
                    for (const item of items) {
                        assert.ok(own.has(item.word), `${language}: ${item.word}`)
                        assert.ok(material.words[item.category].includes(item.word), `${language}: ${item.word} as ${item.category}`)
                        assert.equal(item.correctSide, layout.sides[item.category])
                    }
                }
            }
        }
    }
})

test("material languages: the swap sentence of section 5 names the run's labels; each language's runtime copy translates its own sentence, en and de keep theirs", () => {
    // the German set: the literal sentence the runner keeps for en and de pages
    assert.equal(iatSwapNotice(IAT_MATERIAL), GERMAN_SWAP)
    assert.equal(applyRuntimeReplacements(GERMAN_SWAP, getRuntimeReplacementTable("de", "iat_flowers_insects", "runner")), "Die Seiten für Blumen und Insekten sind jetzt vertauscht. Die Bewertungen behalten ihre Seiten.")
    provideAllRuntimeCopy()
    for (const { locale, language } of IAT_FURTHER) {
        // a preview language whose runtime copy is not imported yet has no sentence to check
        if (!RUNTIME_COPY_LOCALES.includes(locale)) continue
        const material = IAT_MATERIALS[language]
        const { labels } = material
        const sentence = iatSwapNotice(material)
        assert.equal(sentence, `The sides for ${labels.flowers} and ${labels.insects} are now swapped. ${labels.pleasant} and ${labels.unpleasant} keep their sides.`)
        const runner = lookupRuntimeReplacementTable(locale, "iat_flowers_insects", "runner", { partial: false })
        const translated = applyRuntimeReplacements(sentence, runner)
        assert.notEqual(translated, sentence, `${locale}: translated`)
        for (const label of Object.values(labels)) assert.ok(translated.includes(label), `${locale}: ${label} in ${translated}`)
        for (const german of ["Blumen", "Insekten", "Angenehm", "Unangenehm"]) assert.ok(!translated.includes(german), `${locale}: ${german} in ${translated}`)
        // the translation is the language's sentence for the German labels with the set's labels in their place
        const germanLabels = applyRuntimeReplacements(GERMAN_SWAP, runner)
        const expected = germanLabels.replace(/Unangenehm/g, labels.unpleasant).replace(/Angenehm/g, labels.pleasant).replace(/Insekten/g, labels.insects).replace(/Blumen/g, labels.flowers)
        assert.equal(translated, expected, locale)
    }
})

test("material languages: no runtime replacement table of any locale (loaded, both policies) changes a word or label of any set", () => {
    provideAllRuntimeCopy()
    const sections: RuntimeSection[] = ["instructions", "runner", "summary"]
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of sections) {
            for (const partial of [false, true]) {
                const table = lookupRuntimeReplacementTable(locale, "iat_flowers_insects", section, { partial })
                for (const variant of IAT_MATERIAL_SPEC.variants) {
                    for (const value of allIatMaterialStrings(variant.material)) assert.equal(applyRuntimeReplacements(value, table), value, `${locale}/${section}: ${value} (${variant.language})`)
                }
            }
        }
    }
    assert.ok(RUNTIME_COPY_LOCALES.includes("fr") && RUNTIME_COPY_LOCALES.includes("pt-BR"))
})

test("material languages: a run records its set's version; the summary names the material language the page resolved (the result page's call)", () => {
    for (const { locale, language, version } of [...IAT_OWN, { locale: "de", language: "de" as IatLanguage, version: "de-1" }]) {
        const material = iatMaterialFor(locale)
        const records: IatRecord[] = runRecords("AB", "left", effectAnswer(100)).filter((record) => record.kind !== "end")
        records.push(endOf("AB", "left", { materialVersion: material.version, uiLanguage: locale }))
        const summary = computeIatSummary(records)
        assert.equal(summary.materialSet, version, locale)
        assert.equal(typeof summary.dScore, "number", locale)
        const sent = withSummaryLocaleFields("iat_flowers_insects", summary as unknown as Record<string, unknown>, locale, summary.uiLanguage)
        assert.equal(sent.materialLanguage, language, locale)
        assert.equal(sent.uiLocale, locale, locale)
    }
})

test("material languages: the runner takes words, labels, rails and the swap sentence from the run's set, never the German set by hand", () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "iat_flowers_insects.tsx"), "utf8")
    assert.doesNotMatch(source, /lang="de"/)
    assert.doesNotMatch(source, /IAT_MATERIAL\.(words|labels|version|language|combinedLabels)/)
    // v0.25: the locale of the session's material language, else the page's (useMaterialLocale)
    assert.match(source, /const materialLocale = useMaterialLocale\("iat_flowers_insects"\)/)
    assert.match(source, /useState\(\(\) => iatMaterialFor\(materialLocale\)\)/)
    assert.match(source, /buildIatRunPlan\(seed, startOrder, pleasantSide, material\)/)
    assert.match(source, /sectionLabels\(current\.layout, material\)/)
    // the rail labels carry the material's HTML lang (the Brazilian set: pt-BR)
    assert.match(source, /reportRailLabels\(labels, materialLangTag\(material\.language\)\)/)
    assert.match(source, /materialVersion: material\.version/)
    // the German sentence stays a literal in the runner (the English template and every locale's key)
    assert.ok(source.includes(`material === IAT_MATERIAL ? ${JSON.stringify(GERMAN_SWAP)} : iatSwapNotice(material)`))
})
