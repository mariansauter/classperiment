// v0.17.0 (Batch 3 foundation, Lane P): the presenter snapshots of seven
// existing tasks, pinned, so the opt-in presenter extensions (individual
// lines over N series, the projector companion, the level-counts cross
// table, the proportion hero, the horizontal hero-dots strip) can be shown
// to leave every existing task exactly as it was.
//
// The classes are built deterministically as "Simulate class" builds them
// (buildSimulatedSummaryEvent with a seeded generator, 16 persons, laptops
// and phones alternating) from a seed run per task; the seed runs are scored
// by the tasks' own summaries. Each snapshot part (the combined class, both
// device groups, the paired panel, the published form, one person, three
// persons) is reduced to a SHA-256 of its JSON with numbers at 10
// significant digits. A changed hash names the task and the part; when a
// task's presenter, summary or simulation changes ON PURPOSE, replace the
// pinned hash with the one the failing test prints.
//
// v0.17.0 (Lane G1): the three between-subjects tasks (framing, anchoring,
// representativeness) too, so the group-comparison options can be shown to
// leave them as they were: 24 persons with the versions from seeded blocks
// (twelve per version, laptops and phones in turn), the last run left out,
// four assigned devices without a summary; besides the presenter parts the
// group comparison (combined, per device, one version empty, small groups,
// no answers) and the students' class card.
//
// v0.17.0 (Lane G2): a task with descriptive subgroups (transitive
// inference) also pins the parts the subgroup sets must leave as they were:
// the students' class card (full class and three persons), the device-split
// evaluation and the class without the persons of the first group (that
// group's own empty sentence) with its class card.
import crypto from "node:crypto"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { buildGroupedClassResultsSnapshot, buildSubgroupClassResultsSnapshot } from "../src/lib/classResults"
import { evaluateDeviceSplit } from "../src/lib/deviceSplit"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { computeColorReportSummary, signedError, type CcrEndRecord, type CcrItem, type CcrLoad, type CcrRecord, type CcrTrial } from "../src/lib/tasks/colorReportLogic"
import { buildIatRunPlan, computeIatSummary, type IatEndRecord, type IatItem, type IatRecord, type IatSectionLayout, type IatTrial } from "../src/lib/tasks/iatLogic"
import { buildGroupComparison, buildInstructorPresenterData, buildPairedContrast, stripPresenterIndividuals, type AssignedDevice, type GroupRow, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { CCR_GENERATOR_VERSION, getTaskDefinition, type IatSide, type IatStartOrder, type TeForm } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import { buildTeRunPlan, computeTruthEffectSummary, isPlannedRepeated, type TeRecord } from "../src/lib/tasks/truthEffectLogic"
import { TE_MATERIAL, type TeStatement } from "../src/lib/tasks/truthEffectMaterials"

const ISO = "2026-10-14T10:00:00.000Z"

// --- seed runs ------------------------------------------------------------------------------

// the colour report: absolute errors per load, cycled over the 24 trials of each load
function ccrItem(load: CcrLoad, targetColor: number): CcrItem {
    const positions = load === 2 ? [1, 2] : [1, 2, 3, 4, 5, 6]
    return { load, positions, colors: positions.map((position, index) => (position === 1 ? targetColor : (targetColor + 60 * (index + 1)) % 360)), targetPosition: 1, targetColor, rotation: 0 }
}

function ccrTrial(load: CcrLoad, index: number, response: number): CcrTrial {
    const target = 100
    const signed = signedError(target, response)
    return {
        kind: "trial", ...ccrItem(load, target), stage: "main", isPractice: false, trialIndex: index, block: index < 24 ? 1 : 2,
        response, signedError: signed, absError: Math.abs(signed), omission: false, technical: null,
        confirmMs: 2000, firstSelectMs: 900, selectionChanges: 2, inputMethod: "mouse",
        frameMs: 16.667, arrayFrames: 12, arrayPlannedMs: 200, arrayMs: 200.1, arrayLongestFrameMs: 17.1, arrayIntervals: Array(12).fill(16.67), fixationMs: 500, retentionMs: 900, timestampIso: ISO
    }
}

function colorReportSeed(errors2: number[], errors6: number[]): Record<string, unknown> {
    const records: CcrRecord[] = []
    let index = 0
    for (let k = 0; k < 24; k++) {
        for (const load of [2, 6] as const) {
            const errors = load === 2 ? errors2 : errors6
            records.push(ccrTrial(load, index, (100 + errors[k % errors.length]) % 360))
            index++
        }
    }
    const end: CcrEndRecord = { kind: "end", skipped: false, seed: 4242, generatorVersion: CCR_GENERATOR_VERSION, uiLanguage: "en", frameMsPractice: 16.67, frameMsBlock1: 16.668, frameMsBlock2: 16.665 }
    records.push(end)
    return computeColorReportSummary(records) as unknown as Record<string, unknown>
}

// the IAT: the B combination slower than A by `gap` ms
function iatSeed(startOrder: IatStartOrder, pleasantSide: IatSide, gap: number): Record<string, unknown> {
    const plan = buildIatRunPlan(7, startOrder, pleasantSide)
    const records: IatRecord[] = []
    const counters: Record<string, number> = {}
    let index = 0
    const trialOf = (item: IatItem, layout: IatSectionLayout, position: number, rtMs: number): IatTrial => ({
        kind: "trial", ...item, trialIndex: index++, section: layout.section, position, combination: layout.combination, role: layout.role,
        firstSide: item.correctSide, firstMs: 600, errors: 0, rtMs, inputMode: "key", reminderShown: false, technical: null, timestampIso: ISO
    })
    for (const { layout, items } of plan.sections) {
        items.forEach((item, at) => {
            const key = layout.role ?? `s${layout.section}`
            const roleIndex = counters[key] ?? 0
            counters[key] = roleIndex + 1
            const jitter = ((roleIndex * 37) % 120) - 60
            const rtMs = layout.combination === "A" ? 700 + jitter : layout.combination === "B" ? 700 + gap + jitter : 650 + jitter
            records.push(trialOf(item, layout, at + 1, rtMs))
        })
    }
    const end: IatEndRecord = { kind: "end", startOrder, pleasantSide, orderSeed: 7, materialVersion: "de-1", uiLanguage: "en", stopped: false, stoppedSection: null, pauses: 0 }
    records.push(end)
    return computeIatSummary(records) as unknown as Record<string, unknown>
}

// the truth effect: one rating per cell (false/true x new/repeated)
function truthEffectSeed(form: TeForm, seed: number, ratings: { FN: number; FR: number; TN: number; TR: number }): Record<string, unknown> {
    const cell = (statement: TeStatement) => `${statement.truth ? "T" : "F"}${isPlannedRepeated(statement, form) ? "R" : "N"}` as "FR" | "FN" | "TR" | "TN"
    const plan = buildTeRunPlan(form, seed)
    const records: TeRecord[] = plan.exposure.map((statement, index) => ({
        kind: "exposure", isPractice: false, position: index + 1, itemId: statement.id, interest: 3,
        interestFirstMs: 1800, interestLastMs: 1800, interestChanges: 0, earlyPresses: 0, shownMs: 6004, voided: null, timestampIso: ISO
    }))
    TE_MATERIAL.fillerDigits.forEach((digit, index) => {
        records.push({ kind: "filler", isPractice: false, position: index + 1, digit, answer: digit % 2 === 0 ? "even" : "odd", correct: true, rtMs: 900, voided: false, timestampIso: ISO })
    })
    plan.test.forEach((statement, index) => {
        records.push({ kind: "test", isPractice: false, position: index + 1, itemId: statement.id, rating: ratings[cell(statement)], rtMs: 4200, mode: "pointer", status: "answered", earlyPresses: 0, interruptReason: null, timestampIso: ISO })
    })
    records.push({ kind: "end", form: plan.form, orderSeed: plan.seed, materialVersion: TE_MATERIAL.version, uiLanguage: "en", testComplete: true, aborted: false, abortPhase: null, pauses: 0, repeat: false, practiced: false })
    return computeTruthEffectSummary(records) as unknown as Record<string, unknown>
}

// the seed run of every pinned task; the five tasks whose simulation draws
// fresh complete runs need only the seed's language and display values.
// v0.17.0 (Lane G1): the three between-subjects tasks (framing, anchoring,
// representativeness), whose simulation answers afresh in the assigned group
const SEEDS: Record<string, () => Record<string, unknown>> = {
    color_report: () => colorReportSeed([12, 18, 9], [35, 48, 41]),
    sperling_partial_report: () => ({ uiLanguage: "en", devicePixelRatio: 2, frameMs: "16.67|16.67|16.67|16.67", fieldFrames: "3|3|3|3" }),
    gabor_contrast: () => ({ uiLanguage: "en", devicePixelRatio: 2, canvasPx: 256 }),
    drm_false_recognition: () => ({ uiLanguage: "en", responseWindowMs: 6000 }),
    iat_flowers_insects: () => iatSeed("AB", "left", 140),
    transitive_inference: () => ({ uiLanguage: "en" }),
    truth_effect: () => truthEffectSeed("A", 3, { FN: 2, FR: 3, TN: 4, TR: 5 }),
    framing: () => ({ uiLanguage: "en", decisionMs: 12000 }),
    anchoring: () => ({ uiLanguage: "en" }),
    representativeness: () => ({ uiLanguage: "en" })
}

export const PINNED_TASKS = Object.keys(SEEDS)

const CLASS_SIZE = 16
// a between-subjects class: twelve per group, six laptops and six phones each
const GROUP_CLASS_SIZE = 24

export interface RegressionRow {
    deviceClass: string
    summary: Record<string, unknown>
    // a between-subjects task: the server's assignment of the device, and
    // whether the run is left out (as after a closing reveal)
    assignment?: Record<string, string>
    excluded?: boolean
}

function seedEventOf(taskName: string): SummaryEvent {
    return {
        version: "1.0", sessionCode: "SEED", clientId: "seed", summaryId: "seed", taskName, taskVersion: "1.0", summary: SEEDS[taskName](),
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 0, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "presenter-regression", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: ISO
    } as unknown as SummaryEvent
}

// the design of a between-subjects task (a condition factor), else null
function conditionDesignOf(taskName: string) {
    const design = getAssignmentDesign(getTaskDefinition(taskName), {})
    return design?.condition ? design : null
}

// the deterministic simulated class of a pinned task
export function regressionClass(taskName: string): RegressionRow[] {
    const taskIndex = PINNED_TASKS.indexOf(taskName) + 1
    if (taskIndex === 0) throw new Error(`not a pinned task: ${taskName}`)
    const seed = seedEventOf(taskName)
    const design = conditionDesignOf(taskName)
    if (design) return groupRegressionClass(taskIndex, seed, design)
    return Array.from({ length: CLASS_SIZE }, (_, k) => {
        const deviceClass = k % 2 === 0 ? "laptop" : "phone"
        const event = buildSimulatedSummaryEvent(seed, { clientId: `p${taskIndex}-${k}`, summaryId: `s${taskIndex}-${k}`, sentAtIso: ISO, rng: seededRandom(1000 * taskIndex + k + 1), deviceClass })
        return { deviceClass, summary: event.summary as Record<string, unknown> }
    })
}

// a between-subjects class as "Simulate class" builds it
// (serverStore.simulateClass): every student gets the versions from the
// session's blocks (here with a seeded generator), laptops and phones in
// turn within every version; the last student's run is left out
function groupRegressionClass(taskIndex: number, seed: SummaryEvent, design: NonNullable<ReturnType<typeof conditionDesignOf>>): RegressionRow[] {
    const state = createAssignmentState(design)
    const random = seededRandom(7000 + taskIndex)
    const turns: Record<string, number> = {}
    return Array.from({ length: GROUP_CLASS_SIZE }, (_, k) => {
        const clientId = `p${taskIndex}-${k}`
        const assignment = allocateAssignment(design, state, clientId, random)
        const level = assignment[design.condition!.key] ?? ""
        const turn = (turns[level] ?? 0) + 1
        turns[level] = turn
        const deviceClass = turn % 2 === 1 ? "laptop" : "phone"
        const event = buildSimulatedSummaryEvent(seed, { clientId, summaryId: `s${taskIndex}-${k}`, sentAtIso: ISO, rng: seededRandom(1000 * taskIndex + k + 1), assignment, deviceClass })
        return { deviceClass, summary: event.summary as Record<string, unknown>, assignment: { ...assignment }, excluded: k === GROUP_CLASS_SIZE - 1 }
    })
}

// the devices the server assigned in a between-subjects class: every
// student (started), then four devices without a summary from two further
// blocks: the first two began the task on a laptop, the last two never
// began it (phones), so every version has one of each
export function regressionAssignedDevices(taskName: string): Array<AssignedDevice & { deviceClass: string }> {
    const design = conditionDesignOf(taskName)
    if (!design) return []
    const taskIndex = PINNED_TASKS.indexOf(taskName) + 1
    const rows = regressionClass(taskName)
    const state = createAssignmentState(design)
    // the class's blocks are complete (twelve per version), so the further
    // devices start fresh blocks
    rows.forEach((row, k) => { state.byClient[`p${taskIndex}-${k}`] = { ...row.assignment! } })
    const random = seededRandom(9000 + taskIndex)
    const extras = Array.from({ length: 4 }, (_, k) => ({
        assignment: { ...allocateAssignment(design, state, `x${taskIndex}-${k}`, random) },
        started: k < 2,
        deviceClass: k < 2 ? "laptop" : "phone"
    }))
    return [...rows.map((row) => ({ assignment: { ...row.assignment! }, started: true, deviceClass: row.deviceClass })), ...extras]
}

// the snapshot parts of a pinned task, as the server builds them: the
// counted runs and the quality-excluded ones, combined and per device group
export function regressionSnapshots(taskName: string): Record<string, unknown> {
    const rows = regressionClass(taskName)
    const isOut = (row: RegressionRow) => row.excluded === true || row.summary.qualityExclude === true
    const counted = rows.filter((row) => !isOut(row))
    const excluded = rows.filter(isOut)
    const of = (list: RegressionRow[]) => list.map((row) => row.summary)
    const byDevice = (device: string) => buildInstructorPresenterData(taskName, of(counted.filter((row) => row.deviceClass === device)), {}, of(excluded.filter((row) => row.deviceClass === device)))
    const combined = buildInstructorPresenterData(taskName, of(counted), {}, of(excluded))
    return {
        combined,
        laptop: byDevice("laptop"),
        phone: byDevice("phone"),
        paired: buildPairedContrast(taskName, of(counted)),
        published: stripPresenterIndividuals(combined),
        one: buildInstructorPresenterData(taskName, of(counted.slice(0, 1)), {}, []),
        three: buildInstructorPresenterData(taskName, of(counted.slice(0, 3)), {}, []),
        ...(conditionDesignOf(taskName) ? groupRegressionSnapshots(taskName, rows) : {}),
        ...(combined?.subgroups ? subgroupRegressionSnapshots(taskName, combined, counted, excluded) : {})
    }
}

// v0.17.0 (Lane G2): the parts of a task with descriptive subgroups that
// leave the presenter: the students' class card (the full class and three
// persons), the rule of the view by device over both device groups, and the
// class without the persons of the first group (each run's group is read
// from a presenter of that run alone) with its class card
function subgroupRegressionSnapshots(taskName: string, combined: InstructorPresenterSnapshot, counted: RegressionRow[], excluded: RegressionRow[]): Record<string, unknown> {
    const of = (list: RegressionRow[]) => list.map((row) => row.summary)
    const device = (name: string) => {
        const rows = counted.filter((row) => row.deviceClass === name)
        const presenter = buildInstructorPresenterData(taskName, of(rows), {}, of(excluded.filter((row) => row.deviceClass === name)))
        return { count: rows.length, presenter, groups: null }
    }
    const laptop = device("laptop")
    const phone = device("phone")
    const three = buildInstructorPresenterData(taskName, of(counted.slice(0, 3)), {}, [])
    const inFirst = (row: RegressionRow) => (buildInstructorPresenterData(taskName, [row.summary], {}, [])?.subgroups?.levels[0]?.persons ?? 0) > 0
    const others = counted.filter((row) => !inFirst(row))
    const withoutFirst = buildInstructorPresenterData(taskName, of(others), {}, of(excluded))
    return {
        subgroupsClassCard: buildSubgroupClassResultsSnapshot(combined.subgroups!, counted.length + excluded.length),
        subgroupsClassCardThree: three?.subgroups ? buildSubgroupClassResultsSnapshot(three.subgroups, 3) : null,
        subgroupsDevices: evaluateDeviceSplit({ counts: { laptop: laptop.count, phone: phone.count, tablet: 0, unknown: 0 }, laptop, phone }),
        subgroupsWithoutFirst: withoutFirst,
        subgroupsWithoutFirstClassCard: withoutFirst?.subgroups ? buildSubgroupClassResultsSnapshot(withoutFirst.subgroups, others.length) : null
    }
}

// v0.17.0 (Lane G1): the group comparison of a between-subjects task as the
// server builds it (buildSessionGroups: every row with the server's
// assignment, the assigned devices with whether they started), combined and
// per device group, with one version empty, with small groups, without any
// answer, and the students' class card of the full and the small class
function groupRegressionSnapshots(taskName: string, rows: RegressionRow[]): Record<string, unknown> {
    const condition = conditionDesignOf(taskName)!.condition!
    const assigned = regressionAssignedDevices(taskName)
    const groupRows = (list: RegressionRow[]): GroupRow[] => list.map((row) => ({ summary: row.summary, assignment: row.assignment ?? null, excluded: row.excluded === true || row.summary.qualityExclude === true }))
    const devices = (list: Array<AssignedDevice & { deviceClass: string }>): AssignedDevice[] => list.map((device) => ({ assignment: device.assignment, started: device.started }))
    const levelOf = (row: RegressionRow) => row.assignment?.[condition.key]
    const groups = buildGroupComparison(taskName, groupRows(rows), devices(assigned))
    const small = condition.levels.flatMap((level) => rows.filter((row) => levelOf(row) === level).slice(0, 3))
    const groupsSmall = buildGroupComparison(taskName, groupRows(small), devices(assigned))
    const byDevice = (device: string) => buildGroupComparison(taskName, groupRows(rows.filter((row) => row.deviceClass === device)), devices(assigned.filter((item) => item.deviceClass === device)))
    return {
        groups,
        groupsLaptop: byDevice("laptop"),
        groupsPhone: byDevice("phone"),
        groupsOneSided: buildGroupComparison(taskName, groupRows(rows.filter((row) => levelOf(row) === condition.levels[0])), devices(assigned)),
        groupsSmall,
        groupsNone: buildGroupComparison(taskName, [], devices(assigned)),
        classCard: groups ? buildGroupedClassResultsSnapshot(groups, rows.length) : null,
        classCardSmall: groupsSmall ? buildGroupedClassResultsSnapshot(groupsSmall, small.length) : null
    }
}

// JSON with numbers at 10 significant digits (no float noise in the hash)
export function canonicalJson(value: unknown): string {
    return JSON.stringify(value, (_key, item) => (typeof item === "number" && Number.isFinite(item) ? Number(item.toPrecision(10)) : item))
}

export function snapshotHash(value: unknown): string {
    return crypto.createHash("sha256").update(canonicalJson(value)).digest("hex")
}

// the pinned hashes, computed from the Batch 2 code (v0.16.9 + the v0.17.0
// scaffolding) before the Lane P extensions
export const PINNED_SNAPSHOT_HASHES: Record<string, Record<string, string>> = {
    color_report: {
        combined: "876b55e9f993b147613de7e358e60a8fade3ac9f99dc32a97db114ecc3c3d71d",
        laptop: "5b46f1b76734404569720cfd71ebef3ef16adab1234660dcec058aaa6e1a706b",
        phone: "264f93470a8c9902cb346a0f9b6a39d61b49eeb081adebcc8aad00b5aebab8cd",
        paired: "04a5f136ce23037ddcea97bfe8c14bbd9d4fe5e715943a27f29d527bc7a360a8",
        published: "6331f8e6c740552812b4077c117b17013fd2ba2c9434f8765cc0157dcadd4e8f",
        one: "fa858b53c4c2d185bffeabd82f4d200dc499587c21d4302efbcf3ae5afcf6049",
        three: "b588970b7dba35167bd93fcfdbdd45a22efb15a6c79228c2185497bdd2132d78"
    },
    // v0.20.9: combined, laptop, phone, one and three re-pinned on purpose (the
    // methods block names the three new settings); the paired panel and the
    // published form keep their hashes. v0.21.0: combined, laptop, phone, one
    // and three re-pinned on purpose again (the three settings rows only
    // where the settings differ from the standard; this class runs the standard)
    sperling_partial_report: {
        combined: "f73dfb892c88f9f028c6710fb85c891227d9e5cab0a6c8252a21b105891b2419",
        laptop: "fcb79986a0004a6a362a6444dfe4dcde9eeb3785a3d282f58fca891b71efbfd7",
        phone: "b786e0775f7c7f4b328abcb55dbe52bda96c1ec8c878c19fd2b724c1b3f843ed",
        paired: "7d5a832a1bab817b7a15d44dae9a904eb8604b487d26d6c75b99c94deb6c9df8",
        published: "61b405ad4521109c41d300498904bd9b4dc76b9abb7fd20dccc3e7b911f44941",
        one: "cf75052b8e7a22e136f765a3266073c6405323c602c8609a0e5efad06da1b542",
        three: "eb1ba3ea88e306fd446c4c9ebb93563b84538b466bcd4899196ae9040b7acd06"
    },
    // v0.33.0: pinned again with the further figure of the response times per contrast level
    gabor_contrast: {
        combined: "bcf027f56c3fbc013cacb613ccf8e5d967b39ee2a66148e60b489527e574d4e9",
        laptop: "3d166a06e05c2a703feca24423de6f815dc3b9f5013e51a2c87cd5228b19eaab",
        phone: "dbbaf85ad77e2196e1daa64051a875e9d7252cd6fafb6c0895c883a2af94c33c",
        paired: "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
        published: "bcf027f56c3fbc013cacb613ccf8e5d967b39ee2a66148e60b489527e574d4e9",
        one: "88b60575a5471082e604804d89a626efe21023cab9d4e8c0d946f7076c2df710",
        three: "d2dda3205d2fbee5e85a405aea36c8db1e0823c2c5e6d7118a381bf3c8389f1a"
    },
    drm_false_recognition: {
        combined: "b83ff01a0051a2a7a3be25b5031013ee369551b98cf7f55cfa29021697558494",
        laptop: "4c6c727b67842c833deba45c6184942b21dfbc6d198e7d3742f4c1166cd0327a",
        phone: "04149f7bc07880957afdd9dd9bb3f88dd2c0c03040c829308b540a1dbcc15863",
        paired: "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
        published: "43f941f3d3918aa91333f9bcdfbe9af62c5b544132b9f7af41a58adb272b342e",
        one: "8e849cf59417d6eadf772249559e559c1722c061272bb8f1a96c11685a44ddc3",
        three: "08498d017901a7e420dbed3b4d94e14336d53d340c1b9e67932590b7a20a4682"
    },
    iat_flowers_insects: {
        combined: "c3e38e67592e2c82a0d82df52ba682dea5e6123bca707d1eae4570a3a960ed7b",
        laptop: "18ed6bd6ea08d1bc3e406512ef913116aa7eee93560ee2357898bad72f9f3e87",
        phone: "53757432ffcca08a686b72aabf8086bae896dea842136373bb617e07525ba521",
        paired: "b747ec27165fe0e9308a962e01919c5ba552a144fb8d0a24b1fbb85d842bf394",
        published: "2642f2f09d0067fb6100af0b7f3ed4ac1cd8deed6353371057bbab929adf1f7e",
        one: "6191111fa40287dc832391a0ded41e0a550074480261ea9a0686d3e000256d2a",
        three: "9812826914d0a6717c74fb32a6bd180732b9c5b78f240547e13d4e7bc6510c84"
    },
    transitive_inference: {
        combined: "8ccdf0a4c1b5cf9a6066f51a5d1a1fb7acd124cabe03d90cfb176e0a96d53cc5",
        laptop: "32575d3128ec280cc2ede45b3f851f50db4090924049efb4259338de2be00e03",
        phone: "aa8fd23d7e81d869c82b6e4cc326dabb8460f45c8643d353b4ffd7d476cb6b22",
        paired: "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
        published: "157e8eb45a855fe2872063b00c4cb70b593be074e73f787c73bda75b45e83146",
        one: "69c50a9123e1d572e6614ce250425595c5974e541f07aa5b7af8344e13465bac",
        three: "21676ed5cc01685d33a93e4d7a2e06ceed04e9d3d7326f9c8e4166ee8019a5b9",
        // v0.17.0 (Lane G2): the subgroup parts, computed before the subgroup sets
        subgroupsClassCard: "bb1e0c5c441b5dce1d37bca426a8ec73f875c8dea5ff654146aaa22174372e36",
        subgroupsClassCardThree: "7a4e88ce832837ab75d93e2f3551b54c40626443d8f5e2a3fa703c35420c32e5",
        subgroupsDevices: "32e16fa7661b95892a02b7db344a14b756a1ebd9e6d416558aa9309d4ca95b63",
        subgroupsWithoutFirst: "0b9d7ecfe3321ce8f27a7b86189dea9758fc0afd45e007c08e2d206e3227d918",
        subgroupsWithoutFirstClassCard: "10e8387e8f7a754220876346d76053d57edb7840b067f342d8ba7cff3f03cbdd"
    },
    truth_effect: {
        combined: "253bb7c62c1f84c3619c2e2d97259c1005874eabc85d535fd2069b54af203927",
        laptop: "59b97ba1dc194a4fce17654378aa1310f8e059f7e669ec6388525e66a769965f",
        phone: "3470deaaf23f21afc479b92c32ef5ff4cdf1bf9d7a88d0a2bea3bd4b97f0fbb8",
        paired: "974e288533e0fa59ceb9afd80221a63b723fed422a1d68ddc716695884a90956",
        published: "0c117ef8aab587b1cb3be7c58f5fa37e55a1f8a993d319e237d875f0ba3cdd42",
        one: "4c10d7af1fa52d0266aa0013b5e17b6349346aef7fc9af4b065c486a6f7f04cf",
        three: "af1e789ba7760df06163ef44ab4d55265131f8860a6fc2ca17f1f2f29ce2421c"
    },
    // v0.17.0 (Lane G1): the between-subjects tasks, computed before the
    // group-comparison options; the group parts are the comparison as the
    // server builds it and the students' class card
    framing: {
        combined: "826e57faeb16258a03670839a6f86d196598bfcb68d914ea4f739de8467f15ef",
        laptop: "f81556b7d9ed99bca317ff8180eea7b762b5744d46c824dbeb1f4218615cb867",
        phone: "d7edd1e5dbb2960f6f250929b7569e30aefb293b1df4ffe28fffe060bead1e1e",
        paired: "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
        published: "826e57faeb16258a03670839a6f86d196598bfcb68d914ea4f739de8467f15ef",
        one: "9c47153271f78d4a7c0f9af3805a27accfa7993033376d01694b7ceadc798c2f",
        three: "2ae18db0d166c16fd98f68db9bd07692c9b167997e1146aee9c632aabff0837a",
        groups: "faa257ddf7aadec3648a22097d431e8bec2831b7d133f2c35a55c71ed59e45fb",
        groupsLaptop: "6451f5a60a47eb1bd9388b4b920adfd8955e7ef2f1607246b1f7eae5164dbd84",
        groupsPhone: "01fa88ea0e386dc1e31b3a5a3e4219b3c08b41acd4d89eb8a37ca8ad27a47ec9",
        groupsOneSided: "fecf30c52ecd14520ece63af485ce8b1c46d8a8fb1019000e14cd61855dc848a",
        groupsSmall: "72908a641c08d0421a043c5c583c391478cc0daf2b84479e56c8608f961a42eb",
        groupsNone: "a929951d1f38a5ab64cd5d98816ed20a763c24e5d885669b16878091a10323ae",
        classCard: "ff067befe8d85feb3b367ea0869c71451afa158a23a4af272724c2af37480f01",
        classCardSmall: "5fb63175ecfad7d4421902a63c732c3524fa1371546318ee6de38621915dc728"
    },
    anchoring: {
        combined: "b3798964a94143bab0b22350951e81fd914468496747b5adc56aa678472471ff",
        laptop: "462bc44c377b36797e1d8f398de5cac71e69248816c2787554e4fe5aeee73b52",
        phone: "d03480a0adf56568a6c67bef16f44de4b48d656c51ea8c6551b1850773e42117",
        paired: "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
        published: "b3798964a94143bab0b22350951e81fd914468496747b5adc56aa678472471ff",
        one: "0526519ed45216a1e578f4c5e35608797709ebe13d4a16733d20ab245f60f695",
        three: "15bd54919506516f492b054a215cde6210ab24d53525c53debe92cfde44b3cb9",
        groups: "2cbae778b56e1b71ec1947c859f8ff2fd52a9f4b785013bf49fec8946987b7d2",
        groupsLaptop: "b900b9cc7d6edd1c19d7c150c367fd9fabb7140d31e011b5476d0631e4447d63",
        groupsPhone: "3bc53e4b8008495b5bd5ffa7609f0cf726950a814a192b3ab16ffbfdf7610bbd",
        groupsOneSided: "ef0325a8e238317b068cc72210096df02894ead74ef88ac0bee2fd083622af3c",
        groupsSmall: "a8ef75359f9b3642665668daf6a4286a0f745f77938af5d11078badcfdbf4b83",
        groupsNone: "8d61262e3f1a371e08252f7df163db5ec6b115b33a4f6497e29bada60e92dc11",
        classCard: "fc0d27245049346e7b8ecf16d8cfc0cf3432c7c94d70e0b1e6de7aa9b7302e8a",
        classCardSmall: "0ea42b1958e8791864b50209503d7a92c481d0e40e992fba0e920b6527e0b5d8"
    },
    representativeness: {
        combined: "25a997bc22636237367a00b96a5073b73baa34f5de83b9097bf8e2f334f48f6f",
        laptop: "739e33961466515a6051768610d34b29fbc773281ba4ecb5d79c365e4e85ba13",
        phone: "e86a0e043176f817269dbabe3beca8ad4e820a35663b7f7e15fb7b48b0515361",
        paired: "74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b",
        published: "25a997bc22636237367a00b96a5073b73baa34f5de83b9097bf8e2f334f48f6f",
        one: "087d486227087c6b34391738f5615c6b48f2b6fa184120fe5947128ffaee7c98",
        three: "09658ad0ba8c8fb40885e10c933233f1af9c7f81b592766c904ed20f67843f1d",
        groups: "f29492ee12935b6257c00d705cd4aa481791cbe028dfd6322d54bd3f6daeb5c7",
        groupsLaptop: "adec4f093dbda0e48633b426e524fe2ca8a37b309bdcda1bbea5d19bebb12de2",
        groupsPhone: "4f0d23f6c5068f935db7a5298eb0a63e80cc688ec3ea77fd62d837e1fdf5f249",
        groupsOneSided: "1861de35343a826c25247130549dffe1902c7e7bc35e5a28579017a70db1603a",
        groupsSmall: "1c375c0f206758cdfeb9bcff356adf8438090c6746e996f7998753715d9b20a4",
        groupsNone: "d4b8fd06e95e705468f8331008eae6c1ad1b64cba61ab753be037c6c3cb7ca8f",
        classCard: "2464e3d13d1319c0a1addf0d89c976af23456dd9e9cea9235c213c578364c7e3",
        classCardSmall: "941798126fc70fa90873e125edea990ee1cff13253165177bf2b4faaa0dbd60a"
    }
}

// the parts of the pinned tasks whose snapshot differs from the pinned one,
// each as "task.part: pinned … now …" (empty while everything is unchanged)
export function pinnedSnapshotMismatches(tasks: readonly string[] = PINNED_TASKS): string[] {
    return tasks.flatMap((task) => {
        const pinned = PINNED_SNAPSHOT_HASHES[task]
        if (!pinned) return [`${task}: not pinned`]
        const parts = regressionSnapshots(task)
        return Object.entries(parts).flatMap(([part, value]) => {
            const hash = snapshotHash(value)
            return pinned[part] === hash ? [] : [`${task}.${part}: pinned ${pinned[part] ?? "none"} now ${hash}`]
        })
    })
}
