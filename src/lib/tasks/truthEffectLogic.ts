// Illusory truth: repetition and credibility (truth_effect): the material
// forms, the orders, the records, the per-person summary and the simulation
// reconciler, shared by the runner (truth_effect.tsx), the presenter, the
// rehearsal and the unit tests. Classroom adaptation after Fazio, Brashier,
// Payne & Marsh (2015) and Hassan & Barber (2021): 12 of 24 astronomy
// statements are rated for interest first (6 s each, fixed), then a 30-s
// digit filler, then all 24 are rated for truth (1 to 6, at most 12 s each).
// Material: truthEffectMaterials.ts (German, and since v0.23 French, Spanish,
// Italian and Brazilian Portuguese, since December 2026 Greek, Polish, Turkish, Chinese and Japanese, since January 2027 Arabic, Persian, Hebrew and Hungarian sets with the same ids, lists and truth
// values: forms, orders and scoring read only those, so they are the same in
// every language); timings and thresholds: taskMetadata.ts (TE_TIMING,
// TE_STRUCTURE, TE_THRESHOLDS).
//
// Per person: the mean truth rating per cell (repeated or new x true or
// false). A planned repeated statement counts only when its exposure stayed
// fully visible (no hidden page, no window blur, no abort dialog) and has an
// interest answer; otherwise it drops out of the analysis and is never
// relabelled as new (a planned statement the run never reached is "not
// shown", not "shown before"). A cell enters a difference with at least 4 of its 6
// valid ratings. The main value: repeated minus new for false statements,
// in scale points; the same for true statements with its own validity; the
// combined value is the mean of both personal differences when both exist.
// Missing and interrupted ratings stay missing; nothing is imputed.

import { TE_FORMS, TE_INTEREST_VALUES, TE_STRUCTURE, TE_TRUTH_VALUES, type TeForm } from "./taskMetadata"
import { TE_MATERIAL, TE_MATERIAL_SPEC, TE_STATEMENTS, teMaterialForVersion, teStatementById, type TeLanguage, type TeMaterial, type TeStatement } from "./truthEffectMaterials"
import { resolveMaterial } from "./material/resolve"
import { meanOrNull, medianOrNull } from "./taskMath"
import { arrangeSequence, drawSeed, seededRandom, type SequenceConstraints } from "./taskSequence"

export type { TeForm } from "./taskMetadata"

// --- the material of a run ----------------------------------------------------------

// The material a page in this UI locale gets (v0.23): a French, Spanish,
// Italian, Portuguese, Greek, Polish, Turkish, Chinese, Japanese, Arabic, Persian, Hebrew or Hungarian page its own set (pt-BR: the base language "pt"),
// every other page the German one; isFallback marks a page without a set of
// its own (English: "Task language: German"). The runner freezes it at the
// start of the run; forms, orders and scoring read only the ids, lists and
// truth values, which are the same in every set.
export function teMaterialForLocale(uiLocale: unknown): { material: TeMaterial; isFallback: boolean } {
    const resolved = resolveMaterial(TE_MATERIAL_SPEC, uiLocale)
    return { material: resolved.material, isFallback: resolved.isFallback }
}

// --- forms and orders -----------------------------------------------------------

export function isTeForm(value: unknown): value is TeForm {
    return typeof value === "string" && (TE_FORMS as readonly string[]).includes(value)
}

export function drawTeForm(random: () => number = Math.random): TeForm {
    return TE_FORMS[Math.min(TE_FORMS.length - 1, Math.floor(random() * TE_FORMS.length))]
}

// the form the server assigned (factor "form"), else a draw (/try, a page
// that got none)
export function teFormForAssignment(assignment: Record<string, string> | null | undefined, random: () => number = Math.random): TeForm {
    return isTeForm(assignment?.form) ? assignment.form : drawTeForm(random)
}

// form A shows list A first, form B list B
export function isPlannedRepeated(statement: Pick<TeStatement, "list">, form: TeForm): boolean {
    return statement.list === form
}

export function exposedStatements(form: TeForm): TeStatement[] {
    return TE_STATEMENTS.filter((statement) => isPlannedRepeated(statement, form))
}

// never two statements about the same planet in a row
export const TE_EXPOSURE_CONSTRAINTS: SequenceConstraints<TeStatement> = {
    noRepeat: [(statement) => statement.planet]
}

// the test: at most three equal truth states and three equal planned
// repetition states in a row, never the same planet twice in a row
export function teTestConstraints(form: TeForm): SequenceConstraints<TeStatement> {
    return {
        runs: [
            { value: (statement) => statement.truth, maxRun: TE_STRUCTURE.MAX_RUN },
            { value: (statement) => isPlannedRepeated(statement, form), maxRun: TE_STRUCTURE.MAX_RUN }
        ],
        noRepeat: [(statement) => statement.planet]
    }
}

export interface TeRunPlan {
    form: TeForm
    seed: number
    exposure: TeStatement[]
    test: TeStatement[]
}

// both orders of a run from one seed: the exposure in random order, the
// test newly random under its constraints
export function buildTeRunPlan(form: TeForm, seed: number = drawSeed()): TeRunPlan {
    const random = seededRandom(seed)
    const exposure = arrangeSequence(exposedStatements(form), TE_EXPOSURE_CONSTRAINTS, random)
    const test = arrangeSequence(TE_STATEMENTS, teTestConstraints(form), random)
    return { form, seed, exposure, test }
}

export function isInterestValue(value: unknown): value is number {
    return typeof value === "number" && (TE_INTEREST_VALUES as readonly number[]).includes(value)
}

export function isTruthValue(value: unknown): value is number {
    return typeof value === "number" && (TE_TRUTH_VALUES as readonly number[]).includes(value)
}

export function isEvenDigit(digit: number): boolean {
    return digit % 2 === 0
}

// --- records -------------------------------------------------------------------------

// why an exposure statement does not count as seen: the page was hidden,
// the window lost the focus, or the abort dialog was opened on it
export type TeVoidReason = "hidden" | "blur" | "abort"
export type TeTestStatus = "answered" | "timeout" | "interrupted"
export type TeRunPhase = "exposure" | "filler" | "test"
export type TeInputMode = "pointer" | "key"

// v0.16.4 review: an exposure statement that begins while the window has no
// focus (hasFocus false: the student is still in another window) or after
// the window lost the focus during the 300 ms blank before it (pendingBlur)
// does not count as seen. hasFocus null: the browser cannot tell.
export function exposureVoidAtOnset({ hasFocus, pendingBlur }: { hasFocus: boolean | null; pendingBlur: boolean }): TeVoidReason | null {
    return pendingBlur || hasFocus === false ? "blur" : null
}

// a focus change while an exposure statement is on screen: the window loses
// the focus, or gets it back (then it was lost before the onset); either
// voids the statement, an earlier reason stays
export function exposureVoidOnFocusChange(current: TeVoidReason | null): TeVoidReason {
    return current ?? "blur"
}

// the part a deliberate end happened in: on the screen before the filler or
// the test it is the coming part, otherwise the part of the item last shown
export function teAbortPhase(screen: string | null, cursorSection: TeRunPhase): TeRunPhase {
    return screen === "FILLER_INTRO" ? "filler" : screen === "TEST_INTRO" ? "test" : cursorSection
}

export interface TeExposureRecord {
    kind: "exposure"
    isPractice: boolean
    // 1-based place in the exposure
    position: number
    // the statement's id; null in the practice
    itemId: string | null
    // the last choice (it can be changed until the end of the 6 s), or null
    interest: number | null
    // from the statement's onset: the first and the last choice
    interestFirstMs: number | null
    interestLastMs: number | null
    // how often the choice changed after the first one
    interestChanges: number
    // presses before the answers counted (the first 1000 ms)
    earlyPresses: number
    // the measured time on screen
    shownMs: number | null
    voided: TeVoidReason | null
    timestampIso: string
}

export interface TeFillerRecord {
    kind: "filler"
    isPractice: boolean
    position: number
    digit: number
    // the last choice within the 3 s, or null
    answer: "even" | "odd" | null
    correct: boolean | null
    rtMs: number | null
    // the page was hidden or the abort dialog opened during the digit
    voided: boolean
    timestampIso: string
}

export interface TeTestRecord {
    kind: "test"
    isPractice: boolean
    position: number
    itemId: string | null
    // 1 to 6; null after the limit or an interruption (never imputed)
    rating: number | null
    rtMs: number | null
    mode: TeInputMode | null
    status: TeTestStatus
    earlyPresses: number
    // an interrupted question: the page was hidden or the abort dialog opened
    interruptReason: "hidden" | "abort" | null
    timestampIso: string
}

export interface TeEndRecord {
    kind: "end"
    form: TeForm
    orderSeed: number
    materialVersion: string
    uiLanguage: string
    // all 24 test statements were presented (answered, timed out or interrupted)
    testComplete: boolean
    // ended with "End task" and its confirmation
    aborted: boolean
    abortPhase: TeRunPhase | null
    pauses: number
    // this device had seen the exposure of this material before, in any of its languages
    // (repeatMarker.ts materialMarkerKey)
    repeat: boolean
    practiced: boolean
}

export type TeRecord = TeExposureRecord | TeFillerRecord | TeTestRecord | TeEndRecord

export function isTeExposure(record: TeRecord): record is TeExposureRecord {
    return record.kind === "exposure"
}

export function isTeFiller(record: TeRecord): record is TeFillerRecord {
    return record.kind === "filler"
}

export function isTeTest(record: TeRecord): record is TeTestRecord {
    return record.kind === "test"
}

export function isTeEnd(record: TeRecord): record is TeEndRecord {
    return record.kind === "end"
}

// --- the summary --------------------------------------------------------------------

// why a personal difference is missing
export type TeReason = "aborted" | "incomplete" | "tooFewRepeated" | "tooFewNew" | "tooFewBoth"

export interface TeSummary {
    // repeated minus new, in scale points (1-6): false statements (the main
    // value), true statements, and the mean of both when both exist
    truthEffectFalse: number | null
    truthEffectTrue: number | null
    truthEffectCombined: number | null
    // the mean truth rating per cell over its valid ratings (a complete test)
    falseRepeatedMean: number | null
    falseNewMean: number | null
    trueRepeatedMean: number | null
    trueNewMean: number | null
    // the valid ratings per cell (of 6)
    nFalseRepeated: number
    nFalseNew: number
    nTrueRepeated: number
    nTrueNew: number
    reasonFalse: TeReason | null
    reasonTrue: TeReason | null
    testComplete: boolean
    aborted: boolean
    abortPhase: TeRunPhase | null
    repeat: boolean
    // read by the server (qualityExclusion.ts): aborted, incomplete and
    // repeated runs stay out of every class figure and are counted apart
    qualityExclude: boolean
    // test questions answered, without an answer within 12 s, interrupted
    answeredTest: number
    missingTest: number
    interruptedTest: number
    // exposure statements shown, void (hidden page, window blur, abort
    // dialog), without an interest answer (of the others)
    exposuresShown: number
    interruptedExposure: number
    missingInterest: number
    // planned repeated statements shown but left out of the analysis (void
    // or no interest); statements the run never reached are not counted
    repeatedDropped: number
    // every valid truth rating the same (a complete test, at least two ratings)
    constantRater: boolean
    meanTruthRating: number | null
    testRtMedian: number | null
    // the measured time on screen of the counted exposure statements
    exposureMsMedian: number | null
    // exposure statements whose interest choice changed
    interestChanged: number
    earlyPresses: number
    fillerAnswered: number
    fillerCorrect: number
    pauses: number
    // the material form the server assigned (same key), "A" or "B"
    form: TeForm | null
    orderSeed: number | null
    materialVersion: string
    uiLanguage: string | null
    practiced: boolean
    // per statement in id order "id:status:rating:time": status R (repeated
    // and counted), r (planned repeated, shown but left out), u (planned
    // repeated, never shown: the run ended before), N (new); rating 1-6,
    // "-" no answer within 12 s, "x" interrupted, "." not reached; time in
    // ms or "-", e.g. "ME1:R:5:2340"
    items: string | null
    // the exposure in its order "id:interest:first choice ms:code", code 1
    // counted, h hidden page, b window blur, a abort dialog
    exposureLog: string | null
    // the test order, ids separated by spaces
    testOrder: string | null
    // the student's answers to the filler digits in order: e even, o odd,
    // - none
    fillerLog: string | null
    // the platform's timeout and suspect rules must never remove a run:
    // missing ratings are counted in missingTest
    suspectCount: number
    timeoutRate: number
}

function round(value: number | null, digits: number): number | null {
    return value === null || !Number.isFinite(value) ? null : Number(value.toFixed(digits))
}

const VOID_CODE: Record<TeVoidReason, string> = { hidden: "h", blur: "b", abort: "a" }

export type TeItemStatus = "R" | "r" | "u" | "N"
export type TeItemOutcome = "answered" | "timeout" | "interrupted" | "notReached"

export interface TeItemResult {
    id: string
    status: TeItemStatus
    rating: number | null
    outcome: TeItemOutcome
    rtMs: number | null
}

export function formatTeItems(items: readonly TeItemResult[]): string {
    return items.map((item) => {
        const rating = item.outcome === "answered" && item.rating !== null ? String(item.rating) : item.outcome === "timeout" ? "-" : item.outcome === "interrupted" ? "x" : "."
        return `${item.id}:${item.status}:${rating}:${item.rtMs ?? "-"}`
    }).join("|")
}

// the items string of a summary, statement by statement
export function parseTeItems(value: unknown): TeItemResult[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): TeItemResult[] => {
        const match = /^([A-Z]{2}\d):([RruN]):([1-6]|-|x|\.):(\d+|-)$/.exec(part)
        if (!match || !teStatementById(match[1])) return []
        const code = match[3]
        return [{
            id: match[1],
            status: match[2] as TeItemStatus,
            rating: /^[1-6]$/.test(code) ? Number(code) : null,
            outcome: /^[1-6]$/.test(code) ? "answered" : code === "-" ? "timeout" : code === "x" ? "interrupted" : "notReached",
            rtMs: match[4] === "-" ? null : Number(match[4])
        }]
    })
}

export interface TeExposureEntry {
    id: string
    interest: number | null
    firstMs: number | null
    code: "1" | "h" | "b" | "a"
}

export function parseTeExposureLog(value: unknown): TeExposureEntry[] {
    if (typeof value !== "string" || value === "") return []
    return value.split("|").flatMap((part): TeExposureEntry[] => {
        const match = /^([A-Z]{2}\d):([1-4]|-):(\d+|-):([1hba])$/.exec(part)
        if (!match || !teStatementById(match[1])) return []
        return [{ id: match[1], interest: match[2] === "-" ? null : Number(match[2]), firstMs: match[3] === "-" ? null : Number(match[3]), code: match[4] as TeExposureEntry["code"] }]
    })
}

// the statements a person saw: in the exposure (counted or void) or in
// the test (answered, timed out or interrupted), in id order
export function seenStatementIds(summary: Pick<TeSummary, "items" | "exposureLog">): string[] {
    const seen = new Set<string>()
    for (const entry of parseTeExposureLog(summary.exposureLog)) seen.add(entry.id)
    for (const item of parseTeItems(summary.items)) {
        if (item.outcome !== "notReached") seen.add(item.id)
    }
    return TE_STATEMENTS.filter((statement) => seen.has(statement.id)).map((statement) => statement.id)
}

function cellRatings(items: readonly TeItemResult[], truth: boolean, status: TeItemStatus): number[] {
    return items
        .filter((item) => item.status === status && teStatementById(item.id)?.truth === truth && item.rating !== null)
        .map((item) => item.rating as number)
}

function reasonFor(aborted: boolean, testComplete: boolean, repeated: number, fresh: number): TeReason | null {
    if (aborted) return "aborted"
    if (!testComplete) return "incomplete"
    const min = TE_STRUCTURE.MIN_VALID_PER_CELL
    if (repeated < min && fresh < min) return "tooFewBoth"
    if (repeated < min) return "tooFewRepeated"
    if (fresh < min) return "tooFewNew"
    return null
}

// repeated minus new from the means as stored (three decimals), so the
// headline, the plotted class means and the paired panel agree
function differenceOf(reason: TeReason | null, repeated: number | null, fresh: number | null): number | null {
    return reason === null && repeated !== null && fresh !== null ? round(repeated - fresh, 3) : null
}

export function computeTruthEffectSummary(records: readonly TeRecord[]): TeSummary {
    const end = records.find(isTeEnd) ?? null
    const exposures = records.filter(isTeExposure).filter((record) => !record.isPractice)
    const tests = records.filter(isTeTest).filter((record) => !record.isPractice)
    const fillers = records.filter(isTeFiller).filter((record) => !record.isPractice)
    const form: TeForm | null = end?.form ?? (exposures[0]?.itemId ? teStatementById(exposures[0].itemId)?.list ?? null : null)
    const aborted = end?.aborted === true
    const repeat = end?.repeat === true
    const testedIds = new Set(tests.map((record) => record.itemId).filter((id): id is string => id !== null))
    const testComplete = !aborted && end?.testComplete === true && testedIds.size === TE_STRUCTURE.STATEMENTS

    const items: TeItemResult[] = TE_STATEMENTS.map((statement) => {
        const planned = form !== null && isPlannedRepeated(statement, form)
        const exposure = exposures.find((record) => record.itemId === statement.id)
        const counted = Boolean(exposure && exposure.voided === null && isInterestValue(exposure.interest))
        const test = tests.find((record) => record.itemId === statement.id)
        const answered = test?.status === "answered" && isTruthValue(test.rating)
        return {
            id: statement.id,
            // a planned statement without any exposure record was never shown
            status: planned ? (counted ? "R" : exposure ? "r" : "u") : "N",
            rating: answered ? test!.rating : null,
            outcome: !test ? "notReached" : answered ? "answered" : test.status === "timeout" ? "timeout" : "interrupted",
            rtMs: answered && typeof test!.rtMs === "number" ? Math.round(test!.rtMs) : null
        }
    })

    const falseRepeated = cellRatings(items, false, "R")
    const falseNew = cellRatings(items, false, "N")
    const trueRepeated = cellRatings(items, true, "R")
    const trueNew = cellRatings(items, true, "N")
    const cellMean = (ratings: number[]) => (testComplete ? round(meanOrNull(ratings), 3) : null)
    const falseRepeatedMean = cellMean(falseRepeated)
    const falseNewMean = cellMean(falseNew)
    const trueRepeatedMean = cellMean(trueRepeated)
    const trueNewMean = cellMean(trueNew)
    const reasonFalse = reasonFor(aborted, testComplete, falseRepeated.length, falseNew.length)
    const reasonTrue = reasonFor(aborted, testComplete, trueRepeated.length, trueNew.length)
    const truthEffectFalse = differenceOf(reasonFalse, falseRepeatedMean, falseNewMean)
    const truthEffectTrue = differenceOf(reasonTrue, trueRepeatedMean, trueNewMean)

    const validRatings = items.filter((item) => item.rating !== null).map((item) => item.rating as number)
    const voidExposures = exposures.filter((record) => record.voided !== null)
    const countedExposures = exposures.filter((record) => record.voided === null)
    const testOrder = end && tests.length > 0
        ? [...tests].sort((a, b) => a.position - b.position).map((record) => record.itemId).filter((id): id is string => id !== null)
        : []

    return {
        truthEffectFalse,
        truthEffectTrue,
        truthEffectCombined: truthEffectFalse !== null && truthEffectTrue !== null ? round((truthEffectFalse + truthEffectTrue) / 2, 3) : null,
        falseRepeatedMean,
        falseNewMean,
        trueRepeatedMean,
        trueNewMean,
        nFalseRepeated: falseRepeated.length,
        nFalseNew: falseNew.length,
        nTrueRepeated: trueRepeated.length,
        nTrueNew: trueNew.length,
        reasonFalse,
        reasonTrue,
        testComplete,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        repeat,
        qualityExclude: aborted || !testComplete || repeat,
        answeredTest: items.filter((item) => item.outcome === "answered").length,
        missingTest: items.filter((item) => item.outcome === "timeout").length,
        interruptedTest: items.filter((item) => item.outcome === "interrupted").length,
        exposuresShown: exposures.length,
        interruptedExposure: voidExposures.length,
        missingInterest: countedExposures.filter((record) => !isInterestValue(record.interest)).length,
        repeatedDropped: items.filter((item) => item.status === "r").length,
        constantRater: testComplete && validRatings.length >= 2 && validRatings.every((value) => value === validRatings[0]),
        meanTruthRating: round(meanOrNull(validRatings), 3),
        testRtMedian: round(medianOrNull(items.filter((item) => item.rtMs !== null).map((item) => item.rtMs as number)), 0),
        exposureMsMedian: round(medianOrNull(countedExposures.map((record) => record.shownMs).filter((value): value is number => typeof value === "number" && Number.isFinite(value))), 0),
        interestChanged: exposures.filter((record) => record.interestChanges > 0).length,
        earlyPresses: [...exposures, ...tests].reduce((sum, record) => sum + (record.earlyPresses ?? 0), 0),
        fillerAnswered: fillers.filter((record) => record.answer !== null).length,
        fillerCorrect: fillers.filter((record) => record.correct === true).length,
        pauses: end?.pauses ?? 0,
        form,
        orderSeed: end?.orderSeed ?? null,
        materialVersion: end?.materialVersion ?? TE_MATERIAL.version,
        uiLanguage: end?.uiLanguage ?? null,
        practiced: end?.practiced === true,
        items: exposures.length > 0 || tests.length > 0 ? formatTeItems(items) : null,
        exposureLog: exposures.length > 0
            ? [...exposures].sort((a, b) => a.position - b.position).map((record) => `${record.itemId ?? "-"}:${isInterestValue(record.interest) ? record.interest : "-"}:${typeof record.interestFirstMs === "number" ? Math.round(record.interestFirstMs) : "-"}:${record.voided ? VOID_CODE[record.voided] : "1"}`).join("|")
            : null,
        testOrder: testOrder.length > 0 ? testOrder.join(" ") : null,
        fillerLog: fillers.length > 0 ? [...fillers].sort((a, b) => a.position - b.position).map((record) => (record.answer === "even" ? "e" : record.answer === "odd" ? "o" : "-")).join("") : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class: the item overview ---------------------------------------------------------

// The material a run used, from its recorded version (v0.23): a summary
// without a version is German (every summary of this task carries one; kept
// for safety), a version this build does not know gives none
export function teMaterialOfSummary(summary: Record<string, unknown>): TeMaterial | null {
    const version = summary.materialVersion
    if (version === undefined || version === null) return TE_MATERIAL
    return teMaterialForVersion(version) ?? null
}

// the row of a statement in the item overview: the German statements keep
// their plain ids (ME1), the other languages are kept apart ("fr:ME1"), so
// a French rating never counts under a German sentence
export function teItemId(language: TeLanguage, id: string): string {
    return language === "de" ? id : `${language}:${id}`
}

// a person's valid truth ratings by statement (in the run's material
// language) and by its status: "repeated" (shown before and counted) or
// "new"; left-out or never shown repeated statements are none; a run of an
// unknown material version gives none
export function teItemValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: "repeated" | "new"; value: number }> {
    const material = teMaterialOfSummary(summary)
    if (!material) return []
    return parseTeItems(summary.items).flatMap((item) => (item.rating !== null && (item.status === "R" || item.status === "N")
        ? [{ itemId: teItemId(material.language, item.id), columnId: item.status === "R" ? "repeated" as const : "new" as const, value: item.rating }]
        : []))
}

// --- rehearsal ---------------------------------------------------------------------------------

// "Simulate class": every synthetic student is a complete, valid run of the
// form the session assigned (applyAssignmentToSummary has set "form").
// Fresh ratings per statement around a personal level: false statements
// lower than true ones, repeated ones a little higher than new ones (the
// seed's differences where it has them); the cell means, the differences
// and the item string follow them. Nothing is missing or interrupted.
export function reconcileSimulatedTruthEffectSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    const seedNumber = (key: string, fallback: number) => {
        const value = seed[key]
        return typeof value === "number" && Number.isFinite(value) ? value : fallback
    }
    const noise = (spread: number) => (random() + random() + random() - 1.5) * spread
    const form: TeForm = isTeForm(out.form) ? out.form : drawTeForm(random)
    const person = noise(0.8)
    const falseBase = seedNumber("falseNewMean", 2.9) + person
    const trueBase = seedNumber("trueNewMean", 4.1) + person
    // the seed's own differences, pulled towards a modest effect, with person noise
    const falseGain = (seedNumber("truthEffectFalse", 0.4) + 0.4) / 2 + noise(0.5)
    const trueGain = (seedNumber("truthEffectTrue", 0.3) + 0.3) / 2 + noise(0.5)
    const rate = (level: number) => Math.min(6, Math.max(1, Math.round(level + noise(1.6))))
    const plan = buildTeRunPlan(form, drawSeed(random))
    const items: TeItemResult[] = TE_STATEMENTS.map((statement) => {
        const repeated = isPlannedRepeated(statement, form)
        const level = (statement.truth ? trueBase : falseBase) + (repeated ? (statement.truth ? trueGain : falseGain) : 0)
        return { id: statement.id, status: repeated ? "R" : "N", rating: rate(level), outcome: "answered", rtMs: Math.round(2500 + random() * 4500) }
    })
    const mean = (truth: boolean, status: TeItemStatus) => round(meanOrNull(cellRatings(items, truth, status)), 3) as number
    const falseRepeatedMean = mean(false, "R")
    const falseNewMean = mean(false, "N")
    const trueRepeatedMean = mean(true, "R")
    const trueNewMean = mean(true, "N")
    const truthEffectFalse = round(falseRepeatedMean - falseNewMean, 3) as number
    const truthEffectTrue = round(trueRepeatedMean - trueNewMean, 3) as number
    const ratings = items.map((item) => item.rating as number)
    const interests = plan.exposure.map(() => 1 + Math.floor(random() * 4))
    Object.assign(out, {
        truthEffectFalse,
        truthEffectTrue,
        truthEffectCombined: round((truthEffectFalse + truthEffectTrue) / 2, 3),
        falseRepeatedMean,
        falseNewMean,
        trueRepeatedMean,
        trueNewMean,
        nFalseRepeated: TE_STRUCTURE.PER_CELL,
        nFalseNew: TE_STRUCTURE.PER_CELL,
        nTrueRepeated: TE_STRUCTURE.PER_CELL,
        nTrueNew: TE_STRUCTURE.PER_CELL,
        reasonFalse: null,
        reasonTrue: null,
        testComplete: true,
        aborted: false,
        abortPhase: null,
        repeat: false,
        qualityExclude: false,
        answeredTest: TE_STRUCTURE.STATEMENTS,
        missingTest: 0,
        interruptedTest: 0,
        exposuresShown: TE_STRUCTURE.EXPOSED,
        interruptedExposure: 0,
        missingInterest: 0,
        repeatedDropped: 0,
        constantRater: ratings.every((value) => value === ratings[0]),
        meanTruthRating: round(meanOrNull(ratings), 3),
        testRtMedian: round(medianOrNull(items.map((item) => item.rtMs as number)), 0),
        exposureMsMedian: seed.exposureMsMedian ?? 6000,
        interestChanged: Math.round(random() * 2),
        earlyPresses: 0,
        fillerAnswered: TE_STRUCTURE.FILLER_DIGITS,
        fillerCorrect: TE_STRUCTURE.FILLER_DIGITS - Math.round(random() * 1.2),
        pauses: 0,
        form,
        orderSeed: plan.seed,
        // the seed's material version when this build knows it (a class in
        // one of the v0.23 languages), else the German one
        materialVersion: teMaterialForVersion(out.materialVersion)?.version ?? TE_MATERIAL.version,
        practiced: seed.practiced === true,
        items: formatTeItems(items),
        exposureLog: plan.exposure.map((statement, index) => `${statement.id}:${interests[index]}:${1200 + Math.round(random() * 2500)}:1`).join("|"),
        testOrder: plan.test.map((statement) => statement.id).join(" "),
        fillerLog: TE_MATERIAL.fillerDigits.map((digit) => (isEvenDigit(digit) ? "e" : "o")).join(""),
        suspectCount: 0,
        timeoutRate: 0
    })
    return out
}
