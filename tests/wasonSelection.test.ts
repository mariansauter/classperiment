import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { createTranslator } from "next-intl"

import type { SummaryEvent } from "../src/lib/apiContract"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { formatStepValue } from "../src/lib/histogram"
import { browserScreenWakeLock, createScreenWakeLock, type ScreenWakeLockApiLike, type ScreenWakeLockSentinelLike } from "../src/lib/screenWakeLock"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { buildInstructorPresenterData, getPresenterDefinition, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { hasRepeatMarker, materialMarkerKey, repeatMarkerKey, setRepeatMarker } from "../src/lib/tasks/repeatMarker"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import { WASON_MATERIAL_VERSIONS, WASON_PATTERNS, WASON_ROLES, WASON_SMALL_GROUP_LIMIT, WASON_TASK_VERSION, WASON_TIMING, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { seededRandom } from "../src/lib/tasks/taskSequence"
import {
    WASON_NONEMPTY_SELECTIONS,
    WASON_OTHER_SELECTIONS,
    WASON_SIMULATION,
    computeWasonSummary,
    createWasonHiddenClock,
    reconcileSimulatedWasonSummary,
    simulateWasonRecords,
    wasonCanonical,
    wasonConcordance,
    wasonFamiliarityCounts,
    wasonInScreenOrder,
    wasonIsCarryOver,
    wasonOrderFrom,
    wasonOrdersFromSeed,
    wasonPatternCounts,
    wasonPatternOf,
    wasonShowsCarryOver,
    wasonToggle,
    type WasonFamiliarity,
    type WasonPattern,
    type WasonRecord,
    type WasonSummary
} from "../src/lib/tasks/wasonSelectionLogic"
import {
    WASON_CANONICAL_ROLES,
    WASON_MATERIALS,
    WASON_NEEDED_ROLES,
    WASON_PROBLEMS,
    getWasonMaterial,
    joinCardFaces,
    wasonLanguage,
    wasonReasonSentence,
    wasonStimulusTexts,
    type WasonLanguage,
    type WasonMaterial,
    type WasonProblem,
    type WasonRole
} from "../src/lib/tasks/wasonSelectionMaterials"
import { wasonAnnotations, wasonEmptyKey, wasonSelectionPresenter } from "../src/lib/tasks/wasonSelectionPresenter"
import { materialLanguagesOf } from "../src/lib/tasks/material/resolve"

// v0.22.0 (Batch 7, B2): the material languages come from the material
// registry (de, en today), so a new language is checked here automatically
const MATERIAL_LANGUAGES = materialLanguagesOf("wason_selection") as readonly ("de" | "en")[]

const TASK = "wason_selection"
const NB = " "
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

// --- building runs -----------------------------------------------------------------

interface ProblemPlan {
    // the chosen roles, or "skip"
    choice?: WasonRole[] | "skip"
    hiddenMs?: number
    ms?: number
    changes?: number
    blurs?: number
}

function run(letter: ProblemPlan, drink: ProblemPlan, extra: { familiarity?: WasonFamiliarity; language?: WasonLanguage; repeat?: boolean; seed?: number; wakeLockApi?: boolean; deviceSeenBefore?: boolean } = {}): WasonRecord[] {
    const seed = extra.seed ?? 4242
    const orders = wasonOrdersFromSeed(seed)
    const timestampIso = "2026-10-30T10:00:00.000Z"
    const page = (problem: WasonProblem, plan: ProblemPlan, position: 1 | 2): WasonRecord => {
        const skipped = plan.choice === "skip"
        const selected = skipped ? [] : wasonCanonical(plan.choice ?? ["P", "NQ"])
        return { kind: "problem", problem, position, order: orders[problem], selected, status: skipped ? "skipped" : "answered", ms: plan.ms ?? 30000, changes: plan.changes ?? selected.length, hiddenMs: plan.hiddenMs ?? 0, blurs: plan.blurs ?? 0, timestampIso }
    }
    const language = extra.language ?? "en"
    return [
        page("letter", letter, 1),
        page("drink", drink, 2),
        { kind: "familiarity", answer: extra.familiarity ?? "no", ms: 4000, timestampIso },
        { kind: "end", language, materialVersion: WASON_MATERIAL_VERSIONS[language], uiLanguage: language, seed, repeat: extra.repeat === true, deviceSeenBefore: extra.deviceSeenBefore === true, wakeLockApi: extra.wakeLockApi !== false, timestampIso }
    ]
}
const summaryOf = (records: WasonRecord[]) => computeWasonSummary(records) as unknown as Record<string, unknown>
const person = (letter: WasonRole[] | "skip", drink: WasonRole[] | "skip", extra: Parameters<typeof run>[2] & { letterHidden?: number; drinkHidden?: number } = {}) =>
    summaryOf(run({ choice: letter, hiddenMs: extra.letterHidden }, { choice: drink, hiddenMs: extra.drinkHidden }, extra))
const presenterOf = (summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData(TASK, summaries, {}, excluded) as InstructorPresenterSnapshot

const SPEC_KEYS = [
    "language", "materialVersion", "seed", "letterOrder", "drinkOrder", "letterCards", "drinkCards", "letterPattern", "drinkPattern",
    "letterCorrect", "drinkCorrect", "letterP", "letterNotP", "letterQ", "letterNotQ", "drinkP", "drinkNotP", "drinkQ", "drinkNotQ",
    "letterStatus", "drinkStatus", "letterValid", "drinkValid", "letterMs", "drinkMs", "letterChanges", "drinkChanges",
    "letterHiddenMs", "drinkHiddenMs", "letterBlurs", "drinkBlurs", "bothValid", "contentDifference", "familiarity",
    "deviceSeenBefore", "wakeLockApi", "complete", "repeat", "qualityExclude", "suspectCount", "timeoutRate", "timeoutWarning", "suspectWarning"
]

// --- material -------------------------------------------------------------------

test("the material: two problems with four cards each, by role, in both languages, verbatim from the specification", () => {
    const enMaterial = WASON_MATERIALS.en
    const deMaterial = WASON_MATERIALS.de
    assert.deepEqual(enMaterial.problems.letter.faces, { P: "E", NP: "K", Q: "4", NQ: "7" })
    assert.deepEqual(deMaterial.problems.letter.faces, { P: "E", NP: "K", Q: "4", NQ: "7" })
    assert.deepEqual(enMaterial.problems.drink.faces, { P: "drinking beer", NP: "drinking cola", Q: `25${NB}years old`, NQ: `15${NB}years old` })
    assert.deepEqual(deMaterial.problems.drink.faces, { P: "trinkt Bier", NP: "trinkt Cola", Q: `25${NB}Jahre alt`, NQ: `15${NB}Jahre alt` })
    assert.equal(deMaterial.problems.letter.rule, "Regel: Wenn auf einer Seite einer Karte ein Vokal steht, dann steht auf ihrer anderen Seite eine gerade Zahl.")
    assert.equal(enMaterial.problems.letter.rule, "Rule: If a card has a vowel on one side, then it has an even number on its other side.")
    assert.equal(deMaterial.problems.drink.rule, `Regel: Wenn eine Person Bier trinkt, dann muss sie mindestens 18${NB}Jahre alt sein.`)
    assert.equal(enMaterial.problems.drink.rule, `Rule: If a person is drinking beer, then they must be at least 18${NB}years old.`)
    assert.equal(deMaterial.problems.letter.question, "Welche Karte oder welche Karten musst du umdrehen, um herauszufinden, ob die Regel für diese vier Karten stimmt oder nicht? Wähle nur die Karten, die du dafür unbedingt umdrehen musst.")
    assert.equal(enMaterial.problems.drink.question, "Which card or cards must you turn over to find out whether anyone is breaking the rule? Select only the cards you really need to turn over.")
    assert.equal(deMaterial.problems.letter.progress, "Aufgabe 1 von 2")
    assert.equal(enMaterial.problems.drink.progress, "Problem 2 of 2")
    assert.equal(deMaterial.familiarity.question, "Kanntest du schon vor heute eine Aufgabe mit vier Karten und einer Wenn-dann-Regel wie diese, zum Beispiel aus einer Lehrveranstaltung, einem Buch oder einem Video?")
    assert.deepEqual(enMaterial.familiarity.options, { yes: "Yes", no: "No", unsure: "Not sure" })
    assert.equal(deMaterial.saved, "Deine Antworten sind gespeichert.")
    assert.equal(enMaterial.cardName("letter", "E"), "Card E")
    assert.equal(enMaterial.cardName("drink", "drinking beer"), "Card: drinking beer")
    assert.equal(deMaterial.cardName("drink", "trinkt Bier"), "Karte: trinkt Bier")
    assert.equal(deMaterial.selectedLine("E und 7"), "Ausgewählt: E und 7")
    // the reasons: lead and rest make the specification's sentence
    assert.equal(wasonReasonSentence(deMaterial.problems.letter.reasons.P), "Muss umgedreht werden: Steht hinten eine ungerade Zahl, ist die Regel verletzt.")
    assert.equal(wasonReasonSentence(enMaterial.problems.drink.reasons.Q), "Not needed: at 25 the person never breaks the rule, whatever they drink.")
    assert.equal(wasonReasonSentence(deMaterial.problems.drink.reasons.NQ), "Muss umgedreht werden: Trinkt die Person Bier, ist die Regel verletzt.")
    for (const material of [enMaterial, deMaterial]) {
        for (const problem of WASON_PROBLEMS) {
            for (const role of WASON_CANONICAL_ROLES) {
                const needed = WASON_NEEDED_ROLES.includes(role)
                assert.equal(material.problems[problem].reasons[role].lead, needed ? (material.language === "de" ? "Muss umgedreht werden" : "Must be turned over") : (material.language === "de" ? "Nicht nötig" : "Not needed"))
            }
        }
    }
    assert.equal(WASON_MATERIAL_VERSIONS.de, "wason-de-1")
    assert.equal(WASON_MATERIAL_VERSIONS.en, "wason-en-1")
    assert.equal(deMaterial.materialVersion, "wason-de-1")
    // the device language decides; everything not German is English
    assert.equal(wasonLanguage("de"), "de")
    assert.equal(wasonLanguage("de-AT"), "de")
    assert.equal(wasonLanguage("en"), "en")
    assert.equal(wasonLanguage("fr"), "en")
    assert.equal(wasonLanguage(undefined), "en")
    assert.equal(getWasonMaterial("de").language, "de")
})

test("joinCardFaces: one card, two with 'and', three or four with commas and 'and' before the last, both languages", () => {
    assert.equal(joinCardFaces(["E"], "de"), "E")
    assert.equal(joinCardFaces(["E", "7"], "de"), "E und 7")
    assert.equal(joinCardFaces(["E", "4", "7"], "de"), "E, 4 und 7")
    assert.equal(joinCardFaces(["E", "K", "4", "7"], "de"), "E, K, 4 und 7")
    assert.equal(joinCardFaces(["E"], "en"), "E")
    assert.equal(joinCardFaces(["E", "7"], "en"), "E and 7")
    assert.equal(joinCardFaces(["E", "4", "7"], "en"), "E, 4 and 7")
    assert.equal(joinCardFaces(["E", "K", "4", "7"], "en"), "E, K, 4 and 7")
    assert.equal(joinCardFaces(["trinkt Bier", `15${NB}Jahre alt`], "de"), `trinkt Bier und 15${NB}Jahre alt`)
    assert.equal(joinCardFaces([], "en"), "")
})

test("no card or rule text of either pool equals a runtime-copy key, and the German interface leaves every material text as it is", () => {
    const keys = new Set<string>()
    for (const taskName of Object.keys(TASK_RUNTIME_COPY_DE)) {
        for (const section of RUNTIME_SECTIONS) {
            const table = getRuntimeReplacementTable("de", taskName, section)
            for (const key of Object.keys(table.exact)) keys.add(key)
            for (const [key] of table.substringEntries) keys.add(key)
        }
    }
    for (const language of MATERIAL_LANGUAGES) {
        for (const text of wasonStimulusTexts(WASON_MATERIALS[language])) assert.ok(!keys.has(text), `${text} is a runtime-copy key`)
    }
    for (const face of ["E", "K", "4", "7"]) assert.ok(!keys.has(face), face)
    // every text the runner, the result and the panel render in German stays unchanged
    const material = WASON_MATERIALS.de
    const rendered = [
        ...wasonStimulusTexts(material),
        material.hint, material.noneSelected, material.selectedLine("E und 7"), material.selectedWord, material.save, material.skip,
        // every card's name: the runner's buttons and the result view's screen-reader names
        ...WASON_PROBLEMS.flatMap((problem) => WASON_CANONICAL_ROLES.map((role) => material.cardName(problem, material.problems[problem].faces[role]))),
        material.familiarity.heading, material.familiarity.question, ...Object.values(material.familiarity.options), material.familiarity.save, material.familiarity.skip, material.saved,
        material.result.title, material.result.chose, material.result.notChose, material.result.selection("E und 4", "E und 7"), material.result.matches(true), material.result.matches(false),
        material.result.skipped, material.result.pageLeft, material.result.carryOver, material.result.familiarity("Nicht sicher"), ...Object.values(material.result.familiarityAnswers),
        material.panel.question, material.panel.show, material.panel.hide, material.panel.closing,
        ...WASON_PROBLEMS.flatMap((problem) => [material.problems[problem].name, material.problems[problem].resultHeading, ...WASON_CANONICAL_ROLES.flatMap((role) => [material.problems[problem].reasons[role].lead, material.problems[problem].reasons[role].rest])])
    ]
    for (const section of RUNTIME_SECTIONS) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const text of rendered) assert.equal(applyRuntimeReplacements(text, table), text, `${section}: ${text}`)
    }
    // the result view names each card for screen readers before its lines (the drawn card is aria-hidden)
    assert.deepEqual(
        WASON_PROBLEMS.flatMap((problem) => WASON_CANONICAL_ROLES.map((role) => material.cardName(problem, material.problems[problem].faces[role]))),
        ["Karte E", "Karte K", "Karte 4", "Karte 7", "Karte: trinkt Bier", "Karte: trinkt Cola", `Karte: 25${NB}Jahre alt`, `Karte: 15${NB}Jahre alt`]
    )
    const runnerSource = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/wason_selection.tsx"), "utf8")
    assert.match(runnerSource, /<span className="sr-only" data-wason-result-name="">\{material\.cardName\(problem, entry\.faces\[role\]\)\}<\/span>\s*<ResultCard /)
    // the instructions and the preview: English in the code, German by the runtime copy
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions")
    assert.equal(applyRuntimeReplacements("Four cards, one rule", instructions), "Vier Karten, eine Regel")
    assert.equal(applyRuntimeReplacements("How to answer", instructions), "So antwortest du")
    assert.equal(applyRuntimeReplacements("Problems: 2 and one short question", instructions), "Aufgaben: 2 und eine kurze Frage")
    assert.equal(
        applyRuntimeReplacements("You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.", instructions),
        "Du siehst gleich zweimal vier Karten und eine Regel. Überlege jedes Mal, welche Karten du umdrehen müsstest, um die Regel zu prüfen, und wähle genau diese aus. Es gibt kein Zeitlimit. Bitte arbeite allein, ohne im Internet zu suchen, und sprich erst nach der gemeinsamen Auflösung mit anderen darüber. Bleib bitte bis zum Ende auf dieser Seite. Zum Schluss folgt eine kurze Frage."
    )
    assert.equal(applyRuntimeReplacements("Two rules, four cards each", getRuntimeReplacementTable("de", TASK, "runner")), "Zwei Regeln, je vier Karten")
})

// every shipped string of the task: material, catalogue and library texts, the
// presenter's messages, the runtime copy and the wish
function shippedTexts(): string[] {
    const material = (value: WasonMaterial) => [
        ...wasonStimulusTexts(value), value.hint, value.noneSelected, value.selectedLine("E"), value.selectedWord, value.save, value.skip,
        value.familiarity.heading, value.familiarity.question, ...Object.values(value.familiarity.options), value.familiarity.save, value.familiarity.skip, value.saved,
        value.result.title, value.result.chose, value.result.notChose, value.result.selection("E", "E"), value.result.matches(true), value.result.skipped, value.result.pageLeft, value.result.carryOver,
        value.result.familiarity(""), ...Object.values(value.result.familiarityAnswers), value.panel.question, value.panel.show, value.panel.hide, value.panel.closing,
        ...WASON_PROBLEMS.flatMap((problem) => [value.problems[problem].name, value.problems[problem].resultHeading, ...WASON_CANONICAL_ROLES.map((role) => wasonReasonSentence(value.problems[problem].reasons[role]))])
    ]
    const messageTexts = (messages: Messages) => [
        ...leaves((messages.tasks as Record<string, Record<string, unknown>>).meta[TASK]),
        ...leaves((messages.tasks as Record<string, Record<string, unknown>>).library[TASK]),
        ...Object.entries((((messages.pages as Messages).instructorSession as Messages).results as Messages).presenter as Record<string, unknown>).flatMap(([, group]) =>
            group && typeof group === "object" ? Object.entries(group as Record<string, unknown>).filter(([key]) => key.startsWith("was") || key.startsWith("wason_selection")).flatMap(([, value]) => leaves(value)) : []),
        lookup(messages, `pages.instructorSession.projector.taskPanel.${TASK}`),
        lookup(messages, `pages.result.classComparison.taskCaptions.${TASK}`)
    ]
    const runtime = TASK_RUNTIME_COPY_DE[TASK]
    const runtimeTexts = RUNTIME_SECTIONS.flatMap((section) => Object.entries(runtime[section]?.exact ?? {}).flatMap(([key, value]) => [key, value]))
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    return [...material(WASON_MATERIALS.de), ...material(WASON_MATERIALS.en), ...messageTexts(en), ...messageTexts(de), ...runtimeTexts, wish.description.en, wish.description.de, wish.buildNote?.en ?? "", wish.buildNote?.de ?? ""]
}

test("no shipped text carries a verification marker, and every number keeps its unit on the same line", () => {
    const texts = shippedTexts()
    assert.ok(texts.length > 150, `${texts.length}`)
    const marker = /[(;]\s*zu prüfen|zu prüfen\s*\)|to verify/i
    const breakable = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
    // the task's own rule: a number and its years never break apart either
    const breakableAge = /\d (years|Jahre|Jahren|yrs|J\.)/u
    for (const text of texts) {
        assert.doesNotMatch(text, marker, text)
        assert.doesNotMatch(text, breakable, text)
        assert.doesNotMatch(text, breakableAge, text)
    }
    // "um die Regel zu prüfen" in the introduction and the principle stays allowed
    assert.ok(texts.some((text) => text.includes("um die Regel zu prüfen")))
    assert.ok(texts.some((text) => text.includes("um eine Regel zu prüfen")))
})

test("blindness: the runner's texts name neither Wason nor logic, nor whether an answer is right", () => {
    for (const [language, material] of Object.entries(WASON_MATERIALS)) {
        const runner = [
            ...wasonStimulusTexts(material), material.hint, material.noneSelected, material.selectedLine("E"), material.selectedWord, material.save, material.skip,
            material.familiarity.heading, material.familiarity.question, ...Object.values(material.familiarity.options), material.familiarity.save, material.familiarity.skip, material.saved,
            material.cardName("letter", "E"), material.cardName("drink", material.problems.drink.faces.P)
        ].join(" ")
        const forbidden = language === "de" ? /Wason|Logik|richtig|falsch|Falsifikation|Bestätigung/i : /Wason|logic|correct|wrong|falsification|confirmation/i
        assert.doesNotMatch(runner, forbidden, language)
    }
    // the instructions and the preview (English in the code and their German copy)
    const instructions = Object.entries(TASK_RUNTIME_COPY_DE[TASK].instructions?.exact ?? {}).flat().join(" ")
    assert.doesNotMatch(instructions, /Wason|Logik|logic|richtig|correct|falsch|wrong|Falsifikation|falsification|Bestätigung|confirmation|Matching|Konditional|conditional/i)
    // the neutral student names and the /try description
    assert.equal(taskDefinitions[TASK].displayName, "Four cards, one rule")
    assert.equal(lookup(de, `tasks.meta.${TASK}.displayName`), "Vier Karten, eine Regel")
    assert.equal(lookup(de, `tasks.meta.${TASK}.description`), "Zwei Regeln mit je vier Karten: Welche Karten müsste man umdrehen?")
    assert.equal(lookup(de, `tasks.library.${TASK}.principle`), "Karten auswählen, um eine Regel zu prüfen.")
})

// --- plan -------------------------------------------------------------------------

test("the card positions: a permutation of the four roles per problem, the same seed the same orders, all 24 orders over 2,000 seeds", () => {
    const letterOrders = new Set<string>()
    const drinkOrders = new Set<string>()
    for (let seed = 1; seed <= 2000; seed++) {
        const orders = wasonOrdersFromSeed(seed)
        for (const problem of WASON_PROBLEMS) {
            assert.equal(orders[problem].length, 4)
            assert.deepEqual([...orders[problem]].sort(), [...WASON_CANONICAL_ROLES].sort())
        }
        letterOrders.add(orders.letter.join(","))
        drinkOrders.add(orders.drink.join(","))
        assert.deepEqual(wasonOrdersFromSeed(seed), orders)
    }
    assert.equal(letterOrders.size, 24)
    assert.equal(drinkOrders.size, 24)
    // the summary keeps the screen order of each problem
    const summary = summaryOf(run({ choice: ["P"] }, { choice: ["Q"] }, { seed: 777 }))
    const orders = wasonOrdersFromSeed(777)
    assert.equal(summary.letterOrder, orders.letter.join(","))
    assert.equal(summary.drinkOrder, orders.drink.join(","))
    assert.equal(summary.seed, 777)
    // the two problems draw independently: not always the same order
    let same = 0
    for (let seed = 1; seed <= 500; seed++) {
        const pair = wasonOrdersFromSeed(seed)
        if (pair.letter.join() === pair.drink.join()) same += 1
    }
    assert.ok(same < 60, `${same}`)
    assert.equal(wasonOrderFrom(() => 0.999).length, 4)
    assert.deepEqual([...WASON_ROLES], [...WASON_CANONICAL_ROLES])
})

test("the page helpers: a second tap deselects, the live line names the cards in screen order, the hidden clock adds up spells", () => {
    let selected: WasonRole[] = []
    selected = wasonToggle(selected, "NQ")
    selected = wasonToggle(selected, "P")
    assert.deepEqual(wasonCanonical(selected), ["P", "NQ"])
    selected = wasonToggle(selected, "NQ")
    assert.deepEqual(selected, ["P"])
    assert.deepEqual(wasonInScreenOrder(["P", "NQ", "Q"], ["Q", "NP", "NQ", "P"]), ["Q", "NQ", "P"])
    assert.deepEqual(wasonCanonical(["NQ", "P", "P", "x"]), ["P", "NQ"])
    // the hidden time: two spells, one still running at the end (both clocks alike)
    const at = (ms: number) => ({ wall: 1_700_000_000_000 + ms, mono: ms })
    const clock = createWasonHiddenClock(at(1000), false)
    clock.hide(at(2000))
    clock.show(at(4500))
    clock.hide(at(5000))
    clock.hide(at(5500))
    assert.equal(clock.total(at(6000)), 3500)
    clock.show(at(7000))
    assert.equal(clock.total(at(9000)), 4500)
    // a page that appears hidden counts from its start
    const hiddenAtStart = createWasonHiddenClock(at(100), true)
    hiddenAtStart.show(at(2100))
    assert.equal(hiddenAtStart.total(at(5000)), 2000)
})

test("the hidden clock: a phone that sleeps while the screen is locked (the monotonic clock stands still) still counts the whole spell; a clock set back never shortens one", () => {
    // problem 1: 3 s awake, then a 60-s screen lock during which performance.now() stood still (0.4 s)
    const sleeping = createWasonHiddenClock({ wall: 10_000, mono: 500 }, false)
    sleeping.hide({ wall: 13_000, mono: 3_500 })
    sleeping.show({ wall: 73_000, mono: 3_900 })
    assert.equal(sleeping.total({ wall: 80_000, mono: 10_900 }), 60_000)
    // the answer saved after it is pageLeft (the monotonic clock alone would give 400 ms: answered)
    const hiddenMs = sleeping.total({ wall: 80_000, mono: 10_900 })
    assert.ok(hiddenMs >= WASON_TIMING.HIDDEN_LIMIT_MS)
    assert.equal(person(["P", "NQ"], ["P", "NQ"], { letterHidden: hiddenMs }).letterStatus, "pageLeft")
    // a spell still running when the answer is saved counts the same way
    const running = createWasonHiddenClock({ wall: 0, mono: 0 }, false)
    running.hide({ wall: 1_000, mono: 1_000 })
    assert.equal(running.total({ wall: 31_000, mono: 1_200 }), 30_000)
    // the wall clock set back by 10 s during a 6-s spell: the monotonic span counts
    const setBack = createWasonHiddenClock({ wall: 50_000, mono: 0 }, false)
    setBack.hide({ wall: 51_000, mono: 1_000 })
    setBack.show({ wall: 47_000, mono: 7_000 })
    assert.equal(setBack.total({ wall: 48_000, mono: 8_000 }), 6_000)
    // a page that appears hidden on a sleeping phone counts from its start on the wall clock
    const asleepAtStart = createWasonHiddenClock({ wall: 0, mono: 0 }, true)
    asleepAtStart.show({ wall: 20_000, mono: 100 })
    assert.equal(asleepAtStart.total({ wall: 25_000, mono: 5_100 }), 20_000)
    // the runner reads both clocks for the hidden time and keeps the page's own times on the monotonic one
    const runner = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/wason_selection.tsx"), "utf8")
    assert.match(runner, /const clockNow = \(\): WasonClockReading => \(\{ wall: Date\.now\(\), mono: performance\.now\(\) \}\)/)
    assert.match(runner, /createWasonHiddenClock\(start, document\.hidden\)/)
    assert.match(runner, /hiddenMs: clockRef\.current\?\.total\(now\) \?\? 0/)
    assert.doesNotMatch(runner, /clockRef\.current\?\.(hide|show|total)\(performance\.now\(\)\)/)
})

// --- scoring --------------------------------------------------------------------

test("scoring: all 15 non-empty selections give their pattern; only P and NQ is solved; a skip gives nulls", () => {
    assert.equal(WASON_NONEMPTY_SELECTIONS.length, 15)
    assert.equal(WASON_OTHER_SELECTIONS.length, 10)
    const expected: Record<string, WasonPattern> = { "P+NQ": "pNotQ", "P+Q": "pQ", P: "pOnly", "P+Q+NQ": "pQNotQ", "P+NP+Q+NQ": "all" }
    const seen = new Set<string>()
    for (const roles of WASON_NONEMPTY_SELECTIONS) {
        const key = roles.join("+")
        seen.add(key)
        const pattern = wasonPatternOf(roles)
        assert.equal(pattern, expected[key] ?? "other", key)
        const summary = summaryOf(run({ choice: roles }, { choice: roles }))
        assert.equal(summary.letterCards, key)
        assert.equal(summary.letterPattern, pattern)
        assert.equal(summary.drinkPattern, pattern)
        assert.equal(summary.letterCorrect, key === "P+NQ" ? 100 : 0, key)
        assert.equal(summary.drinkCorrect, key === "P+NQ" ? 100 : 0, key)
        assert.equal(summary.letterP, roles.includes("P") ? 100 : 0)
        assert.equal(summary.letterNotP, roles.includes("NP") ? 100 : 0)
        assert.equal(summary.letterQ, roles.includes("Q") ? 100 : 0)
        assert.equal(summary.letterNotQ, roles.includes("NQ") ? 100 : 0)
        assert.equal(summary.drinkNotQ, roles.includes("NQ") ? 100 : 0)
    }
    assert.equal(seen.size, 15)
    assert.equal(wasonPatternOf([]), null)
    const skipped = summaryOf(run({ choice: "skip" }, { choice: ["P", "NQ"] }))
    for (const key of ["letterCards", "letterPattern", "letterCorrect", "letterP", "letterNotP", "letterQ", "letterNotQ"]) assert.equal(skipped[key], null, key)
    assert.equal(skipped.letterStatus, "skipped")
    assert.equal(skipped.letterValid, false)
    // the time, toggles, hidden time and blurs of a skipped page stay
    const timed = summaryOf(run({ choice: "skip", ms: 41234.4, changes: 3, hiddenMs: 1200, blurs: 2 }, { choice: ["P"] }))
    assert.equal(timed.letterMs, 41234)
    assert.equal(timed.letterChanges, 3)
    assert.equal(timed.letterHiddenMs, 1200)
    assert.equal(timed.letterBlurs, 2)
    // a saved page without a card is no answer (the button is locked without one)
    const empty = computeWasonSummary([{ kind: "problem", problem: "letter", position: 1, order: ["P", "NP", "Q", "NQ"], selected: [], status: "answered", ms: 1000, changes: 0, hiddenMs: 0, blurs: 0, timestampIso: "x" }])
    assert.equal(empty.letterStatus, "skipped")
    assert.equal(empty.letterCorrect, null)
})

test("the summary: exactly the specification's 43 keys plus skipped and uiLanguage; the difference, complete, the familiarity and the quality fields", () => {
    const summary = summaryOf(run({ choice: ["P", "Q"] }, { choice: ["P", "NQ"] }, { familiarity: "unsure", language: "de" }))
    const keys = Object.keys(summary)
    assert.equal(SPEC_KEYS.length, 43)
    assert.deepEqual([...keys].sort(), [...SPEC_KEYS, "skipped", "uiLanguage"].sort())
    assert.equal(keys.length, 45)
    assert.equal(summary.contentDifference, 100)
    assert.equal(summary.bothValid, true)
    assert.equal(summary.complete, true)
    assert.equal(summary.skipped, false)
    assert.equal(summary.familiarity, "unsure")
    assert.equal(summary.language, "de")
    assert.equal(summary.uiLanguage, "de")
    assert.equal(summary.materialVersion, "wason-de-1")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.timeoutWarning, false)
    assert.equal(summary.suspectWarning, false)
    assert.equal(summary.qualityExclude, false)
    assert.equal(summaryOf(run({ choice: ["P", "NQ"] }, { choice: ["P"] })).contentDifference, -100)
    assert.equal(summaryOf(run({ choice: ["P", "NQ"] }, { choice: ["P", "NQ"] })).contentDifference, 0)
    assert.equal(summaryOf(run({ choice: ["P"] }, { choice: ["Q"] })).contentDifference, 0)
    assert.equal(summaryOf(run({ choice: ["P"] }, { choice: "skip" })).contentDifference, null)
    // a repeat is out of every class figure; the device marker is descriptive only
    const repeat = summaryOf(run({ choice: ["P"] }, { choice: ["P"] }, { repeat: true }))
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    const seen = summaryOf(run({ choice: ["P"] }, { choice: ["P"] }, { deviceSeenBefore: true, wakeLockApi: false }))
    assert.equal(seen.deviceSeenBefore, true)
    assert.equal(seen.qualityExclude, false)
    assert.equal(seen.wakeLockApi, false)
    // nothing answered at all: skipped (the held line "You are done")
    const nothing = summaryOf(run({ choice: "skip" }, { choice: "skip" }, { familiarity: "skipped" }))
    assert.equal(nothing.skipped, true)
    assert.equal(nothing.complete, false)
    assert.equal(summaryOf(run({ choice: "skip" }, { choice: "skip" }, { familiarity: "no" })).skipped, false)
})

test("leaving the page: 5 s or more hidden makes a saved answer pageLeft; a skip goes first; 5 s during problem 1 also voids the drinks answer", () => {
    assert.equal(WASON_TIMING.HIDDEN_LIMIT_MS, 5000)
    // 6 s hidden during problem 1: pageLeft, not valid; the drinks answer is saved but not valid (carry-over)
    const left = person(["P", "NQ"], ["P", "NQ"], { letterHidden: 6000 })
    assert.equal(left.letterStatus, "pageLeft")
    assert.equal(left.letterValid, false)
    assert.equal(left.letterCorrect, 100)
    assert.equal(left.letterCards, "P+NQ")
    assert.equal(left.drinkStatus, "answered")
    assert.equal(left.drinkValid, false)
    assert.equal(left.bothValid, false)
    assert.equal(left.contentDifference, null)
    assert.equal(left.complete, true)
    assert.equal(wasonIsCarryOver(left), true)
    // 2 s hidden: answered and valid
    const short = person(["P", "NQ"], ["P", "NQ"], { letterHidden: 2000 })
    assert.equal(short.letterStatus, "answered")
    assert.equal(short.drinkValid, true)
    assert.equal(wasonIsCarryOver(short), false)
    // the limit itself: 4,999 ms counts, 5,000 ms does not
    assert.equal(person(["P"], ["P"], { letterHidden: 4999 }).letterStatus, "answered")
    assert.equal(person(["P"], ["P"], { letterHidden: 5000 }).letterStatus, "pageLeft")
    // a skip after 6 s hidden stays skipped (precedence), and still voids the drinks answer
    const skipped = person("skip", ["P", "NQ"], { letterHidden: 6000 })
    assert.equal(skipped.letterStatus, "skipped")
    assert.equal(skipped.drinkStatus, "answered")
    assert.equal(skipped.drinkValid, false)
    // hidden during problem 2 only: the drinks answer is pageLeft, the letter answer counts
    const drinkLeft = person(["P"], ["P", "NQ"], { drinkHidden: 9000 })
    assert.equal(drinkLeft.letterValid, true)
    assert.equal(drinkLeft.drinkStatus, "pageLeft")
    assert.equal(drinkLeft.drinkValid, false)
    assert.equal(wasonIsCarryOver(drinkLeft), false)
    // the own result's carry-over sentence: under every saved drinks answer after 5 s or more hidden in
    // problem 1 (the specification's "saved": answered or pageLeft), never under a skipped one
    assert.equal(wasonShowsCarryOver(left), true)
    assert.equal(wasonShowsCarryOver(skipped), true)
    assert.equal(wasonShowsCarryOver(short), false)
    assert.equal(wasonShowsCarryOver(drinkLeft), false)
    const bothLeft = person(["P", "NQ"], ["P", "NQ"], { letterHidden: 6000, drinkHidden: 7000 })
    assert.equal(bothLeft.drinkStatus, "pageLeft")
    assert.equal(wasonShowsCarryOver(bothLeft), true)
    // the methods block counts that answer once, under its own row (pageLeft), not as a carry-over
    assert.equal(wasonIsCarryOver(bothLeft), false)
    assert.equal(wasonShowsCarryOver(person(["P"], "skip", { letterHidden: 6000 })), false)
})

test("the worst case keeps the server's limits: at most 50 keys, strings of at most 400 characters, a body of at most 16 KB", () => {
    const worst = summaryOf(run({ choice: ["P", "NP", "Q", "NQ"], ms: 9_999_999, changes: 9999, hiddenMs: 9_999_999, blurs: 9999 }, { choice: ["P", "NP", "Q", "NQ"], ms: 9_999_999, changes: 9999, hiddenMs: 9_999_999, blurs: 9999 }, { familiarity: "unsure", language: "de", seed: 2147483647 }))
    const keys = Object.keys(worst)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
        assert.ok(value === null || ["string", "number", "boolean"].includes(typeof value), key)
    }
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABCD12", clientId: "c", summaryId: "s", taskName: TASK, taskVersion: WASON_TASK_VERSION, summary: worst,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 3, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z"
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024)
    assert.equal(worst.suspectCount, 0)
    assert.equal(worst.timeoutRate, 0)
})

test("the screen wake lock as the runner uses it: requested per problem page, renewed on return, released after problem 2; a browser without it runs on", async () => {
    let requests = 0
    let released = 0
    const sentinel = (): ScreenWakeLockSentinelLike => {
        let done = false
        return { get released() { return done }, release: async () => { done = true; released += 1 } }
    }
    let current: ScreenWakeLockSentinelLike | null = null
    const api: ScreenWakeLockApiLike = { request: async () => { requests += 1; current = sentinel(); return current } }
    const lock = createScreenWakeLock(() => api)
    lock.request()
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(requests, 1)
    // the page was hidden: the browser dropped the lock; back to visible renews it
    await current!.release()
    lock.renew()
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(requests, 2)
    // problem 2's first frame asks again (the lock is still held: no second request)
    lock.request()
    assert.equal(requests, 2)
    lock.release()
    assert.equal(lock.wanted, false)
    assert.ok(released >= 2)
    // without the API nothing happens and nothing throws
    const none = createScreenWakeLock(() => null)
    none.request()
    none.renew()
    none.release()
    assert.equal(browserScreenWakeLock(), null)
})

test("the markers: the session run's repeat marker and the language-free material marker of a year", () => {
    const key = repeatMarkerKey(TASK, { kind: "session", sessionCode: "WAS045", runId: "r1" })
    assert.ok(key)
    assert.equal(repeatMarkerKey(TASK, { kind: "try" }), null)
    const material = materialMarkerKey(TASK, "cards-1")
    assert.equal(material, "classperiment.materialSeen:wason_selection:cards-1")
    assert.equal(hasRepeatMarker(key), false)
    setRepeatMarker(key)
    assert.equal(hasRepeatMarker(key), true)
    setRepeatMarker(material)
    assert.equal(hasRepeatMarker(material), true)
})

// --- class view -------------------------------------------------------------------

function classOf(): Array<Record<string, unknown>> {
    return [
        person(["P", "NQ"], ["P", "NQ"], { familiarity: "yes" }),
        person(["P", "Q"], ["P", "NQ"], { familiarity: "no" }),
        person(["P", "Q"], ["P", "NQ"], { familiarity: "no", language: "de" }),
        person(["P"], ["P", "Q"], { familiarity: "no" }),
        person(["P", "Q", "NQ"], ["P", "NQ"], { familiarity: "unsure" }),
        person(["P", "NP", "Q", "NQ"], ["P"], { familiarity: "no" }),
        person(["NP"], ["P", "NQ"], { familiarity: "skipped" }),
        person("skip", ["P", "NQ"], { familiarity: "no" }),
        person(["P", "NQ"], ["P", "NQ"], { familiarity: "no", letterHidden: 7000 }),
        person(["P", "Q"], "skip", { familiarity: "no" }),
        person(["P", "Q"], ["P", "NQ"], { familiarity: "yes", drinkHidden: 6000 })
    ]
}

test("the class view: the hero share of p and not-q (Wilson), eight bars with their own n, the 6 x 2 pattern table, the cards", () => {
    const summaries = classOf()
    const presenter = presenterOf(summaries)
    // valid letter answers: all but the skip and the hidden page (9); solved: 1 (the first person)
    const hero = presenter.hero.metric!
    assert.equal(hero.count, 9)
    assert.ok(Math.abs(hero.mean - (100 / 9)) < 1e-9)
    assert.ok(hero.ciLow > 0 && hero.ciLow < hero.mean && hero.ciHigh > hero.mean && hero.ciHigh < 100)
    assert.equal(presenter.smallGroup, true)
    assert.equal(presenter.smallGroupKey, `${PRESENTER}.smallGroupNotes.wason_selection`)
    // the figure: 8 series, the letter rule over its 9, the drinks rule over its own valid answers
    const plot = presenter.plot!
    assert.equal(plot.series.length, 8)
    assert.deepEqual(plot.groups?.map((group) => group.seriesIds), [["lP", "lNP", "lQ", "lNQ"], ["dP", "dNP", "dQ", "dNQ"]])
    const byId = Object.fromEntries(plot.series.map((series) => [series.id, series.metric!]))
    for (const id of ["lP", "lNP", "lQ", "lNQ"]) assert.equal(byId[id].count, 9, id)
    // drinks valid: not the skip, not the hidden drinks page, not the carry-over: 8
    for (const id of ["dP", "dNP", "dQ", "dNQ"]) assert.equal(byId[id].count, 8, id)
    assert.ok(Math.abs(byId.lP.mean - (800 / 9)) < 1e-9)
    assert.ok(Math.abs(byId.lNQ.mean - (300 / 9)) < 1e-9)
    assert.equal(plot.bars, true)
    assert.equal(plot.showCounts, true)
    assert.equal(plot.domain, "percent")
    assert.equal(plot.titleKey, `${PRESENTER}.labels.wasPlotTitle`)
    // the pattern table: 6 rows x 2 columns, counts of valid answers
    const table = presenter.levelCounts!
    assert.deepEqual(table.rows.map((row) => row.id), ["pNotQ", "pQ", "pOnly", "pQNotQ", "all", "other"])
    assert.deepEqual(table.columns.map((column) => column.id), ["letter", "drink"])
    assert.equal(table.projectorWhenEmpty, true)
    const rows = Object.fromEntries(table.rows.map((row) => [row.id, row.totals]))
    assert.deepEqual(rows, { pNotQ: [1, 6], pQ: [4, 1], pOnly: [1, 1], pQNotQ: [1, 0], all: [1, 0], other: [1, 0] })
    assert.deepEqual(wasonPatternCounts(summaries).pNotQ, { letter: 1, drink: 6 })
    // card 1: the drinks share over the valid drinks answers (Wilson); card 2: the difference of the same persons
    const [drinkCard, differenceCard] = presenter.cards
    assert.equal(drinkCard.metric!.count, 8)
    assert.equal(drinkCard.metric!.mean, 75)
    const both = summaries.filter((summary) => summary.bothValid === true)
    assert.equal(differenceCard.metric!.count, both.length)
    const differences = both.map((summary) => summary.contentDifference as number)
    assert.ok(Math.abs(differenceCard.metric!.mean - differences.reduce((sum, value) => sum + value, 0) / differences.length) < 1e-9)
    assert.ok(differenceCard.metric!.ciLow >= -100 && differenceCard.metric!.ciHigh <= 100)
    assert.equal(differenceCard.value.signed, true)
    assert.deepEqual(differenceCard.value.bounds, { min: -100, max: 100 })
    // the main-result line: the reasons of the runs without a letter value
    const reasons = Object.fromEntries((presenter.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.deepEqual(reasons, { repeat: 0, letterSkipped: 1, letterPageLeft: 1 })
    // the further figure by prior knowledge, in its disclosure
    const familiarity = presenter.supplementary?.find((figure) => figure.id === "familiarity")
    assert.ok(familiarity)
    assert.equal(familiarity!.disclosure?.id, "familiarity")
    assert.equal(familiarity!.plot.series.length, 6)
    const yesLetter = familiarity!.plot.series.find((series) => series.id === "letter-yes")!.metric!
    assert.equal(yesLetter.count, 2)
    assert.equal(yesLetter.mean, 50)
})

test("the lines under the figure: valid answers, the same persons (2, or 2b when all share one difference), the closing question", () => {
    const lines = wasonAnnotations(classOf())
    const counts = lines.find((line) => line.id === "wasonCounts")!
    assert.deepEqual(counts.params, { letter: 9, drink: 8, both: 7 })
    const concordance = lines.find((line) => line.id === "wasonConcordance")!
    assert.equal(concordance.key, `${PRESENTER}.annotations.wason_selection_concordance`)
    assert.deepEqual(concordance.params, { both: 7, bothRight: 1, drinkOnly: 4, letterOnly: 0, neither: 2 })
    const familiarity = lines.find((line) => line.id === "wasonFamiliarity")!
    assert.deepEqual(familiarity.params, { yes: 2, answered: 10, unsure: 1 })
    // three persons who all solved only the drinks rule: 2b instead of 2
    const same = [person(["P", "Q"], ["P", "NQ"]), person(["P"], ["P", "NQ"]), person(["P", "Q"], ["P", "NQ"])]
    for (const summary of same) assert.equal(summary.contentDifference, 100)
    const sameLines = wasonAnnotations(same)
    assert.ok(sameLines.some((line) => line.id === "wasonConcordanceSame" && line.key === `${PRESENTER}.annotations.wason_selection_concordanceSame`))
    assert.ok(!sameLines.some((line) => line.id === "wasonConcordance"))
    assert.equal(wasonConcordance(same).allSame, true)
    // one person: line 2, never 2b
    const one = wasonAnnotations([person(["P", "Q"], ["P", "NQ"])])
    assert.ok(one.some((line) => line.id === "wasonConcordance"))
    // nobody with both answers and no closing answer: only line 1
    const bare = wasonAnnotations([person(["P"], "skip", { familiarity: "skipped" })])
    assert.deepEqual(bare.map((line) => line.id), ["wasonCounts"])
    assert.deepEqual(wasonFamiliarityCounts(classOf()), { yes: 2, no: 7, unsure: 1, skipped: 1, answered: 10 })
    // the dashboard presenter carries the same lines
    assert.deepEqual(presenterOf(same).annotations?.map((line) => line.id), sameLines.map((line) => line.id))
})

test("empty and small groups: nobody valid, only drinks answers, only repeats, one person, two to nine persons", () => {
    // nobody with a valid letter answer, no drinks answer either
    const none = presenterOf([person("skip", "skip")])
    assert.equal(none.emptyKey, `${PRESENTER}.emptyStates.wason_selection`)
    assert.equal(none.plot, null)
    assert.deepEqual(none.cards, [])
    assert.ok(none.levelCounts)
    assert.ok(none.methods)
    // only drinks answers: the table still shows them
    const drinkOnly = presenterOf([person("skip", ["P", "NQ"]), person(["P"], ["P"], { letterHidden: 8000 })])
    assert.equal(drinkOnly.emptyKey, `${PRESENTER}.emptyStates.wason_selection_drinkOnly`)
    assert.equal(drinkOnly.plot, null)
    assert.equal(drinkOnly.levelCounts?.rows.find((row) => row.id === "pNotQ")?.totals[1], 1)
    assert.equal(drinkOnly.levelCounts?.rows.reduce((sum, row) => sum + row.totals[0], 0), 0)
    assert.ok(drinkOnly.annotations?.some((line) => line.id === "wasonCounts"))
    assert.equal(wasonEmptyKey([person("skip", ["P", "NQ"])]), `${PRESENTER}.emptyStates.wason_selection_drinkOnly`)
    // only repeats: the text, the main-result line and the methods block
    const repeats = presenterOf([], [person(["P", "NQ"], ["P", "NQ"], { repeat: true }), person(["P"], ["P"], { repeat: true })])
    assert.equal(repeats.emptyKey, `${PRESENTER}.emptyStates.wason_selection_allExcluded`)
    assert.equal(repeats.methods?.rows.find((row) => row.id === "repeats")?.amount, 2)
    assert.equal(repeats.mainResult?.reasons?.find((reason) => reason.id === "repeat")?.count, 2)
    // one person: a single observation, no small-group line
    const single = presenterOf([person(["P", "NQ"], ["P", "NQ"])])
    assert.equal(single.singleObservation, true)
    assert.equal(single.smallGroup, undefined)
    // two to nine: the small-group line; ten: none
    const small = presenterOf([person(["P"], ["P"]), person(["P", "Q"], ["P", "NQ"])])
    assert.equal(small.smallGroup, true)
    const ten = presenterOf(Array.from({ length: WASON_SMALL_GROUP_LIMIT }, () => person(["P", "Q"], ["P", "NQ"])))
    assert.equal(ten.smallGroup, undefined)
    assert.equal(WASON_SMALL_GROUP_LIMIT, 10)
    // the familiarity figure keeps its text while nobody is in it
    const noFamiliarity = presenterOf([person(["P"], ["P"], { familiarity: "skipped" })])
    const figure = noFamiliarity.supplementary?.find((item) => item.id === "familiarity")
    assert.equal(figure?.emptyKey, `${PRESENTER}.emptyStates.wason_selection_familiarity`)
})

test("the methods block: runs per material, valid, skipped and hidden-page answers per rule, the carry-over, repeats, the closing question, the times; the mixed-language warning", () => {
    const presenter = presenterOf(classOf(), [person(["P"], ["P"], { repeat: true })])
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row.amount]))
    assert.deepEqual(rows, {
        runsDe: 1, runsEn: 10, letterValid: 9, drinkValid: 8, letterSkipped: 1, drinkSkipped: 1, letterPageLeft: 1, drinkPageLeft: 1,
        drinkCarryOver: 1, noWakeLock: 0, repeats: 1, deviceSeen: 0, famYes: 2, famNo: 7, famUnsure: 1, famSkipped: 1, letterMs: 30000, drinkMs: 30000
    })
    assert.deepEqual(presenter.methods?.warnings.map((warning) => warning.id), ["mixedLanguages"])
    assert.equal(presenterOf([person(["P"], ["P"])]).methods?.warnings.length, 0)
    assert.equal(presenter.methods?.rows.find((row) => row.id === "letterMs")?.value.grouping, true)
})

test("the presenter's message keys exist in both languages; the definition is registered with the task", () => {
    assert.equal(getPresenterDefinition(TASK), wasonSelectionPresenter)
    const keys = [
        `${PRESENTER}.axes.wasCardShare`, `${PRESENTER}.axes.wasSolvedShare`,
        `${PRESENTER}.emptyStates.wason_selection`, `${PRESENTER}.emptyStates.wason_selection_drinkOnly`, `${PRESENTER}.emptyStates.wason_selection_allExcluded`, `${PRESENTER}.emptyStates.wason_selection_familiarity`,
        `${PRESENTER}.smallGroupNotes.wason_selection`, `${PRESENTER}.levelCountsDescriptions.wason_selection`, `${PRESENTER}.supplementaryDescriptions.wason_selection_familiarity`,
        `${PRESENTER}.methodsDescriptions.wason_selection`, `${PRESENTER}.methodsWarnings.wason_selection_mixedLanguages`,
        `${PRESENTER}.annotations.wason_selection_counts`, `${PRESENTER}.annotations.wason_selection_concordance`, `${PRESENTER}.annotations.wason_selection_concordanceSame`, `${PRESENTER}.annotations.wason_selection_familiarity`,
        "pages.instructorSession.projector.taskPanel.wason_selection", "pages.result.classComparison.taskCaptions.wason_selection"
    ]
    for (const key of keys) {
        assert.ok(lookup(en, key).length > 0, key)
        assert.ok(lookup(de, key).length > 0, key)
    }
    // the specification's wording of the key texts
    assert.equal(lookup(de, `${PRESENTER}.smallGroupNotes.wason_selection`), "Kleine Gruppe – der Anteil kann deutlich schwanken.")
    assert.equal(lookup(en, `${PRESENTER}.emptyStates.wason_selection`), "As soon as someone has answered and saved the letter rule, the share of correct selections appears here.")
    assert.equal(lookup(de, `${PRESENTER}.emptyStates.wason_selection_drinkOnly`), "Noch keine gültige Antwort zur Buchstabenregel. Die Tabelle „Auswahlmuster“ zeigt schon die Antworten zur Getränkeregel.")
    assert.equal(lookup(de, `${PRESENTER}.annotations.wason_selection_counts`), "Gültig: Buchstabenregel {letter} · Getränkeregel {drink} · beide {both}")
    assert.ok(lookup(en, `${PRESENTER}.annotations.wason_selection_concordanceSame`).endsWith(" All have the same difference, so the interval of the difference has zero width and shows no certainty."))
    // as the dashboard and the projector say them: line 2b ends the counts with a full stop before its
    // note; the German line 3 agrees with one person ("kannte 1 von 12 Personen")
    const say = (messages: Messages, locale: string) => createTranslator({ locale, messages: messages as never }) as unknown as (key: string, values: Record<string, number>) => string
    const english = say(en, "en")
    const german = say(de, "de")
    const same = { both: 3, bothRight: 0, drinkOnly: 3, letterOnly: 0, neither: 0 }
    assert.equal(english(`${PRESENTER}.annotations.wason_selection_concordanceSame`, same), "The same 3 persons: both solved 0 · only the drinks rule 3 · only the letter rule 0 · neither 0. All have the same difference, so the interval of the difference has zero width and shows no certainty.")
    assert.equal(german(`${PRESENTER}.annotations.wason_selection_concordanceSame`, same), "Dieselben 3 Personen: beide richtig 0 · nur die Getränkeregel richtig 3 · nur die Buchstabenregel richtig 0 · keine richtig 0. Alle haben denselben Unterschied, darum hat das Intervall des Unterschieds die Breite 0 und zeigt keine Sicherheit.")
    assert.equal(german(`${PRESENTER}.annotations.wason_selection_concordance`, { both: 1, bothRight: 0, drinkOnly: 1, letterOnly: 0, neither: 0 }), "Dieselbe 1 Person: beide richtig 0 · nur die Getränkeregel richtig 1 · nur die Buchstabenregel richtig 0 · keine richtig 0")
    assert.equal(german(`${PRESENTER}.annotations.wason_selection_familiarity`, { yes: 1, answered: 12, unsure: 2 }), "Nach eigener Angabe kannte 1 von 12 Personen eine solche Kartenaufgabe schon; nicht sicher: 2")
    assert.equal(german(`${PRESENTER}.annotations.wason_selection_familiarity`, { yes: 4, answered: 12, unsure: 0 }), "Nach eigener Angabe kannten 4 von 12 Personen eine solche Kartenaufgabe schon; nicht sicher: 0")
    assert.equal(german(`${PRESENTER}.annotations.wason_selection_familiarity`, { yes: 0, answered: 1, unsure: 1 }), "Nach eigener Angabe kannten 0 von 1 Person eine solche Kartenaufgabe schon; nicht sicher: 1")
    assert.equal(english(`${PRESENTER}.annotations.wason_selection_familiarity`, { yes: 1, answered: 12, unsure: 2 }), "By their own account, 1 of 12 persons already knew such a card task; not sure: 2")
    assert.equal(lookup(de, `${PRESENTER}.labels.wasPlotTitle`), "Welche Karten wurden gewählt?")
    assert.equal(lookup(de, `${PRESENTER}.axes.wasCardShare`), "Wollten die Karte umdrehen (%)")
    assert.equal(lookup(de, `${PRESENTER}.labels.wasCard25`), `25${NB}J.`)
    assert.equal(lookup(en, `${PRESENTER}.labels.wasCard15`), `15${NB}yrs`)
    assert.equal(lookup(de, "pages.instructorSession.projector.taskPanel.wason_selection"), "Auflösung")
    assert.equal(lookup(de, `tasks.meta.${TASK}.distribution.label`), "Buchstabenregel richtig gelöst (%)")
    assert.equal(lookup(en, `tasks.meta.${TASK}.distribution.label`), "Letter rule solved (%)")
})

// --- simulation -------------------------------------------------------------------

test("the simulation: 20,000 persons hit every rate of the specification's table within 3 points; the familiar solve the letter rule far more often", () => {
    const random = seededRandom(20261030)
    const people = Array.from({ length: 20000 }, () => computeWasonSummary(simulateWasonRecords(random, "en")))
    const near = (actual: number, target: number, label: string) => assert.ok(Math.abs(actual - target) <= 0.03, `${label}: ${actual.toFixed(4)} vs ${target}`)
    const share = (list: WasonSummary[], matches: (summary: WasonSummary) => boolean) => list.filter(matches).length / list.length
    for (const [answer, rate] of WASON_SIMULATION.familiarity) near(share(people, (summary) => summary.familiarity === answer), rate, `familiarity ${answer}`)
    for (const problem of ["letter", "drink"] as const) {
        const status = (summary: WasonSummary) => (problem === "letter" ? summary.letterStatus : summary.drinkStatus)
        near(share(people, (summary) => status(summary) === "skipped"), WASON_SIMULATION.skipRate, `${problem} skipped`)
        near(share(people, (summary) => status(summary) === "pageLeft"), WASON_SIMULATION.hiddenRate, `${problem} hidden`)
        for (const known of [false, true]) {
            // the pattern rates over the valid (answered) answers of the group
            const group = people.filter((summary) => (summary.familiarity === "yes") === known && status(summary) === "answered")
            for (const [pattern, rate] of WASON_SIMULATION[problem][known ? "known" : "naive"]) {
                near(share(group, (summary) => (problem === "letter" ? summary.letterPattern : summary.drinkPattern) === pattern), rate, `${problem} ${known ? "yes" : "other"} ${pattern}`)
            }
        }
        const answered = people.filter((summary) => status(summary) === "answered")
        near(share(answered, (summary) => (problem === "letter" ? summary.letterPattern : summary.drinkPattern) === "pNotQ"), problem === "letter" ? 0.144 : 0.704, `${problem} pNotQ overall`)
    }
    const solvedAmong = (answer: string) => {
        const group = people.filter((summary) => summary.familiarity === answer && summary.letterStatus === "answered")
        return 100 * share(group, (summary) => summary.letterCorrect === 100)
    }
    assert.ok(solvedAmong("yes") - solvedAmong("no") >= 20, `${solvedAmong("yes")} vs ${solvedAmong("no")}`)
    // the times stay in their ranges
    assert.ok(people.every((summary) => summary.letterMs !== null && summary.letterMs >= 20000 && summary.letterMs <= 90000))
    assert.ok(people.every((summary) => summary.drinkMs !== null && summary.drinkMs >= 10000 && summary.drinkMs <= 60000))
    assert.ok(people.every((summary) => summary.repeat === false && summary.suspectCount === 0))
})

test("the rehearsal reconciler: the seed's language, fresh runs scored by the task's own summary; 'Simulate class' builds a consistent class", () => {
    const random = seededRandom(7)
    const variant = reconcileSimulatedWasonSummary({ language: "de", letterCorrect: 37 }, { language: "de" }, random)
    assert.equal(variant.language, "de")
    assert.equal(variant.materialVersion, "wason-de-1")
    assert.ok(variant.letterCorrect === 0 || variant.letterCorrect === 100 || variant.letterCorrect === null)
    assert.equal(reconcileSimulatedWasonSummary({}, { language: "en" }, random).language, "en")
    const seedRecords = run({ choice: ["P", "NQ"] }, { choice: ["P", "NQ"] }, { language: "de" })
    const seed: SummaryEvent = {
        version: "1.0", sessionCode: "WAS045", clientId: "seed", summaryId: "seed", taskName: TASK, taskVersion: WASON_TASK_VERSION, summary: computeWasonSummary(seedRecords) as unknown as Record<string, unknown>,
        quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 3, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: "2026-10-30T10:00:00.000Z"
    }
    const rng = seededRandom(99)
    const events = Array.from({ length: 25 }, (_, index) => buildSimulatedSummaryEvent(seed, { rng, clientId: `sim-${index}`, summaryId: `sim-${index}` }))
    const summaries = events.map((event) => event.summary)
    for (const summary of summaries) {
        assert.equal(summary.language, "de")
        assert.equal(Object.keys(summary).length, 45)
        for (const key of ["letterCorrect", "drinkCorrect", "letterP", "drinkNotQ"]) assert.ok(summary[key] === null || summary[key] === 0 || summary[key] === 100, key)
        if (summary.bothValid === true) assert.equal(summary.contentDifference, (summary.drinkCorrect as number) - (summary.letterCorrect as number))
    }
    const presenter = presenterOf(summaries)
    assert.ok(presenter.hero.metric)
    assert.equal(presenter.plot?.series.length, 8)
    assert.equal(presenter.levelCounts?.rows.length, 6)
    assert.equal(presenter.levelCounts?.columns.length, 2)
    const valid = summaries.filter((summary) => summary.letterValid === true)
    assert.equal(presenter.hero.metric!.count, valid.length)
    assert.ok(Math.abs(presenter.hero.metric!.mean - (100 * valid.filter((summary) => summary.letterCorrect === 100).length) / valid.length) < 1e-9)
})

// --- registration -------------------------------------------------------------------

test("the registration: Experimental, held until the reveal, closed by it, not ranked, no settings, phones in portrait, the observed share as the headline", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.taskVersion, "1.0")
    assert.equal(definition.status, "experimental")
    assert.equal(definition.experimental, true)
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.notRanked, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.deepEqual(definition.validateConfig({ anything: 1 }), {})
    assert.equal(definition.assignmentFor, undefined)
    assert.equal("requiredSummaryKeys" in definition, false)
    assert.equal(definition.minStage, undefined)
    assert.equal(definition.contentNote, undefined)
    assert.equal(definition.instructorName, "Wason selection task: letter rule and drinks rule")
    assert.equal(definition.mobileTouchHint, "Tap the cards you want to select, then tap Save selection. Portrait is fine.")
    assert.equal(lookup(de, `tasks.meta.${TASK}.mobileTouchHint`), "Tippe die Karten an, die du wählen möchtest, und dann auf „Auswahl speichern“. Hochformat ist in Ordnung.")
    assert.equal(lookup(de, `tasks.meta.${TASK}.instructorName`), "Wason-Wahlaufgabe: Buchstabenregel und Getränkeregel")
    const distribution = definition.distribution
    assert.equal(distribution.measure, "observed")
    assert.equal(distribution.classCentre, "mean")
    assert.equal(distribution.betterDirection, "higher")
    assert.deepEqual(distribution.steps, { min: 0, max: 100, step: 100 })
    assert.equal(distribution.getValue(person(["P", "NQ"], ["P"])), 100)
    assert.equal(distribution.getValue(person(["P", "Q"], ["P"])), 0)
    assert.equal(distribution.getValue(person("skip", ["P"])), null)
    assert.equal(distribution.getValue(person(["P", "NQ"], ["P"], { letterHidden: 5000 })), null)
    assert.equal(distribution.getValue(person(["P", "NQ"], ["P"], { repeat: true })), null)
    const library = taskLibraryInfo[TASK]
    assert.equal(library.categoryId, "judgement_decision")
    assert.equal(library.teachingLevel, "Introductory")
    assert.equal(library.isCoreTask, false)
    assert.equal(library.discussionQuestions?.length, 3)
    // the duration: about 104 s, no time limits; the catalogue's span 2-4 min
    assert.equal(estimateTaskDurationMs(TASK), 104200)
    assert.equal(estimateTaskDurationMs(TASK, undefined, "limit"), 104200)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 2, max: 4 })
    // the wish is built, with its release and the task
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === TASK)!
    assert.equal(wish.status, "built")
    assert.equal(wish.builtIn, "v0.19.3")
    assert.equal(wish.taskName, TASK)
    assert.equal(WASON_PATTERNS.length, 6)
})

test("the class card shows the class share of the letter rule as the platform formats a headline in steps (one decimal, \"14.3\"); the task's whole-percent entry waits until the card reads it there", () => {
    const steps = taskDefinitions[TASK].distribution.steps!
    // 1 of 7 valid letter answers solved: the class mean 14.29 reads 14.3; 2 of 10 reads 20; a person's own 0 or 100 stays whole
    assert.equal(formatStepValue(100 / 7, steps.signed), "14.3")
    assert.equal(formatStepValue(20, steps.signed), "20")
    assert.equal(formatStepValue(100, steps.signed), "100")
    assert.equal(formatStepValue(0, steps.signed), "0")
    // result-page.tsx (generic) takes the steps' format before TASK_CLASS_DECIMALS; the task's entry is the
    // specification's 0 and applies once the class card reads the map for a headline in steps too
    const page = fs.readFileSync(path.resolve(process.cwd(), "src/app/_screens/result-page.tsx"), "utf8")
    assert.match(page, /const formatClassValue = classSteps \? \(value: number\) => formatStepValue\(value, classSteps\.signed, locale\) : decimalFormat/)
    assert.match(page, /\/\/ >>> b5:45\r?\n(?:[ \t]*\/\/[^\n]*\n)*[ \t]*wason_selection: 0,\r?\n[ \t]*\/\/ <<< b5:45/)
})

test("the literature check is applied: the vowel rule is cited, the cards are the common textbook cards; the age limit and the local law", () => {
    const fitEn = taskLibraryInfo[TASK].lectureHallFit
    const fitDe = lookup(de, `tasks.library.${TASK}.lectureHallFit`)
    assert.ok(fitEn.includes("The letter rule is the classic vowel rule of the selection task (Wason, 1966; Wason & Johnson-Laird, 1972), here with the common textbook cards E, K, 4 and 7; it is always followed by"))
    assert.ok(fitDe.includes("Die Buchstabenregel ist die klassische Vokal-Regel der Wahlaufgabe (Wason, 1966; Wason & Johnson-Laird, 1972), hier mit den gängigen Lehrbuchkarten E, K, 4 und 7; danach"))
    assert.ok(fitEn.includes("The age limit of 18 is the rule of a party here and need not match the local law (in Germany and Austria beer is allowed from 16), so the advantage may be smaller than in the original study."))
    assert.ok(fitDe.includes("Die Altersgrenze 18 ist hier die Regel einer Feier und nicht unbedingt das örtliche Gesetz (in Deutschland und Österreich ist Bier ab 16 erlaubt), darum kann der Vorteil kleiner ausfallen als in der Originalstudie."))
    // nowhere are the cards E, K, 4, 7 tied to a citation directly
    const texts = shippedTexts()
    for (const text of texts) {
        assert.doesNotMatch(text, /E, K, 4 (and|und) 7 \(Wason/, text)
        assert.doesNotMatch(text, /Lehrbuchfassung mit E, K, 4 und 7 \(|textbook version with E, K, 4 and 7 \(/, text)
    }
    // only the confirmed citations of LITERATURE-CHECK.md 45 appear
    const citations = new Set(texts.flatMap((text) => text.match(/\b[A-Z][a-zA-Z-]+(?:(?:,? (?:&|and|und) |, )[A-Z][a-zA-Z-]+)*(?: et al\.)?,? \(?\d{4}\)?/g) ?? []))
    assert.ok(citations.size >= 6, [...citations].join(" | "))
    const allowed = /Wason, 1966|Wason \(1966\)|Wason & Johnson-Laird, 1972|Griggs and Cox \(1982\)|Griggs und Cox \(1982\)|Johnson-Laird & Wason, 1970|Manktelow & Over, 1991|Cheng, Holyoak, Nisbett (and|und) Oliver \(1986\)/
    for (const citation of citations) assert.match(citation, allowed, citation)
})
