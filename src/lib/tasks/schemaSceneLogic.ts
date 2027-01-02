// Schema-guided scene memory (schema_scene_memory, v0.17.9): the assignment
// of the material form and the side of "Seen", the size ladder, the test
// form, the records, the scoring, the compact log, the class's per-cell and
// per-object values, the resolution and the simulation reconciler, shared by
// the runner (schema_scene_memory.tsx), the presenter
// (schemaSceneMemoryPresenter.ts), "Simulate class" and the unit tests.
//
// A screen adaptation after Brewer and Treyens (1981) with our own two
// office pictures (schemaSceneArt.ts) and the specification's 16 objects
// (schemaSceneMaterials.ts, material version scm-de-own-v1; since v0.23
// also French, Spanish, Italian and Brazilian Portuguese (December 2026: Greek, Polish, Turkish, Chinese and Japanese; January 2027: Arabic, Persian, Hebrew and Hungarian) names of the same
// objects, recorded as the run's materialVersion; the object ids keep the
// form, the log and the scoring the same in every language). Every person
// sees one form's picture for 30 s, judges ten digits as even or odd, and
// then judges every one of the 16 objects once as "Seen" or "Not seen": a
// 2 x 2 design within the person, present / missing x office-typical /
// unusual, four objects per cell, in a random order with at most three
// items of the same presence or typicality in a row.
//
// Scoring over answered, technically valid items: a timeout or an item
// voided by an interruption counts neither as right nor as wrong and only
// changes the denominators, which are kept. Hit rate = "Seen" among the
// answered present objects, false-alarm rate = "Seen" among the answered
// missing objects, each per kind, in percent, from 3 of 4 answered. The
// person's main value: false-alarm rate typical minus unusual in percentage
// points, with at least 3 answered items in both missing cells; a negative
// difference is kept, 0 of 4 in both gives 0. No exclusion by performance;
// only a picture phase that was interrupted (hidden page, another window in
// front, a changed window, zoom or orientation, the picture leaving the
// screen) and a repeated run on the same device leave the class figures.

import { responseIndex, type KeyLike } from "../keys"
import { SCM_FORMS, SCM_MATERIAL_VERSION, SCM_SCENE, SCM_SEEN_SIDES, SCM_STRUCTURE, SCM_TIMING, type ScmForm } from "./taskMetadata"
import { SCM_MATERIAL, isScmForm, isScmMaterialVersion, isScmObjectId, objectById, objectsOfForm, scmMaterialOfLanguage, scmMaterialOfVersion, scmNameOf, scmObjectItemId, scmRunMaterialLanguage, type ScmCategory, type ScmMaterial, type ScmObjectId } from "./schemaSceneMaterials"
import { medianOrNull } from "./taskMath"
import { arrangeSequence } from "./taskSequence"

export type ScmSeenSide = (typeof SCM_SEEN_SIDES)[number]
export type ScmSide = "left" | "right"
export type ScmResponse = "seen" | "notSeen"
export type ScmParity = "even" | "odd"
export type ScmCell = "hitTypical" | "hitUnusual" | "faTypical" | "faUnusual"
export const SCM_CELLS: readonly ScmCell[] = ["hitTypical", "hitUnusual", "faTypical", "faUnusual"]
export type { ScmForm } from "./taskMetadata"

export interface ScmAssignment {
    sceneForm: ScmForm
    seenSide: ScmSeenSide
}

// --- the assignment -------------------------------------------------------------------

export function isSeenSide(value: unknown): value is ScmSeenSide {
    return typeof value === "string" && (SCM_SEEN_SIDES as readonly string[]).includes(value)
}

const pick = <T>(values: readonly T[], random: () => number): T => values[Math.min(values.length - 1, Math.floor(random() * values.length))]

export function drawScmAssignment(random: () => number = Math.random): ScmAssignment {
    return { sceneForm: pick(SCM_FORMS, random), seenSide: pick(SCM_SEEN_SIDES, random) }
}

// the levels the server assigned, a draw for every one missing (/try draws
// both; a device without an answer from the server gets the local draw)
export function schemaSceneAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): ScmAssignment {
    return {
        sceneForm: isScmForm(assignment?.sceneForm) ? assignment.sceneForm : pick(SCM_FORMS, random),
        seenSide: isSeenSide(assignment?.seenSide) ? assignment.seenSide : pick(SCM_SEEN_SIDES, random)
    }
}

// --- the size ladder -------------------------------------------------------------------

// The largest fixed picture size (CSS pixels, 8:5) that fits the runner's
// width and the height free below the page's header, or null when even the
// smallest does not (the specification's "use a larger view" message).
// Chosen once before the start and frozen for the run
export function chooseSceneWidth(boxWidth: number, availableHeight: number, ladder: readonly number[] = SCM_SCENE.LADDER_WIDTHS): number | null {
    if (!Number.isFinite(boxWidth) || !Number.isFinite(availableHeight)) return null
    for (const width of [...ladder].sort((a, b) => b - a)) {
        if (width <= boxWidth && sceneHeightOf(width) <= availableHeight) return width
    }
    return null
}

export function sceneHeightOf(width: number): number {
    return (width * SCM_SCENE.VIEW_HEIGHT) / SCM_SCENE.VIEW_WIDTH
}

// the side of an object place at a picture width (the size examples are drawn at it)
export function slotSizeOf(width: number): number {
    return (width * SCM_SCENE.SLOT_UNITS) / SCM_SCENE.VIEW_WIDTH
}

// --- the test form ----------------------------------------------------------------------

export interface ScmTestItem {
    objectId: ScmObjectId
    // the shown name in the run's material language (German on every page
    // without names of its own)
    name: string
    category: ScmCategory
    // in the picture of the person's form
    present: boolean
}

export function cellOf(item: Pick<ScmTestItem, "category" | "present">): ScmCell {
    if (item.present) return item.category === "typical" ? "hitTypical" : "hitUnusual"
    return item.category === "typical" ? "faTypical" : "faUnusual"
}

// The 16 items of one person in a random order with at most three items of
// the same presence and at most three of the same typicality in a row.
// Frozen for the run. The names come from the run's material (the order
// depends on the ids only, so every language draws the same order)
export function buildScmTestForm(form: ScmForm, random: () => number = Math.random, material: ScmMaterial = SCM_MATERIAL): ScmTestItem[] {
    const items = material.objects.map((object): ScmTestItem => ({ objectId: object.id, name: scmNameOf(object), category: object.category, present: object.form === form }))
    return arrangeSequence(items, {
        runs: [
            { value: (item) => (item.present ? "P" : "A"), maxRun: SCM_STRUCTURE.MAX_RUN },
            { value: (item) => item.category, maxRun: SCM_STRUCTURE.MAX_RUN }
        ]
    }, random)
}

// --- the answer channel ------------------------------------------------------------------

// "Seen" on the assigned side, "Not seen" on the other; F is the left
// button, J the right one
export function sideOfResponse(response: ScmResponse, seenSide: ScmSeenSide): ScmSide {
    if (response === "seen") return seenSide
    return seenSide === "left" ? "right" : "left"
}

export function responseOfSide(side: ScmSide, seenSide: ScmSeenSide): ScmResponse {
    return side === seenSide ? "seen" : "notSeen"
}

// F or the physical F key answers left, J or the physical J key right
// (keys.ts, mode physicalAlso: the union rule since v0.15)
const SIDE_KEYS: ReadonlyArray<readonly string[]> = [["f"], ["j"]]
const PHYSICAL_ALSO = { mode: "physicalAlso" } as const
export function sideForKey(event: KeyLike): ScmSide | null {
    const field = responseIndex(event, SIDE_KEYS, PHYSICAL_ALSO)
    return field === 0 ? "left" : field === 1 ? "right" : null
}

// the distractor: "even" on the left (F), "odd" on the right (J), fixed for everyone
export function parityOfDigit(digit: number): ScmParity {
    return digit % 2 === 0 ? "even" : "odd"
}

export function parityOfSide(side: ScmSide): ScmParity {
    return side === "left" ? "even" : "odd"
}

// --- records -------------------------------------------------------------------------------

export type ScmOutcome = "answer" | "timeout" | "invalid"
export type ScmItemInterrupt = "hidden" | "blur"
// why the picture phase ended early: a hidden page, another window in front,
// a changed window width, browser zoom, pinch zoom, orientation, the
// picture's own box, or the picture leaving the visible area
export type ScmStudyInterrupt = "hidden" | "blur" | "width" | "zoom" | "pinch" | "orientation" | "stage" | "offscreen"
export const SCM_STUDY_INTERRUPTS: readonly ScmStudyInterrupt[] = ["hidden", "blur", "width", "zoom", "pinch", "orientation", "stage", "offscreen"]
export type ScmInputMethod = "key" | "mouse" | "touch" | "pen"

export interface ScmItemRecord {
    kind: "item"
    // 1-based place in the test
    order: number
    objectId: ScmObjectId
    category: ScmCategory
    present: boolean
    outcome: ScmOutcome
    response: ScmResponse | null
    // from the name's onset (frame-stamped), ms; only for an answer
    rtMs: number | null
    inputMethod: ScmInputMethod | null
    // why an item was voided (outcome "invalid")
    invalidReason: ScmItemInterrupt | null
    timestampIso: string
}

export interface ScmParityRecord {
    kind: "parity"
    // 1-based place of the digit
    index: number
    digit: number
    // the first answer within the digit's 3 s, null without one
    response: ScmParity | null
    rtMs: number | null
}

export interface ScmEndRecord {
    kind: "end"
    materialVersion: string
    sceneForm: ScmForm
    seenSide: ScmSeenSide
    uiLanguage: string
    // the frozen picture width in CSS pixels, and the window at the start of the picture
    sceneWidthPx: number | null
    viewport: string | null
    // "Not clear" answers of the size check before the start
    sizeCheckDeclines: number
    // every one of the 16 items was presented (answered, timed out or voided)
    completed: boolean
    // the picture phase was interrupted: the run ended there
    studyInterrupted: boolean
    interruptReason: ScmStudyInterrupt | null
    // the measured time the picture was on screen, ms (first to last frame)
    studyMs: number | null
    // the page was hidden during the digits (recorded only)
    distractorHidden: boolean
    // pauses before or between the items that voided nothing
    pauses: number
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
}

export type ScmRecord = ScmItemRecord | ScmParityRecord | ScmEndRecord

export function isScmEndRecord(record: ScmRecord): record is ScmEndRecord {
    return record.kind === "end"
}

export function isScmItem(record: ScmRecord): record is ScmItemRecord {
    return record.kind === "item"
}

export function isScmParity(record: ScmRecord): record is ScmParityRecord {
    return record.kind === "parity"
}

// an answered, technically valid item
export function isValidAnswer(record: Pick<ScmItemRecord, "outcome" | "response">): boolean {
    return record.outcome === "answer" && (record.response === "seen" || record.response === "notSeen")
}

// --- the compact log ------------------------------------------------------------------------

// One code per item, in the order of the test, separated by "|": the object
// (T1-T8 office-typical, U1-U8 unusual), P present in the person's picture
// or A missing, the answer (Y "Seen", N "Not seen", T no answer within 6 s,
// H voided by a hidden page, B voided by a window without focus) and, after
// Y or N, the time from the name's onset in whole ms. "T3AY812": the
// keyboard, missing from the picture, judged seen after 812 ms. The first
// character is a letter, so no spreadsheet reads a cell as a formula.
export function scmLogCode(record: Pick<ScmItemRecord, "objectId" | "present" | "outcome" | "response" | "rtMs" | "invalidReason">): string {
    const presence = record.present ? "P" : "A"
    if (record.outcome === "answer" && record.response !== null) {
        const rt = typeof record.rtMs === "number" && Number.isFinite(record.rtMs) ? String(Math.max(0, Math.floor(record.rtMs))) : ""
        return `${record.objectId}${presence}${record.response === "seen" ? "Y" : "N"}${rt}`
    }
    if (record.outcome === "timeout") return `${record.objectId}${presence}T`
    return `${record.objectId}${presence}${record.invalidReason === "blur" ? "B" : "H"}`
}

export interface DecodedScmEntry {
    objectId: ScmObjectId
    category: ScmCategory
    present: boolean
    outcome: ScmOutcome
    response: ScmResponse | null
    invalidReason: ScmItemInterrupt | null
    rtMs: number | null
}

export function decodeScmLog(text: unknown): DecodedScmEntry[] {
    if (typeof text !== "string" || text === "") return []
    return text.split("|").flatMap((part): DecodedScmEntry[] => {
        const match = /^([TU][1-8])([PA])([YNTHB])(\d{1,5})?$/.exec(part)
        if (!match || !isScmObjectId(match[1])) return []
        const answer = match[3]
        const outcome: ScmOutcome = answer === "Y" || answer === "N" ? "answer" : answer === "T" ? "timeout" : "invalid"
        return [{
            objectId: match[1],
            category: match[1].startsWith("T") ? "typical" : "unusual",
            present: match[2] === "P",
            outcome,
            response: answer === "Y" ? "seen" : answer === "N" ? "notSeen" : null,
            invalidReason: answer === "H" ? "hidden" : answer === "B" ? "blur" : null,
            rtMs: outcome === "answer" && match[4] !== undefined ? Number(match[4]) : null
        }]
    })
}

// --- the summary -------------------------------------------------------------------------------

export interface ScmSummary {
    materialVersion: string
    // the factors as the server assigned them (same keys)
    sceneForm: string | null
    seenSide: string | null
    uiLanguage: string | null
    // the frozen picture width (CSS px), the window at its start, the size check's declines
    sceneWidthPx: number | null
    viewport: string | null
    sizeCheckDeclines: number
    // the test ran through all 16 items
    complete: boolean
    // at least 3 answered items in both missing cells (the headline's persons)
    mainComparison: boolean
    // at least 3 answered items in every cell (the four-cell figure's persons)
    fourCells: boolean
    // "Seen" and answered per cell; all 0 in a run that is not complete
    hitTypicalYes: number
    hitTypicalN: number
    hitUnusualYes: number
    hitUnusualN: number
    faTypicalYes: number
    faTypicalN: number
    faUnusualYes: number
    faUnusualN: number
    // the four rates in percent (2 decimals), null under 3 answered
    hitTypicalPct: number | null
    hitUnusualPct: number | null
    faTypicalPct: number | null
    faUnusualPct: number | null
    // the main person value: faTypicalPct - faUnusualPct, points; only with mainComparison
    faDiff: number | null
    // of the 16 items
    answeredCount: number
    timeoutCount: number
    invalidCount: number
    // the answer times (median of the answered items, ms): a flow check only
    rtMedian: number | null
    // the distractor: digits with an answer and correct answers (of 10; no score)
    parityAnswered: number
    parityCorrect: number
    distractorHidden: boolean
    studyInterrupted: boolean
    interruptReason: ScmStudyInterrupt | null
    studyMs: number | null
    pauses: number
    repeat: boolean
    // read by the server (qualityExclusion.ts): an interrupted picture phase
    // and a repeated run stay out of every class figure and are counted apart
    qualityExclude: boolean
    // the 16 items in the order of the test (scmLogCode)
    testLog: string | null
    // the platform's suspect and timeout rules never apply (the task's own rules decide)
    suspectCount: number
    timeoutRate: number
}

function round2(value: number): number {
    return Number(value.toFixed(2))
}

const finiteOr = (value: unknown, fallback: number | null): number | null => (typeof value === "number" && Number.isFinite(value) ? value : fallback)

export function computeSchemaSceneSummary(records: readonly ScmRecord[]): ScmSummary {
    const end = records.find(isScmEndRecord) ?? null
    const items = records.filter(isScmItem).sort((a, b) => a.order - b.order)
    const parity = records.filter(isScmParity)
    const interrupted = end?.studyInterrupted === true
    const repeat = end?.repeat === true
    const complete = !interrupted && end?.completed === true && items.length === SCM_STRUCTURE.ITEMS

    const tally = (cell: ScmCell) => {
        const rows = complete ? items.filter((record) => cellOf(record) === cell) : []
        return {
            yes: rows.filter((record) => isValidAnswer(record) && record.response === "seen").length,
            answered: rows.filter(isValidAnswer).length
        }
    }
    const counts = { hitTypical: tally("hitTypical"), hitUnusual: tally("hitUnusual"), faTypical: tally("faTypical"), faUnusual: tally("faUnusual") }
    const enough = (cell: ScmCell) => counts[cell].answered >= SCM_STRUCTURE.MIN_ANSWERED_PER_CELL
    const rate = (cell: ScmCell) => (complete && enough(cell) ? round2((counts[cell].yes / counts[cell].answered) * 100) : null)
    const mainComparison = complete && enough("faTypical") && enough("faUnusual")
    const fourCells = mainComparison && enough("hitTypical") && enough("hitUnusual")
    const faTypicalPct = rate("faTypical")
    const faUnusualPct = rate("faUnusual")
    const faDiff = mainComparison && faTypicalPct !== null && faUnusualPct !== null
        ? round2(((counts.faTypical.yes / counts.faTypical.answered) - (counts.faUnusual.yes / counts.faUnusual.answered)) * 100)
        : null

    const answered = complete ? items.filter(isValidAnswer) : []
    const rtMedian = medianOrNull(answered.map((record) => record.rtMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value)))
    const studyMs = finiteOr(end?.studyMs, null)

    return {
        materialVersion: end?.materialVersion ?? SCM_MATERIAL_VERSION,
        sceneForm: end?.sceneForm ?? null,
        seenSide: end?.seenSide ?? null,
        uiLanguage: end?.uiLanguage ?? null,
        sceneWidthPx: finiteOr(end?.sceneWidthPx, null),
        viewport: typeof end?.viewport === "string" ? end.viewport.slice(0, 20) : null,
        sizeCheckDeclines: finiteOr(end?.sizeCheckDeclines, 0) ?? 0,
        complete,
        mainComparison,
        fourCells,
        hitTypicalYes: counts.hitTypical.yes,
        hitTypicalN: counts.hitTypical.answered,
        hitUnusualYes: counts.hitUnusual.yes,
        hitUnusualN: counts.hitUnusual.answered,
        faTypicalYes: counts.faTypical.yes,
        faTypicalN: counts.faTypical.answered,
        faUnusualYes: counts.faUnusual.yes,
        faUnusualN: counts.faUnusual.answered,
        hitTypicalPct: rate("hitTypical"),
        hitUnusualPct: rate("hitUnusual"),
        faTypicalPct,
        faUnusualPct,
        faDiff,
        answeredCount: answered.length,
        timeoutCount: complete ? items.filter((record) => record.outcome === "timeout").length : 0,
        invalidCount: complete ? items.filter((record) => record.outcome === "invalid").length : 0,
        rtMedian: rtMedian === null ? null : Math.round(rtMedian),
        parityAnswered: parity.filter((record) => record.response !== null).length,
        parityCorrect: parity.filter((record) => record.response !== null && record.response === parityOfDigit(record.digit)).length,
        distractorHidden: end?.distractorHidden === true,
        studyInterrupted: interrupted,
        interruptReason: interrupted ? end?.interruptReason ?? null : null,
        studyMs: studyMs === null ? null : Number(studyMs.toFixed(1)),
        pauses: finiteOr(end?.pauses, 0) ?? 0,
        repeat,
        qualityExclude: interrupted || repeat,
        testLog: complete && items.length > 0 ? items.map(scmLogCode).join("|") : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class view -------------------------------------------------------------------------------

const isFinitePercent = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

// the headline's persons: at least 3 answered items in both missing cells
export function hasScmComparison(summary: Record<string, unknown>): boolean {
    return summary.mainComparison === true && isFinitePercent(summary.faDiff)
}

// the four-cell figure's persons: at least 3 answered items in every cell
export function hasScmFourCells(summary: Record<string, unknown>): boolean {
    return summary.fourCells === true && SCM_CELLS.every((cell) => isFinitePercent(summary[`${cell}Pct`]))
}

// the answers of a complete run per cell (from its log): "Seen", "Not seen",
// no answer in time, voided by an interruption
export type ScmAnswerKind = "seen" | "notSeen" | "timeout" | "invalid"
export const SCM_ANSWER_KINDS: readonly ScmAnswerKind[] = ["seen", "notSeen", "timeout", "invalid"]

export function scmCellAnswerCounts(summary: Record<string, unknown>): Record<ScmCell, Record<ScmAnswerKind, number>> {
    const counts = Object.fromEntries(SCM_CELLS.map((cell) => [cell, { seen: 0, notSeen: 0, timeout: 0, invalid: 0 }])) as Record<ScmCell, Record<ScmAnswerKind, number>>
    if (summary.complete !== true) return counts
    for (const entry of decodeScmLog(summary.testLog)) {
        const kind: ScmAnswerKind = entry.outcome === "answer" ? (entry.response === "seen" ? "seen" : "notSeen") : entry.outcome
        counts[cellOf(entry)][kind] += 1
    }
    return counts
}

// a person's answers per object for the per-object overview: 100 "Seen",
// 0 "Not seen", in the column of the object's presence for this person,
// under the names of the run's own material version (a German run under
// T1 ... U8, a French one under fr:T1 ... fr:U8); a run without a version is
// German, a run of a version this build does not know gives none (as DRM and
// the truth effect)
export function scmObjectValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: "absent" | "present"; value: number }> {
    if (summary.complete !== true) return []
    const language = scmRunMaterialLanguage(summary)
    if (language === null) return []
    return decodeScmLog(summary.testLog).flatMap((entry) => (entry.outcome === "answer" && entry.response
        ? [{ itemId: scmObjectItemId(language, entry.objectId), columnId: entry.present ? "present" as const : "absent" as const, value: entry.response === "seen" ? 100 : 0 }]
        : []))
}

// "Seen" among all answered missing objects of the headline's persons,
// percent (the few-errors sentence), null without such a person
export function scmPooledFalseAlarmPct(summaries: ReadonlyArray<Record<string, unknown>>): number | null {
    let yes = 0
    let answered = 0
    for (const summary of summaries) {
        if (!hasScmComparison(summary)) continue
        yes += Number(summary.faTypicalYes) + Number(summary.faUnusualYes)
        answered += Number(summary.faTypicalN) + Number(summary.faUnusualN)
    }
    return answered > 0 ? (yes / answered) * 100 : null
}

// --- the resolution for the student ------------------------------------------------------------

export interface ScmResolution {
    form: ScmForm | null
    // every object with its forms and the person's own answer (null: not
    // asked yet, e.g. an interrupted run)
    rows: Array<{ objectId: ScmObjectId; name: string; category: ScmCategory; inForm: ScmForm; slot: number; present: boolean | null; entry: DecodedScmEntry | null; order: number | null }>
}

// the names are those of the run's material version (German for a summary
// without a known one)
export function buildScmResolution(summary: Pick<ScmSummary, "sceneForm" | "testLog"> & { materialVersion?: unknown }): ScmResolution {
    const form = isScmForm(summary.sceneForm) ? summary.sceneForm : null
    const entries = decodeScmLog(summary.testLog)
    const material = scmMaterialOfVersion(summary.materialVersion)
    return {
        form,
        rows: material.objects.map((object) => {
            const index = entries.findIndex((entry) => entry.objectId === object.id)
            return {
                objectId: object.id,
                name: scmNameOf(object),
                category: object.category,
                inForm: object.form,
                slot: object.slot,
                present: form ? object.form === form : null,
                entry: index >= 0 ? entries[index] : null,
                order: index >= 0 ? index + 1 : null
            }
        })
    }
}

// --- rehearsal -----------------------------------------------------------------------------------

// A synthetic person for "Simulate class": answer probabilities per cell
// (missing typical objects more often judged seen than missing unusual
// ones, as schema theory expects; present unusual objects slightly better
// remembered), a few timeouts, now and then a voided item
export interface SimulatedScmProfile {
    hitTypical: number
    hitUnusual: number
    faTypical: number
    faUnusual: number
    timeout: number
    voidOne: boolean
    rtMs: number
    parityMiss: number
}

const clampProbability = (value: number) => Math.min(0.97, Math.max(0.02, value))

export function drawSimulatedScmProfile(random: () => number): SimulatedScmProfile {
    const person = (random() + random() + random() - 1.5) * 0.2
    const schema = (random() - 0.3) * 0.4
    return {
        hitTypical: clampProbability(0.72 + person),
        hitUnusual: clampProbability(0.8 + person),
        faTypical: clampProbability(0.18 + schema - person / 2),
        faUnusual: clampProbability(0.06 - person / 3),
        timeout: 0.02,
        voidOne: random() < 0.05,
        rtMs: 900 + random() * 700,
        parityMiss: 0.05
    }
}

export function simulateScmRecords(random: () => number, profile: SimulatedScmProfile, assignment: ScmAssignment, options: { uiLanguage: string; sceneWidthPx: number; viewport: string; materialVersion?: string }): ScmRecord[] {
    const material = scmMaterialOfVersion(options.materialVersion)
    const form = buildScmTestForm(assignment.sceneForm, random, material)
    const voided = profile.voidOne ? Math.floor(random() * SCM_STRUCTURE.ITEMS) : -1
    const timestampIso = new Date().toISOString()
    const probability = (item: ScmTestItem) => ({ hitTypical: profile.hitTypical, hitUnusual: profile.hitUnusual, faTypical: profile.faTypical, faUnusual: profile.faUnusual })[cellOf(item)]
    const items = form.map((item, index): ScmItemRecord => {
        const base = { kind: "item" as const, order: index + 1, objectId: item.objectId, category: item.category, present: item.present, timestampIso }
        if (index === voided) return { ...base, outcome: "invalid", response: null, rtMs: null, inputMethod: null, invalidReason: random() < 0.5 ? "hidden" : "blur" }
        if (random() < profile.timeout) return { ...base, outcome: "timeout", response: null, rtMs: null, inputMethod: null, invalidReason: null }
        return { ...base, outcome: "answer", response: random() < probability(item) ? "seen" : "notSeen", rtMs: Math.min(SCM_TIMING.RESPONSE_MS - 1, Math.round(profile.rtMs * (0.6 + random() * 0.9))), inputMethod: random() < 0.5 ? "key" : "touch", invalidReason: null }
    })
    const parity = SCM_STRUCTURE.PARITY_DIGITS.map((digit, index): ScmParityRecord => {
        const answered = random() >= profile.parityMiss
        const correct = random() < 0.95
        return { kind: "parity", index: index + 1, digit, response: answered ? (correct ? parityOfDigit(digit) : parityOfDigit(digit + 1)) : null, rtMs: answered ? Math.round(600 + random() * 900) : null }
    })
    const end: ScmEndRecord = {
        kind: "end",
        materialVersion: material.version,
        sceneForm: assignment.sceneForm,
        seenSide: assignment.seenSide,
        uiLanguage: options.uiLanguage,
        sceneWidthPx: options.sceneWidthPx,
        viewport: options.viewport,
        sizeCheckDeclines: random() < 0.1 ? 1 : 0,
        completed: true,
        studyInterrupted: false,
        interruptReason: null,
        studyMs: SCM_TIMING.STUDY_MS + Math.round((random() - 0.5) * 16 * 10) / 10,
        distractorHidden: false,
        pauses: 0,
        repeat: false
    }
    return [...parity, ...items, end]
}

// "Simulate class": every synthetic student is a fresh, complete run of the
// form and side the session assigned (applyAssignmentToSummary has set the
// summary's sceneForm and seenSide), scored by the task's own summary, so
// the cells, the rates, the difference and the log agree; the language,
// the picture width and the window stay the seed's, and so does the
// material version (the seed's own, else the names of its interface
// language)
export function reconcileSimulatedSchemaSceneSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    const assignment = schemaSceneAssignmentFrom({ sceneForm: variant.sceneForm, seenSide: variant.seenSide }, random)
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "de"
    const width = typeof seed.sceneWidthPx === "number" && (SCM_SCENE.LADDER_WIDTHS as readonly number[]).includes(seed.sceneWidthPx) ? seed.sceneWidthPx : 640
    const viewport = typeof seed.viewport === "string" ? seed.viewport : "1366x768"
    const materialVersion = isScmMaterialVersion(seed.materialVersion) ? seed.materialVersion : scmMaterialOfLanguage(uiLanguage.split(/[-_]/)[0]).version
    const records = simulateScmRecords(random, drawSimulatedScmProfile(random), assignment, { uiLanguage, sceneWidthPx: width, viewport, materialVersion })
    return computeSchemaSceneSummary(records) as unknown as Record<string, unknown>
}

// the objects of the picture a person saw (for the resolution's lists)
export function presentObjects(form: ScmForm, material: ScmMaterial = SCM_MATERIAL) {
    return objectsOfForm(form, material)
}

export { objectById }
