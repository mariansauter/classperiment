import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { allocateAssignment, createAssignmentState, getAssignmentDesign, hasCondition } from "../src/lib/assignment"
import {
    checkEntry,
    computeSerialPositionSummary,
    drawForm,
    fillerApplies,
    fillerGroupOf,
    fillerStarts,
    parseFillerEntry,
    scoreFiller,
    getForm,
    getListWords,
    getWordPool,
    normalizeEntry,
    scoreList,
    SP_WORD_POOLS,
    withinOneEdit,
    type SpListResult,
    type SpRecord,
    formatEntries,
    parseHits
} from "../src/lib/tasks/serialPositionLogic"
import { buildInstructorPresenterData, buildPairedContrast, presenterPlotGroupCounts, serialPositionAnnotations, spGroupValue, spPooledValue } from "../src/lib/tasks/instructorPresenter"
import { estimateTaskDurationMs, getTaskDurationLabel } from "../src/lib/tasks/taskDuration"
import { DEVICE_MIN_PER_GROUP, deviceColumnFigure } from "../src/lib/deviceSplit"
import { getTaskHeadline, SERIAL_POSITION_FILLER_VERSION, SERIAL_POSITION_TASK_VERSION, SP_STRUCTURE, taskDefinitions, taskVersionForConfig, validateSerialPositionConfig } from "../src/lib/tasks/taskMetadata"
import { acceptedTaskVersions, isCurrentTaskVersion, matchPublicationTasks } from "../src/lib/taskVersionCompat"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"

function lcg(seed: number) {
    let state = seed
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
}

const DE = SP_WORD_POOLS.de

// a list result from the words recalled (by their original text)
function listResult(listIndex: number, listId: "A" | "B", form: number, recalled: string[], extras: string[] = [], interrupted = false): SpListResult {
    const words = getListWords(DE, listId, getForm(form))
    const others = listId === "A" ? DE.B : DE.A
    const typed = [...recalled, ...extras].map((text, index) => ({ normalized: normalizeEntry(text), atMs: 1000 * (index + 1) }))
    const { kinds, ...scores } = scoreList(typed.map((entry) => entry.normalized), words, others)
    return {
        kind: "list",
        listIndex,
        listId,
        form,
        words,
        entries: typed.map((entry, index) => ({ atMs: entry.atMs, ...kinds[index] })),
        ...scores,
        invalidRemainder: 0,
        interrupted,
        filler: null,
        fillerGroup: null,
        timestampIso: "2026-10-13T10:00:00.000Z"
    }
}

test("the pools: 30 different words per language plus three practice words, none repeated", () => {
    for (const pool of Object.values(SP_WORD_POOLS)) {
        assert.equal(pool.A.length, 15)
        assert.equal(pool.B.length, 15)
        assert.equal(pool.practice.length, 3)
        const all = [...pool.A, ...pool.B, ...pool.practice].map(normalizeEntry)
        assert.equal(new Set(all).size, all.length)
    }
    assert.deepEqual(DE.A.slice(0, 3), ["Würfel", "Leiter", "Ente"])
    assert.deepEqual(DE.practice, ["Teich", "Zelt", "Münze"])
    assert.equal(getWordPool("de"), DE)
    assert.equal(getWordPool("en"), SP_WORD_POOLS.en)
})

test("the 30 forms: shift and order; over all forms every word stands at every position twice and each list comes first 15 times", () => {
    assert.deepEqual(getForm(0), { form: 0, shift: 0, order: ["A", "B"] })
    assert.deepEqual(getForm(14), { form: 14, shift: 14, order: ["A", "B"] })
    assert.deepEqual(getForm(15), { form: 15, shift: 0, order: ["B", "A"] })
    assert.deepEqual(getForm(29), { form: 29, shift: 14, order: ["B", "A"] })
    // form 3: list A rotated left by 3, list B by 10
    assert.deepEqual(getListWords(DE, "A", getForm(3)).slice(0, 2), ["Mantel", "Anker"])
    assert.equal(getListWords(DE, "B", getForm(3))[0], DE.B[10])

    const seen = new Map<string, number>()
    let firstA = 0
    for (let form = 0; form < SP_STRUCTURE.FORMS; form++) {
        const spec = getForm(form)
        if (spec.order[0] === "A") firstA += 1
        for (const listId of ["A", "B"] as const) {
            getListWords(DE, listId, spec).forEach((word, position) => {
                const key = `${word}@${position}`
                seen.set(key, (seen.get(key) ?? 0) + 1)
            })
        }
    }
    assert.equal(firstA, 15)
    assert.equal(seen.size, 30 * 15)
    assert.ok([...seen.values()].every((count) => count === 2))

    const drawn = new Set<number>()
    const random = lcg(5)
    for (let index = 0; index < 300; index++) drawn.add(drawForm(random).form)
    assert.equal(drawn.size, 30)
})

test("entries: trimmed, one word, at most 40 characters, no duplicates after normalisation", () => {
    assert.equal(normalizeEntry("  Würfel. "), "wuerfel")
    assert.equal(normalizeEntry("WÜRFEL"), "wuerfel")
    assert.equal(normalizeEntry("„Straße“"), "strasse")
    assert.equal(normalizeEntry("Öl-Faß"), "oel-fass")
    assert.deepEqual(checkEntry("  Kerze ", []), { ok: true, normalized: "kerze" })
    assert.deepEqual(checkEntry("   ", []), { ok: false, problem: "empty" })
    assert.deepEqual(checkEntry("Kerze Dach", []), { ok: false, problem: "severalWords" })
    assert.deepEqual(checkEntry("a".repeat(41), []), { ok: false, problem: "tooLong" })
    assert.deepEqual(checkEntry("Wuerfel", ["wuerfel"]), { ok: false, problem: "duplicate" })
    assert.deepEqual(checkEntry("Dach", Array.from({ length: 40 }, (_, index) => `w${index}`)), { ok: false, problem: "limit" })
})

test("one edit: insertion, deletion, substitution or a swapped neighbour pair, nothing more", () => {
    assert.ok(withinOneEdit("mantle", "mantel"))
    assert.ok(withinOneEdit("mantl", "mantel"))
    assert.ok(withinOneEdit("manteel", "mantel"))
    assert.ok(withinOneEdit("mantal", "mantel"))
    assert.ok(!withinOneEdit("mantle", "mantle".split("").reverse().join("")))
    assert.ok(!withinOneEdit("haus", "dach"))
    assert.ok(!withinOneEdit("mantelx", "mante"))
})

test("scoring: exact hits after normalisation, intrusions from the other list, typo tolerance only as the separate pass", () => {
    const words = getListWords(DE, "A", getForm(0))
    const entries = ["wuerfel", "wuerfel", "mantle", "apfel", "haus", "doz", "kerze", "pinsl", "ente"]
    const result = scoreList(entries, words, DE.B)
    // Würfel (1), Kerze (10), Ente (3) exact; Mantel (4) and Pinsel (14) only with tolerance
    assert.equal(result.hits.filter(Boolean).length, 3)
    assert.ok(result.hits[0] && result.hits[9] && result.hits[2])
    assert.equal(result.hitsFuzzy.filter(Boolean).length, 5)
    assert.ok(result.hitsFuzzy[3] && result.hitsFuzzy[13])
    // Apfel belongs to list B
    assert.equal(result.intrusions, 1)
    // haus (no match) and doz (too short for tolerance)
    assert.equal(result.unknown, 2)

    // an exact hit beats a later fuzzy entry; one target counts once
    const twice = scoreList(["mantle", "mantel"], words, DE.B)
    assert.equal(twice.hits.filter(Boolean).length, 1)
    assert.equal(twice.hitsFuzzy.filter(Boolean).length, 1)
    assert.equal(twice.unknown, 1)

    // a word that is one edit from two pool words stays unknown
    const ambiguous = scoreList(["rinx"], getListWords(DE, "B", getForm(0)), DE.A)
    assert.equal(ambiguous.hitsFuzzy.filter(Boolean).length, 0)
})

test("summary: the position curve averages both lists (0, 50, 100), primacy and recency in points, the resolution strings", () => {
    const first = listResult(1, "A", 0, ["Würfel", "Leiter", "Ente", "Kerze", "Pinsel", "Dach"], ["Apfel", "Haus"])
    // list B of form 0 starts at Palme (rotated by 7): Palme and Dose are positions 1 and 2, Eimer and Brief 14 and 15
    const second = listResult(2, "B", 0, ["Palme", "Dose", "Brief", "Eimer"], ["Fahnen"])
    const summary = computeSerialPositionSummary([{ kind: "practice", isPractice: true, entries: 2, timestampIso: "x" }, first, second], { config: { lists: 2 } })
    assert.equal(summary.recallTotal, 10)
    assert.equal(summary.recallPct, Number(((10 / 30) * 100).toFixed(1)))
    assert.equal(summary.recallList1, 6)
    assert.equal(summary.recallList2, 4)
    // list A of form 0 is the base order: Würfel is position 1
    assert.equal(summary.pos1Pct, 100)
    assert.equal(summary.pos2Pct, 100)
    assert.equal(summary.pos3Pct, 50)
    assert.equal(summary.pos7Pct, 0)
    assert.equal(summary.pos10Pct, 50)
    assert.equal(summary.pos14Pct, 100)
    assert.equal(summary.pos15Pct, 100)
    // early 83.3 − middle 0; late (pos13 0, 14 100, 15 100) 66.7 − 0
    assert.equal(summary.primacyEffect, 83.3)
    assert.equal(summary.recencyEffect, 66.7)
    assert.equal(summary.intrusions, 1)
    // Haus matches nothing; Fahnen is one edit from Fahne and counts only in the tolerant pass
    assert.equal(summary.unknownEntries, 1)
    assert.equal(summary.fuzzyExtra, 1)
    assert.equal(summary.listsPresented, 2)
    assert.equal(summary.listsScored, 2)
    assert.equal(summary.incomplete, false)
    assert.equal(summary.form, 0)
    assert.equal(summary.firstList, "A")
    assert.equal(summary.list1Words, DE.A.join("|"))
    // separated, so spreadsheets keep the leading zeros
    assert.equal(summary.list1Hits, "1|1|1|0|0|0|0|0|0|1|0|0|0|1|1")
    assert.equal(summary.list2Hits, "1|1|0|0|0|0|0|0|0|0|0|0|0|1|1")
    assert.deepEqual(parseHits(summary.list1Hits).map(Number).join(""), "111000000100011")
    // the entries: kind, list position of a hit, seconds since the recall began; no typed text
    assert.equal(summary.list1Entries, "h1@1.0|h2@2.0|h3@3.0|h10@4.0|h14@5.0|h15@6.0|i@7.0|u@8.0")
    assert.equal(summary.list2Entries, "h1@1.0|h2@2.0|h15@3.0|h14@4.0|f6@5.0")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.qualityExclude, false)

    // an interrupted list leaves the curve; a missing list makes the run incomplete
    const interrupted = computeSerialPositionSummary([first, listResult(2, "B", 0, ["Palme"], [], true)], { config: { lists: 2 } })
    assert.equal(interrupted.incomplete, true)
    // an incomplete run stays out of the class result (qualityExclusion.ts)
    assert.equal(interrupted.qualityExclude, true)
    assert.equal(interrupted.listsScored, 1)
    assert.equal(interrupted.recallTotal, 6)
    assert.equal(interrupted.recallList2, null)
    assert.equal(interrupted.pos1Pct, 100)
    const oneList = computeSerialPositionSummary([first], { config: { lists: 1 } })
    assert.equal(oneList.incomplete, false)
    assert.equal(oneList.recallPct, 40)
    const empty = computeSerialPositionSummary([], { config: { lists: 2 } })
    assert.equal(empty.recallTotal, null)
    assert.equal(empty.incomplete, true)
    assert.equal(empty.pos1Pct, null)
})

test("entries keep no typed text: order, time, kind and the position of a hit", () => {
    const list = listResult(1, "A", 0, ["Würfel", "Leiter"], ["Apfel", "Haus", "Kerz"])
    for (const entry of list.entries) assert.deepEqual(Object.keys(entry).sort(), ["atMs", "kind", "position"])
    assert.deepEqual(list.entries.map((entry) => entry.kind), ["hit", "hit", "intrusion", "unknown", "unknown"])
    assert.deepEqual(list.entries.map((entry) => entry.position), [1, 2, null, null, null])
    // "Kerzn" is one edit from Kerze (five letters, one candidate): a hit of the tolerant pass
    const tolerant = listResult(1, "A", 0, [], ["Kerzn"])
    assert.deepEqual(tolerant.entries.map((entry) => [entry.kind, entry.position]), [["fuzzy", 10]])
    assert.equal(formatEntries(tolerant.entries), "f10@1.0")
    assert.ok(!JSON.stringify(list).includes("haus"))
})

test("settings: one or two lists, 45 to 60 seconds of recall, clamped; anything else falls back", () => {
    assert.deepEqual(validateSerialPositionConfig({}), { lists: 2, recallSeconds: 60, fillerTask: 0 })
    assert.deepEqual(validateSerialPositionConfig({ lists: 1, recallSeconds: 45 }), { lists: 1, recallSeconds: 45, fillerTask: 0 })
    // 45 or 60 only: other values go to the nearer one
    assert.deepEqual(validateSerialPositionConfig({ lists: 3, recallSeconds: 50 }), { lists: 2, recallSeconds: 45, fillerTask: 0 })
    assert.deepEqual(validateSerialPositionConfig({ lists: 2, recallSeconds: 55 }), { lists: 2, recallSeconds: 60, fillerTask: 0 })
    assert.deepEqual(validateSerialPositionConfig({ lists: 2, recallSeconds: 90 }), { lists: 2, recallSeconds: 60, fillerTask: 0 })
    assert.deepEqual(validateSerialPositionConfig({ lists: 0, recallSeconds: 10 }), { lists: 1, recallSeconds: 45, fillerTask: 0 })
    assert.deepEqual(validateSerialPositionConfig({ lists: "1", recallSeconds: "45" }), { lists: 1, recallSeconds: 45, fillerTask: 0 })
})

test("the task is a regular one since v0.36.2 (the status was lifted), with the recall share as its headline; the catalog hides the effect", () => {
    const definition = taskDefinitions.serial_position
    assert.equal(definition.status, undefined)
    assert.equal(definition.experimental, false)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.deepEqual(definition.configFields.map((field) => field.key), ["lists", "recallSeconds", "fillerTask"])
    assert.equal(definition.distribution.getValue({ recallPct: 40 }), 40)
    assert.equal(definition.distribution.getValue({ recallPct: null }), null)
    for (const text of [definition.displayName, definition.description, taskLibraryInfo.serial_position.principle]) {
        assert.doesNotMatch(text, /primacy|recency|serial position|position/i, text)
    }
    assert.match(taskLibraryInfo.serial_position.lectureHallFit, /Murdock/)
})

test("presenter: fifteen positions as an ordered percent plot, primacy, recency and the entry counts as cards, no paired panel", () => {
    const summaries = [
        computeSerialPositionSummary([listResult(1, "A", 0, ["Würfel", "Leiter", "Dach"]), listResult(2, "B", 0, ["Nebel", "Lupe"])], { config: { lists: 2 } }),
        computeSerialPositionSummary([listResult(1, "B", 15, ["Nebel", "Teller", "Lupe", "Ring"]), listResult(2, "A", 15, ["Würfel"])], { config: { lists: 2 } }),
        computeSerialPositionSummary([listResult(1, "A", 7, ["Spiegel"]), listResult(2, "B", 7, [])], { config: { lists: 2 } })
    ].map((summary) => ({ ...summary }))
    const presenter = buildInstructorPresenterData("serial_position", summaries)
    assert.ok(presenter)
    assert.equal(presenter.plot?.connection, "ordered")
    assert.equal(presenter.plot?.domain, "percent")
    assert.equal(presenter.plot?.series.length, 15)
    assert.deepEqual(presenter.plot?.series.slice(0, 3).map((item) => item.label), ["1", "2", "3"])
    // v0.20.9: the cards per filler group stay empty (hidden) without the half-of-the-class setting
    assert.deepEqual(presenter.cards.filter((item) => item.metric).map((item) => item.id), ["primacy", "recency", "intrusions", "unknown", "fuzzyExtra"])
    assert.equal(presenter.hero.metric?.count, 3)
    assert.equal(buildPairedContrast("serial_position", summaries), null)
})

test("rehearsal: simulated students keep whole hits, consistent totals and differences", () => {
    const seed: SummaryEvent = {
        version: "1.0",
        sessionCode: "ABC123",
        taskName: "serial_position",
        taskVersion: "1.0",
        clientId: "seed-client",
        summaryId: "seed-summary",
        summary: { ...computeSerialPositionSummary([listResult(1, "A", 0, ["Würfel", "Leiter", "Ente", "Dach", "Pinsel"]), listResult(2, "B", 0, ["Nebel", "Lupe", "Teller"])], { config: { lists: 2 } }) },
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 2, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
        sentAtIso: "2026-10-13T10:00:00.000Z"
    }
    const random = lcg(21)
    for (let index = 0; index < 30; index++) {
        const summary = buildSimulatedSummaryEvent(seed, { clientId: `c${index}`, summaryId: `s${index}`, rng: random }).summary as Record<string, number | string | null>
        let total = 0
        for (let position = 1; position <= 15; position++) {
            const value = summary[`pos${position}Pct`] as number
            assert.ok([0, 50, 100].includes(value), `pos${position}Pct = ${value}`)
            total += value / 50
        }
        assert.equal(summary.recallTotal, total)
        assert.equal(summary.recallList1 as number + (summary.recallList2 as number), total)
        assert.equal(summary.recallPct, Number(((total / 30) * 100).toFixed(1)))
        assert.equal(parseHits(summary.list1Hits as string).length, 15)
        assert.equal(summary.list1Entries, null)
        assert.equal(summary.qualityExclude, false)
        assert.ok(Math.abs(summary.primacyEffect as number) <= 100 && Math.abs(summary.recencyEffect as number) <= 100)
    }
})

test("duration: about three and a half minutes with two lists, paced by the runner", () => {
    const typical = estimateTaskDurationMs("serial_position", { lists: 2, recallSeconds: 60 }, "typical")
    const limit = estimateTaskDurationMs("serial_position", { lists: 2, recallSeconds: 60 }, "limit")
    assert.equal(typical, limit)
    assert.ok(typical !== null && typical > 185_000 && typical < 200_000, `typical ${typical}`)
    assert.deepEqual(getTaskDurationLabel("serial_position", { lists: 2, recallSeconds: 60 }), { kind: "minutes", minutes: 3.5 })
    const one = estimateTaskDurationMs("serial_position", { lists: 1, recallSeconds: 45 }, "typical")
    assert.ok(one !== null && one < (typical as number) - 90_000)
})

// --- v0.20.9: the filler task (a lecturer's wish) -------------------------------------------

function fillerList(listIndex: number, listId: "A" | "B", form: number, recalled: string[], filler: { entries: number; correct: number } | null, fillerGroup: "filler" | "noFiller" | null): SpListResult {
    return { ...listResult(listIndex, listId, form, recalled), filler: filler ? { seconds: 30, start: 700, ...filler } : null, fillerGroup }
}

test("filler setting: 0, 1 or 2, clamped; a stored session without it keeps the standard (none)", () => {
    assert.equal(validateSerialPositionConfig({}).fillerTask, 0)
    assert.equal(validateSerialPositionConfig({ lists: 2, recallSeconds: 60 }).fillerTask, 0)
    assert.equal(validateSerialPositionConfig({ fillerTask: 1 }).fillerTask, 1)
    assert.equal(validateSerialPositionConfig({ fillerTask: 2 }).fillerTask, 2)
    assert.equal(validateSerialPositionConfig({ fillerTask: 5 }).fillerTask, 2)
    assert.equal(validateSerialPositionConfig({ fillerTask: -1 }).fillerTask, 0)
    assert.equal(validateSerialPositionConfig({ fillerTask: "1" }).fillerTask, 1)
    assert.equal(validateSerialPositionConfig({ fillerTask: "x" }).fillerTask, 0)
    const field = taskDefinitions.serial_position.configFields.find((item) => item.key === "fillerTask")
    assert.deepEqual(field && [field.min, field.max, field.step], [0, 2, 1])
    assert.equal(taskDefinitions.serial_position.defaultConfig.fillerTask, 0)
})

test("filler design: a condition factor only for half of the class; the forms stay balanced inside it; never notRanked", () => {
    const definition = taskDefinitions.serial_position
    for (const fillerTask of [0, 1]) {
        const design = getAssignmentDesign(definition, { lists: 2, recallSeconds: 60, fillerTask })
        assert.ok(design)
        assert.equal(hasCondition(design), false)
        assert.deepEqual(design?.counterbalance?.map((factor) => factor.key), ["listOrder", "shift"])
    }
    const half = getAssignmentDesign(definition, { lists: 2, recallSeconds: 60, fillerTask: 2 })
    assert.ok(half && hasCondition(half))
    assert.deepEqual(half?.condition, { key: "fillerGroup", levels: ["noFiller", "filler"] })
    assert.deepEqual(half?.counterbalance?.map((factor) => factor.key), ["listOrder", "shift"])
    assert.equal(definition.notRanked, undefined)
    // blocked: 20 first starts give 10 and 10
    const state = createAssignmentState(half!)
    const counts: Record<string, number> = { filler: 0, noFiller: 0 }
    const random = lcg(5)
    for (let index = 0; index < 20; index++) counts[allocateAssignment(half!, state, `client-${index}`, random).fillerGroup] += 1
    assert.deepEqual(counts, { filler: 10, noFiller: 10 })
    // who counts backwards
    assert.equal(fillerApplies(0, { fillerGroup: "filler" }), false)
    assert.equal(fillerApplies(1, undefined), true)
    assert.equal(fillerApplies(2, { fillerGroup: "filler" }), true)
    assert.equal(fillerApplies(2, { fillerGroup: "noFiller" }), false)
    assert.equal(fillerApplies(2, undefined), false)
    assert.equal(fillerGroupOf(1, { fillerGroup: "filler" }), null)
    assert.equal(fillerGroupOf(2, { fillerGroup: "noFiller" }), "noFiller")
    assert.equal(fillerGroupOf(2, { fillerGroup: "other" }), null)
})

test("filler scoring: a step is right when it is the number before it minus 3; starts are seeded three-digit numbers", () => {
    assert.deepEqual(scoreFiller(700, [697, 694, 691], 30), { seconds: 30, entries: 3, correct: 3, start: 700 })
    // one slip costs one step, not every later one
    assert.deepEqual(scoreFiller(700, [697, 695, 692, 689], 30), { seconds: 30, entries: 4, correct: 3, start: 700 })
    assert.deepEqual(scoreFiller(700, [], 30), { seconds: 30, entries: 0, correct: 0, start: 700 })
    assert.deepEqual(scoreFiller(500, [500, 497], 10), { seconds: 10, entries: 2, correct: 1, start: 500 })
    assert.equal(parseFillerEntry(" 694 "), 694)
    assert.equal(parseFillerEntry("69a"), null)
    assert.equal(parseFillerEntry(""), null)
    assert.equal(parseFillerEntry("12345"), null)
    const starts = fillerStarts(42)
    assert.equal(starts.length, 3)
    assert.deepEqual(fillerStarts(42), starts)
    for (const start of [...starts, ...fillerStarts(7), ...fillerStarts(99999)]) assert.ok(start >= 400 && start <= 999 && Number.isInteger(start), String(start))
})

test("filler summary: setting, group, whether the run had it, entries and correct steps per list", () => {
    const withFiller = computeSerialPositionSummary([
        fillerList(1, "A", 0, ["Würfel"], { entries: 10, correct: 8 }, "filler"),
        fillerList(2, "B", 0, ["Nebel"], { entries: 12, correct: 11 }, "filler")
    ], { config: { lists: 2, fillerTask: 2 } })
    assert.equal(withFiller.fillerTask, 2)
    assert.equal(withFiller.fillerGroup, "filler")
    assert.equal(withFiller.hadFiller, true)
    assert.equal(withFiller.fillerEntries, 11)
    assert.equal(withFiller.fillerCorrect, 9.5)
    const without = computeSerialPositionSummary([
        fillerList(1, "A", 0, ["Würfel"], null, "noFiller"),
        fillerList(2, "B", 0, ["Nebel"], null, "noFiller")
    ], { config: { lists: 2, fillerTask: 2 } })
    assert.equal(without.fillerGroup, "noFiller")
    assert.equal(without.hadFiller, false)
    assert.equal(without.fillerEntries, null)
    // everyone: no group; the standard: nothing
    const all = computeSerialPositionSummary([fillerList(1, "A", 0, [], { entries: 9, correct: 9 }, null), fillerList(2, "B", 0, [], { entries: 9, correct: 7 }, null)], { config: { lists: 2, fillerTask: 1 } })
    assert.equal(all.fillerGroup, null)
    assert.equal(all.hadFiller, true)
    assert.equal(all.fillerCorrect, 8)
    const standard = computeSerialPositionSummary([listResult(1, "A", 0, []), listResult(2, "B", 0, [])], { config: { lists: 2 } })
    assert.equal(standard.fillerTask, 0)
    assert.equal(standard.fillerGroup, null)
    assert.equal(standard.hadFiller, false)
    // the summary stays within the platform's 60 keys
    assert.ok(Object.keys(withFiller).length <= 60, String(Object.keys(withFiller).length))
})

test("filler presenter: the curves per group only in a half-of-the-class session, with the groups' n, as the main figure (v0.21.0); cards per group; the methods block", () => {
    const groupRun = (group: "filler" | "noFiller", recalled: string[]) => ({ ...computeSerialPositionSummary([
        fillerList(1, "A", 0, recalled, group === "filler" ? { entries: 10, correct: 9 } : null, group),
        fillerList(2, "B", 0, [], group === "filler" ? { entries: 10, correct: 9 } : null, group)
    ], { config: { lists: 2, fillerTask: 2 } }) } as Record<string, unknown>)
    const words = getListWords(DE, "A", getForm(0))
    const half = [groupRun("noFiller", words.slice(12)), groupRun("noFiller", words.slice(13)), groupRun("filler", words.slice(0, 2)), groupRun("filler", words.slice(0, 3)), groupRun("filler", [])]
    const presenter = buildInstructorPresenterData("serial_position", half, { lists: 2, recallSeconds: 60, fillerTask: 2 })
    assert.ok(presenter)
    // v0.21.0 (owner's decision): the two groups' curves are the main figure, with its own title and line
    const figure = presenter.plot
    assert.ok(figure)
    assert.equal(figure.overlay, true)
    assert.deepEqual(figure.groups?.map((group) => [group.id, group.lineStyle, group.marker?.shape]), [["noFiller", "solid", "circle"], ["filler", "dashed", "square"]])
    assert.deepEqual(figure.groups?.map((group) => group.labelKey), ["pages.instructorSession.results.presenter.labels.spGroupNoFiller", "pages.instructorSession.results.presenter.labels.spGroupFiller"])
    assert.equal(figure.showCounts, true)
    assert.equal(figure.series.length, 30)
    assert.equal(figure.titleKey, "pages.instructorSession.results.presenter.labels.spByFillerTitle")
    assert.equal(figure.descriptionKey, "pages.instructorSession.results.presenter.supplementaryDescriptions.serial_position_byFiller")
    assert.equal(figure.xAxisLabelKey, "pages.instructorSession.results.presenter.labels.spPositionAxis")
    // position 15: both noFiller runs recalled it in list 1 (50 % each with two lists), no filler run did
    assert.equal(figure.series.find((item) => item.id === "noFiller15")?.metric?.mean, 50)
    assert.equal(figure.series.find((item) => item.id === "noFiller15")?.metric?.count, 2)
    assert.equal(figure.series.find((item) => item.id === "filler15")?.metric?.mean, 0)
    assert.equal(figure.series.find((item) => item.id === "filler15")?.metric?.count, 3)
    // the class curve of both groups is the further figure; the projector has no second row
    assert.deepEqual(presenter.supplementary?.map((item) => [item.id, item.count, item.titleKey]), [["wholeClass", 5, "pages.instructorSession.results.presenter.labels.spWholeClassTitle"]])
    const whole = presenter.supplementary![0]
    assert.deepEqual(whole.plot.series.map((item) => item.id), Array.from({ length: 15 }, (_, index) => `pos${index + 1}`))
    assert.equal(whole.plot.series[14].metric?.count, 5)
    assert.equal(whole.plot.series[14].metric?.mean, 20)
    assert.equal(whole.descriptionKey, "pages.instructorSession.results.presenter.supplementaryDescriptions.serial_position_wholeClass")
    assert.equal(presenter.projectorCompanionId, undefined)
    assert.equal(presenter.projectorCompanionLayout, undefined)
    // the cards per group replace the pooled primacy and recency (which would mix the manipulation into one number)
    const cardIds = presenter.cards.filter((item) => item.metric).map((item) => item.id)
    for (const id of ["primacy_noFiller", "recency_noFiller", "primacy_filler", "recency_filler"]) assert.ok(cardIds.includes(id), id)
    assert.equal(cardIds.includes("primacy"), false)
    assert.equal(cardIds.includes("recency"), false)
    // the headline says that it pools both groups, and the line under it says the same of the class curve
    assert.equal(presenter.hero.label, "Words recalled (%), both groups")
    assert.equal(presenter.hero.labelKey, "pages.instructorSession.results.presenter.labels.spRecallBothGroups")
    assert.equal(presenter.hero.metric?.count, 5)
    assert.deepEqual(presenter.annotations, [{ id: "filler", key: "pages.instructorSession.results.presenter.annotations.serial_position_fillerHalf", params: { filler: 3, noFiller: 2, entries: 10, correct: 9 }, tone: "note" }])
    // the methods block: the runs in the curve, those left out, those with the filler
    assert.deepEqual(presenter.methods?.rows.map((item) => item.id), ["inCurve", "leftOut", "withFiller"])
    const row = (id: string) => presenter.methods?.rows.find((item) => item.id === id)?.amount
    assert.equal(row("withFiller"), 3)
    assert.equal(row("inCurve"), 5)
    // the standard session: no figure per group, no group cards, the methods block says "no filler"
    const standard = [0, 15, 7].map((form) => ({ ...computeSerialPositionSummary([listResult(1, "A", form, ["Würfel"]), listResult(2, "B", form, [])], { config: { lists: 2 } }) } as Record<string, unknown>))
    const plain = buildInstructorPresenterData("serial_position", standard)
    assert.ok(plain)
    assert.equal(plain.supplementary?.find((item) => item.id === "byFiller"), undefined)
    assert.deepEqual(plain.cards.filter((item) => item.metric).map((item) => item.id), ["primacy", "recency", "intrusions", "unknown", "fuzzyExtra"])
    // v0.21.0: no filler row in a session without the filler task
    assert.deepEqual(plain.methods?.rows.map((item) => item.id), ["inCurve", "leftOut"])
    assert.deepEqual(buildInstructorPresenterData("serial_position", standard, { lists: 2, recallSeconds: 60, fillerTask: 0 })?.methods?.rows.map((item) => item.id), ["inCurve", "leftOut"])
    // the main figure stays the class curve without a title of its own
    assert.equal(plain.plot?.overlay, undefined)
    assert.equal(plain.plot?.series.length, 15)
    assert.equal(plain.plot?.titleKey, undefined)
    // no filler: no line about it, the plain headline
    assert.equal(plain.annotations, undefined)
    assert.equal(plain.hero.label, "Words recalled (%)")
    assert.equal(spGroupValue({ fillerGroup: "filler", pos1Pct: 50 }, "filler", "pos1Pct"), 50)
    assert.equal(spGroupValue({ fillerGroup: "noFiller", pos1Pct: 50 }, "filler", "pos1Pct"), null)
    assert.equal(spPooledValue({ fillerGroup: "filler", recencyEffect: 10 }, "recencyEffect"), null)
    assert.equal(spPooledValue({ fillerGroup: null, recencyEffect: 10 }, "recencyEffect"), 10)
    // every student with the filler: the pooled cards stay, the line counts the runs that had it
    const allRuns = [0, 1].map((form) => ({ ...computeSerialPositionSummary([fillerList(1, "A", form, ["Würfel"], { entries: 9, correct: 7 }, null), fillerList(2, "B", form, [], { entries: 8, correct: 6 }, null)], { config: { lists: 2, fillerTask: 1 } }) } as Record<string, unknown>))
    const everyone = buildInstructorPresenterData("serial_position", allRuns, { lists: 2, recallSeconds: 60, fillerTask: 1 })
    assert.ok(everyone)
    assert.equal(everyone.hero.label, "Words recalled (%)")
    // Filler Task 1: the class curve stays the main figure, no further figure, the filler row stands
    assert.equal(everyone.plot?.overlay, undefined)
    assert.deepEqual(everyone.plot?.series.map((item) => item.id), Array.from({ length: 15 }, (_, index) => `pos${index + 1}`))
    assert.equal(everyone.supplementary, undefined)
    assert.equal(everyone.projectorCompanionId, undefined)
    assert.deepEqual(everyone.methods?.rows.map((item) => [item.id, item.amount]), [["inCurve", 2], ["leftOut", 0], ["withFiller", 2]])
    assert.ok(everyone.cards.some((item) => item.id === "recency" && item.metric))
    assert.deepEqual(serialPositionAnnotations(allRuns), [{ id: "filler", key: "pages.instructorSession.results.presenter.annotations.serial_position_fillerAll", params: { count: 2, entries: 9, correct: 7 }, tone: "note" }])
})

// v0.21.0 review fix: the two groups' curves are the main figure now, so a device column applies its minimum
// to every group of the main figure, as it did while they were the further figure (deviceColumnFigure)
test("filler device column: a group of the main figure with one to four persons leaves the figure and is named with its count", () => {
    const groupRun = (group: "filler" | "noFiller", form: number) => ({ ...computeSerialPositionSummary([
        fillerList(1, "A", form, getListWords(DE, "A", getForm(form)).slice(10), group === "filler" ? { entries: 10, correct: 9 } : null, group),
        fillerList(2, "B", form, [], group === "filler" ? { entries: 10, correct: 9 } : null, group)
    ], { config: { lists: 2, fillerTask: 2 } }) } as Record<string, unknown>)
    const config = { lists: 2, recallSeconds: 60, fillerTask: 2 }
    // a laptop column: five runs without the filler, one with it (six evaluable runs, so the view by device opens)
    const laptop = buildInstructorPresenterData("serial_position", [0, 1, 2, 3, 4].map((form) => groupRun("noFiller", form)).concat([groupRun("filler", 5)]), config)
    assert.ok(laptop && laptop.plot)
    assert.deepEqual(presenterPlotGroupCounts(laptop.plot), [{ id: "noFiller", count: 5 }, { id: "filler", count: 1 }])
    const column = deviceColumnFigure({ count: laptop.hero.metric?.count ?? 0, plot: laptop.plot, groupCounts: presenterPlotGroupCounts(laptop.plot)! }, DEVICE_MIN_PER_GROUP)
    assert.equal(column.tooFew, false)
    assert.deepEqual(column.hiddenGroups.map((group) => [group.id, group.count]), [["filler", 1]])
    assert.deepEqual(column.plot.groups?.map((group) => group.id), ["noFiller"])
    assert.equal(column.plot.series.length, 15)
    assert.ok(column.plot.series.every((series) => series.id.startsWith("noFiller")))
    // no group at the minimum: only the groups' lines, no figure
    const small = buildInstructorPresenterData("serial_position", [0, 1, 2].map((form) => groupRun("noFiller", form)).concat([groupRun("filler", 3), groupRun("filler", 4)]), config)
    assert.ok(small && small.plot)
    const none = deviceColumnFigure({ count: small.hero.metric?.count ?? 0, plot: small.plot, groupCounts: presenterPlotGroupCounts(small.plot)! }, DEVICE_MIN_PER_GROUP)
    assert.equal(none.tooFew, true)
    assert.deepEqual(none.hiddenGroups.map((group) => [group.id, group.count]), [["noFiller", 3], ["filler", 2]])
    // both groups at the minimum: the figure as it is
    const both = buildInstructorPresenterData("serial_position", [0, 1, 2, 3, 4].flatMap((form) => [groupRun("noFiller", form), groupRun("filler", form)]), config)
    assert.ok(both && both.plot)
    const whole = deviceColumnFigure({ count: both.hero.metric?.count ?? 0, plot: both.plot, groupCounts: presenterPlotGroupCounts(both.plot)! }, DEVICE_MIN_PER_GROUP)
    assert.deepEqual([whole.tooFew, whole.hiddenGroups.length, whole.plot], [false, 0, both.plot])
    // a main figure without groups has no counts per group (the standard session: the column's own minimum)
    const standard = buildInstructorPresenterData("serial_position", [0, 1].map((form) => ({ ...computeSerialPositionSummary([listResult(1, "A", form, ["Würfel"]), listResult(2, "B", form, [])], { config: { lists: 2 } }) } as Record<string, unknown>)))
    assert.equal(presenterPlotGroupCounts(standard?.plot), null)
    assert.equal(presenterPlotGroupCounts(null), null)
})

test("filler rehearsal: simulated students follow the assigned group; the filler group loses the recency part", () => {
    const seedSummary = computeSerialPositionSummary([
        fillerList(1, "A", 0, getListWords(DE, "A", getForm(0)).slice(10), null, "noFiller"),
        fillerList(2, "B", 0, getListWords(DE, "B", getForm(0)).slice(10), null, "noFiller")
    ], { config: { lists: 2, fillerTask: 2 } })
    const seed = { version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "seed", taskName: "serial_position", taskVersion: "1.0", summary: seedSummary as unknown as Record<string, unknown>, sentAtIso: "2026-11-07T10:00:00.000Z" } as unknown as SummaryEvent
    const random = lcg(11)
    const late = (summary: Record<string, unknown>) => [11, 12, 13, 14, 15].reduce((sum, index) => sum + (summary[`pos${index}Pct`] as number), 0) / 5
    let fillerLate = 0
    let noFillerLate = 0
    for (let index = 0; index < 40; index++) {
        const group = index % 2 === 0 ? "filler" : "noFiller"
        const event = buildSimulatedSummaryEvent(seed, { rng: random, assignment: { fillerGroup: group, listOrder: "AB", shift: "0" } })
        assert.equal(event.summary.fillerGroup, group)
        assert.equal(event.summary.hadFiller, group === "filler")
        if (group === "filler") fillerLate += late(event.summary) / 20
        else noFillerLate += late(event.summary) / 20
    }
    assert.ok(noFillerLate - fillerLate > 20, `${noFillerLate} vs ${fillerLate}`)
})

test("filler hidden: a test list whose filler was hidden is interrupted and leaves the curve; the record says why", () => {
    assert.deepEqual(scoreFiller(700, [697], 30, true), { seconds: 30, entries: 1, correct: 1, start: 700, hidden: true })
    assert.equal(Object.prototype.hasOwnProperty.call(scoreFiller(700, [697], 30), "hidden"), false)
    const words = getListWords(DE, "A", getForm(0))
    const hidden: SpListResult = { ...listResult(1, "A", 0, words.slice(12), [], true), filler: scoreFiller(700, [], 30, true), fillerGroup: "filler" }
    const summary = computeSerialPositionSummary([hidden, fillerList(2, "B", 0, [], { entries: 9, correct: 9 }, "filler")], { config: { lists: 2, fillerTask: 2 } })
    // only list 2 is scored: the recency the hidden list kept never enters the curve
    assert.equal(summary.listsScored, 1)
    assert.equal(summary.incomplete, true)
    assert.equal(summary.pos15Pct, 0)
    assert.equal(summary.hadFiller, true)
    assert.equal(summary.fillerEntries, 9)
})

test("filler version: any filler setting runs the variant 1.0-filler, never ranked or compared with the standard", () => {
    const definition = taskDefinitions.serial_position
    assert.equal(SERIAL_POSITION_TASK_VERSION, "1.0")
    assert.equal(SERIAL_POSITION_FILLER_VERSION, "1.0-filler")
    assert.equal(taskVersionForConfig(definition, {}), "1.0")
    assert.equal(taskVersionForConfig(definition, { lists: 1, recallSeconds: 45, fillerTask: 0 }), "1.0")
    assert.equal(taskVersionForConfig(definition, { fillerTask: 1 }), "1.0-filler")
    assert.equal(taskVersionForConfig(definition, { fillerTask: 2 }), "1.0-filler")
    assert.deepEqual([...acceptedTaskVersions("serial_position")], ["1.0", "1.0-filler"])
    // the publish route refuses a session that is not of the current version
    // but accepted (variant_not_ranked); the compare page and COIL need the same version
    assert.equal(isCurrentTaskVersion("serial_position", "1.0"), true)
    assert.equal(isCurrentTaskVersion("serial_position", "1.0-filler"), false)
    assert.equal(matchPublicationTasks({ taskName: "serial_position", taskVersion: "1.0" }, { taskName: "serial_position", taskVersion: "1.0-filler" }), "differentVersions")
    // the headline: the standard label, "both groups" only for half of the class
    assert.equal(getTaskHeadline(definition, { fillerTask: 0 })?.isDefault, true)
    assert.equal(getTaskHeadline(definition, { fillerTask: 1 })?.isDefault, true)
    assert.equal(getTaskHeadline(definition, { fillerTask: 2 })?.label, "Words recalled (%), both groups")
})

test("filler duration: 30 s more per list and 10 s in the practice, for everyone or half of the class", () => {
    const standard = estimateTaskDurationMs("serial_position", { lists: 2, recallSeconds: 60, fillerTask: 0 }, "typical") as number
    assert.equal(estimateTaskDurationMs("serial_position", { lists: 2, recallSeconds: 60, fillerTask: 1 }, "typical"), standard + 2 * 30000 + 10000)
    assert.equal(estimateTaskDurationMs("serial_position", { lists: 2, recallSeconds: 60, fillerTask: 2 }, "typical"), standard + 2 * 30000 + 10000)
    const one = estimateTaskDurationMs("serial_position", { lists: 1, recallSeconds: 60, fillerTask: 0 }, "typical") as number
    assert.equal(estimateTaskDurationMs("serial_position", { lists: 1, recallSeconds: 60, fillerTask: 1 }, "typical"), one + 30000 + 10000)
})
