import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import type { SummaryEvent } from "../src/lib/apiContract"
import { allocateAssignment, createAssignmentState, getAssignmentDesign } from "../src/lib/assignment"
import { FEATURE_REQUESTS } from "../src/lib/featureRequests"
import { parseSummaryEvent } from "../src/lib/server/summaryEvent"
import { buildSimulatedSummaryEvent } from "../src/lib/simulateSummary"
import { windowMinimumFor } from "../src/lib/taskRoom"
import {
    AAZ_CELLS,
    AAZ_FIELD_KEYS,
    AAZ_INTERRUPTIONS,
    AAZ_MOVES_BY_FIELD,
    aazApproachScale,
    aazAreaHeight,
    aazAreaWidth,
    aazCellOf,
    aazCorrectMove,
    aazFieldOfMove,
    aazFontPx,
    aazFramePx,
    aazInputClass,
    aazParsePipe,
    aazPracticeCorrectCount,
    aazPracticeFeedback,
    aazQualifies,
    aazRuleOfSection,
    aazTechnicalCode,
    aazTrialCode,
    aazZoomScaleAt,
    buildAazPlan,
    buildAazTrialRecord,
    classifyAazTrial,
    computeAazSummary,
    decodeAazTrials,
    isAazCorrectFirst,
    isAazPracticeCorrect,
    isAazTimingInvalid,
    reconcileSimulatedApproachAvoidanceZoomSummary,
    simulateAazRecords,
    drawSimulatedAazProfile,
    type AazCell,
    type AazEndRecord,
    type AazItem,
    type AazRecord,
    type AazStage,
    type AazSummary,
    type AazTechnical,
    type AazTrial,
    type AazTrialEnd
} from "../src/lib/tasks/approachAvoidanceZoomLogic"
import { AAZ_POOLS, aazLanguageOf, aazMainValence, aazMainWords, aazPracticeWords, allAazStimulusStrings } from "../src/lib/tasks/approachAvoidanceZoomMaterials"
import { aazOrderBalanced, aazOrdersImbalanced } from "../src/lib/tasks/approachAvoidanceZoomPresenter"
import { buildInstructorPresenterData, getPresenterDefinition, validatePlotOptions, type InstructorPresenterSnapshot } from "../src/lib/tasks/instructorPresenter"
import { presenterFigureIdProblems } from "../src/lib/presenterScatter"
import { SPM_MATERIALS } from "../src/lib/tasks/semanticPrimingMaterials"
import { SP_WORD_POOLS } from "../src/lib/tasks/serialPositionLogic"
import { applyRuntimeReplacements, getRuntimeReplacementTable, TASK_RUNTIME_COPY_DE, type RuntimeSection } from "../src/lib/tasks/runtimeCopy"
import { SHARED_RUNTIME_COPY_DE } from "../src/lib/tasks/runtimeCopy/index"
import { tQuantile975 } from "../src/lib/tasks/statUtils"
import { estimateTaskDurationMs, getTaskDurationRange } from "../src/lib/tasks/taskDuration"
import { getTaskIcon } from "../src/lib/tasks/taskIcons"
import { taskLibraryInfo } from "../src/lib/tasks/taskLibrary"
import {
    AAZ_GEOMETRY,
    AAZ_MATERIAL_VERSIONS,
    AAZ_RULE_ORDERS,
    AAZ_STAGE,
    AAZ_STRUCTURE,
    AAZ_THRESHOLDS,
    AAZ_TIMING,
    taskDefinitions,
    type AazRuleOrder,
    type TaskAssignmentDesign
} from "../src/lib/tasks/taskMetadata"
import { longestRun, seededRandom } from "../src/lib/tasks/taskSequence"
import { RUNTIME_COPY_LOCALES } from "./helpers/messages"

const PROJECT_ROOT = process.cwd()
const TASK = "approach_avoidance_zoom"
const TIMESTAMP = "2026-10-23T10:00:00.000Z"
const read = (relative: string) => fs.readFileSync(path.join(PROJECT_ROOT, relative), "utf8")
const en = JSON.parse(read("messages/en.json")) as Record<string, unknown>
const de = JSON.parse(read("messages/de.json")) as Record<string, unknown>
function lookup(messages: Record<string, unknown>, key: string): string {
    const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages)
    assert.equal(typeof value, "string", key)
    return value as string
}

// --- hand-made runs ----------------------------------------------------------------------

interface RunOptions {
    ruleOrder?: AazRuleOrder
    seed?: number
    // the time of every correct answer per cell
    rt?: Partial<Record<AazCell, number>>
    // per cell, how the first trials of the cell end instead of a correct answer
    // ("timeout": a correct answer later than 2000 ms; version 2.0 has no limit)
    outcomes?: Partial<Record<AazCell, Array<"wrong" | "timeout" | "fast" | "fastWrong" | AazTechnical>>>
    // how many main trials are recorded (128 = complete)
    mainTrials?: number
    practice?: { A?: number[]; B?: number[] }
    endReason?: AazEndRecord["endReason"]
    failedRule?: "A" | "B" | null
    method?: "key" | "touch" | "mouse" | "pen"
    repeat?: boolean
    language?: "de" | "en"
}

const FIXATION_AT = 1000

function trialOf(item: AazItem, stage: AazStage, section: 1 | 2, index: number, attempt: number | null, options: RunOptions, outcome: "correct" | "wrong" | "timeout" | "fast" | "fastWrong" | AazTechnical, rt: number): AazTrial {
    const ruleOrder = options.ruleOrder ?? "AB"
    const rule = aazRuleOfSection(ruleOrder, section)
    const correct = aazCorrectMove(rule, item.valence)
    const word = FIXATION_AT + 400
    const wrongMove = correct === "approach" ? "avoid" : "approach"
    const move = outcome === "wrong" || outcome === "fastWrong" ? wrongMove : correct
    const time = outcome === "fast" || outcome === "fastWrong" ? 150 : outcome === "timeout" ? 3200 : rt
    const technical = outcome !== "correct" && outcome !== "wrong" && outcome !== "timeout" && outcome !== "fast" && outcome !== "fastWrong" ? outcome : null
    const answer = { move, stamp: word + time + 0.3, method: options.method ?? "key" } as const
    let end: AazTrialEnd
    let onsets: Record<string, number>
    if (technical === "timing") {
        end = { kind: "answer", ...answer }
        onsets = { fixation: FIXATION_AT, word: FIXATION_AT + 460, zoom: word + time + 10, blank: word + time + 410 }
    } else if (technical === "inputSwitch") {
        end = { kind: "answer", ...answer }
        onsets = { fixation: FIXATION_AT, word, zoom: word + time + 10, blank: word + time + 410 }
    } else if (technical !== null) {
        end = { kind: "technical", reason: technical, answer: null }
        onsets = { fixation: FIXATION_AT, word }
    } else {
        end = { kind: "answer", ...answer }
        onsets = { fixation: FIXATION_AT, word, zoom: word + time + 10, blank: word + time + 410 }
    }
    return buildAazTrialRecord({
        item, stage, section, rule, attempt, index, end, onsets, frameMs: 1000 / 60, earlyPresses: 0,
        inputSwitch: technical === "inputSwitch", timestampIso: TIMESTAMP
    })
}

function makeRecords(options: RunOptions = {}): AazRecord[] {
    const plan = buildAazPlan(options.seed ?? 4242)
    const ruleOrder = options.ruleOrder ?? "AB"
    const rts: Record<AazCell, number> = { PA: 500, PV: 560, NA: 580, NV: 520, ...options.rt }
    const used: Record<AazCell, number> = { PA: 0, PV: 0, NA: 0, NV: 0 }
    const records: AazRecord[] = []
    const mainLimit = options.mainTrials ?? AAZ_STRUCTURE.MAIN_TRIALS
    let mainCount = 0
    for (const section of [1, 2] as const) {
        plan.practice[section - 1][0].forEach((item, index) => records.push(trialOf(item, "practice", section, index, 1, options, "correct", 600)))
        plan.sections[section - 1].forEach((item, index) => {
            if (mainCount >= mainLimit) return
            mainCount += 1
            const rule = aazRuleOfSection(ruleOrder, section)
            const cell = aazCellOf(item.valence, aazCorrectMove(rule, item.valence))
            const special = options.outcomes?.[cell]?.[used[cell]]
            used[cell] += 1
            records.push(trialOf(item, "main", section, index, null, options, special ?? "correct", rts[cell]))
        })
    }
    records.push({
        kind: "end",
        endReason: options.endReason ?? "completed",
        failedRule: options.failedRule ?? null,
        ruleOrder,
        framePx: 260,
        seed: options.seed ?? 4242,
        generatorVersion: "aaz-gen-1",
        materialVersion: AAZ_MATERIAL_VERSIONS[options.language ?? "de"],
        language: options.language ?? "de",
        practiceCorrect: { A: options.practice?.A ?? [8], B: options.practice?.B ?? [8] },
        frameMeasurements: [16.667, 16.667, 16.7, 16.6],
        pauses: 0,
        devicePixelRatio: 1,
        repeat: options.repeat
    })
    return records
}

const summaryOf = (options: RunOptions = {}) => computeAazSummary(makeRecords(options))
const asRecord = (summary: AazSummary) => summary as unknown as Record<string, unknown>
const presenterOf = (summaries: Array<Record<string, unknown>>, excluded: Array<Record<string, unknown>> = []) => buildInstructorPresenterData(TASK, summaries, {}, excluded) as InstructorPresenterSnapshot

// --- material ------------------------------------------------------------------------------

test("the German pool is the specification's list, verbatim; the English pool follows the pool rules", () => {
    assert.deepEqual([...AAZ_POOLS.de.positive], ["Freude", "Liebe", "Glück", "Erfolg", "Geschenk", "Frieden", "Lachen", "Hoffnung"])
    assert.deepEqual([...AAZ_POOLS.de.negative], ["Schmerz", "Hass", "Angst", "Unfall", "Verlust", "Krankheit", "Betrug", "Trauer"])
    assert.deepEqual([...AAZ_POOLS.de.practicePositive], ["Sonne", "Kuss", "Urlaub", "Musik"])
    assert.deepEqual([...AAZ_POOLS.de.practiceNegative], ["Gift", "Krieg", "Müll", "Streit"])
    assert.equal(AAZ_POOLS.de.version, "aaz-de-own-v1")
    assert.equal(AAZ_POOLS.en.version, "aaz-en-own-v1")
    const mean = (words: readonly string[]) => words.reduce((sum, word) => sum + word.length, 0) / words.length
    for (const pool of [AAZ_POOLS.de, AAZ_POOLS.en]) {
        assert.equal(pool.positive.length, 8)
        assert.equal(pool.negative.length, 8)
        assert.equal(pool.practicePositive.length, 4)
        assert.equal(pool.practiceNegative.length, 4)
        const all = [...aazMainWords(pool), ...aazPracticeWords(pool)]
        assert.equal(new Set(all.map((word) => word.toLowerCase())).size, 24, `${pool.language}: every word once`)
        // an initial capital, letters only
        for (const word of all) assert.match(word, pool.language === "de" ? /^[A-ZÄÖÜ][a-zäöüß]+$/ : /^[A-Z][a-z]+$/, word)
        // positive and negative within 0.5 letters of each other
        assert.ok(Math.abs(mean(pool.positive) - mean(pool.negative)) <= 0.5, `${pool.language}: ${mean(pool.positive)} vs ${mean(pool.negative)}`)
        // the longest word (at most 0.7 em per letter) still grows at least 1.5 times
        // until it fills the frame's width, as every word did in version 1.0
        const longest = Math.max(...all.map((word) => word.length))
        assert.ok(aazApproachScale(AAZ_GEOMETRY.FRAME_PX, longest * AAZ_GEOMETRY.FONT_PX * 0.7, AAZ_GEOMETRY.FONT_PX * 1.2) >= 1.5, `${pool.language}: ${longest}`)
    }
    // the English pool by itself: no colour term and no false friend for
    // German readers ("Gift" is the German practice word for poison and
    // stays allowed there only)
    const englishWords = [...aazMainWords(AAZ_POOLS.en), ...aazPracticeWords(AAZ_POOLS.en)]
    const banned = ["red", "blue", "green", "yellow", "black", "white", "grey", "gray", "brown", "pink", "purple", "orange", "lime", "rose", "violet", "olive", "plum", "gold", "silver", "cream", "navy", "coral", "gift", "present"]
    for (const word of englishWords) assert.ok(!banned.includes(word.toLowerCase()), word)
    // the German pool: no colour term
    const germanColours = ["rot", "blau", "grün", "gelb", "schwarz", "weiß", "grau", "braun", "rosa", "pink", "lila", "violett", "orange", "türkis", "gold", "silber"]
    for (const word of [...aazMainWords(AAZ_POOLS.de), ...aazPracticeWords(AAZ_POOLS.de)]) assert.ok(!germanColours.includes(word.toLowerCase()), word)
    // no new overlap with another English pool: the English words of "Word
    // or Nonword?" and "Remembering Words" (whose German lists share only
    // Sonne, which the English pool gives as Sunshine) appear nowhere here
    const otherEnglish = new Set([
        ...SPM_MATERIALS.en.related.flatMap((pair) => [pair.prime, pair.target, pair.unrelatedPrime]),
        ...SPM_MATERIALS.en.nonwords.flatMap((pair) => [pair.prime, pair.target]),
        ...SPM_MATERIALS.en.practice.flatMap((round) => [...round.related, ...round.unrelated, ...round.nonwords]).flatMap((pair) => [pair.prime, pair.target]),
        ...SP_WORD_POOLS.en.A,
        ...SP_WORD_POOLS.en.B,
        ...SP_WORD_POOLS.en.practice
    ].map((word) => word.toLowerCase()))
    for (const word of englishWords) assert.ok(!otherEnglish.has(word.toLowerCase()), `${word} stands in another English pool`)
    assert.equal(aazLanguageOf("de"), "de")
    assert.equal(aazLanguageOf("en"), "en")
    assert.equal(aazLanguageOf("fr"), "en")
    assert.equal(aazLanguageOf(undefined), "en")
})

test("no stimulus word equals a key of any runtime-copy table, and the task's tables never change one", () => {
    const words = allAazStimulusStrings()
    const keys = new Set<string>()
    for (const entry of Object.values(TASK_RUNTIME_COPY_DE)) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            for (const key of Object.keys(entry[section]?.exact ?? {})) keys.add(key.trim())
            for (const key of Object.keys(entry[section]?.substring ?? {})) keys.add(key.trim())
        }
    }
    for (const section of Object.values(SHARED_RUNTIME_COPY_DE)) {
        for (const key of [...Object.keys(section.exact ?? {}), ...Object.keys(section.substring ?? {})]) keys.add(key.trim())
    }
    for (const word of words) assert.ok(!keys.has(word), `${word} is a runtime-copy key`)
    for (const locale of RUNTIME_COPY_LOCALES) {
        for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
            const table = getRuntimeReplacementTable(locale, TASK, section)
            for (const word of words) assert.equal(applyRuntimeReplacements(word, table), word, `${locale}/${section}: ${word}`)
        }
    }
})

test("the specification's German sentences, verbatim with lower-case du", () => {
    const runner = getRuntimeReplacementTable("de", TASK, "runner")
    const deRunner = (text: string) => applyRuntimeReplacements(text, runner)
    assert.equal(deRunner("Bring positive words closer; move negative words away."), "Positive Wörter heranholen; negative Wörter wegbewegen.")
    assert.equal(deRunner("Move positive words away; bring negative words closer."), "Positive Wörter wegbewegen; negative Wörter heranholen.")
    assert.deepEqual(["Bring closer", "Move away", "Correct", "Other movement", "Please answer faster"].map(deRunner), ["Heranholen", "Wegbewegen", "Richtig", "Andere Bewegung", "Bitte schneller antworten"])
    assert.equal(deRunner("The explanation and the results follow after the joint release."), "Die Erklärung und die Ergebnisse folgen nach gemeinsamer Freigabe.")
    assert.equal(deRunner("You are done. Please wait for the joint evaluation."), "Du bist fertig. Warte bitte auf die gemeinsame Auswertung.")
    assert.equal(deRunner("Section "), "Abschnitt ")
    assert.equal(deRunner(" of 2"), " von 2")
    assert.equal(deRunner("New rule read – start practice"), "Neue Regel gelesen – Übung starten")
    // the input-switch rule tells four classes apart, and the texts name all four:
    // the start screen, the instructions and the pause with the input before and now
    assert.deepEqual((["key", "assistive", "mouse", "touch", "pen"] as const).map(aazInputClass), ["key", "key", "mouse", "touch", "pen"])
    assert.equal(deRunner("Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen."), "Benutze bitte durchgehend eine Eingabeart: die Tasten, Maus oder Touchpad, deinen Finger oder einen Stift.")
    assert.deepEqual(["Before:", ". Now:", "the keys", "the mouse or touchpad", "your finger", "a pen"].map(deRunner), ["Vorher:", ". Jetzt:", "die Tasten", "Maus oder Touchpad", "dein Finger", "ein Stift"])
    assert.equal(deRunner("You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready."), "Du hast mit einer anderen Eingabeart als zuvor geantwortet. Dieser Durchgang wird nicht gewertet. Benutze bitte ab jetzt nur eine Eingabeart. Mach weiter, wenn du bereit bist.")
    const runnerSource = read("src/lib/tasks/approach_avoidance_zoom.tsx")
    assert.doesNotMatch(runnerSource, /keys or (the )?answer fields\)?\./)
    assert.match(runnerSource, /<span>Before:<\/span> <InputClassName inputClass=\{pause\.switched\.from\} \/><span>\. Now:<\/span> <InputClassName inputClass=\{pause\.switched\.to\} \/>/)
    const instructions = getRuntimeReplacementTable("de", TASK, "instructions")
    assert.equal(applyRuntimeReplacements("You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.", instructions),
        "Du siehst positive und negative Wörter. Je nach Abschnitt sollst du bestimmte Wörter heranholen und andere wegbewegen. Heranholen lässt das Wort größer werden, Wegbewegen kleiner. Benutze die angezeigten Tasten oder Antwortfelder möglichst schnell und genau. Tasten und Felder behalten ihre Bedeutung; die Regel für positive und negative Wörter wechselt nach dem ersten Abschnitt. Vor jedem Abschnitt übst du.")
    // version 2.0: the fields lie one above the other, the same for everyone
    assert.equal(applyRuntimeReplacements("The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.", instructions),
        "Die zwei Antwortfelder liegen übereinander unter dem Rahmen: Das obere bewegt ein Wort weg, das untere holt es heran. Auf der Tastatur nimmst du O (weg) und M (heran) mit der rechten Hand oder E und C mit der linken. Benutze bitte durchgehend eine Eingabeart: die Tasten, Maus oder Touchpad, deinen Finger oder einen Stift.")
    assert.equal(deRunner("Upper field, key O or E: move away. Lower field, key M or C: bring closer."), "Oberes Feld, Taste O oder E: wegbewegen. Unteres Feld, Taste M oder C: heranholen.")
    assert.equal(deRunner("Upper field: move away. Lower field: bring closer."), "Oberes Feld: wegbewegen. Unteres Feld: heranholen.")
    assert.doesNotMatch(runnerSource, /left field|right field|F \/ |J \/ /i)
    const summary = getRuntimeReplacementTable("de", TASK, "summary")
    assert.equal(applyRuntimeReplacements("Over 2000 ms", summary), "Über 2000 ms")
    assert.equal(applyRuntimeReplacements("Your observed mapping difference is ", summary), "Dein beobachteter Zuordnungsunterschied beträgt ")
    assert.equal(applyRuntimeReplacements("This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.", summary),
        "Dieser Wert beschreibt den Ablauf mit diesen Wörtern, Regeln und deinem Eingabegerät. Er ist keine Diagnose deiner Annäherungs- oder Vermeidungstendenz.")
    // the empty text, the small-group line and the teaching note of the specification
    assert.equal(lookup(de, `pages.instructorSession.results.presenter.emptyStates.${TASK}`), "Für den Vergleich liegen noch keine vollständigen Durchgänge mit genügend richtigen Antworten in allen vier Bedingungen vor. Fehlende Bedingungen werden nicht als Nullwirkung dargestellt.")
    assert.equal(lookup(de, `pages.instructorSession.results.presenter.smallGroupNotes.${TASK}`), "Sehr kleine Gruppen – der Unterschied kann stark schwanken.")
    assert.equal(lookup(de, `tasks.library.${TASK}.teachingNote`), "Annäherungs- und Vermeidungsaufgaben untersuchen, wie Bewertung und Handlung zusammenwirken. In dieser Bildschirmvariante lösten Tasten oder Berührungen einen Zoom aus. Ein positiver Unterschied bedeutet, dass positive Wörter heranzuholen und negative wegzubewegen gemeinsam schneller ging als die umgekehrte Regel. Das Ergebnis kann von Wortbedeutung, Zuordnung, Übung, Reihenfolge und Gerät abhängen. Unsere Zoomantwort entspricht keiner direkt gemessenen Armbewegung und sagt kein persönliches Alltagsverhalten voraus.")
    assert.equal(lookup(de, `tasks.library.${TASK}.resultHint`), lookup(de, `tasks.library.${TASK}.teachingNote`))
    assert.match(lookup(de, `tasks.library.${TASK}.lectureHallFit`), /^Plane 4–6 Minuten ein; wiederholte Übungen oder Pausen verlängern den Ablauf\. Bitte vor jedem Abschnitt die neue Regel lesen lassen\. Die Bewegungsfelder behalten ihre Bedeutung, die Wortregel wechselt\. Erkläre bei der Auswertung ausdrücklich, dass eine Taste mit Zoom die körperliche Zieh-\/Schubbewegung nur als eigene Bildschirmvariante abbildet\./)
    assert.match(lookup(de, `tasks.library.${TASK}.discussionQuestions`), /^Unterscheidet sich die Bearbeitung, wenn positive Wörter herangeholt und negative weggeschoben werden, gegenüber der umgekehrten Zuordnung\?/)
    // "passend" / "unpassend" only in the result view and the class view, never on a runner screen
    for (const value of Object.values(runner.exact)) assert.doesNotMatch(value, /passend/i, value)
    // no capitalised Du / Dein in the German copy
    const allGerman = [...Object.values(runner.exact), ...Object.values(instructions.exact), ...Object.values(summary.exact)]
    for (const value of allGerman) assert.doesNotMatch(value, /[^.!?:]\s(Du|Dein|Deine|Deinem|Deinen|Deiner|Dir|Dich)\b/, value)
})

// --- plan and rules ------------------------------------------------------------------------

test("the plan: each main word 4 times per section, 32 trials per cell, at most 3 equal valences, no word twice in a row", () => {
    for (const seed of [1, 77, 4242, 99999, 2147483000]) {
        const plan = buildAazPlan(seed)
        assert.deepEqual(buildAazPlan(seed), plan, "a seed rebuilds the same plan")
        for (const section of plan.sections) {
            assert.equal(section.length, AAZ_STRUCTURE.TRIALS_PER_SECTION)
            for (let index = 0; index < 16; index++) assert.equal(section.filter((item) => item.index === index).length, AAZ_STRUCTURE.REPEATS_PER_WORD)
            assert.ok(longestRun(section, (item) => item.valence) <= AAZ_STRUCTURE.MAX_VALENCE_RUN)
            for (let index = 1; index < section.length; index++) assert.notEqual(section[index].index, section[index - 1].index)
            for (const item of section) assert.equal(item.valence, aazMainValence(item.index))
        }
        for (const attempts of plan.practice) {
            assert.equal(attempts.length, 2)
            for (const attempt of attempts) {
                assert.deepEqual(attempt.map((item) => item.index).sort(), [0, 1, 2, 3, 4, 5, 6, 7])
                assert.ok(longestRun(attempt, (item) => item.valence) <= AAZ_STRUCTURE.MAX_VALENCE_RUN)
            }
            // the repeat: a new order, no word repeated across the boundary
            assert.notDeepEqual(attempts[1].map((item) => item.index), attempts[0].map((item) => item.index))
            assert.notEqual(attempts[1][0].index, attempts[0][7].index)
        }
        for (const ruleOrder of AAZ_RULE_ORDERS) {
            const cells: Record<AazCell, number> = { PA: 0, PV: 0, NA: 0, NV: 0 }
            plan.sections.forEach((items, index) => {
                const rule = aazRuleOfSection(ruleOrder, (index + 1) as 1 | 2)
                for (const item of items) cells[aazCellOf(item.valence, aazCorrectMove(rule, item.valence))] += 1
            })
            assert.deepEqual(cells, { PA: 32, PV: 32, NA: 32, NV: 32 })
        }
    }
})

test("the rules, the movement fields and the zoom", () => {
    assert.equal(aazRuleOfSection("AB", 1), "A")
    assert.equal(aazRuleOfSection("AB", 2), "B")
    assert.equal(aazRuleOfSection("BA", 1), "B")
    assert.equal(aazCorrectMove("A", "positive"), "approach")
    assert.equal(aazCorrectMove("A", "negative"), "avoid")
    assert.equal(aazCorrectMove("B", "positive"), "avoid")
    assert.equal(aazCorrectMove("B", "negative"), "approach")
    // the upper field moves a word away, the lower one brings it closer, for everyone
    assert.deepEqual([...AAZ_MOVES_BY_FIELD], ["avoid", "approach"])
    assert.equal(aazFieldOfMove("avoid"), 0)
    assert.equal(aazFieldOfMove("approach"), 1)
    // two key pairs at once: O above M for the right hand, E above C for the left
    assert.deepEqual(AAZ_FIELD_KEYS.map((keys) => [...keys]), [["o", "e"], ["m", "c"]])
    // linear from 1 to the word's own factor or to 0.25 in 400 ms, held at the end
    assert.equal(aazZoomScaleAt("approach", 0, 3), 1)
    assert.equal(aazZoomScaleAt("approach", 200, 3), 2)
    assert.equal(aazZoomScaleAt("approach", 400, 3), 3)
    assert.equal(aazZoomScaleAt("approach", 460, 3), 3)
    assert.equal(aazZoomScaleAt("approach", 400), AAZ_GEOMETRY.APPROACH_FALLBACK_SCALE)
    assert.equal(aazZoomScaleAt("avoid", 200), 0.625)
    assert.equal(aazZoomScaleAt("avoid", 800), 0.25)
    assert.equal(aazZoomScaleAt("avoid", -5), 1)
    // "bring closer": until the word fills 96 % of the frame's width, no more than
    // that of its height, never smaller than it was; the fallback without a measurement
    assert.equal(aazApproachScale(260, 104, 29), 2.4)
    assert.equal(aazApproachScale(260, 20, 124.8), 2)
    assert.equal(aazApproachScale(260, 300, 29), 1)
    assert.equal(aazApproachScale(260, 0, 29), AAZ_GEOMETRY.APPROACH_FALLBACK_SCALE)
    // the frame: 220 px where the area just fits (the room version 1.0 needed),
    // larger in steps of 20 up to 480; the font grows with it, so a word's
    // factor is the same on every screen
    assert.equal(aazFramePx(320, 424), 220)
    assert.equal(aazFramePx(320, 455), 220)
    assert.equal(aazFramePx(320, 456), 240)
    assert.equal(aazFramePx(320, 476), 260)
    assert.equal(aazFramePx(320, 900), 260)
    assert.equal(aazFramePx(400, 900), 340)
    assert.equal(aazFramePx(1280, 620), 400)
    assert.equal(aazFramePx(1280, 800), 480)
    assert.equal(aazFramePx(2560, 1400), 480)
    assert.equal(aazFramePx(Number.NaN, 800), 260)
    assert.equal(aazAreaWidth(220), AAZ_STAGE.width)
    assert.equal(aazAreaWidth(260), AAZ_STAGE.width)
    assert.equal(aazAreaWidth(480), 540)
    assert.equal(aazAreaHeight(220), AAZ_STAGE.height + AAZ_STAGE.chrome.height)
    assert.equal(aazAreaHeight(260), 464)
    assert.equal(aazAreaHeight(480), 684)
    // every frame fits the room that gave it
    for (let room = 424; room <= 1200; room += 1) assert.ok(aazAreaHeight(aazFramePx(1280, room)) <= room, String(room))
    assert.equal(aazFontPx(260), 24)
    assert.equal(aazFontPx(220), 20.31)
    assert.equal(aazFontPx(480), 44.31)
    assert.equal(aazApproachScale(480, (104 * 480) / 260, (29 * 480) / 260), 2.4)
    assert.equal(aazInputClass("assistive"), "key")
    assert.equal(aazInputClass("touch"), "touch")
    // the design: the rule order alone (the fields mean the same for everyone)
    const design = getAssignmentDesign(taskDefinitions[TASK], {}) as TaskAssignmentDesign
    assert.deepEqual(design.counterbalance?.map((factor) => factor.key), ["ruleOrder"])
})

test("trial records: the time from the word's onset, no limit (usable up to 2000 ms), the 50-ms rule, interruptions and input switches", () => {
    const item: AazItem = { index: 2, valence: "positive" }
    const base = { item, stage: "main" as AazStage, section: 1 as const, rule: "A" as const, attempt: null, index: 5, frameMs: 16.667, earlyPresses: 2, inputSwitch: false, timestampIso: TIMESTAMP }
    const onsets = { fixation: 1000, word: 1400, zoom: 2020, blank: 2420 }
    const answer = (stamp: number, move: "approach" | "avoid" = "approach"): AazTrialEnd => ({ kind: "answer", move, stamp, method: "key" })
    const ok = buildAazTrialRecord({ ...base, end: answer(2012.4), onsets })
    assert.equal(ok.rtMs, 612)
    assert.equal(ok.move, "approach")
    assert.equal(ok.correctMove, "approach")
    assert.equal(ok.technical, null)
    assert.equal(ok.fixationMs, 400)
    assert.equal(ok.zoomMs, 400)
    assert.equal(ok.zoomLagMs, 7.6)
    assert.equal(classifyAazTrial(ok), "usable")
    // a wrong movement keeps its own movement
    const wrong = buildAazTrialRecord({ ...base, end: answer(2012.4, "avoid"), onsets })
    assert.equal(wrong.move, "avoid")
    assert.equal(classifyAazTrial(wrong), "wrong")
    assert.equal(isAazCorrectFirst(wrong), false)
    // 200 and 2000 inclusive, whole ms rounded down
    const slowOnsets = { ...onsets, zoom: 3410, blank: 3810 }
    assert.equal(classifyAazTrial(buildAazTrialRecord({ ...base, end: answer(1600), onsets })), "usable")
    assert.equal(classifyAazTrial(buildAazTrialRecord({ ...base, end: answer(1599.9), onsets })), "fast")
    assert.equal(classifyAazTrial(buildAazTrialRecord({ ...base, end: answer(3400.9), onsets: slowOnsets })), "usable")
    assert.equal(buildAazTrialRecord({ ...base, end: answer(3400.9), onsets: slowOnsets }).rtMs, 2000)
    // a fast correct answer counts as correct for the accuracy
    const fast = buildAazTrialRecord({ ...base, end: answer(1550), onsets })
    assert.equal(classifyAazTrial(fast), "fast")
    assert.equal(isAazCorrectFirst(fast), true)
    // no limit: an answer later than 2000 ms keeps its movement, its time and its
    // zoom; it is counted apart ("timeout", the name of version 1.0) and, when it
    // is correct, as correct for the accuracy, but not for the practice criterion
    const slow = buildAazTrialRecord({ ...base, end: answer(3401), onsets: slowOnsets })
    assert.equal(slow.rtMs, 2001)
    assert.equal(slow.move, "approach")
    assert.equal(slow.zoomMs, 400)
    assert.equal(slow.technical, null)
    assert.equal(classifyAazTrial(slow), "timeout")
    assert.equal(isAazCorrectFirst(slow), true)
    assert.equal(isAazPracticeCorrect(slow), false)
    assert.equal(aazPracticeFeedback(slow), "faster")
    const slowWrong = buildAazTrialRecord({ ...base, end: answer(9000, "avoid"), onsets: { ...onsets, zoom: 9010, blank: 9410 } })
    assert.equal(slowWrong.rtMs, 7600)
    assert.equal(classifyAazTrial(slowWrong), "timeout")
    assert.equal(isAazCorrectFirst(slowWrong), false)
    assert.equal(aazPracticeFeedback(slowWrong), "otherMove")
    assert.equal(aazPracticeFeedback(ok), "correct")
    // the 50-ms rule: 450 is in, 450.1 is out; the zoom the same way
    assert.equal(isAazTimingInvalid(450, 400), false)
    assert.equal(isAazTimingInvalid(450.1, 400), true)
    assert.equal(isAazTimingInvalid(400, 450.2), true)
    assert.equal(isAazTimingInvalid(400, 349.5), true)
    assert.equal(isAazTimingInvalid(400, null), false)
    const late = buildAazTrialRecord({ ...base, end: answer(2012.4), onsets: { fixation: 1000, word: 1460, zoom: 2020, blank: 2420 } })
    assert.equal(late.technical, "timing")
    assert.equal(classifyAazTrial(late), "technical")
    // an input switch makes the trial technical; it keeps its answer
    const switched = buildAazTrialRecord({ ...base, end: answer(2012.4), onsets, inputSwitch: true })
    assert.equal(switched.technical, "inputSwitch")
    assert.equal(switched.move, "approach")
    assert.equal(isAazPracticeCorrect(switched), true)
    // an interruption during the zoom: technical, the answer kept, unscored
    const interrupted = buildAazTrialRecord({ ...base, end: { kind: "technical", reason: "blur", answer: { move: "approach", stamp: 2012.4, method: "touch" } }, onsets: { fixation: 1000, word: 1400, zoom: 2020 } })
    assert.equal(interrupted.technical, "blur")
    assert.equal(interrupted.rtMs, 612)
    assert.equal(isAazPracticeCorrect(interrupted), false)
    assert.ok(AAZ_INTERRUPTIONS.has("blur") && !AAZ_INTERRUPTIONS.has("timing") && !AAZ_INTERRUPTIONS.has("inputSwitch"))
    // only an interrupted trial ends without an answer
    const unanswered = buildAazTrialRecord({ ...base, end: { kind: "technical", reason: "hidden", answer: null }, onsets: { fixation: 1000, word: 1400 } })
    assert.equal(unanswered.move, null)
    assert.equal(unanswered.rtMs, null)
    assert.equal(classifyAazTrial(unanswered), "technical")
    // the codes: four digits, a longer time is written as 9999
    assert.equal(aazTrialCode(ok), "2a0612")
    assert.equal(aazTrialCode(slow), "2a2001")
    assert.equal(aazTrialCode(slowWrong), "2v7600")
    assert.equal(aazTrialCode({ ...slowWrong, rtMs: 12345 }), "2v9999")
    assert.equal(aazTrialCode(unanswered), "2X----")
    assert.equal(aazTrialCode(interrupted), "2A0612")
    assert.equal(aazTechnicalCode(interrupted), "b")
    assert.equal(aazTechnicalCode(switched), "i")
    assert.equal(aazTechnicalCode(late), "t")
    assert.deepEqual(decodeAazTrials("2a0612fV0150cx----"), [
        { wordIndex: 2, move: "approach", technical: false, rtMs: 612 },
        { wordIndex: 15, move: "avoid", technical: true, rtMs: 150 },
        { wordIndex: 12, move: null, technical: false, rtMs: null }
    ])
})

// --- scoring ------------------------------------------------------------------------------

test("a complete run: the four cell medians, C, I and the contrast I − C, the pipes and the strings", () => {
    const summary = summaryOf()
    assert.equal(summary.complete, true)
    assert.equal(summary.mainTrials, 128)
    assert.deepEqual([summary.paRt, summary.pvRt, summary.naRt, summary.nvRt], [500, 560, 580, 520])
    assert.equal(summary.cRt, 510)
    assert.equal(summary.iRt, 570)
    assert.equal(summary.delta, 60)
    assert.equal(summary.validContrast, true)
    assert.equal(summary.contrastReason, null)
    assert.equal(summary.usableByCell, "32|32|32|32")
    assert.equal(summary.correctByCell, "32|32|32|32")
    assert.equal(summary.wrongByCell, "0|0|0|0")
    assert.deepEqual([summary.paAcc, summary.pvAcc, summary.naAcc, summary.nvAcc], [100, 100, 100, 100])
    assert.equal(summary.inputMode, "key")
    assert.equal(summary.practiceA, "8")
    assert.equal(summary.language, "de")
    assert.equal(summary.materialVersion, "aaz-de-own-v1")
    assert.equal(summary.suspectCount, 0)
    assert.equal(summary.timeoutRate, 0)
    assert.equal(summary.trialsBlock1.length, 384)
    assert.equal(summary.trialsBlock2.length, 384)
    assert.equal(summary.technicalCodes, ".".repeat(128))
    assert.ok(aazQualifies(asRecord(summary)))
    // the strings rebuild the cells: the same words in both sections, the movements and the times
    const plan = buildAazPlan(4242)
    const decoded = [decodeAazTrials(summary.trialsBlock1), decodeAazTrials(summary.trialsBlock2)]
    decoded.forEach((trials, index) => assert.deepEqual(trials.map((trial) => trial.wordIndex), plan.sections[index].map((item) => item.index)))
    const times: Record<AazCell, number[]> = { PA: [], PV: [], NA: [], NV: [] }
    decoded.forEach((trials, index) => {
        const rule = aazRuleOfSection("AB", (index + 1) as 1 | 2)
        for (const trial of trials) {
            const valence = aazMainValence(trial.wordIndex)
            assert.equal(trial.move, aazCorrectMove(rule, valence))
            times[aazCellOf(valence, aazCorrectMove(rule, valence))].push(trial.rtMs as number)
        }
    })
    assert.deepEqual(Object.fromEntries(AAZ_CELLS.map((cell) => [cell, times[cell].length])), { PA: 32, PV: 32, NA: 32, NV: 32 })
})

test("0 and negative contrasts stay valid; the rule order decides which section a cell comes from", () => {
    const zero = summaryOf({ rt: { PA: 540, NV: 560, PV: 560, NA: 540 } })
    assert.equal(zero.delta, 0)
    assert.equal(Object.is(zero.delta, -0), false)
    assert.equal(zero.validContrast, true)
    const negative = summaryOf({ rt: { PA: 600, NV: 620, PV: 520, NA: 530 }, ruleOrder: "BA" })
    assert.equal(negative.delta, -85)
    assert.equal(negative.ruleOrder, "BA")
    // the frame's side replaces the side of "bring closer" of version 1.0
    assert.equal(negative.framePx, 260)
    assert.equal("approachSide" in negative, false)
    // quarter-millisecond steps from half-millisecond medians
    const quarter = summaryOf({ rt: { PA: 500, NV: 501, PV: 500, NA: 500 } })
    assert.equal(quarter.cRt, 500.5)
    assert.equal(quarter.delta, -0.5)
})

test("validity: at least 16 usable times per cell, both practices, all 128 main trials; counts by reason and cell", () => {
    // 16 usable in PA: valid; 15: no contrast
    const sixteen = summaryOf({ outcomes: { PA: [...Array(8).fill("wrong"), ...Array(4).fill("timeout"), ...Array(4).fill("fast")] } })
    assert.equal(sixteen.usableByCell, "16|32|32|32")
    assert.equal(sixteen.wrongByCell, "8|0|0|0")
    assert.equal(sixteen.timeoutByCell, "4|0|0|0")
    assert.equal(sixteen.fastByCell, "4|0|0|0")
    // the accuracy: correct first answers (also under 200 ms and over 2000 ms) over the technically valid trials
    assert.equal(sixteen.paAcc, 75)
    assert.equal(sixteen.correctByCell, "24|32|32|32")
    assert.equal(sixteen.validContrast, true)
    const fifteen = summaryOf({ outcomes: { NV: [...Array(16).fill("wrong"), "hidden"] } })
    assert.equal(fifteen.usableByCell, "32|32|32|15")
    assert.equal(fifteen.technicalByCell, "0|0|0|1")
    assert.equal(fifteen.invalidHidden, 1)
    assert.equal(fifteen.nvAcc, 48.4)
    assert.equal(fifteen.validContrast, false)
    assert.equal(fifteen.contrastReason, "tooFewInCell")
    assert.equal(fifteen.delta, null)
    assert.ok(fifteen.nvRt !== null, "the cell medians stay for the description")
    assert.equal(aazQualifies(asRecord(fifteen)), false)
    // technical causes are counted apart; the technical codes name them
    const technical = summaryOf({ outcomes: { PV: ["width", "zoom", "timing", "inputSwitch", "blur"] } })
    assert.equal(technical.technicalCount, 5)
    assert.equal(technical.invalidGeometry, 2)
    assert.equal(technical.invalidTiming, 1)
    assert.equal(technical.invalidInputSwitch, 1)
    assert.equal(technical.invalidHidden, 1)
    assert.equal(technical.technicalCodes.replace(/\./g, "").split("").sort().join(""), "bgitz")
    assert.equal(technical.pvAcc, 100)
    // a run ended after the practice of the second rule: no contrast, its own reason
    const failed = summaryOf({ mainTrials: 64, endReason: "practiceFailed", failedRule: "B", practice: { A: [8], B: [5, 4] } })
    assert.equal(failed.contrastReason, "practiceFailedB")
    assert.equal(failed.practiceB, "5|4")
    assert.equal(failed.complete, false)
    assert.equal(failed.trialsBlock2, "")
    assert.equal(failed.delta, null)
    const incomplete = summaryOf({ mainTrials: 100 })
    assert.equal(incomplete.contrastReason, "incomplete")
    // the input modes
    assert.equal(summaryOf({ method: "touch" }).inputMode, "touch")
    // a repeat keeps its values but is left out of the class
    const repeat = summaryOf({ repeat: true })
    assert.equal(repeat.repeat, true)
    assert.equal(repeat.qualityExclude, true)
    assert.equal(repeat.delta, 60)
    // the practice criterion over a hand-made attempt
    const plan = buildAazPlan(9)
    const attempt = plan.practice[0][0].map((item, index) => trialOf(item, "practice", 1, index, 1, {}, index < 2 ? "wrong" : index === 2 ? "hidden" : "correct", 700))
    assert.equal(aazPracticeCorrectCount(attempt, 1, 1), 5)
})

test("the summary stays within the platform's limits, also in the worst case", () => {
    const summary = summaryOf({ outcomes: { PA: Array(32).fill("timeout") } })
    const keys = Object.keys(summary)
    assert.ok(keys.length <= 50, `${keys.length} keys`)
    // every string at its maximum: 64 trials of a section with an answer, 128 technical codes
    const worst: Record<string, unknown> = { ...summary }
    for (const [key, value] of Object.entries(worst)) {
        if (typeof value === "string") assert.ok(value.length <= 400, `${key}: ${value.length}`)
    }
    worst.trialsBlock1 = "fV9999".repeat(64)
    worst.trialsBlock2 = "fV9999".repeat(64)
    worst.technicalCodes = "z".repeat(128)
    worst.practiceA = "8|8"
    worst.practiceB = "8|8"
    worst.contrastReason = "practiceFailedA"
    for (const key of ["usableByCell", "correctByCell", "wrongByCell", "timeoutByCell", "fastByCell", "technicalByCell"]) worst[key] = "32|32|32|32"
    for (const value of Object.values(worst)) if (typeof value === "string") assert.ok(value.length <= 400)
    const event: SummaryEvent = {
        version: "1.0", sessionCode: "ABC123", clientId: "c".repeat(36), summaryId: "s".repeat(36), taskName: TASK, taskVersion: "2.0",
        summary: worst as Record<string, string | number | boolean | null>, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 144, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "u".repeat(400), viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: TIMESTAMP
    }
    assert.ok(parseSummaryEvent(event).ok)
    assert.ok(Buffer.byteLength(JSON.stringify(event), "utf8") <= 16 * 1024, `${Buffer.byteLength(JSON.stringify(event), "utf8")} bytes`)
})

// --- class view -----------------------------------------------------------------------------

test("the class view: the mean of the valid differences with its t-interval, the four cells of the same people, the figures", () => {
    const runs = [
        summaryOf({ rt: { PA: 500, NV: 520, PV: 560, NA: 580 }, ruleOrder: "AB" }),
        summaryOf({ rt: { PA: 600, NV: 600, PV: 610, NA: 630 }, ruleOrder: "AB" }),
        summaryOf({ rt: { PA: 550, NV: 560, PV: 540, NA: 550 }, ruleOrder: "BA", method: "touch" }),
        summaryOf({ rt: { PA: 520, NV: 540, PV: 560, NA: 560 }, ruleOrder: "BA", language: "en" }),
        summaryOf({ rt: { PA: 500, NV: 500, PV: 520, NA: 520 }, ruleOrder: "AB" }),
        // not in the comparison: too few usable times
        summaryOf({ outcomes: { NV: Array(17).fill("wrong") } })
    ].map(asRecord)
    const deltas = runs.filter(aazQualifies).map((summary) => summary.delta as number)
    assert.deepEqual(deltas, [60, 20, -10, 30, 20])
    const presenter = presenterOf(runs)
    const metric = presenter.hero.metric!
    const mean = deltas.reduce((sum, value) => sum + value, 0) / deltas.length
    const sd = Math.sqrt(deltas.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (deltas.length - 1))
    assert.equal(metric.count, 5)
    assert.ok(Math.abs(metric.mean - mean) < 1e-9)
    assert.ok(Math.abs(metric.ciHigh - (mean + tQuantile975(4) * sd / Math.sqrt(5))) < 1e-6)
    // the figure: the means of the cell medians of exactly these people, grouped by valence
    const series = presenter.plot!.series
    assert.deepEqual(series.map((item) => item.id), ["pa", "pv", "na", "nv"])
    assert.deepEqual(series.map((item) => item.metric?.count), [5, 5, 5, 5])
    assert.equal(series[0].metric?.mean, (500 + 600 + 550 + 520 + 500) / 5)
    assert.deepEqual(presenter.plot!.groups?.map((group) => group.seriesIds), [["pa", "pv"], ["na", "nv"]])
    assert.equal(presenter.plot!.showCounts, true)
    // n = 5: no small-group line (from 1 to 4 only)
    assert.notEqual(presenter.smallGroup, true)
    const supplementary = Object.fromEntries((presenter.supplementary ?? []).map((figure) => [figure.id, figure]))
    assert.deepEqual(Object.keys(supplementary).sort(), ["accuracy", "ci", "control"])
    assert.equal(supplementary.ci.count, 5)
    assert.ok(Math.abs((supplementary.ci.difference?.metric?.mean ?? NaN) - mean) < 1e-9)
    assert.equal(supplementary.accuracy.count, 5)
    assert.equal(supplementary.control.disclosure?.id, "control")
    // the control view: the two start orders (the side of version 1.0 is gone)
    assert.deepEqual(supplementary.control.plot.series.map((item) => item.id), ["ab", "ba"])
    assert.deepEqual(supplementary.control.plot.series.map((item) => item.metric?.count), [3, 2])
    assert.equal(presenter.projectorCompanionId, "accuracy")
    // the hero dots with the zero line; the class totals per condition
    assert.equal(presenter.heroDots?.reference, 0)
    assert.equal(presenter.heroDots?.values.length, 5)
    // the conditions as rows, the kinds of trial as columns (the projector turns it: four value columns)
    assert.deepEqual(presenter.levelCounts?.rows.map((row) => row.id), ["pa", "pv", "na", "nv"])
    assert.deepEqual(presenter.levelCounts?.columns.map((column) => column.id), ["usable", "wrong", "timeout", "fast", "technical"])
    const wrongColumn = presenter.levelCounts!.columns.findIndex((column) => column.id === "wrong")
    assert.deepEqual(presenter.levelCounts?.rows.map((row) => row.totals[wrongColumn]), [0, 0, 0, 17])
    // a run of a page loaded before v0.33.1 names the usable times rtByCell: the same totals
    const usableColumn = presenter.levelCounts!.columns.findIndex((column) => column.id === "usable")
    const usableTotals = presenter.levelCounts!.rows.map((row) => row.totals[usableColumn])
    assert.ok(usableTotals.every((total) => typeof total === "number" && total > 0))
    const oldNames = presenterOf(runs.map(({ usableByCell, ...rest }) => ({ ...rest, rtByCell: usableByCell })))
    assert.deepEqual(oldNames.levelCounts?.rows.map((row) => row.totals[usableColumn]), usableTotals)
    assert.equal(presenter.levelCounts?.evaluable, 5)
    // the reasons and the methods block
    assert.equal(presenter.reasonCounts?.reasons.find((reason) => reason.id === "tooFew")?.count, 1)
    const rows = Object.fromEntries((presenter.methods?.rows ?? []).map((row) => [row.id, row]))
    assert.equal(rows.valid.amount, 5)
    assert.equal(rows.validAb.amount, 3)
    assert.equal(rows.validBa.amount, 2)
    assert.equal(rows.framePx.amount, 260)
    assert.equal(rows.validAbLeft, undefined)
    assert.equal(rows.deltaAB.amount, (60 + 20 + 20) / 3)
    assert.equal(rows.orderBalanced.amount, ((60 + 20 + 20) / 3 + (-10 + 30) / 2) / 2)
    assert.equal(rows.modeTouch.amount, 1)
    assert.equal(rows.runsEn.amount, 1)
    assert.equal(rows.runsDe.amount, 5)
    const warnings = (presenter.methods?.warnings ?? []).map((warning) => warning.id).sort()
    assert.deepEqual(warnings, ["mixedInputs", "mixedLanguages"])
})

test("small and empty classes: the specification's line from one to four, the empty text at none (never a zero effect)", () => {
    const one = presenterOf([asRecord(summaryOf())])
    assert.equal(one.hero.metric?.count, 1)
    assert.equal(one.smallGroup, true)
    assert.equal(one.singleObservation, true)
    assert.equal(one.smallGroupKey, `pages.instructorSession.results.presenter.smallGroupNotes.${TASK}`)
    const four = presenterOf(Array.from({ length: 4 }, (_, index) => asRecord(summaryOf({ seed: 10 + index }))))
    assert.equal(four.smallGroup, true)
    const none = presenterOf([asRecord(summaryOf({ mainTrials: 64, endReason: "practiceFailed", failedRule: "B", practice: { A: [8], B: [2, 3] } }))])
    assert.equal(none.emptyKey, `pages.instructorSession.results.presenter.emptyStates.${TASK}`)
    assert.equal(none.hero.metric, null)
    const reasons = Object.fromEntries((none.mainResult?.reasons ?? []).map((reason) => [reason.id, reason.count]))
    assert.equal(reasons.practiceB, 1)
})

test("the start-order control value and the imbalance warning", () => {
    const runsOf = (orders: AazRuleOrder[]) => ({ counted: orders.map((ruleOrder, index) => asRecord(summaryOf({ ruleOrder, seed: 100 + index }))), excluded: [] })
    assert.equal(aazOrderBalanced(runsOf(["AB", "AB", "BA"])).amount, null)
    assert.equal(aazOrderBalanced(runsOf(["AB", "AB", "BA", "BA"])).amount, 60)
    assert.equal(aazOrdersImbalanced(5, 1), true)
    assert.equal(aazOrdersImbalanced(4, 2), false)
    assert.equal(aazOrdersImbalanced(4, 1), false)
})

test("the presenter's options are valid, its ids unique and every label key exists in both languages", () => {
    const definition = getPresenterDefinition(TASK)
    assert.ok(definition)
    assert.deepEqual(validatePlotOptions(definition.plot!), [])
    for (const figure of definition.supplementary ?? []) assert.deepEqual(validatePlotOptions(figure.plot), [], figure.id)
    assert.deepEqual(presenterFigureIdProblems(definition), [])
    const source = read("src/lib/tasks/approachAvoidanceZoomPresenter.ts")
    const labelKeys = [...source.matchAll(/\$\{LABEL_PREFIX\}\.(\w+)/g)].map((match) => match[1])
    assert.ok(labelKeys.length > 50)
    for (const key of labelKeys) {
        assert.ok(key.startsWith("aaz"), key)
        for (const messages of [en, de]) lookup(messages, `pages.instructorSession.results.presenter.labels.${key}`)
    }
    for (const key of ["emptyStates", "smallGroupNotes", "levelCountsDescriptions", "methodsDescriptions"]) {
        for (const messages of [en, de]) lookup(messages, `pages.instructorSession.results.presenter.${key}.${TASK}`)
    }
    for (const key of ["supplementaryDescriptions.approach_avoidance_zoom_ci", "supplementaryDescriptions.approach_avoidance_zoom_accuracy", "supplementaryDescriptions.approach_avoidance_zoom_control", "methodsWarnings.approach_avoidance_zoom_orderImbalance", "methodsWarnings.approach_avoidance_zoom_mixedInputs", "methodsWarnings.approach_avoidance_zoom_mixedLanguages", "methodsMissing.approach_avoidance_zoom_orderBalanced", "axes.aazMedian", "axes.aazCorrect", "axes.aazDifference"]) {
        for (const messages of [en, de]) lookup(messages, `pages.instructorSession.results.presenter.${key}`)
    }
    for (const messages of [en, de]) {
        lookup(messages, `pages.result.classComparison.taskCaptions.${TASK}`)
        for (const factor of ["ruleOrder"]) {
            lookup(messages, `pages.instructorSession.design.${TASK}.factors.${factor}`)
            lookup(messages, `pages.instructorSession.design.${TASK}.factorNames.${factor}`)
        }
        for (const level of ["AB", "BA"]) lookup(messages, `pages.instructorSession.design.${TASK}.levels.${level}.name`)
        // the side of "bring closer" of version 1.0 left the design and the labels
        const designKeys = JSON.stringify((((messages.pages as Record<string, unknown>).instructorSession as Record<string, unknown>).design as Record<string, unknown>)[TASK])
        assert.doesNotMatch(designKeys, /approachSide|"left"|"right"/)
        const labels = (((messages.pages as Record<string, Record<string, Record<string, Record<string, unknown>>>>).instructorSession.results.presenter.labels) as Record<string, string>)
        for (const gone of ["aazCloserLeft", "aazCloserRight", "aazCloserField", "aazValidAbLeft", "aazValidAbRight", "aazValidBaLeft", "aazValidBaRight"]) assert.equal(gone in labels, false, gone)
    }
    // the design area names stay neutral: no valence, no expected direction
    for (const messages of [en, de]) {
        const design = JSON.stringify((((messages.pages as Record<string, unknown>).instructorSession as Record<string, unknown>).design as Record<string, unknown>)[TASK])
        assert.doesNotMatch(design, /positive|negative|passend|matching|compatible/i)
    }
})

// --- rehearsal ------------------------------------------------------------------------------

test("simulate class: fresh runs of the assigned order, scored by the task, with a consistent contrast", () => {
    const seedSummary = asRecord(summaryOf({ language: "de" }))
    const design = getAssignmentDesign(taskDefinitions[TASK], {}) as TaskAssignmentDesign
    const state = createAssignmentState(design)
    const random = seededRandom(37)
    const seedEvent: SummaryEvent = {
        version: "1.0", sessionCode: "ABC123", clientId: "seed", summaryId: "s", taskName: TASK, taskVersion: "2.0",
        summary: seedSummary as Record<string, string | number | boolean | null>, quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 144, focusLostRate: 0, isLowPrecision: false },
        meta: { userAgent: "test", viewportWidth: 1280, viewportHeight: 800 }, sentAtIso: TIMESTAMP
    }
    const summaries: Array<Record<string, unknown>> = []
    for (let index = 0; index < 30; index++) {
        const assignment = allocateAssignment(design, state, `sim${index}`, random)
        const event = buildSimulatedSummaryEvent(seedEvent, { assignment, rng: random, clientId: `c${index}`, summaryId: `s${index}` })
        assert.ok(parseSummaryEvent(event).ok)
        const summary = event.summary as Record<string, unknown>
        assert.equal(summary.ruleOrder, assignment.ruleOrder)
        assert.deepEqual(Object.keys(assignment), ["ruleOrder"])
        assert.equal(summary.framePx, 260)
        assert.equal("approachSide" in summary, false)
        assert.equal(summary.language, "de")
        assert.equal(summary.repeat, false)
        assert.ok(Object.keys(summary).length <= 50)
        if (aazQualifies(summary)) {
            assert.equal(summary.delta, Number(((summary.iRt as number) - (summary.cRt as number)).toFixed(2)))
            assert.equal(summary.cRt, Number((((summary.paRt as number) + (summary.nvRt as number)) / 2).toFixed(2)))
            assert.equal(summary.iRt, Number((((summary.pvRt as number) + (summary.naRt as number)) / 2).toFixed(2)))
        }
        summaries.push(summary)
    }
    const valid = summaries.filter(aazQualifies)
    assert.ok(valid.length >= 20, `${valid.length}`)
    const presenter = presenterOf(summaries)
    assert.ok((presenter.hero.metric?.count ?? 0) >= 20)
    assert.ok((presenter.hero.metric?.mean ?? 0) > 0)
    // the reconciler alone, with an English seed
    const reconciled = reconcileSimulatedApproachAvoidanceZoomSummary({ ruleOrder: "BA" }, { ...seedSummary, language: "en" }, seededRandom(5)) as unknown as AazSummary
    assert.equal(reconciled.ruleOrder, "BA")
    assert.equal(reconciled.materialVersion, "aaz-en-own-v1")
    const records = simulateAazRecords(seededRandom(8), drawSimulatedAazProfile(seededRandom(9)), "AB", "de")
    const end = records.find((record) => (record as AazEndRecord).kind === "end") as AazEndRecord
    assert.equal(end.language, "de")
})

// --- registration, duration, texts -------------------------------------------------------------

test("the task: experimental, neutral student name, the adaptation's instructor name, held until the reveal, observed without medals", () => {
    const definition = taskDefinitions[TASK]
    assert.equal(definition.status, "experimental")
    assert.equal(definition.displayName, "Moving words")
    assert.equal(definition.instructorName, "Approach–avoidance: word zoom adaptation")
    assert.match(lookup(de, `tasks.meta.${TASK}.instructorName`), /Adaptation/)
    assert.equal(lookup(de, `tasks.meta.${TASK}.displayName`), "Wörter bewegen")
    assert.equal(definition.holdResultUntilReveal, true)
    assert.equal(definition.closesAtReveal, true)
    assert.equal(definition.mobileInputMode, "task_ui")
    assert.equal(definition.landscapeRequired, false)
    assert.deepEqual(definition.configFields, [])
    assert.equal(definition.distribution.measure, "observed")
    assert.equal(definition.distribution.classCentre, "mean")
    assert.equal(definition.notRanked, undefined)
    assert.equal(definition.contentNote, undefined)
    assert.equal(definition.distribution.getValue(asRecord(summaryOf())), 60)
    assert.equal(definition.distribution.getValue(asRecord(summaryOf({ mainTrials: 100 }))), null)
    assert.deepEqual(definition.minStage, { width: AAZ_STAGE.width, height: AAZ_STAGE.height, chrome: { ...AAZ_STAGE.chrome } })
    // the whole area (progress and rule line, frame, fields) and the reveal's gaps
    assert.equal(definition.taskVersion, "2.0")
    // the same window minimum as version 1.0 (416 + 8 px high)
    assert.deepEqual(windowMinimumFor(definition), { width: 320, height: 424 })
    // progress line, rule line, the smallest frame, the two fields one above the other, the gaps and the padding
    assert.equal(AAZ_STAGE.height, 20 + 4 + 40 + 4 + AAZ_GEOMETRY.FRAME_MIN_PX + 12 + 2 * AAZ_GEOMETRY.FIELD_MIN_HEIGHT_PX + AAZ_GEOMETRY.FIELD_GAP_PX + 8 + 12)
    assert.equal(AAZ_STAGE.height, 416)
    assert.equal(AAZ_STAGE.width, AAZ_GEOMETRY.FRAME_PX + AAZ_GEOMETRY.AREA_EXTRA_PX)
    // the room check before a start uses the whole area, not only the frame and the fields
    const runner = read("src/lib/tasks/approach_avoidance_zoom.tsx")
    assert.match(runner, /const AREA_PX = AAZ_STAGE\.height \+ AAZ_STAGE\.chrome\.height/)
    // the fields' height in the runner is the one the stage counts
    assert.match(runner, new RegExp(`className="min-h-\\[${AAZ_GEOMETRY.FIELD_MIN_HEIGHT_PX}px\\] w-full flex-row gap-3"`))
    assert.match(runner, /const room = window\.innerHeight - stickyHeaderBottom\(\)\r?\n\s+const fits = width >= AAZ_STAGE\.width && room >= AREA_PX/)
    // both key pairs answer, on any layout by their place on the keyboard
    assert.match(runner, /keys: AAZ_FIELD_KEYS/)
    assert.match(runner, /keyMode: "physicalAlso"/)
    assert.match(runner, /also: \[fieldElements\[0\] \?\? null, fieldElements\[1\] \?\? null, progressRef\.current, ruleLineRef\.current\]/)
    assert.equal(taskLibraryInfo[TASK].categoryId, "emotion_attention")
    assert.ok(getTaskIcon(TASK))
    const wish = FEATURE_REQUESTS.find((entry) => entry.id === "approach_avoidance")
    assert.equal(wish?.status, "built")
    assert.equal(wish?.builtIn, "v0.18.7")
    assert.equal(wish?.taskName, TASK)
    assert.doesNotMatch(`${wish?.description.en} ${wish?.description.de} ${wish?.buildNote?.en} ${wish?.buildNote?.de}`, /compatible movements are faster|kompatible Bewegungen sind schneller/)
    // the result page: the held line, whole ms on the class card, the glossary
    const resultPage = read("src/app/_screens/result-page.tsx")
    assert.match(resultPage, /approach_avoidance_zoom: \["rt", "median", "negative"\]/)
    assert.match(resultPage, /approach_avoidance_zoom: 0,/)
    assert.match(resultPage, /approach_avoidance_zoom: "resultCard\.heldFinished"/)
})

test("the duration: the model follows the timing, the catalogue shows 4-6 min (slow up to 8)", () => {
    const typical = estimateTaskDurationMs(TASK, {}, "typical") as number
    const limit = estimateTaskDurationMs(TASK, {}, "limit") as number
    // no limit since version 2.0: both modes agree
    assert.equal(typical, 310500)
    assert.equal(limit, 310500)
    // the numbers written out in the model are the constants (an answer after about 800 ms)
    const trial = AAZ_TIMING.FIXATION_MS + 800 + AAZ_TIMING.ZOOM_MS + AAZ_TIMING.BLANK_MS
    assert.equal(trial, 1900)
    assert.equal(AAZ_TIMING.ZOOM_MS, 400)
    assert.equal(AAZ_THRESHOLDS.RT_MAX_MS, 2000)
    assert.equal("WORD_LIMIT_MS" in AAZ_TIMING, false)
    assert.equal(2 * (1100 + AAZ_STRUCTURE.PRACTICE_TRIALS * trial + 4000 + 1100 + AAZ_STRUCTURE.TRIALS_PER_SECTION * trial) + 10000 + 5000 + 8000 + AAZ_TIMING.THANKS_MS, typical)
    assert.deepEqual(getTaskDurationRange(TASK), { min: 4, max: 6, slowMax: 8 })
    assert.equal(AAZ_THRESHOLDS.MIN_PER_CELL, 16)
})

test("a number and its unit never break apart in the task's texts", () => {
    const BREAKABLE_UNIT = /\d [%€]|\d (s|ms)(?![\p{L}\d])/u
    for (const file of ["src/lib/tasks/approach_avoidance_zoom.tsx", "src/lib/tasks/approachAvoidanceZoomMaterials.ts"]) {
        const strings = [...read(file).matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((match) => match[1])
        for (const value of strings) assert.doesNotMatch(value, BREAKABLE_UNIT, `${file}: ${value}`)
    }
    for (const section of ["instructions", "runner", "summary"] as RuntimeSection[]) {
        const table = getRuntimeReplacementTable("de", TASK, section)
        for (const [key, value] of Object.entries(table.exact)) {
            if (!(key in (TASK_RUNTIME_COPY_DE[TASK][section]?.exact ?? {}))) continue
            assert.doesNotMatch(key, BREAKABLE_UNIT, key)
            assert.doesNotMatch(value, BREAKABLE_UNIT, value)
        }
    }
    const presenter = (messages: Record<string, unknown>) => ((messages.pages as Record<string, Record<string, Record<string, unknown>>>).instructorSession.results as Record<string, Record<string, unknown>>).presenter
    for (const messages of [en, de]) {
        const texts: string[] = [
            ...Object.entries(presenter(messages).labels as Record<string, string>).filter(([key]) => key.startsWith("aaz")).map(([, value]) => value),
            ...["emptyStates", "smallGroupNotes", "levelCountsDescriptions", "methodsDescriptions"].map((group) => (presenter(messages)[group] as Record<string, string>)[TASK]),
            ...Object.values(((messages.tasks as Record<string, Record<string, unknown>>).meta[TASK]) as Record<string, unknown>).filter((value): value is string => typeof value === "string"),
            ...Object.values(((messages.tasks as Record<string, Record<string, unknown>>).library[TASK]) as Record<string, string>),
            lookup(messages, `pages.result.classComparison.taskCaptions.${TASK}`)
        ]
        for (const text of texts) assert.doesNotMatch(text, BREAKABLE_UNIT, text)
    }
})
