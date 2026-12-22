import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { createTranslator } from "next-intl"

import type { SummaryEvent } from "../src/lib/apiContract"
import { getAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { countCompletedTrials } from "../src/lib/trialCount"
import { buildInstructorPresenterData, buildPairedContrast, getPresenterDefinition, localisePresenterParam, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { MLS_STAGE, MLS_STRUCTURE, MLS_TIMING, MOUSELAB_SEARCH_TASK_VERSION, mlsHeadlineValue, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import {
    MLS_SLOT_BOARDS,
    MLS_SUMMARY_KEYS,
    computeMouselabSearchSummary,
    mlsAssignmentFrom,
    mlsBoardMeasures,
    mlsDecodeToken,
    mlsEncodeToken,
    mlsPanelData,
    mlsPlan,
    mlsResultTiles,
    mlsShowsNoSearchNote,
    readMlsPanelData,
    reconcileSimulatedMouselabSearchSummary,
    simulateMouselabSearchRecords,
    type MlsLayout,
    type MlsOpening,
    type MlsOrder,
    type MlsRecord,
    type MouselabSearchSummary
} from "../src/lib/tasks/mouselabSearchLogic"
import {
    MLS_ATTRS,
    MLS_BOARD_IDS,
    MLS_BOARDS,
    MLS_FAVOURABLE,
    MLS_MATERIALS,
    mlsMaterialTexts,
    mlsRoomCount,
    mlsScaledSums,
    type MlsAttr,
    type MlsBoardId
} from "../src/lib/tasks/mouselabSearchMaterials"
import { mlsIndexText, mouselabSearchAnnotations, mouselabSearchPresenter } from "../src/lib/tasks/mouselabSearchPresenter"

const TASK = "mouselab_search"
const RUNTIME_SECTIONS: RuntimeSection[] = ["instructions", "runner", "summary"]
const PRESENTER = "pages.instructorSession.results.presenter"

type Messages = Record<string, unknown>
const read = (locale: string): Messages => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), `messages/${locale}.json`), "utf8").replace(/^﻿/, ""))
const en = read("en")
const de = read("de")
function lookup(messages: Messages, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    if (typeof value !== "string") throw new Error(`missing message ${key}`)
    return value
}
function leaves(value: unknown): string[] {
    if (typeof value === "string") return [value]
    if (value && typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(leaves)
    return []
}
const source = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/^﻿/, "")

// --- building runs -------------------------------------------------------------------

type Cell = [number, MlsAttr]
const ALL_ROOMWISE = (rooms: number): Cell[] => Array.from({ length: rooms }, (_, index) => index + 1).flatMap((room) => MLS_ATTRS.map((attr): Cell => [room, attr]))
const ALL_DETAILWISE = (rooms: number): Cell[] => MLS_ATTRS.flatMap((attr) => Array.from({ length: rooms }, (_, index): Cell => [index + 1, attr]))

function openingsOf(cells: readonly Cell[], start = 1000, method: MlsOpening["method"] = "mouse", openMs = 500): MlsOpening[] {
    return cells.map(([room, attr], index) => ({ room, attr, openAt: start + index * 1000, closeAt: start + index * 1000 + openMs, closeBy: index === cells.length - 1 ? "save" : "next", method }))
}

interface RunOptions {
    layout?: MlsLayout
    order?: MlsOrder
    language?: "de" | "en"
    seed?: number
    boards?: Partial<Record<MlsBoardId, Cell[] | null>>
    method?: MlsOpening["method"]
    repeat?: boolean
    skipped?: boolean
    aborted?: boolean
    deviceSeenBefore?: boolean
    hiddenMs?: number
}

// a run: the practice, the saved decisions in the order's slots (null = not saved), the end record
function run(options: RunOptions = {}): MlsRecord[] {
    const layout = options.layout ?? "rows"
    const order = options.order ?? "SLLS"
    const seed = options.seed ?? 12345
    const plan = mlsPlan(seed)
    const language = options.language ?? "en"
    const records: MlsRecord[] = []
    if (options.skipped !== true) records.push({ kind: "practice", isPractice: true, openings: 2, ms: 9000 })
    if (options.skipped !== true) {
        MLS_SLOT_BOARDS[order].forEach((board, index) => {
            const cells = options.boards && board in options.boards ? options.boards[board] : ALL_ROOMWISE(mlsRoomCount(board))
            if (cells === null || cells === undefined) return
            const onset = 100000 * (index + 1)
            const openings = openingsOf(cells, onset + 800, options.method ?? "mouse")
            records.push({
                kind: "board", slot: index + 1, board, rooms: mlsRoomCount(board), layout, roomOrder: [...plan.roomOrders[board]], attributeOrder: plan.attributeOrder.join(""),
                onset, openings, choice: 1, choiceChanges: 0, savedAt: onset + 800 + cells.length * 1000 + 2000, hiddenMs: index === 0 ? options.hiddenMs ?? 0 : 0
            })
        })
    }
    records.push({
        kind: "end", language, materialVersion: `mouselab-${language}-1`, seed, layout, order, attributeOrder: plan.attributeOrder.join(""),
        repeat: options.repeat === true, deviceSeenBefore: options.deviceSeenBefore === true, skipped: options.skipped === true, aborted: options.aborted === true, abortPhase: options.aborted ? "decision3" : null
    })
    return records
}
const summaryOf = (options: RunOptions = {}) => computeMouselabSearchSummary(run(options)) as unknown as Record<string, unknown>
const presenterOf = (summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData(TASK, summaries, {}, excluded) as InstructorPresenterSnapshot
const split = (all: Array<Record<string, unknown>>) => ({ counted: all.filter((summary) => summary.qualityExclude !== true), excluded: all.filter((summary) => summary.qualityExclude === true) })

// --- material ------------------------------------------------------------------------------

test("the material: the specification's table, no dominance, the two-room boards as exact trade-offs, the five-room boards with two close leaders", () => {
    const table: Record<MlsBoardId, number[][]> = {
        S1: [[420, 15, 14, 3], [470, 25, 19, 4]],
        S2: [[380, 30, 13, 4], [450, 10, 17, 3]],
        L1: [[480, 10, 18, 4], [390, 35, 16, 3], [430, 20, 12, 5], [360, 25, 14, 2], [450, 15, 20, 3]],
        L2: [[420, 30, 19, 4], [490, 5, 16, 3], [370, 20, 12, 3], [460, 15, 14, 5], [350, 35, 13, 4]]
    }
    for (const id of MLS_BOARD_IDS) {
        assert.deepEqual(MLS_BOARDS[id].rooms.map((room) => MLS_ATTRS.map((attr) => room[attr])), table[id], id)
        const rooms = MLS_BOARDS[id].rooms
        const better = (a: number, b: number, attr: MlsAttr) => (MLS_FAVOURABLE[attr] === "lower" ? rooms[a][attr] < rooms[b][attr] : rooms[a][attr] > rooms[b][attr])
        for (let a = 0; a < rooms.length; a++) {
            for (let b = 0; b < rooms.length; b++) {
                if (a !== b) assert.ok(MLS_ATTRS.some((attr) => better(a, b, attr)), `${id}: room ${a + 1} dominated by ${b + 1}`)
            }
        }
    }
    for (const id of ["S1", "S2"] as const) {
        assert.equal(MLS_ATTRS.filter((attr) => MLS_BOARDS[id].rooms[0][attr] !== MLS_BOARDS[id].rooms[1][attr] && (MLS_FAVOURABLE[attr] === "lower" ? MLS_BOARDS[id].rooms[0][attr] < MLS_BOARDS[id].rooms[1][attr] : MLS_BOARDS[id].rooms[0][attr] > MLS_BOARDS[id].rooms[1][attr])).length, 2, id)
        assert.deepEqual(mlsScaledSums(id).map((value) => value.toFixed(2)), ["2.00", "2.00"], id)
    }
    assert.deepEqual(mlsScaledSums("L1").map((value) => value.toFixed(2)), ["2.42", "1.58", "2.02", "1.65", "2.38"])
    assert.deepEqual(mlsScaledSums("L2").map((value) => value.toFixed(2)), ["2.17", "1.57", "1.36", "2.17", "1.64"])
    for (const id of ["L1", "L2"] as const) {
        const sorted = [...mlsScaledSums(id)].sort((a, b) => b - a)
        assert.ok(sorted[0] - sorted[1] <= 0.10 + 1e-9, id)
        assert.ok(sorted[1] - sorted[2] >= 0.30 - 1e-9, id)
    }
    // both material versions show the same numbers (one table)
    assert.equal(MLS_MATERIALS.de.materialVersion, "mouselab-de-1")
    assert.equal(MLS_MATERIALS.en.materialVersion, "mouselab-en-1")
})

test("the spoken values and the practice: no-break spaces before units, the language's decimal mark, the specification's names", () => {
    const deMaterial = MLS_MATERIALS.de
    const enMaterial = MLS_MATERIALS.en
    assert.equal(deMaterial.cellName(deMaterial.roomPlace("B"), deMaterial.details.R.spoken, deMaterial.spokenValue("R", 430)), "Zimmer B, Miete: 430 €")
    assert.equal(enMaterial.cellName(enMaterial.roomPlace("B"), enMaterial.details.R.spoken, enMaterial.spokenValue("R", 430)), "Room B, rent: €430")
    assert.equal(deMaterial.cellName(deMaterial.roomPlace("B"), deMaterial.details.R.spoken, null), "Zimmer B, Miete: verdeckt")
    assert.equal(enMaterial.cellName(enMaterial.roomPlace("B"), enMaterial.details.R.spoken, null), "Room B, rent: covered")
    assert.equal(deMaterial.spokenValue("L", 4), "4 von 5")
    assert.equal(enMaterial.spokenValue("L", 4), "4 of 5")
    assert.equal(deMaterial.cellName(deMaterial.cafePlace("A"), deMaterial.practiceDetails.P.spoken, deMaterial.practiceSpoken("P", 280)), "Café A, Preis: 2,80 €")
    assert.equal(deMaterial.practiceValue("P", 280), "2,80")
    assert.equal(enMaterial.practiceValue("P", 280), "2.80")
    assert.equal(enMaterial.practiceValue("P", 340), "3.40")
    assert.equal(deMaterial.practiceValue("T", 8), "8")
    assert.equal(deMaterial.result.index(0.43), "+0,43")
    assert.equal(deMaterial.result.index(-0.28), "−0,28")
    assert.equal(deMaterial.result.index(0), "0,00")
    assert.equal(enMaterial.result.index(null), "–")
    assert.equal(deMaterial.result.percent(87.5), "88 %")
    assert.equal(enMaterial.result.percent(87.5), "88%")
    assert.equal(deMaterial.result.chosen("C"), "Gewählt: Zimmer C")
    assert.equal(enMaterial.result.chosen("C"), "Chosen: room C")
    assert.equal(deMaterial.runner.decisionHeading(2), "Entscheidung 2 von 4")
    assert.equal(enMaterial.runner.decisionHeading(4), "Decision 4 of 4")
    assert.equal(deMaterial.panel.noData, "Noch keine Daten.")
    assert.equal(enMaterial.panel.room(3), "Room 3")
})

// the instructions and the preview: English in the code, German by the runtime copy
test("no German table changes a text of the German material, and the instructions and the preview translate", () => {
    const texts = mlsMaterialTexts(MLS_MATERIALS.de)
    assert.ok(texts.length > 100, `${texts.length}`)
    for (const letter of ["A", "B", "C", "D", "E", "1–5", "2,80", "3,40"]) assert.ok(texts.includes(letter), letter)
    for (const taskName of [TASK]) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const text of texts) assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
        }
    }
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions")
    assert.equal(applyRuntimeReplacements("Choosing a room", instructions), "Ein Zimmer aussuchen")
    assert.equal(applyRuntimeReplacements("How to respond", instructions), "So antwortest du")
    assert.equal(applyRuntimeReplacements("One practice round, then four decisions", instructions), "Eine Übung, dann vier Entscheidungen")
    assert.match(applyRuntimeReplacements("Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.", instructions), /^Tippe oder klicke auf ein graues Feld/)
    const runner = getRuntimeReplacementTable("de", TASK, "runner")
    assert.equal(applyRuntimeReplacements("Price", runner), "Preis")
    assert.equal(applyRuntimeReplacements("Travel", runner), "Weg")
    assert.equal(applyRuntimeReplacements("2.80", runner), "2,80")
    // the instructions in the code are exactly the keys of the copy
    const view = source("src/lib/tasks/mouselab_search.tsx")
    for (const key of Object.keys(TASK_RUNTIME_COPY_DE[TASK].instructions?.exact ?? {})) {
        if (key === "Choosing a room" || key === "How to respond") continue
        assert.ok(view.includes(key.replace("room's", "room&apos;s")), key)
    }
})

// every shipped string of the task: material, catalogue and library texts, the
// presenter's and the design's messages, the glossary, the runtime copy and the wish
function shippedTexts(): string[] {
    const messageTexts = (messages: Messages) => [
        ...leaves((messages.tasks as Record<string, Record<string, unknown>>).meta[TASK]),
        ...leaves((messages.tasks as Record<string, Record<string, unknown>>).library[TASK]),
        ...Object.entries((((messages.pages as Messages).instructorSession as Messages).results as Messages).presenter as Record<string, unknown>).flatMap(([, group]) =>
            group && typeof group === "object" ? Object.entries(group as Record<string, unknown>).filter(([key]) => key.startsWith("mls") || key.startsWith("mouselab_search")).flatMap(([, value]) => leaves(value)) : []),
        ...leaves((((messages.pages as Messages).instructorSession as Messages).design as Messages)[TASK]),
        lookup(messages, `pages.instructorSession.projector.taskPanel.${TASK}`),
        lookup(messages, `pages.result.classComparison.taskCaptions.${TASK}`),
        ...leaves((((messages.pages as Messages).result as Messages).glossary as Messages).mouselabOpenedShare),
        ...leaves((((messages.pages as Messages).result as Messages).glossary as Messages).mouselabSearchIndex)
    ]
    const runtime = TASK_RUNTIME_COPY_DE[TASK]
    const runtimeTexts = RUNTIME_SECTIONS.flatMap((section) => Object.entries(runtime[section]?.exact ?? {}).flatMap(([key, value]) => [key, value]))
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "multi_attribute_mouselab")!
    const library = taskLibraryInfo[TASK]
    return [
        ...mlsMaterialTexts(MLS_MATERIALS.de), ...mlsMaterialTexts(MLS_MATERIALS.en), ...messageTexts(en), ...messageTexts(de), ...runtimeTexts, wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? "",
        library.studentAction, library.principle, library.projectorOutput, library.lectureHallFit, library.resultHint ?? "", library.teachingNote ?? "", ...(library.discussionQuestions ?? [])
    ]
}

test("no shipped text carries a verification marker, and every number keeps its unit on the same line", () => {
    const texts = shippedTexts()
    assert.ok(texts.length > 250, `${texts.length}`)
    const marker = /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i
    const breakable = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
    for (const text of texts) {
        assert.doesNotMatch(text, marker, text)
        assert.doesNotMatch(text, breakable, text)
    }
    // the only "zu prüfen" in a shipped text is the result hint's ordinary German
    const plain = texts.filter((text) => /zu prüfen/.test(text))
    assert.ok(plain.length > 0 && plain.every((text) => text.includes("vollständig zu prüfen")))
})

test("blindness: the runner, the instructions, the student names and the design texts name neither the search, a strategy nor the number of rooms", () => {
    for (const [language, material] of Object.entries(MLS_MATERIALS)) {
        const r = material.runner
        const runner = [r.start, r.startPractice, r.skipTask, r.practiceHeading, r.practiceQuestion, r.practiceHint, r.practiceNote, r.save, r.transition, r.transitionButton, r.decisionQuestion, r.done, r.end.label, r.end.question].join(" ")
        const forbidden = language === "de" ? /Mouselab|Payne|Suchindex|Strategie|kompensator|Eliminier|Informationssuche|fünf|zwei Zimmer|5 Zimmer|2 Zimmer/i : /Mouselab|Payne|search index|strateg|compensator|eliminat|information search|five|two rooms|5 rooms|2 rooms/i
        assert.doesNotMatch(runner, forbidden, language)
    }
    const instructions = Object.entries(TASK_RUNTIME_COPY_DE[TASK].instructions?.exact ?? {}).flat().join(" ")
    assert.doesNotMatch(instructions, /Mouselab|Payne|Suchindex|search index|Strateg|strateg|zwei Zimmer|fünf Zimmer|two rooms|five rooms/)
    assert.equal(taskDefinitions[TASK].displayName, "Choosing a room")
    assert.equal(lookup(de, `tasks.meta.${TASK}.displayName`), "Ein Zimmer aussuchen")
    assert.equal(lookup(de, `tasks.meta.${TASK}.description`), "Vier Entscheidungen zwischen Zimmern, deren Angaben du einzeln aufdeckst")
    assert.equal(lookup(en, `tasks.meta.${TASK}.description`), "Four choices between rooms whose details you uncover one at a time")
    assert.equal(lookup(de, `tasks.library.${TASK}.principle`), "Zwischen Zimmern wählen, deren Angaben man einzeln aufdeckt.")
    // the session page shows the design before the reveal: neutral
    for (const messages of [en, de]) {
        const design = leaves((((messages.pages as Messages).instructorSession as Messages).design as Messages)[TASK]).join(" ")
        assert.doesNotMatch(design, /Zimmer|room|Zeile|row|Spalte|column|2 – 5|5 – 2/i)
    }
})

// --- the plan ---------------------------------------------------------------------------------

test("the plan: the same seed gives the same plan; over 2,000 seeds every feature order and every room at every place; the slots of both orders", () => {
    assert.deepEqual(mlsPlan(777), mlsPlan(777))
    const orders = new Set<string>()
    const places: Record<"L1" | "L2", Set<string>> = { L1: new Set(), L2: new Set() }
    const random = seededRandom(5)
    for (let index = 0; index < 2000; index++) {
        const plan = mlsPlan(1 + Math.floor(random() * 2147483646))
        orders.add(plan.attributeOrder.join(""))
        assert.deepEqual([...plan.attributeOrder].sort(), [...MLS_ATTRS].sort())
        for (const id of MLS_BOARD_IDS) assert.deepEqual([...plan.roomOrders[id]].sort(), Array.from({ length: mlsRoomCount(id) }, (_, room) => room + 1))
        for (const id of ["L1", "L2"] as const) plan.roomOrders[id].forEach((room, place) => places[id].add(`${room}@${place}`))
    }
    assert.equal(orders.size, 24)
    assert.equal(places.L1.size, 25)
    assert.equal(places.L2.size, 25)
    assert.deepEqual(MLS_SLOT_BOARDS.SLLS, ["S1", "L1", "L2", "S2"])
    assert.deepEqual(MLS_SLOT_BOARDS.LSSL, ["L1", "S1", "S2", "L2"])
    // the server's levels, else a draw
    assert.deepEqual(mlsAssignmentFrom({ layout: "cols", order: "LSSL" }), { layout: "cols", order: "LSSL" })
    const drawn = mlsAssignmentFrom({ layout: "diagonal" }, () => 0.9)
    assert.deepEqual(drawn, { layout: "cols", order: "LSSL" })
})

test("the assignment design: layout and order as counterbalance factors (order within layout), no condition", () => {
    const design = getAssignmentDesign(taskDefinitions[TASK], {})!
    assert.ok(design)
    assert.equal("condition" in design && design.condition !== undefined, false)
    assert.deepEqual(design.counterbalance?.map((factor) => [factor.key, [...factor.levels], factor.within ?? null]), [["layout", ["rows", "cols"], null], ["order", ["SLLS", "LSSL"], "layout"]])
})

// --- measures ---------------------------------------------------------------------------------

test("the measures on hand-made searches: room-wise +1, feature-wise −1, the random-order values, rent and travel only, one feature then two rooms", () => {
    const roomWise = mlsBoardMeasures(2, ALL_ROOMWISE(2).map(([room, attr]) => ({ room, attr })))
    assert.equal(roomWise.roomSteps, 6)
    assert.equal(roomWise.detailSteps, 0)
    assert.equal(roomWise.type, "e")
    const roomRun = summaryOf()
    assert.equal(roomRun.siSmall, 1)
    assert.equal(roomRun.depthSmall, 100)
    assert.equal(roomRun.depthLarge, 100)
    assert.equal(roomRun.depthDiff, 0)
    assert.equal(roomRun.chanceSiSmall, 0.5)
    assert.equal(roomRun.chanceSiLarge, -0.14)
    assert.equal(roomRun.headlineValid, true)
    assert.equal(roomRun.qualityExclude, false)
    const featureRun = summaryOf({ boards: { S1: ALL_DETAILWISE(2), S2: ALL_DETAILWISE(2), L1: ALL_DETAILWISE(5), L2: ALL_DETAILWISE(5) } })
    assert.equal(featureRun.siSmall, -1)
    assert.equal(featureRun.siLarge, -1)
    assert.equal(featureRun.chanceSiSmall, 0.5)
    assert.equal(featureRun.chanceSiLarge, -0.14)
    // rent and travel of all five rooms (all rents, then all travels) on both five-room boards
    const rentTravel: Cell[] = [1, 2, 3, 4, 5].map((room): Cell => [room, "R"]).concat([1, 2, 3, 4, 5].map((room): Cell => [room, "T"]))
    const screening = summaryOf({ boards: { L1: rentTravel, L2: rentTravel } })
    assert.equal(screening.siLarge, -1)
    assert.equal(screening.chanceSiLarge, -0.6)
    assert.equal(screening.sdRoomsLarge, 0)
    assert.equal(screening.fullRoomsLarge, 0)
    assert.equal(screening.depthLarge, 50)
    assert.equal(screening.depthDiff, -50)
    // one feature for all rooms, then two rooms completely
    const twoRooms: Cell[] = [1, 2, 3, 4, 5].map((room): Cell => [room, "R"]).concat((["T", "S", "L"] as const).map((attr): Cell => [1, attr]), (["T", "S", "L"] as const).map((attr): Cell => [2, attr]))
    const eliminating = summaryOf({ boards: { L1: twoRooms, L2: twoRooms } })
    assert.equal(eliminating.sdRoomsLarge, 36.7)
    assert.equal(eliminating.fullRoomsLarge, 40)
    // fewer than 3 room or feature steps: no index and no random-order value
    const short = summaryOf({ boards: { S1: [[1, "R"], [1, "T"]], S2: [[2, "S"]] } })
    assert.equal(short.siSmall, null)
    assert.equal(short.chanceSiSmall, null)
    assert.equal(short.headlineValid, true)
    // a re-opening and a step that changes both count for neither
    const steps = mlsBoardMeasures(2, [{ room: 1, attr: "R" }, { room: 1, attr: "R" }, { room: 2, attr: "T" }, { room: 2, attr: "S" }])
    assert.deepEqual([steps.roomSteps, steps.detailSteps, steps.opens, steps.opened], [1, 0, 4, 3])
    // the share of re-openings, the search extents
    const reopened = summaryOf({ boards: { S1: [[1, "R"], [1, "T"], [1, "R"], [2, "R"]] } })
    assert.equal(reopened.reopenShare, roundTo((100 * 1) / (4 + 8 + 20 + 20), 1))
    assert.equal(reopened.searchTypes, "S1:r|S2:e|L1:e|L2:e")
    const missing = summaryOf({ boards: { L2: [[1, "R"]] } })
    assert.equal(missing.searchTypes, "S1:e|S2:e|L1:e|L2:m")
})
function roundTo(value: number, digits: number): number {
    const factor = 10 ** digits
    return (Math.sign(value) * Math.round(Math.abs(value) * factor)) / factor
}

test("validity: a choice without an opened field leaves the main value but not the quality rule; skipped, ended and repeated runs; the practice and the trial count", () => {
    const noSearch = summaryOf({ boards: { S2: [] } })
    assert.equal(noSearch.noSearchBoards, 1)
    assert.equal(noSearch.headlineValid, false)
    assert.equal(noSearch.qualityExclude, false)
    assert.equal(noSearch.searchTypes, "S1:e|S2:n|L1:e|L2:e")
    assert.equal(mlsHeadlineValue(noSearch), null)
    const skipped = summaryOf({ skipped: true })
    assert.deepEqual([skipped.skipped, skipped.qualityExclude, skipped.boardsDone, skipped.complete, skipped.hiddenMs, skipped.practiceOpenings], [true, true, 0, false, null, null])
    const aborted = summaryOf({ aborted: true, boards: { L2: null, S2: null } })
    assert.deepEqual([aborted.aborted, aborted.abortPhase, aborted.complete, aborted.qualityExclude, aborted.headlineValid, aborted.depthDiff, aborted.depthLarge], [true, "decision3", false, true, false, null, null])
    assert.equal(aborted.depthSmall, null)
    const repeat = summaryOf({ repeat: true })
    assert.deepEqual([repeat.repeat, repeat.qualityExclude, repeat.headlineValid], [true, true, false])
    const records = run()
    assert.equal(records.filter((record) => record.kind === "practice").every((record) => (record as { isPractice: boolean }).isPractice === true), true)
    assert.equal(countCompletedTrials(records), 4)
    assert.equal(summaryOf().practiceOpenings, 2)
    // the input method: 80 % of the openings, else mixed
    assert.equal(summaryOf({ method: "touch" }).inputMethod, "touch")
    const mixed = run()
    for (const record of mixed) if (record.kind === "board" && (record.board === "L1" || record.board === "L2")) record.openings.forEach((opening) => (opening.method = "key"))
    assert.equal(computeMouselabSearchSummary(mixed).inputMethod, "mixed")
    // the hidden time per run, descriptive only
    const hidden = summaryOf({ hiddenMs: 3012 })
    assert.equal(hidden.hiddenMs, 3012)
    assert.equal(hidden.headlineValid, true)
})

test("tokens: three characters per opening decode back; 121 openings give 360 characters and '+'; the worst case keeps the server's limits", () => {
    const openings = openingsOf([[3, "R"], [5, "L"], [1, "T"]], 1000, "mouse", 0)
    openings[0].closeAt = openings[0].openAt + 1234
    openings[1].closeAt = openings[1].openAt + 99999
    const token = mlsEncodeToken(openings)
    assert.equal(token, "3Rc5Lz1T0")
    assert.deepEqual(mlsDecodeToken(token), { openings: [{ room: 3, attr: "R", step: 12 }, { room: 5, attr: "L", step: 35 }, { room: 1, attr: "T", step: 0 }], truncated: false })
    assert.equal(mlsDecodeToken("3R"), null)
    assert.equal(mlsDecodeToken("9Rc"), null)
    const many: Cell[] = Array.from({ length: 121 }, (_, index): Cell => [1 + (index % 5), MLS_ATTRS[index % 4]])
    const long = mlsEncodeToken(openingsOf(many, 0, "mouse", 5000))
    assert.equal(long.length, 361)
    assert.ok(long.endsWith("+"))
    assert.equal(mlsDecodeToken(long)?.truncated, true)
    assert.equal(mlsDecodeToken(long)?.openings.length, MLS_STRUCTURE.TOKEN_CAP)
    // the worst case: every token full, every list full
    const worst = summaryOf({ boards: { S1: many.map(([room, attr]): Cell => [1 + (room % 2), attr]), S2: many.map(([room, attr]): Cell => [1 + (room % 2), attr]), L1: many, L2: many }, language: "de", seed: 2147483647 })
    const keys = Object.keys(worst)
    assert.equal(keys.length, 46)
    assert.deepEqual(keys, [...MLS_SUMMARY_KEYS])
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    assert.equal((worst.seqL1 as string).length, 361)
    assert.equal(worst.suspectCount, 0)
    assert.equal(worst.timeoutRate, 0)
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD12", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: MOUSELAB_SEARCH_TASK_VERSION, summary: worst,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 4, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-11-06T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") < 16 * 1024)
    assert.equal(Object.keys(computeMouselabSearchSummary([])).length, 46)
})

// --- the class view ---------------------------------------------------------------------------

// a class: both layouts and orders, searches of different depth, a short search
// without an index, a choice without an opening, a skipped run, an early end, a
// repeat (excluded) and a German run
function classOf(): { counted: Array<Record<string, unknown>>; excluded: Array<Record<string, unknown>> } {
    const rentTravel: Cell[] = [1, 2, 3, 4, 5].map((room): Cell => [room, "R"]).concat([1, 2, 3, 4, 5].map((room): Cell => [room, "T"]))
    const half: Cell[] = ALL_ROOMWISE(5).slice(0, 10)
    const all = [
        summaryOf({ layout: "rows", order: "SLLS" }),
        summaryOf({ layout: "rows", order: "LSSL", boards: { L1: half, L2: half } }),
        summaryOf({ layout: "cols", order: "SLLS", boards: { S1: ALL_DETAILWISE(2), S2: ALL_DETAILWISE(2), L1: rentTravel, L2: rentTravel } }),
        summaryOf({ layout: "cols", order: "LSSL", language: "de", boards: { L1: rentTravel, L2: half } }),
        summaryOf({ layout: "rows", order: "SLLS", boards: { S1: [[1, "R"], [1, "T"]], S2: [[2, "S"]] } }),
        summaryOf({ layout: "cols", order: "SLLS", boards: { S2: [] } }),
        summaryOf({ skipped: true }),
        summaryOf({ aborted: true, boards: { L2: null, S2: null } }),
        summaryOf({ repeat: true })
    ]
    return split(all)
}

test("the class view: the headline is the mean of the personal differences, the paired panel equals it, the figure, the cards, the lines and the reasons", () => {
    const { counted, excluded } = classOf()
    const presenter = presenterOf(counted, excluded)
    const values = counted.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.deepEqual(values, [0, -50, -50, -50, 81.25])
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 5)
    assert.equal(hero.mean, values.reduce((sum, value) => sum + value, 0) / values.length)
    assert.equal(presenter.hero.value.signed, true)
    assert.equal(presenter.hero.value.unitLabelKey, `${PRESENTER}.units.points`)
    const paired = buildPairedContrast(TASK, counted)!
    assert.equal(paired.pairs.length, 5)
    assert.equal(paired.stats!.meanDiff, hero.mean)
    assert.equal(paired.labelAKey, `${PRESENTER}.labels.mlsCatSmall`)
    assert.equal(paired.labelBKey, `${PRESENTER}.labels.mlsCatLarge`)
    const plot = presenter.plot!
    assert.deepEqual(plot.series.map((series) => series.id), ["small", "large"])
    assert.deepEqual(plot.series.map((series) => series.metric!.count), [5, 5])
    assert.equal(plot.individuals?.length, 5)
    assert.equal(plot.domain, "percent")
    assert.equal(plot.titleKey, `${PRESENTER}.labels.mlsPlotTitle`)
    assert.deepEqual(presenter.cards.map((card) => card.id), ["openedSmall", "openedLarge", "fullSmall", "fullLarge", "reopen"])
    assert.equal(presenter.cards.find((card) => card.id === "openedLarge")!.metric!.mean, (20 + 10 + 10 + 10 + 20) / 5)
    // the lines: persons per layout, the random-order values of the companion's persons
    const lines = Object.fromEntries((presenter.annotations ?? []).map((line) => [line.id, line]))
    assert.deepEqual(lines.mlsLayouts.params, { rows: 3, cols: 2 })
    assert.equal(lines.mlsShape.key, `${PRESENTER}.annotations.mouselab_search_shape`)
    const direction = counted.filter((summary) => mlsHeadlineValue(summary) !== null && typeof summary.siSmall === "number" && typeof summary.siLarge === "number")
    assert.equal(direction.length, 4)
    const c5 = direction.reduce((sum, summary) => sum + (summary.chanceSiLarge as number), 0) / direction.length
    assert.equal(lines.mlsShape.params?.c5, mlsIndexText(c5, "en"))
    // v0.22.0 (Batch 7, B2): no German copies of the values any more; the page localises them
    assert.equal(lines.mlsShape.params?.c2De, undefined)
    assert.equal(lines.mlsShape.params?.c5De, undefined)
    assert.equal(localisePresenterParam(lines.mlsShape.params?.c5 as string, "de"), mlsIndexText(c5, "de"))
    assert.deepEqual(mouselabSearchAnnotations(0, []), [])
    // the reasons of the main-result line
    assert.equal(presenter.mainResult?.valid, 5)
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 1, skipped: 1, aborted: 1, noSearch: 1 })
})

test("the companion, the side table and the further figures: the persons with both indices, the dotted random-order line, the decisions by extent", () => {
    const { counted, excluded } = classOf()
    const presenter = presenterOf(counted, excluded)
    const companion = presenter.supplementary?.find((item) => item.id === "direction")!
    assert.equal(companion.plot.overlay, true)
    assert.deepEqual(companion.plot.groups?.map((group) => [group.id, group.lineStyle, group.marker?.shape, group.marker?.fill ?? "filled"]), [["rows", "solid", "circle", "filled"], ["cols", "dashed", "square", "open"], ["chance", "dotted", "triangle", "filled"]])
    const counts = Object.fromEntries(companion.plot.series.map((series) => [series.id, series.metric?.count ?? 0]))
    assert.deepEqual(counts, { rowsSmall: 2, rowsLarge: 2, colsSmall: 2, colsLarge: 2, chanceSmall: 4, chanceLarge: 4 })
    const chanceLarge = companion.plot.series.find((series) => series.id === "chanceLarge")!.metric!.mean
    const direction = counted.filter((summary) => mlsHeadlineValue(summary) !== null && typeof summary.siSmall === "number" && typeof summary.siLarge === "number")
    assert.ok(Math.abs(chanceLarge - direction.reduce((sum, summary) => sum + (summary.chanceSiLarge as number), 0) / direction.length) < 1e-9)
    assert.equal(presenter.projectorCompanionId, "direction")
    // the side table counts every counted run's decisions, the choice without an opening included
    const table = presenter.levelCounts!
    assert.deepEqual(table.rows.map((row) => row.id), ["e", "r", "m", "n"])
    assert.deepEqual(table.rows.map((row) => row.totals), [[9, 6], [0, 3], [2, 3], [1, 0]])
    // the dashboard's three further figures in one disclosure
    for (const id of ["first", "time", "spread"]) assert.equal(presenter.supplementary?.find((item) => item.id === id)?.disclosure?.id, "more", id)
    const definition = getPresenterDefinition(TASK)!
    assert.equal(definition, mouselabSearchPresenter)
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const item of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(item.plot), [], item.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
})

test("the methods block: languages, layouts, orders, completeness, choices without an opening, indices, repeats, input, times; the mixed-language warning", () => {
    const { counted, excluded } = classOf()
    const presenter = presenterOf(counted, excluded)
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.equal(rows.runsDe, 1)
    assert.equal(rows.runsEn, 7)
    assert.deepEqual([rows.layoutRows, rows.layoutCols, rows.orderSLLS, rows.orderLSSL], [3, 2, 3, 2])
    assert.deepEqual([rows.complete, rows.skipped, rows.aborted, rows.noSearchBoards, rows.noSearchPersons], [6, 1, 1, 1, 1])
    assert.deepEqual([rows.noSiSmall, rows.noSiLarge, rows.directionOut, rows.truncated, rows.repeats, rows.deviceSeen], [1, 0, 1, 0, 1, 0])
    assert.equal(rows.inputMouse, 5)
    assert.ok(typeof rows.firstTopLeft === "number" && rows.firstTopLeft >= 0 && rows.firstTopLeft <= 100)
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.equal(presenterOf([summaryOf()]).methods?.warnings.length, 0)
})

test("empty and small groups: nobody in the main value (the side table stays), only excluded runs, one person, two to nine persons", () => {
    const nobody = presenterOf([summaryOf({ boards: { S2: [] } })])
    assert.equal(nobody.emptyKey, `${PRESENTER}.emptyStates.mouselab_search`)
    assert.ok(nobody.methods)
    assert.ok(nobody.levelCounts)
    const onlyExcluded = presenterOf([], [summaryOf({ repeat: true }), summaryOf({ skipped: true })])
    assert.equal(onlyExcluded.emptyKey, `${PRESENTER}.emptyStates.mouselab_search_allExcluded`)
    const single = presenterOf([summaryOf()])
    assert.equal(single.singleObservation, true)
    const small = presenterOf([summaryOf(), summaryOf({ seed: 99 })])
    assert.equal(small.smallGroup, true)
    assert.equal(small.smallGroupKey, `${PRESENTER}.smallGroupNotes.mouselab_search`)
    assert.equal(presenterOf(Array.from({ length: 10 }, (_, index) => summaryOf({ seed: index + 1 }))).smallGroup, undefined)
    // nobody with both indices: the companion keeps its empty text
    const companion = presenterOf([summaryOf({ boards: { S1: [[1, "R"], [1, "T"]], S2: [[2, "S"]] } })]).supplementary?.find((item) => item.id === "direction")
    assert.ok(companion)
    assert.equal(companion.emptyKey, `${PRESENTER}.emptyStates.mouselab_search_direction`)
})

test("the paired panel and the headline agree exactly at rounding boundaries of the shares (1 of 16, 3 of 40)", () => {
    const boundary = [
        summaryOf({ boards: { S1: [[1, "R"]], S2: ALL_ROOMWISE(2).slice(0, 0).concat([[2, "R"]]), L1: [[1, "R"], [2, "R"], [3, "R"]], L2: [[1, "R"]] } }),
        summaryOf({ seed: 5, boards: { S1: ALL_ROOMWISE(2).slice(0, 5), S2: ALL_ROOMWISE(2).slice(0, 3), L1: ALL_ROOMWISE(5).slice(0, 7), L2: ALL_ROOMWISE(5).slice(0, 13) } }),
        summaryOf({ seed: 6, boards: { S1: ALL_ROOMWISE(2).slice(0, 7), S2: ALL_ROOMWISE(2), L1: ALL_ROOMWISE(5).slice(0, 1), L2: ALL_ROOMWISE(5).slice(0, 2) } })
    ]
    const presenter = presenterOf(boundary)
    const paired = buildPairedContrast(TASK, boundary)!
    assert.equal(paired.stats!.meanDiff, presenter.hero.metric!.mean)
    assert.equal(mlsHeadlineValue(boundary[0]), (100 * 4) / 40 - (100 * 2) / 16)
    // the summary keeps the exact values, so the CSV's depthDiff is the headline's value
    for (const summary of boundary) assert.equal(mlsHeadlineValue(summary), summary.depthDiff)
    assert.deepEqual([boundary[0].depthSmall, boundary[0].depthLarge, boundary[0].depthDiff], [12.5, 10, -2.5])
})

test("the own result: exact shares in the summary, whole-number tiles that add up (difference = large tile - small tile)", () => {
    // 13 of 16 and 27 of 40: 81.25 %, 67.5 %, exact difference -13.75
    const first = summaryOf({ boards: { S1: ALL_ROOMWISE(2), S2: ALL_ROOMWISE(2).slice(0, 5), L1: ALL_ROOMWISE(5), L2: ALL_ROOMWISE(5).slice(0, 7) } })
    assert.deepEqual([first.depthSmall, first.depthLarge, first.depthDiff], [81.25, 67.5, -13.75])
    assert.equal(mlsHeadlineValue(first), -13.75)
    assert.deepEqual(mlsResultTiles(first), { small: 81, large: 68, difference: -13 })
    // 9 of 16 and 17 of 40: 56.25 %, 42.5 %
    const second = summaryOf({ boards: { S1: ALL_ROOMWISE(2), S2: ALL_ROOMWISE(2).slice(0, 1), L1: ALL_ROOMWISE(5).slice(0, 10), L2: ALL_ROOMWISE(5).slice(0, 7) } })
    assert.deepEqual([second.depthSmall, second.depthLarge, second.depthDiff], [56.25, 42.5, -13.75])
    assert.deepEqual(mlsResultTiles(second), { small: 56, large: 43, difference: -13 })
    // 1 of 16 and 1 of 40
    const third = summaryOf({ boards: { S1: [[1, "R"]], S2: [], L1: [[1, "R"]], L2: [] } })
    assert.deepEqual(mlsResultTiles(third), { small: 6, large: 3, difference: -3 })
    // ended early: no difference tile, the shares that exist stay
    const aborted = summaryOf({ aborted: true, boards: { L2: null, S2: null } })
    assert.equal(mlsResultTiles(aborted).difference, null)
    assert.equal(mlsResultTiles({}).small, null)
})

test("the no-search note names the search-extent table only for runs that are counted", () => {
    const counted = summaryOf({ boards: { S1: [] } })
    assert.equal(counted.qualityExclude, false)
    assert.equal(mlsShowsNoSearchNote(counted), true)
    assert.equal(mlsShowsNoSearchNote(summaryOf()), false)
    const aborted = summaryOf({ aborted: true, boards: { S1: [], L2: null } })
    assert.ok((aborted.noSearchBoards as number) > 0)
    assert.equal(mlsShowsNoSearchNote(aborted), false)
    const repeat = summaryOf({ repeat: true, boards: { S1: [] } })
    assert.ok((repeat.noSearchBoards as number) > 0)
    assert.equal(mlsShowsNoSearchNote(repeat), false)
    assert.equal(mlsShowsNoSearchNote(summaryOf({ skipped: true })), false)
})

test("the panel's data: the counted persons of the main value only, fields opened at least once and the choices of both five-room boards, small", () => {
    const { counted, excluded } = classOf()
    const data = mlsPanelData({ counted, excluded })
    assert.equal(data.n, 5)
    assert.deepEqual(data.languages, { de: 1, en: 4 })
    assert.deepEqual(data.boards.L1.chosen, [5, 0, 0, 0, 0])
    // rent of room 1 on L1: every person
    assert.equal(data.boards.L1.opened[0][0], 5)
    // light of room 5 on L1: the full searches only (the first and the short-search person)
    assert.equal(data.boards.L1.opened[4][3], 2)
    assert.deepEqual(readMlsPanelData(JSON.parse(JSON.stringify(data))), data)
    assert.equal(readMlsPanelData({ n: 1 }), null)
    const presenter = presenterOf(counted, excluded)
    assert.deepEqual(presenter.panelData, data)
    assert.ok(JSON.stringify(presenter.panelData).length <= 65536)
})

test("the messages exist in both languages, in the specification's wording; the shape line formats its values per language", () => {
    const keys = [
        `${PRESENTER}.axes.mlsOpenedShare`, `${PRESENTER}.axes.mlsSearchIndex`, `${PRESENTER}.axes.mlsFirstShare`, `${PRESENTER}.axes.mlsRoomSpread`, `${PRESENTER}.units.mlsSeconds`,
        `${PRESENTER}.emptyStates.mouselab_search`, `${PRESENTER}.emptyStates.mouselab_search_allExcluded`, `${PRESENTER}.emptyStates.mouselab_search_direction`, `${PRESENTER}.emptyStates.mouselab_search_first`,
        `${PRESENTER}.smallGroupNotes.mouselab_search`, `${PRESENTER}.levelCountsDescriptions.mouselab_search`, `${PRESENTER}.methodsDescriptions.mouselab_search`,
        `${PRESENTER}.methodsWarnings.mouselab_search_mixedLanguages`, `${PRESENTER}.annotations.mouselab_search_layouts`, `${PRESENTER}.annotations.mouselab_search_shape`,
        ...["direction", "first", "time", "spread"].map((id) => `${PRESENTER}.supplementaryDescriptions.mouselab_search_${id}`),
        "pages.instructorSession.projector.taskPanel.mouselab_search", "pages.result.classComparison.taskCaptions.mouselab_search",
        "pages.result.glossary.mouselabOpenedShare.term", "pages.result.glossary.mouselabOpenedShare.text", "pages.result.glossary.mouselabSearchIndex.term", "pages.result.glossary.mouselabSearchIndex.text",
        ...["factors.layout", "factors.order", "factorNames.layout", "factorNames.order", "levels.rows.name", "levels.cols.name", "levels.SLLS.name", "levels.LSSL.name"].map((key) => `pages.instructorSession.design.mouselab_search.${key}`)
    ]
    // every label key of the presenter
    const presenterSource = source("src/lib/tasks/mouselabSearchPresenter.ts")
    for (const match of presenterSource.matchAll(/LABEL_PREFIX\}\.(mls[A-Za-z0-9]+)/g)) keys.push(`${PRESENTER}.labels.${match[1]}`)
    for (const key of keys) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    assert.equal(lookup(de, `${PRESENTER}.smallGroupNotes.mouselab_search`), "Kleine Gruppe – der Unterschied kann deutlich schwanken.")
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.mouselab_search_direction`), "Noch niemand hat bei beiden Brettgrößen genug Schritte für den Suchindex.")
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.mouselab_search"), "Suchkarte der Klasse")
    assert.equal(lookup(en, "pages.instructorSession.projector.taskPanel.mouselab_search"), "Class search map")
    assert.equal(lookup(de, `tasks.meta.${TASK}.distribution.label`), "Anteil geöffneter Felder: 5 Zimmer minus 2 Zimmer (Prozentpunkte)")
    const say = (messages: Messages, locale: string) => createTranslator({ locale, messages: messages as never }) as unknown as (key: string, values: Record<string, string | number>) => string
    const params = { c2: mlsIndexText(0.4986, "en"), c5: mlsIndexText(-0.1449, "en") }
    // the page localises the values (AnnotationLines -> localisePresenterParam)
    const paramsDe = { c2: localisePresenterParam(params.c2, "de"), c5: localisePresenterParam(params.c5, "de") }
    assert.match(say(de, "de")(`${PRESENTER}.annotations.mouselab_search_shape`, paramsDe), /im Mittel bei \+0,50 \(2 Zimmer\) und −0,14 \(5 Zimmer\)\.$/)
    assert.match(say(en, "en")(`${PRESENTER}.annotations.mouselab_search_shape`, params), /would be \+0\.50 \(2 rooms\) and −0\.14 \(5 rooms\) on average\.$/)
    assert.equal(say(en, "en")(`${PRESENTER}.annotations.mouselab_search_layouts`, { rows: 4, cols: 3 }), "Persons in the main value: rooms as rows 4 · rooms as columns 3")
    assert.equal(mlsIndexText(0, "de"), "0,00")
    assert.equal(mlsIndexText(-0.004, "en"), "0.00")
})

// --- simulation -------------------------------------------------------------------------------

test("the simulation: 20,000 persons meet the specification's targets (shares, difference, spread, the layouts' search index)", () => {
    const random = seededRandom(20261106)
    const layouts: MlsLayout[] = ["rows", "cols"]
    const orders: MlsOrder[] = ["SLLS", "LSSL"]
    const people = Array.from({ length: 20000 }, (_, index) => computeMouselabSearchSummary(simulateMouselabSearchRecords(random, { layout: layouts[index % 2], order: orders[Math.floor(index / 2) % 2], language: "en" })))
    const mean = (list: MouselabSearchSummary[], read: (summary: MouselabSearchSummary) => number | null) => {
        const values = list.map(read).filter((value): value is number => value !== null)
        return values.reduce((sum, value) => sum + value, 0) / values.length
    }
    const depthSmall = mean(people, (summary) => summary.depthSmall)
    const depthLarge = mean(people, (summary) => summary.depthLarge)
    assert.ok(depthSmall >= 85 && depthSmall <= 95, `depthSmall ${depthSmall}`)
    assert.ok(depthLarge >= 60 && depthLarge <= 78, `depthLarge ${depthLarge}`)
    assert.ok(mean(people, (summary) => summary.depthDiff) < -10)
    assert.ok(mean(people, (summary) => summary.sdRoomsLarge) > mean(people, (summary) => summary.sdRoomsSmall))
    const byLayout = (layout: MlsLayout) => people.filter((summary) => summary.layout === layout)
    for (const key of ["siSmall", "siLarge"] as const) {
        const rows = mean(byLayout("rows"), (summary) => summary[key])
        const cols = mean(byLayout("cols"), (summary) => summary[key])
        assert.ok(rows - cols >= 0.15, `${key}: rows ${rows.toFixed(3)} cols ${cols.toFixed(3)}`)
    }
    assert.ok(people.every((summary) => Object.keys(summary).length === 46 && summary.suspectCount === 0 && summary.repeat === false))
    // the rates of the assumptions: choices without an opening, hidden pages
    const decisions = people.reduce((sum, summary) => sum + summary.boardsDone, 0)
    const noOpening = people.reduce((sum, summary) => sum + summary.noSearchBoards, 0) / decisions
    assert.ok(Math.abs(noOpening - 0.01) < 0.003, `${noOpening}`)
})

test("the rehearsal reconciler: the variant's layout and order first, the seed's language, a skipped seed stays skipped; 'Simulate class' builds a consistent class", () => {
    const random = seededRandom(7)
    const variant = reconcileSimulatedMouselabSearchSummary({ layout: "cols", order: "LSSL", depthDiff: 12345 }, { layout: "rows", order: "SLLS", language: "de" }, random)
    assert.equal(variant.layout, "cols")
    assert.equal(variant.order, "LSSL")
    assert.equal(variant.language, "de")
    assert.equal(variant.materialVersion, "mouselab-de-1")
    assert.notEqual(variant.depthDiff, 12345)
    const fallback = reconcileSimulatedMouselabSearchSummary({}, { layout: "rows", order: "SLLS", language: "en" }, random)
    assert.deepEqual([fallback.layout, fallback.order, fallback.language], ["rows", "SLLS", "en"])
    assert.equal(reconcileSimulatedMouselabSearchSummary({}, { skipped: true, language: "en" }, random).skipped, true)
    const seedSummary = summaryOf({ language: "de" })
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "MLS049", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: MOUSELAB_SEARCH_TASK_VERSION, summary: seedSummary,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 4, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-11-06T10:00:00.000Z"
    }
    const rng = seededRandom(99)
    const assignmentOf = (index: number) => ({ layout: index % 2 === 0 ? "rows" : "cols", order: Math.floor(index / 2) % 2 === 0 ? "SLLS" : "LSSL" })
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { rng, clientId: `sim-${index}`, summaryId: `sim-${index}`, assignment: assignmentOf(index) }))
    const summaries = events.map((event) => event.summary as Record<string, unknown>)
    for (const [index, summary] of summaries.entries()) {
        assert.equal(summary.language, "de")
        assert.equal(summary.layout, assignmentOf(index).layout)
        assert.equal(summary.order, assignmentOf(index).order)
        assert.equal(Object.keys(summary).length, 46)
    }
    assert.equal(new Set(summaries.map((summary) => `${summary.layout}/${summary.order}`)).size, 4)
    const { counted, excluded } = split(summaries)
    const presenter = presenterOf(counted, excluded)
    const values = summaries.map((summary) => taskDefinitions[TASK].distribution.getValue(summary)).filter((value): value is number => value !== null)
    assert.equal(presenter.hero.metric!.count, values.length)
    assert.ok(Math.abs(presenter.hero.metric!.mean - values.reduce((sum, value) => sum + value, 0) / values.length) < 1e-9)
})

// --- registration -----------------------------------------------------------------------------

test("the registration: Experimental, held until the reveal, closed by it, an observed value in the rankings, no settings, the room of the stage", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.distribution.betterDirection, "higher")
    assert.equal(definition.distribution.benchmark, undefined)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.validateConfig({ anything: 1 }), {})
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.deepEqual(definition.minStage, { width: 320, height: 490, chrome: { width: 16, height: 40 } })
    assert.deepEqual(MLS_STAGE, { width: 320, height: 490, chrome: { width: 16, height: 40 } })
    assert.equal(definition.instructorName, "Multi-attribute decisions with information search (Mouselab)")
    assert.equal(definition.mobileTouchHint, "Tap a grey field to uncover it, then choose a room and tap Save choice. Hold the phone upright.")
    assert.equal(lookup(de, `tasks.meta.${TASK}.mobileTouchHint`), "Tippe auf ein graues Feld, um es aufzudecken, wähle dann ein Zimmer und tippe auf „Wahl speichern“. Halte das Handy hochkant.")
    assert.equal(lookup(de, `tasks.meta.${TASK}.instructorName`), "Multiattributive Entscheidungen mit Informationssuche (Mouselab)")
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "judgement_decision")
    assert.equal(library.teachingLevel, "Intermediate")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.discussionQuestions?.length, 3)
    // the duration: 138.1 s, no time limits; the model's numbers are the task's timing
    assert.equal(estimateTaskDurationMs(TASK), 138100)
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), 138100)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 2, max: 4, slowMax: 6, note: "introExtra" })
    const model = source("src/lib/tasks/taskDuration.ts")
    const start = model.indexOf("mouselab_search: (_config, respond) => {")
    const block = model.slice(start, model.indexOf("return respond(START_MS)", start))
    assert.ok(start > 0 && block.length > 0)
    assert.match(block, new RegExp(`const BLANK_MS = ${MLS_TIMING.BLANK_MS}\\b`))
    assert.match(block, new RegExp(`const DONE_MS = ${MLS_TIMING.DONE_MS}\\b`))
    assert.match(block, new RegExp(`const SMALL_DECISIONS = ${MLS_STRUCTURE.DECISIONS / 2}\\b`))
    assert.match(block, new RegExp(`const BLANKS = ${MLS_STRUCTURE.DECISIONS - 1}\\b`))
    // the wish is built in place, with its release and the specification's description
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "multi_attribute_mouselab")!
    assert.equal(wish.status, "built")
    assert.equal(wish.builtIn, "v0.20.5")
    assert.equal(wish.taskName, TASK)
    assert.equal(wish.title.en, "Multi-attribute decisions with information search (MouseLab)")
    // v0.29: the wish and what was built are two fields
    assert.equal(wish.description.en, "Options with several attributes hidden behind fields that are opened one at a time.")
    assert.match(wish.buildNote!.en, /^Built as four choices/)
    assert.match(wish.buildNote!.de, /\(Suchindex nach Payne neben seinem Wert für zufällige Reihenfolge\)\.$/)
    // the result hint stays out under a skipped run only (Lane G piece A), the panel's label
    const view = source("src/lib/tasks/mouselab_search.tsx")
    const node = view.slice(view.indexOf("export const mouselabSearchTask: TaskNode<"))
    assert.deepEqual(node.split(/\r?\n/).filter((line) => line.includes("resultHintFor")), ["    resultHintFor: (summary) => summary.skipped !== true,"])
    assert.match(node, /ProjectorPanel: \{ label: "Class search map", labelKey: "pages\.instructorSession\.projector\.taskPanel\.mouselab_search", Component: PanelComp, dashboard: true \}/)
    // the runner's data hooks of the browser check
    for (const hook of ["data-mls-phase", "data-mls-slot", "data-mls-board", "data-mls-layout", "data-mls-cell", "data-mls-open", "data-mls-row", "data-mls-col", "data-mls-heading", "data-mls-save", "data-mls-onset", "data-mls-opens"]) assert.ok(view.includes(`${hook}=`), hook)
})

test("the literature check is applied: the input-device sentence reads as corrected, only confirmed citations", () => {
    const fitEn = taskLibraryInfo[TASK].lectureHallFit
    const fitDe = lookup(de, `tasks.library.${TASK}.lectureHallFit`)
    assert.ok(fitEn.includes("Touchpads, mice and fingers differ in speed, so times are descriptive only."))
    assert.ok(fitDe.includes("Touchpads, Mäuse und Finger sind verschieden schnell; Zeiten sind darum nur beschreibend."))
    for (const text of [fitEn, fitDe]) assert.doesNotMatch(text, /kostet jedes Öffnen mehr Zeit|takes longer than on phones/)
    const cited = new Set<string>()
    for (const text of shippedTexts()) {
        for (const match of text.matchAll(/\(([^()]*?\d{4})\)/g)) cited.add(match[1])
    }
    // "Payne (1976)" gives the bare year
    const allowed = /^(Payne, 1976|Böckenholt & Hynan, 1994|Payne, Bettman & Johnson, 1988|1976)$/
    for (const citation of cited) assert.match(citation, allowed, citation)
    assert.ok(cited.has("Payne, 1976") && cited.has("1976"))
    for (const text of shippedTexts()) for (const match of text.matchAll(/(\S+) \(1976\)/g)) assert.equal(match[1], "Payne", text)
    for (const text of shippedTexts()) assert.doesNotMatch(text, /Schkade|Kleinmuntz|Glöckner|Betsch|Johnson, Payne, Schkade/)
})

