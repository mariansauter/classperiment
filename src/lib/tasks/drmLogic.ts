// DRM: semantic lists and false recognition (drm_false_recognition,
// v0.16.7): the assignment of themes, order and side, the test form, the
// records, the scoring, the compact logs, the class's per-theme values and
// the simulation reconciler, shared by the runner (drm_false_recognition.tsx),
// the presenter, "Simulate class" and the unit tests.
//
// Teaching adaptation after Roediger & McDermott (1995) with lists per
// material language (drmMaterials.ts: German drm-de-own-v1, our own and
// unnormed; since v0.23 also French, Spanish, Italian and Brazilian Portuguese,
// since December 2026 Greek, Polish, Turkish, Chinese and Japanese, since January 2027 Arabic, Persian, Hebrew and Hungarian, our own as well, and English with four of the published lists shortened to
// twelve words, drm-en-published-v1). The item ids,
// logs and per-theme keys name the theme letters, never words; the words come
// from the material the run used (its materialVersion).
// Every person studies two of the four theme lists (the pair and its order
// from the server's balanced blocks) and then answers 28 recognition
// questions: first the four theme words in two blocks of two (each block one
// theme word of a studied and one of an unstudied theme; which word goes into
// which block and the order within a block are random), then 12 old words
// (positions 2, 4, ..., 12 of both studied lists) and 12 new control words
// (the same positions of the two unstudied lists) in a random order with at
// most three equal correct categories (old / new) in a row.
//
// Scoring over answered, technically valid questions; a timeout or a
// question voided by an interruption counts neither as "Seen" nor as "Not
// seen" and is never filled in. The main person value: the share "Seen" of
// the two theme words of studied themes minus that of the two theme words of
// unstudied themes, in percentage points (-100, -50, 0, +50 or +100), only
// with all four theme words answered and valid. Hit and false-alarm rates
// over the answered old / new words, each with its numerator and
// denominator, and a class value only from 9 of 12 answered. No d', no single
// memory score, no exclusion for performance; only an interrupted study
// phase or a repeated run on the same device leave the class figures.

import { responseIndex, type KeyLike } from "../keys"
import { DRM_MATERIAL, DRM_MATERIAL_SPEC, drmVariantOfVersion, isDrmMaterialVersion, type DrmMaterial } from "./drmMaterials"
import {
    DRM_MATERIAL_VERSION,
    DRM_SEEN_SIDES,
    DRM_STRUCTURE,
    DRM_STUDY_ORDERS,
    DRM_THEME_PAIRS,
    DRM_THEMES,
    DRM_TIMING,
    type DrmTheme
} from "./taskMetadata"
import { medianOrNull, shuffle } from "./taskMath"
import { arrangeSequence } from "./taskSequence"

export type DrmThemePair = (typeof DRM_THEME_PAIRS)[number]
export type DrmStudyOrder = (typeof DRM_STUDY_ORDERS)[number]
export type DrmSeenSide = (typeof DRM_SEEN_SIDES)[number]
export type DrmSide = "left" | "right"
export type DrmResponse = "seen" | "notSeen"
// the categories of the test: the theme word of a studied theme, of an
// unstudied theme, an old word (studied), a new control word
export type DrmCategory = "lureStudied" | "lureUnstudied" | "old" | "new"
export type { DrmTheme } from "./taskMetadata"

export interface DrmAssignment {
    themePair: DrmThemePair
    studyOrder: DrmStudyOrder
    seenSide: DrmSeenSide
}

// --- the assignment -------------------------------------------------------------------

export function isThemePair(value: unknown): value is DrmThemePair {
    return typeof value === "string" && (DRM_THEME_PAIRS as readonly string[]).includes(value)
}

export function isStudyOrder(value: unknown): value is DrmStudyOrder {
    return typeof value === "string" && (DRM_STUDY_ORDERS as readonly string[]).includes(value)
}

export function isSeenSide(value: unknown): value is DrmSeenSide {
    return typeof value === "string" && (DRM_SEEN_SIDES as readonly string[]).includes(value)
}

const pick = <T>(values: readonly T[], random: () => number): T => values[Math.min(values.length - 1, Math.floor(random() * values.length))]

export function drawDrmAssignment(random: () => number = Math.random): DrmAssignment {
    return { themePair: pick(DRM_THEME_PAIRS, random), studyOrder: pick(DRM_STUDY_ORDERS, random), seenSide: pick(DRM_SEEN_SIDES, random) }
}

// the levels the server assigned, a draw for every one missing (/try draws
// all of them; a device without an answer from the server gets the local draw)
export function drmAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): DrmAssignment {
    return {
        themePair: isThemePair(assignment?.themePair) ? assignment.themePair : pick(DRM_THEME_PAIRS, random),
        studyOrder: isStudyOrder(assignment?.studyOrder) ? assignment.studyOrder : pick(DRM_STUDY_ORDERS, random),
        seenSide: isSeenSide(assignment?.seenSide) ? assignment.seenSide : pick(DRM_SEEN_SIDES, random)
    }
}

// the two studied themes in the order of study
export function studyThemes(assignment: Pick<DrmAssignment, "themePair" | "studyOrder">): [DrmTheme, DrmTheme] {
    const first = assignment.themePair[0] as DrmTheme
    const second = assignment.themePair[1] as DrmTheme
    return assignment.studyOrder === "21" ? [second, first] : [first, second]
}

// the two unstudied themes in theme order
export function controlThemes(themePair: DrmThemePair): [DrmTheme, DrmTheme] {
    const rest = DRM_THEMES.filter((theme) => !themePair.includes(theme))
    return [rest[0], rest[1]]
}

// --- items -------------------------------------------------------------------------------

// "S04": the theme letter and the list position (01 to 12); "S00" is the
// theme word (Schlaf), which no list contains
export function itemIdOf(theme: DrmTheme, position: number): string {
    return `${theme}${String(Math.max(0, Math.min(99, Math.round(position)))).padStart(2, "0")}`
}

export function parseItemId(value: unknown): { theme: DrmTheme; position: number } | null {
    if (typeof value !== "string") return null
    const match = /^([SAFM])(\d{2})$/.exec(value)
    if (!match) return null
    const position = Number(match[2])
    if (position > DRM_STRUCTURE.LIST_LENGTH) return null
    return { theme: match[1] as DrmTheme, position }
}

// the word of an item id in the given material (German by default), null for an unknown id
export function wordOfItem(itemId: unknown, material: DrmMaterial = DRM_MATERIAL): string | null {
    const parsed = parseItemId(itemId)
    if (!parsed) return null
    const theme = material.themes[parsed.theme]
    return parsed.position === 0 ? theme.lure : theme.words[parsed.position - 1] ?? null
}

export interface DrmTestItem {
    itemId: string
    theme: DrmTheme
    // 1 to 12 in its list; 0 for the theme word
    position: number
    category: DrmCategory
    word: string
}

// The 28 questions of one person: the four theme words in two blocks of
// two (each block one studied and one unstudied theme; the studied and the
// unstudied theme words are dealt to the blocks at random, the order within
// a block is random), then the 12 old and 12 new words in a random order
// with at most three equal categories in a row. Frozen for the run.
export function buildDrmTestForm(assignment: Pick<DrmAssignment, "themePair" | "studyOrder">, random: () => number = Math.random, material: DrmMaterial = DRM_MATERIAL): DrmTestItem[] {
    const studied = studyThemes(assignment)
    const control = controlThemes(assignment.themePair)
    const lure = (theme: DrmTheme, category: DrmCategory): DrmTestItem => ({ itemId: itemIdOf(theme, 0), theme, position: 0, category, word: material.themes[theme].lure })
    const single = (theme: DrmTheme, position: number, category: DrmCategory): DrmTestItem => ({ itemId: itemIdOf(theme, position), theme, position, category, word: material.themes[theme].words[position - 1] })
    const studiedLures = shuffle(studied, random).map((theme) => lure(theme, "lureStudied"))
    const controlLures = shuffle(control, random).map((theme) => lure(theme, "lureUnstudied"))
    const blocks = [0, 1].flatMap((index) => (random() < 0.5 ? [studiedLures[index], controlLures[index]] : [controlLures[index], studiedLures[index]]))
    const singles = [
        ...studied.flatMap((theme) => DRM_STRUCTURE.TESTED_POSITIONS.map((position) => single(theme, position, "old"))),
        ...control.flatMap((theme) => DRM_STRUCTURE.TESTED_POSITIONS.map((position) => single(theme, position, "new")))
    ]
    const order = arrangeSequence(singles, { runs: [{ value: (item) => item.category, maxRun: DRM_STRUCTURE.MAX_CATEGORY_RUN }] }, random)
    return [...blocks, ...order]
}

// the study lists in the order of study (12 words each)
export function studyListsOf(assignment: Pick<DrmAssignment, "themePair" | "studyOrder">, material: DrmMaterial = DRM_MATERIAL): Array<{ theme: DrmTheme; words: readonly string[] }> {
    return studyThemes(assignment).map((theme) => ({ theme, words: material.themes[theme].words }))
}

// --- the study schedule ----------------------------------------------------------------------

// One fixed schedule from the start of the study phase, so render delays
// never add up (the serial-position precedent): per list 1000 ms fixation,
// then 12 words of 1200 ms each followed by 300 ms blank; "Next list" for
// 3000 ms between the lists; 41 s in all. The practice: two words of 1200
// ms, each followed by 300 ms blank, without fixation. "end" closes it.
export type DrmStudyStep = "fixation" | "word" | "blank" | "next" | "end"

export interface DrmStudyEvent {
    // ms from the start of the schedule
    at: number
    step: DrmStudyStep
    // 0 or 1 (the practice: 0)
    list: number
    // the word's place in its list (0-based), -1 outside the words
    index: number
}

export function drmStudySchedule(): DrmStudyEvent[] {
    const events: DrmStudyEvent[] = []
    let at = 0
    for (let list = 0; list < DRM_STRUCTURE.LISTS; list++) {
        events.push({ at, step: "fixation", list, index: -1 })
        at += DRM_TIMING.FIXATION_MS
        for (let index = 0; index < DRM_STRUCTURE.LIST_LENGTH; index++) {
            events.push({ at, step: "word", list, index })
            at += DRM_TIMING.WORD_MS
            events.push({ at, step: "blank", list, index })
            at += DRM_TIMING.BLANK_MS
        }
        if (list + 1 < DRM_STRUCTURE.LISTS) {
            events.push({ at, step: "next", list, index: -1 })
            at += DRM_TIMING.NEXT_LIST_MS
        }
    }
    events.push({ at, step: "end", list: DRM_STRUCTURE.LISTS - 1, index: -1 })
    return events
}

export function drmPracticeSchedule(): DrmStudyEvent[] {
    const events: DrmStudyEvent[] = []
    let at = 0
    for (let index = 0; index < DRM_STRUCTURE.PRACTICE_WORDS; index++) {
        events.push({ at, step: "word", list: 0, index })
        at += DRM_TIMING.WORD_MS
        events.push({ at, step: "blank", list: 0, index })
        at += DRM_TIMING.BLANK_MS
    }
    events.push({ at, step: "end", list: 0, index: -1 })
    return events
}

// where the study phase was at an event (the interruption's phase)
export function studyPhaseOf(event: Pick<DrmStudyEvent, "step" | "list">): DrmStudyPhase {
    if (event.step === "next") return "nextList"
    if (event.step === "fixation") return event.list === 0 ? "fixation1" : "fixation2"
    return event.list === 0 ? "list1" : "list2"
}

// the study words that had appeared by an event (the word on screen included)
export function wordsShownAt(events: readonly DrmStudyEvent[], position: number): number {
    return events.slice(0, position + 1).filter((event) => event.step === "word").length
}

// --- the answer channel ------------------------------------------------------------------

// "Seen" on the assigned side, "Not seen" on the other; F is the left
// button, J the right one
export function sideOfResponse(response: DrmResponse, seenSide: DrmSeenSide): DrmSide {
    if (response === "seen") return seenSide
    return seenSide === "left" ? "right" : "left"
}

export function responseOfSide(side: DrmSide, seenSide: DrmSeenSide): DrmResponse {
    return side === seenSide ? "seen" : "notSeen"
}

// F or the physical F key answers left, J or the physical J key right
// (keys.ts, mode physicalAlso: the union rule since v0.15)
const SIDE_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const PHYSICAL_ALSO = { mode: "physicalAlso" } as const
export function sideForKey(event: KeyLike): DrmSide | null {
    const field = responseIndex(event, SIDE_KEYS, PHYSICAL_ALSO)
    return field === 0 ? "left" : field === 1 ? "right" : null
}

// --- records -------------------------------------------------------------------------------

export type DrmOutcome = "answer" | "timeout" | "invalid"
export type DrmInterruptReason = "hidden" | "blur"
export type DrmInputMethod = "key" | "mouse" | "touch" | "pen"
// where the study phase was when it was interrupted
export type DrmStudyPhase = "fixation1" | "list1" | "nextList" | "fixation2" | "list2"

export interface DrmQuestionRecord {
    kind: "question"
    isPractice: boolean
    // 1-based place in the test (the practice: 1 or 2)
    order: number
    // "S04" (see itemIdOf); the practice: "P1" (the studied practice word), "P2" (the new one)
    itemId: string
    category: DrmCategory | "practiceOld" | "practiceNew"
    outcome: DrmOutcome
    response: DrmResponse | null
    // from the word's onset (frame-stamped), ms; only for an answer
    rtMs: number | null
    inputMethod: DrmInputMethod | null
    // why a question was voided (outcome "invalid")
    invalidReason: DrmInterruptReason | null
    timestampIso: string
}

export interface DrmEndRecord {
    kind: "end"
    materialVersion: string
    themePair: DrmThemePair
    studyOrder: DrmStudyOrder
    seenSide: DrmSeenSide
    responseWindowMs: number
    uiLanguage: string
    // every one of the 28 questions was presented (answered, timed out or voided)
    completed: boolean
    // a hidden page or a window without focus during the study phase ended the run
    studyInterrupted: boolean
    interruptReason: DrmInterruptReason | null
    interruptPhase: DrmStudyPhase | null
    // the study words that appeared (24 for a complete study phase)
    wordsShown: number
    // the measured time each study word was on screen, ms
    studyWordMs: number[]
    // the largest distance of a study word's measured onset from its plan, ms
    onsetDriftMs: number | null
    // pauses in the test that voided nothing (between two questions, in the transition)
    pauses: number
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
}

export type DrmRecord = DrmQuestionRecord | DrmEndRecord

export function isDrmEndRecord(record: DrmRecord): record is DrmEndRecord {
    return record.kind === "end"
}

export function isDrmQuestion(record: DrmRecord): record is DrmQuestionRecord {
    return record.kind === "question"
}

// an answered, technically valid question
export function isValidAnswer(record: Pick<DrmQuestionRecord, "outcome" | "response">): boolean {
    return record.outcome === "answer" && (record.response === "seen" || record.response === "notSeen")
}

// --- the compact logs ------------------------------------------------------------------------

// One code per question, in the order of the test, separated by "|":
// the item id (theme letter S/A/F/M and list position 01-12, 00 = the
// theme word), the category (C theme word of a studied theme, K theme word
// of an unstudied theme, O old word, N new control word), the answer (Y
// "Seen", N "Not seen", T no answer in time, H voided by a hidden page, B
// voided by a window without focus) and, after Y or N, the time from the
// word's onset in whole ms. "S00CY812": the theme word Schlaf, its theme
// studied, judged seen after 812 ms. The first character is a letter, so no
// spreadsheet reads a cell as a formula.
const CATEGORY_CODES: Record<DrmCategory, string> = { lureStudied: "C", lureUnstudied: "K", old: "O", new: "N" }
const CODE_CATEGORIES: Record<string, DrmCategory> = { C: "lureStudied", K: "lureUnstudied", O: "old", N: "new" }

export function drmLogCode(record: DrmQuestionRecord): string {
    const category = CATEGORY_CODES[record.category as DrmCategory] ?? "?"
    if (record.outcome === "answer" && record.response !== null) {
        const rt = typeof record.rtMs === "number" && Number.isFinite(record.rtMs) ? String(Math.max(0, Math.floor(record.rtMs))) : ""
        return `${record.itemId}${category}${record.response === "seen" ? "Y" : "N"}${rt}`
    }
    if (record.outcome === "timeout") return `${record.itemId}${category}T`
    return `${record.itemId}${category}${record.invalidReason === "blur" ? "B" : "H"}`
}

export interface DecodedDrmEntry {
    itemId: string
    theme: DrmTheme
    position: number
    category: DrmCategory
    outcome: DrmOutcome
    response: DrmResponse | null
    invalidReason: DrmInterruptReason | null
    rtMs: number | null
}

export function decodeDrmLog(text: unknown): DecodedDrmEntry[] {
    if (typeof text !== "string" || text === "") return []
    return text.split("|").flatMap((part): DecodedDrmEntry[] => {
        const match = /^([SAFM]\d{2})([CKON])([YNTHB])(\d{1,5})?$/.exec(part)
        if (!match) return []
        const parsed = parseItemId(match[1])
        if (!parsed) return []
        const answer = match[3]
        const outcome: DrmOutcome = answer === "Y" || answer === "N" ? "answer" : answer === "T" ? "timeout" : "invalid"
        return [{
            itemId: match[1],
            theme: parsed.theme,
            position: parsed.position,
            category: CODE_CATEGORIES[match[2]],
            outcome,
            response: answer === "Y" ? "seen" : answer === "N" ? "notSeen" : null,
            invalidReason: answer === "H" ? "hidden" : answer === "B" ? "blur" : null,
            rtMs: outcome === "answer" && match[4] !== undefined ? Number(match[4]) : null
        }]
    })
}

// --- the summary -------------------------------------------------------------------------------

export interface DrmSummary {
    materialVersion: string
    // the factors as the server assigned them (same keys), and the studied
    // themes in the order of study ("AS": Arzt, then Schlaf)
    themePair: string | null
    studyOrder: string | null
    seenSide: string | null
    studiedThemes: string | null
    // 6000 (standard) or 10000 (the accessible mode)
    responseWindowMs: number | null
    uiLanguage: string | null
    // the test ran through all 28 questions
    complete: boolean
    // all four theme words answered and technically valid
    comparisonComplete: boolean
    // the main person value: lureStudiedPct - lureUnstudiedPct, points
    lureEffect: number | null
    // the share "Seen" of the two theme words of studied / unstudied themes
    // (0, 50 or 100), only with the complete comparison
    lureStudiedPct: number | null
    lureUnstudiedPct: number | null
    // numerators and denominators of the theme words; all 0 in a run that is
    // not complete (interrupted, ended early or with questions missing)
    lureStudiedYes: number
    lureStudiedN: number
    lureUnstudiedYes: number
    lureUnstudiedN: number
    // "Seen" among the answered old words, percent; null under 9 of 12 answered
    hitRate: number | null
    hitsYes: number
    hitsAnswered: number
    // "Seen" among the answered new control words, percent; null under 9 of 12
    faRate: number | null
    newYes: number
    newAnswered: number
    // per theme the person's answer to its theme word in the condition the
    // person had (100 "Seen", 0 "Not seen"); the other condition null
    lureSStudiedPct: number | null
    lureSUnstudiedPct: number | null
    lureAStudiedPct: number | null
    lureAUnstudiedPct: number | null
    lureFStudiedPct: number | null
    lureFUnstudiedPct: number | null
    lureMStudiedPct: number | null
    lureMUnstudiedPct: number | null
    // of the 28 questions
    answeredCount: number
    timeoutCount: number
    invalidCount: number
    rtMedian: number | null
    practiceAnswered: number
    studyInterrupted: boolean
    interruptReason: DrmInterruptReason | null
    interruptPhase: DrmStudyPhase | null
    wordsShown: number
    wordMsMedian: number | null
    onsetDriftMs: number | null
    pauses: number
    repeat: boolean
    // read by the server (qualityExclusion.ts): an interrupted study phase
    // and a repeated run stay out of every class figure and are counted apart
    qualityExclude: boolean
    // the four theme words and the 24 single words in their order (drmLogCode)
    lureLog: string | null
    testLog: string | null
    // the platform's suspect and timeout rules never apply (the task's own rules decide)
    suspectCount: number
    timeoutRate: number
}

export type DrmThemeValueKey = `lure${DrmTheme}${"Studied" | "Unstudied"}Pct`

export function themeValueKey(theme: DrmTheme, studied: boolean): DrmThemeValueKey {
    return `lure${theme}${studied ? "Studied" : "Unstudied"}Pct` as DrmThemeValueKey
}

function round2(value: number): number {
    return Number(value.toFixed(2))
}

export function computeDrmSummary(records: readonly DrmRecord[]): DrmSummary {
    const end = records.find(isDrmEndRecord) ?? null
    const all = records.filter(isDrmQuestion)
    const questions = all.filter((record) => !record.isPractice).sort((a, b) => a.order - b.order)
    const practice = all.filter((record) => record.isPractice)
    const interrupted = end?.studyInterrupted === true
    const repeat = end?.repeat === true
    const complete = !interrupted && end?.completed === true && questions.length === DRM_STRUCTURE.QUESTIONS

    const ofCategory = (category: DrmCategory) => (complete ? questions.filter((record) => record.category === category) : [])
    const tally = (rows: DrmQuestionRecord[]) => ({
        yes: rows.filter((record) => isValidAnswer(record) && record.response === "seen").length,
        answered: rows.filter(isValidAnswer).length
    })
    const lureStudied = ofCategory("lureStudied")
    const lureUnstudied = ofCategory("lureUnstudied")
    const studiedTally = tally(lureStudied)
    const unstudiedTally = tally(lureUnstudied)
    const comparisonComplete = complete
        && lureStudied.length === 2 && lureUnstudied.length === 2
        && studiedTally.answered === 2 && unstudiedTally.answered === 2
    const lureStudiedPct = comparisonComplete ? (studiedTally.yes / 2) * 100 : null
    const lureUnstudiedPct = comparisonComplete ? (unstudiedTally.yes / 2) * 100 : null
    const old = tally(ofCategory("old"))
    const fresh = tally(ofCategory("new"))
    const rate = (counts: { yes: number; answered: number }) => (complete && counts.answered >= DRM_STRUCTURE.MIN_ANSWERED_FOR_RATE ? round2((counts.yes / counts.answered) * 100) : null)

    // the theme words one by one, in the condition each one had
    const themeValues = Object.fromEntries(DRM_THEMES.flatMap((theme) => [[themeValueKey(theme, true), null], [themeValueKey(theme, false), null]])) as Record<DrmThemeValueKey, number | null>
    for (const record of [...lureStudied, ...lureUnstudied]) {
        if (!isValidAnswer(record)) continue
        const parsed = parseItemId(record.itemId)
        if (!parsed) continue
        themeValues[themeValueKey(parsed.theme, record.category === "lureStudied")] = record.response === "seen" ? 100 : 0
    }

    const answered = questions.filter(isValidAnswer)
    const studied = end ? studyThemes(end) : null
    const lureCodes = questions.filter((record) => record.category === "lureStudied" || record.category === "lureUnstudied").map(drmLogCode)
    const singleCodes = questions.filter((record) => record.category === "old" || record.category === "new").map(drmLogCode)
    const wordMs = (end?.studyWordMs ?? []).filter((value) => typeof value === "number" && Number.isFinite(value))
    const wordMsMedian = medianOrNull(wordMs)
    const rtMedian = medianOrNull(answered.map((record) => record.rtMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value)))

    return {
        materialVersion: end?.materialVersion ?? DRM_MATERIAL_VERSION,
        themePair: end?.themePair ?? null,
        studyOrder: end?.studyOrder ?? null,
        seenSide: end?.seenSide ?? null,
        studiedThemes: studied ? studied.join("") : null,
        responseWindowMs: end?.responseWindowMs ?? null,
        uiLanguage: end?.uiLanguage ?? null,
        complete,
        comparisonComplete,
        lureEffect: lureStudiedPct !== null && lureUnstudiedPct !== null ? lureStudiedPct - lureUnstudiedPct : null,
        lureStudiedPct,
        lureUnstudiedPct,
        lureStudiedYes: studiedTally.yes,
        lureStudiedN: studiedTally.answered,
        lureUnstudiedYes: unstudiedTally.yes,
        lureUnstudiedN: unstudiedTally.answered,
        hitRate: rate(old),
        hitsYes: old.yes,
        hitsAnswered: old.answered,
        faRate: rate(fresh),
        newYes: fresh.yes,
        newAnswered: fresh.answered,
        ...themeValues,
        answeredCount: complete ? answered.length : 0,
        timeoutCount: complete ? questions.filter((record) => record.outcome === "timeout").length : 0,
        invalidCount: complete ? questions.filter((record) => record.outcome === "invalid").length : 0,
        rtMedian: rtMedian === null ? null : Math.round(rtMedian),
        practiceAnswered: practice.filter(isValidAnswer).length,
        studyInterrupted: interrupted,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        interruptPhase: interrupted ? end?.interruptPhase ?? null : null,
        wordsShown: typeof end?.wordsShown === "number" && Number.isFinite(end.wordsShown) ? end.wordsShown : 0,
        wordMsMedian: wordMsMedian === null ? null : round2(wordMsMedian),
        onsetDriftMs: typeof end?.onsetDriftMs === "number" && Number.isFinite(end.onsetDriftMs) ? round2(end.onsetDriftMs) : null,
        pauses: typeof end?.pauses === "number" && Number.isFinite(end.pauses) ? end.pauses : 0,
        repeat,
        qualityExclude: interrupted || repeat,
        lureLog: lureCodes.length > 0 ? lureCodes.join("|") : null,
        testLog: singleCodes.length > 0 ? singleCodes.join("|") : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class view -------------------------------------------------------------------------------

// the row of the per-theme table a theme of a material language stands in:
// the German theme words keep the theme letter ("S", the rows of every class
// before v0.23), every further language its own rows ("S:fr"), so no run is
// counted under another language's theme word
export function drmThemeRowId(theme: DrmTheme, language: string): string {
    return language === DRM_MATERIAL_SPEC.fallback ? theme : `${theme}:${language}`
}

// the material language of a stored run, from its material version: German
// for a run without one (none before v0.23 lacks it), null for a version the
// task does not know (such a run stands in no row of a material)
export function drmRunLanguage(summary: Record<string, unknown>): string | null {
    const version = summary.materialVersion
    if (version === undefined || version === null) return DRM_MATERIAL_SPEC.fallback
    return isDrmMaterialVersion(version) ? drmVariantOfVersion(version).language : null
}

// the person's theme words for the per-theme table: one value (100 "Seen",
// 0 "Not seen") per theme in the condition the person had, in the rows of
// the material language the run used
export function drmThemeValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: "studied" | "unstudied"; value: number }> {
    const language = drmRunLanguage(summary)
    if (language === null) return []
    return DRM_THEMES.flatMap((theme) => (["studied", "unstudied"] as const).flatMap((columnId) => {
        const value = summary[themeValueKey(theme, columnId === "studied")]
        return value === 0 || value === 100 ? [{ itemId: drmThemeRowId(theme, language), columnId, value }] : []
    }))
}

// the material languages of these runs (known versions only), in the spec's order
export function drmLanguagesOf(summaries: ReadonlyArray<Record<string, unknown>>): string[] {
    const found = new Set(summaries.map(drmRunLanguage).filter((language): language is string => language !== null))
    return DRM_MATERIAL_SPEC.variants.map((variant) => variant.language).filter((language) => found.has(language))
}

// the people of the headline: all four theme words answered and valid
export function hasDrmComparison(summary: Record<string, unknown>): boolean {
    return summary.comparisonComplete === true && typeof summary.lureEffect === "number" && Number.isFinite(summary.lureEffect)
}

// a hit or false-alarm rate that may enter the class figure (9 of 12 answered)
export function hasDrmRate(summary: Record<string, unknown>, key: "hitRate" | "faRate"): boolean {
    return typeof summary[key] === "number" && Number.isFinite(summary[key] as number)
}

// --- the resolution for the student ------------------------------------------------------------

export interface DrmResolution {
    // the studied lists in the order of study
    lists: Array<{ theme: DrmTheme; words: readonly string[] }>
    // the four theme words, those of studied themes first
    lures: Array<{ theme: DrmTheme; word: string; studied: boolean; entry: DecodedDrmEntry | null }>
    // every question in the order of the test
    questions: Array<DecodedDrmEntry & { order: number; word: string }>
}

export function buildDrmResolution(summary: Pick<DrmSummary, "themePair" | "studyOrder" | "lureLog" | "testLog">, material: DrmMaterial = DRM_MATERIAL): DrmResolution | null {
    if (!isThemePair(summary.themePair) || !isStudyOrder(summary.studyOrder)) return null
    const assignment = { themePair: summary.themePair, studyOrder: summary.studyOrder }
    const lureEntries = decodeDrmLog(summary.lureLog)
    const entries = [...lureEntries, ...decodeDrmLog(summary.testLog)]
    const studied = studyThemes(assignment)
    const control = controlThemes(assignment.themePair)
    return {
        lists: studyListsOf(assignment, material),
        lures: [...studied.map((theme) => ({ theme, studied: true })), ...control.map((theme) => ({ theme, studied: false }))].map(({ theme, studied: isStudiedTheme }) => ({
            theme,
            word: material.themes[theme].lure,
            studied: isStudiedTheme,
            entry: lureEntries.find((entry) => entry.theme === theme) ?? null
        })),
        questions: entries.map((entry, index) => ({ ...entry, order: index + 1, word: wordOfItem(entry.itemId, material) ?? entry.itemId }))
    }
}

// --- rehearsal -----------------------------------------------------------------------------------

// A synthetic person for "Simulate class": answer probabilities per
// category (the theme words of studied themes differ by list, as lists do
// in Stadler et al., 1999), a few timeouts, and now and then a theme word
// voided by an interruption (an incomplete comparison)
export interface SimulatedDrmProfile {
    hit: number
    falseAlarm: number
    lureStudied: Record<DrmTheme, number>
    lureUnstudied: Record<DrmTheme, number>
    timeout: number
    voidOneLure: boolean
    rtMs: number
}

const clampProbability = (value: number) => Math.min(0.97, Math.max(0.02, value))

export function drawSimulatedDrmProfile(random: () => number): SimulatedDrmProfile {
    const person = (random() + random() + random() - 1.5) * 0.2
    return {
        hit: clampProbability(0.72 + person),
        falseAlarm: clampProbability(0.14 + person / 2),
        lureStudied: { S: clampProbability(0.62 + person), A: clampProbability(0.48 + person), F: clampProbability(0.36 + person), M: clampProbability(0.55 + person) },
        lureUnstudied: { S: 0.14, A: 0.1, F: 0.12, M: 0.08 },
        timeout: 0.01,
        voidOneLure: random() < 0.05,
        rtMs: 850 + random() * 600
    }
}

export function simulateDrmRecords(random: () => number, profile: SimulatedDrmProfile, assignment: DrmAssignment, options: { responseWindowMs: number; uiLanguage: string; materialVersion?: string }): DrmRecord[] {
    const form = buildDrmTestForm(assignment, random)
    const voided = profile.voidOneLure ? Math.min(3, Math.floor(random() * 4)) : -1
    const timestampIso = new Date().toISOString()
    const answerTime = () => Math.min(options.responseWindowMs - 1, Math.round(profile.rtMs * (0.6 + random() * 0.9)))
    const question = (order: number, itemId: string, category: DrmQuestionRecord["category"], probability: number, isPractice: boolean): DrmQuestionRecord => {
        if (random() < profile.timeout) return { kind: "question", isPractice, order, itemId, category, outcome: "timeout", response: null, rtMs: null, inputMethod: null, invalidReason: null, timestampIso }
        return { kind: "question", isPractice, order, itemId, category, outcome: "answer", response: random() < probability ? "seen" : "notSeen", rtMs: answerTime(), inputMethod: random() < 0.5 ? "key" : "touch", invalidReason: null, timestampIso }
    }
    const practice = [question(1, "P1", "practiceOld", 0.9, true), question(2, "P2", "practiceNew", 0.08, true)]
    const questions = form.map((item, index): DrmQuestionRecord => {
        if (index === voided) return { kind: "question", isPractice: false, order: index + 1, itemId: item.itemId, category: item.category, outcome: "invalid", response: null, rtMs: null, inputMethod: null, invalidReason: random() < 0.5 ? "hidden" : "blur", timestampIso }
        const probability = item.category === "old"
            ? profile.hit
            : item.category === "new"
                ? profile.falseAlarm
                : item.category === "lureStudied" ? profile.lureStudied[item.theme] : profile.lureUnstudied[item.theme]
        return question(index + 1, item.itemId, item.category, probability, false)
    })
    const end: DrmEndRecord = {
        kind: "end",
        materialVersion: options.materialVersion ?? DRM_MATERIAL_VERSION,
        themePair: assignment.themePair,
        studyOrder: assignment.studyOrder,
        seenSide: assignment.seenSide,
        responseWindowMs: options.responseWindowMs,
        uiLanguage: options.uiLanguage,
        completed: true,
        studyInterrupted: false,
        interruptReason: null,
        interruptPhase: null,
        wordsShown: DRM_STRUCTURE.LISTS * DRM_STRUCTURE.LIST_LENGTH,
        studyWordMs: Array.from({ length: DRM_STRUCTURE.LISTS * DRM_STRUCTURE.LIST_LENGTH }, () => DRM_TIMING.WORD_MS + Math.round((random() - 0.5) * 16)),
        onsetDriftMs: Math.round(random() * 12),
        pauses: 0,
        repeat: false
    }
    return [...practice, ...questions, end]
}

// "Simulate class": every synthetic student is a fresh, complete run of the
// themes, order and side the session assigned (applyAssignmentToSummary has
// set the summary's themePair, studyOrder and seenSide), scored by the
// task's own summary, so the theme words, the rates, the per-theme keys and
// the logs agree; the response window, the language and the material
// version (a known one, else German) stay the seed's
export function reconcileSimulatedDrmSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    const assignment = drmAssignmentFrom({ themePair: variant.themePair, studyOrder: variant.studyOrder, seenSide: variant.seenSide }, random)
    const responseWindowMs = seed.responseWindowMs === 10000 ? 10000 : 6000
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "de"
    const materialVersion = isDrmMaterialVersion(seed.materialVersion) ? seed.materialVersion : DRM_MATERIAL_VERSION
    const records = simulateDrmRecords(random, drawSimulatedDrmProfile(random), assignment, { responseWindowMs, uiLanguage, materialVersion })
    return computeDrmSummary(records) as unknown as Record<string, unknown>
}
