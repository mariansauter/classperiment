// Evaluative conditioning: names and word pairings (evaluative_conditioning,
// v0.17.8; students see "Names and Impressions"): the assignment of the names
// to the word groups, the seeded run plan, the records, the scoring, the
// compact logs, the class's per-word values and the simulation reconciler,
// shared by the runner (evaluative_conditioning.tsx), the presenter
// (evaluativeConditioningPresenter.ts), "Simulate class" and the unit tests.
//
// After Levey and Martin (1975), who paired pictures; this teaching
// adaptation transfers the principle to six made-up names and twelve own
// German words (evaluativeConditioningMaterials.ts, material version
// ec-word-de-v1; since v0.23 also French, Spanish, Italian and Brazilian
// Portuguese, since December 2026 Greek, Polish, Turkish, Chinese and Japanese, since January 2027 Arabic, Persian, Hebrew and Hungarian sets with the same word ids, recorded as the run's
// materialVersion; the ids and initials make the plan and the scoring the
// same in every language). Within every person two names are paired with pleasant,
// two with unpleasant and two with neutral words. Which names those are is
// one of the specification's 90 assignments (two pleasant names, two of the
// rest unpleasant, the rest neutral), balanced by the server as two nested
// factors: the partition of the names into three pairs (15) and the valence
// order of the three pair slots (6). Each name appears eight times, each of
// its four group words twice with it: 48 pairings, 16 per group, in two
// blocks of 24 that each hold every name with each of its words once,
// shuffled within the block (never the same name twice in a row, at most
// three pairings of one group in a row, across the block boundary too).
// The ratings before and after show the six names once each in independent
// random orders; the word check follows the ratings after, the six
// attribution questions follow the word check. One stored seed rebuilds
// every order; the plan is built before the first rating and never depends
// on an answer.
//
// Scoring: the change of a name is its rating after minus before, only with
// both valid (a timeout is a missing value, never 0). Per person the mean
// change of the two pleasantly and of the two unpleasantly paired names; the
// main contrast is their difference (-12 to +12 scale points), only with
// valid ratings before and after of all four ("the four-name set"). The
// neutral pair gives its own mean change. The group means before and after
// of the three-group figure need all six names ("the six-name set"; the
// presenter's figure takes only those persons). A word group's mean needs 3
// of its 4 words; an attribution answer is scored against the person's own
// assignment as correct, wrong, "don't know" or missing, and nothing is
// inferred from it. Equal, extreme and opposite changes are valid results;
// only an interrupted pairing phase, a skipped one or a repeated run leave
// the class figures.

import { EC_MATERIAL, ecMaterialOfLanguage, ecMaterialOfVersion, ecRunMaterialLanguage, ecWordIdsOf, ecWordItemId, isEcMaterialVersion, isEcWordId, type EcMaterial, type EcWordId } from "./evaluativeConditioningMaterials"
import {
    EC_MATERIAL_VERSION,
    EC_NAME_IDS,
    EC_NAME_PAIRS,
    EC_RATING_VALUES,
    EC_STRUCTURE,
    EC_THRESHOLDS,
    EC_TIMING,
    EC_VALENCE_ORDERS,
    EC_VALENCES,
    type EcNameId,
    type EcValence
} from "./taskMetadata"
import { arrangeSequence, drawSeed, isSeed, seededRandom } from "./taskSequence"
import { shuffle } from "./taskMath"

export type { EcNameId, EcValence } from "./taskMetadata"
export type EcValenceOrder = (typeof EC_VALENCE_ORDERS)[number]
export type EcNamePairs = (typeof EC_NAME_PAIRS)[number]
// a name's valence group by name
export type EcKey = Record<EcNameId, EcValence>

export interface EcAssignment {
    valenceOrder: EcValenceOrder
    namePairs: EcNamePairs
}

// --- the assignment ---------------------------------------------------------------------

export function isEcValenceOrder(value: unknown): value is EcValenceOrder {
    return typeof value === "string" && (EC_VALENCE_ORDERS as readonly string[]).includes(value)
}

export function isEcNamePairs(value: unknown): value is EcNamePairs {
    return typeof value === "string" && (EC_NAME_PAIRS as readonly string[]).includes(value)
}

export function isEcNameId(value: unknown): value is EcNameId {
    return typeof value === "string" && (EC_NAME_IDS as readonly string[]).includes(value)
}

export function isEcValence(value: unknown): value is EcValence {
    return typeof value === "string" && (EC_VALENCES as readonly string[]).includes(value)
}

// the three pairs of a partition in slot order
export function ecPairsOf(namePairs: EcNamePairs): Array<[EcNameId, EcNameId]> {
    return namePairs.split("-").map((pair) => [pair[0] as EcNameId, pair[1] as EcNameId])
}

// the name-to-group key of an assignment: slot i's pair gets the i-th
// valence of the valence order
export function ecKeyOf(assignment: EcAssignment): EcKey {
    const key = {} as EcKey
    ecPairsOf(assignment.namePairs).forEach(([first, second], slot) => {
        const valence = assignment.valenceOrder[slot] as EcValence
        key[first] = valence
        key[second] = valence
    })
    return key
}

// The inverse: the assignment of a key with two names per group, or null.
// The pairs are the names of the same group; their slots follow the rule
// of EC_NAME_PAIRS (the pair with Ranu first, then the pair with the first
// remaining name in list order).
export function ecAssignmentOfKey(key: Partial<Record<EcNameId, unknown>>): EcAssignment | null {
    const groups = EC_VALENCES.map((valence) => EC_NAME_IDS.filter((name) => key[name] === valence))
    if (groups.some((group) => group.length !== 2)) return null
    const pairs = [...groups].sort((left, right) => EC_NAME_IDS.indexOf(left[0]) - EC_NAME_IDS.indexOf(right[0]))
    const namePairs = pairs.map((pair) => pair.join("")).join("-")
    const valenceOrder = pairs.map((pair) => key[pair[0]] as string).join("")
    return isEcNamePairs(namePairs) && isEcValenceOrder(valenceOrder) ? { namePairs, valenceOrder } : null
}

// all 90 assignments (the product of the two factors)
export function allEcAssignments(): EcAssignment[] {
    return EC_VALENCE_ORDERS.flatMap((valenceOrder) => EC_NAME_PAIRS.map((namePairs) => ({ valenceOrder, namePairs })))
}

const pick = <T>(values: readonly T[], random: () => number): T => values[Math.min(values.length - 1, Math.floor(random() * values.length))]

// the levels the server assigned, a draw for every one missing (/try draws
// both: uniform over the 90 assignments)
export function ecAssignmentFrom(assignment: Record<string, unknown> | null | undefined, random: () => number = Math.random): EcAssignment {
    return {
        valenceOrder: isEcValenceOrder(assignment?.valenceOrder) ? assignment.valenceOrder : pick(EC_VALENCE_ORDERS, random),
        namePairs: isEcNamePairs(assignment?.namePairs) ? assignment.namePairs : pick(EC_NAME_PAIRS, random)
    }
}

// "Ranu:P,Tovi:P,Lefa:U,Meko:U,Suna:N,Vepi:N" in the order of the names
export function formatEcKey(key: EcKey, material: EcMaterial = EC_MATERIAL): string {
    return EC_NAME_IDS.map((name) => `${material.names[name]}:${key[name]}`).join(",")
}

export function ecNamesOf(key: EcKey, valence: EcValence): EcNameId[] {
    return EC_NAME_IDS.filter((name) => key[name] === valence)
}

// the key of a summary (its two factors), null without a valid assignment
export function ecKeyOfSummary(summary: Record<string, unknown>): EcKey | null {
    return isEcValenceOrder(summary.valenceOrder) && isEcNamePairs(summary.namePairs) ? ecKeyOf({ valenceOrder: summary.valenceOrder, namePairs: summary.namePairs }) : null
}

// --- the run plan --------------------------------------------------------------------------

export interface EcPairing {
    name: EcNameId
    valence: EcValence
    word: EcWordId
}

export interface EcRunPlan {
    seed: number
    assignment: EcAssignment
    key: EcKey
    preOrder: EcNameId[]
    blocks: [EcPairing[], EcPairing[]]
    postOrder: EcNameId[]
    wordOrder: EcWordId[]
    questionOrder: EcNameId[]
}

// the 24 pairings of one block: every name with each of its four group words once
export function ecBlockItems(key: EcKey, material: EcMaterial = EC_MATERIAL): EcPairing[] {
    return EC_NAME_IDS.flatMap((name) => ecWordIdsOf(key[name], material).map((word) => ({ name, valence: key[name], word })))
}

export const EC_BLOCK_CONSTRAINTS = {
    noRepeat: [(item: EcPairing) => item.name],
    runs: [{ value: (item: EcPairing) => item.valence, maxRun: EC_STRUCTURE.MAX_VALENCE_RUN }]
}

// The whole plan from the assignment and one seed: the orders before, the
// two blocks (block 2 continues the constraints of block 1 across the
// pause), the order after, the word check and the questions
export function buildEcRunPlan(assignment: EcAssignment, seed: number, material: EcMaterial = EC_MATERIAL): EcRunPlan {
    const random = seededRandom(seed)
    const key = ecKeyOf(assignment)
    const preOrder = shuffle(EC_NAME_IDS, random)
    const items = ecBlockItems(key, material)
    const first = arrangeSequence(items, EC_BLOCK_CONSTRAINTS, random)
    const second = arrangeSequence(items, EC_BLOCK_CONSTRAINTS, random, { prefix: first })
    const postOrder = shuffle(EC_NAME_IDS, random)
    const wordOrder = shuffle(material.words.map((entry) => entry.id), random)
    const questionOrder = shuffle(EC_NAME_IDS, random)
    return { seed, assignment, key, preOrder, blocks: [first, second], postOrder, wordOrder, questionOrder }
}

export function drawEcSeed(random: () => number = Math.random): number {
    return drawSeed(random)
}

export { isSeed as isEcSeed }

// "RP2TU1…|…": each pairing as the name's initial and the word id, the two
// blocks separated by "|" (the CSV's pairingOrder)
export function encodeEcPairings(blocks: readonly (readonly EcPairing[])[]): string {
    return blocks.map((block) => block.map((pairing) => `${pairing.name}${pairing.word}`).join("")).join("|")
}

export function decodeEcPairings(text: unknown, key: EcKey | null = null): EcPairing[][] {
    if (typeof text !== "string" || text === "") return []
    return text.split("|").map((block) => {
        const pairings: EcPairing[] = []
        for (let index = 0; index + 3 <= block.length; index += 3) {
            const name = block[index]
            const word = block.slice(index + 1, index + 3)
            if (!isEcNameId(name) || !isEcWordId(word)) return []
            pairings.push({ name, valence: key ? key[name] : (word[0] as EcValence), word })
        }
        return pairings
    })
}

// The names that appeared at least once with a word of their group in this
// run: the plan's pairings up to the ones whose word appeared (a second
// block begins only after a complete first one). The student's names table
// groups the names by word group only when every name did; a run skipped
// before the pairings or interrupted early has none or only some of them.
export function ecNamesPairedInRun(summary: Record<string, unknown>): EcNameId[] {
    const shown = summary.pairingsShown
    if (typeof shown !== "number" || !Number.isFinite(shown) || shown <= 0) return []
    const pairings = decodeEcPairings(summary.pairingOrder).flat().slice(0, shown)
    return EC_NAME_IDS.filter((name) => pairings.some((pairing) => pairing.name === name))
}

// --- the timed phases of a block ------------------------------------------------------------------

export type EcPairingStep = "fixation" | "name" | "word" | "blank"
const STEP_CODES: Record<EcPairingStep, string> = { fixation: "f", name: "n", word: "w", blank: "b" }
const CODE_STEPS: Record<string, EcPairingStep> = { f: "fixation", n: "name", w: "word", b: "blank" }
export const EC_PAIRING_STEPS: readonly EcPairingStep[] = ["fixation", "name", "word", "blank"]
export const EC_STEP_MS: Record<EcPairingStep, number> = {
    fixation: EC_TIMING.FIXATION_MS,
    name: EC_TIMING.NAME_MS,
    word: EC_TIMING.NAME_WORD_MS,
    blank: EC_TIMING.PAIR_BLANK_MS
}
export const EC_PAIRING_MS = EC_TIMING.FIXATION_MS + EC_TIMING.NAME_MS + EC_TIMING.NAME_WORD_MS + EC_TIMING.PAIR_BLANK_MS

export function ecPhaseId(index: number, step: EcPairingStep): string {
    return `p${String(index).padStart(2, "0")}${STEP_CODES[step]}`
}

// One block as one run of timed phases (useTrialPhases): per pairing the
// fixation, the name alone, the name with its word, the blank; the last
// phase ("end") stays until the runner moves on. One list for both blocks,
// so the phases switch at the frames without a gap between two pairings
export function ecBlockPhases(): Array<{ id: string; durationMs: number | null }> {
    const phases: Array<{ id: string; durationMs: number | null }> = []
    for (let index = 0; index < EC_STRUCTURE.PAIRINGS_PER_BLOCK; index++) {
        for (const step of EC_PAIRING_STEPS) phases.push({ id: ecPhaseId(index, step), durationMs: EC_STEP_MS[step] })
    }
    phases.push({ id: "end", durationMs: null })
    return phases
}

export function parseEcPhaseId(id: string | null | undefined): { index: number; step: EcPairingStep } | null {
    if (!id) return null
    const match = /^p(\d{2})([fnwb])$/.exec(id)
    if (!match) return null
    return { index: Number(match[1]), step: CODE_STEPS[match[2]] }
}

// the measured duration of every phase of a block in order (fixation,
// name, word, blank per pairing), null where it did not end
export function ecMeasuredPhaseMs(onsets: Partial<Record<string, number>>): Array<number | null> {
    const phases = ecBlockPhases()
    const measured: Array<number | null> = []
    for (let index = 0; index + 1 < phases.length; index++) {
        const start = onsets[phases[index].id]
        const end = onsets[phases[index + 1].id]
        measured.push(typeof start === "number" && typeof end === "number" && Number.isFinite(start) && Number.isFinite(end) ? Math.round(end - start) : null)
    }
    return measured
}

// the pairings whose word appeared
export function ecPairingsShown(onsets: Partial<Record<string, number>>): number {
    let shown = 0
    for (let index = 0; index < EC_STRUCTURE.PAIRINGS_PER_BLOCK; index++) {
        if (typeof onsets[ecPhaseId(index, "word")] === "number") shown++
    }
    return shown
}

// the largest distance of a measured phase from its plan and the phases
// more than the tolerance off (reported, never excluded)
export function ecTimingQuality(phaseMs: ReadonlyArray<number | null>): { maxDeviationMs: number | null; offCount: number } {
    let max: number | null = null
    let off = 0
    phaseMs.forEach((value, index) => {
        if (typeof value !== "number" || !Number.isFinite(value)) return
        const plan = EC_STEP_MS[EC_PAIRING_STEPS[index % EC_PAIRING_STEPS.length]]
        const deviation = Math.abs(value - plan)
        max = max === null ? deviation : Math.max(max, deviation)
        if (deviation > EC_THRESHOLDS.TIMING_TOLERANCE_MS) off++
    })
    return { maxDeviationMs: max, offCount: off }
}

// --- records ---------------------------------------------------------------------------------

export type EcRatingPhase = "practice" | "pre" | "post" | "word"
export type EcItemStatus = "answered" | "timeout" | "interrupted"
// the attribution answers: a word group, or "D" don't know
export type EcAnswer = EcValence | "D"
export type EcInputMode = "pointer" | "key"
export type EcInterruptReason = "hidden" | "blur" | "width" | "zoom" | "pinch" | "orientation" | "stage"
// where a skip was chosen: the start screen, the screen before the pairings, the pause
export type EcSkipPoint = "start" | "pairings" | "pause"
export const EC_ANSWERS: readonly EcAnswer[] = ["P", "U", "N", "D"]

export interface EcRatingRecord {
    kind: "rating"
    phase: EcRatingPhase
    // the Daku rating (not a trial of the result page's count)
    isPractice: boolean
    // 1-based place in its phase
    position: number
    // a name's initial, a word id, or "D" (Daku, the practice)
    item: string
    // -3 to +3; null without a valid answer
    value: number | null
    status: EcItemStatus
    // from the rating's onset (frame-stamped), ms; only for an answer
    rtMs: number | null
    mode: EcInputMode | null
    // presentations: 2 when a hidden page or another window interrupted the first
    attempts: number
    timestampIso: string
}

export interface EcQuestionRecord {
    kind: "question"
    position: number
    item: EcNameId
    answer: EcAnswer | null
    status: EcItemStatus
    rtMs: number | null
    mode: EcInputMode | null
    attempts: number
    timestampIso: string
}

// One block of 24 pairings as it ran, kept in the end record (the result
// page counts the ratings and questions as the run's trials)
export interface EcBlockLog {
    block: 1 | 2
    // all 24 pairings ran through their blank
    complete: boolean
    // the pairings whose word appeared
    pairingsShown: number
    // the measured duration of every phase in order (ecMeasuredPhaseMs)
    phaseMs: Array<number | null>
}

export interface EcEndRecord {
    kind: "end"
    materialVersion: string
    valenceOrder: EcValenceOrder
    namePairs: EcNamePairs
    seed: number
    uiLanguage: string
    // both blocks complete
    pairingComplete: boolean
    // a hidden page, another window or a changed view during a block ended the run
    studyInterrupted: boolean
    interruptReason: EcInterruptReason | null
    interruptBlock: 1 | 2 | null
    skipped: boolean
    skippedAt: EcSkipPoint | null
    // the run reached its end (the six questions presented)
    completed: boolean
    // a later run of the device in the same session run (repeatMarker.ts)
    repeat: boolean
    // the self-ended pause between the blocks, ms
    pauseMs: number | null
    // "1366x768@1": the window at the first pairing and the pixel ratio
    viewport: string | null
    // the blocks that began (none for a run that ended before the pairings)
    blocks: EcBlockLog[]
}

export type EcRecord = EcRatingRecord | EcQuestionRecord | EcEndRecord

export function isEcRating(value: unknown): value is number {
    return typeof value === "number" && (EC_RATING_VALUES as readonly number[]).includes(value)
}

// --- the compact logs --------------------------------------------------------------------------

// One code per item in the order shown, separated by "|": the item (a
// name's initial R T L M S V, or a word id P1-P4 pleasant, U1-U4
// unpleasant, N1-N4 neutral), the answer (a rating -3 to +3 with its sign,
// 0 without; an attribution P, U, N or D for "don't know"; t no answer in
// time, x interrupted twice), "r" when the item was shown again after an
// interruption, and after an answer "@" with the time from the onset in
// whole ms. "R+1@812": Ranu rated +1 after 812 ms; "Tt": Tovi without an
// answer in time; "P3-2r@1450": the third pleasant word rated -2 after it was
// shown again. The first character is a letter, so no spreadsheet reads a
// cell as a formula.
function rtSuffix(rtMs: number | null): string {
    return typeof rtMs === "number" && Number.isFinite(rtMs) ? `@${Math.max(0, Math.min(99999, Math.round(rtMs)))}` : ""
}

function signed(value: number): string {
    return value > 0 ? `+${value}` : String(value)
}

export function ecRatingCode(record: Pick<EcRatingRecord, "item" | "value" | "status" | "rtMs" | "attempts">): string {
    const again = record.attempts > 1 ? "r" : ""
    if (record.status === "answered" && isEcRating(record.value)) return `${record.item}${signed(record.value)}${again}${rtSuffix(record.rtMs)}`
    return `${record.item}${record.status === "timeout" ? "t" : "x"}${again}`
}

export function ecQuestionCode(record: Pick<EcQuestionRecord, "item" | "answer" | "status" | "rtMs" | "attempts">): string {
    const again = record.attempts > 1 ? "r" : ""
    if (record.status === "answered" && record.answer !== null) return `${record.item}${record.answer}${again}${rtSuffix(record.rtMs)}`
    return `${record.item}${record.status === "timeout" ? "t" : "x"}${again}`
}

export interface DecodedEcRating {
    item: string
    value: number | null
    status: EcItemStatus
    attempts: number
    rtMs: number | null
}

export interface DecodedEcQuestion {
    item: EcNameId
    answer: EcAnswer | null
    status: EcItemStatus
    attempts: number
    rtMs: number | null
}

export function decodeEcRatings(text: unknown, kind: "names" | "words"): DecodedEcRating[] {
    if (typeof text !== "string" || text === "") return []
    const pattern = kind === "names"
        ? /^([RTLMSV])(?:([+-][1-3]|0)|(t)|(x))(r)?(?:@(\d{1,5}))?$/
        : /^([PUN][1-4])(?:([+-][1-3]|0)|(t)|(x))(r)?(?:@(\d{1,5}))?$/
    return text.split("|").flatMap((part): DecodedEcRating[] => {
        const match = pattern.exec(part)
        if (!match) return []
        const answered = match[2] !== undefined
        return [{
            item: match[1],
            value: answered ? Number(match[2]) : null,
            status: answered ? "answered" : match[3] ? "timeout" : "interrupted",
            attempts: match[5] ? 2 : 1,
            rtMs: answered && match[6] !== undefined ? Number(match[6]) : null
        }]
    })
}

export function decodeEcQuestions(text: unknown): DecodedEcQuestion[] {
    if (typeof text !== "string" || text === "") return []
    return text.split("|").flatMap((part): DecodedEcQuestion[] => {
        const match = /^([RTLMSV])(?:([PUND])|(t)|(x))(r)?(?:@(\d{1,5}))?$/.exec(part)
        if (!match) return []
        const answered = match[2] !== undefined
        return [{
            item: match[1] as EcNameId,
            answer: answered ? (match[2] as EcAnswer) : null,
            status: answered ? "answered" : match[3] ? "timeout" : "interrupted",
            attempts: match[5] ? 2 : 1,
            rtMs: answered && match[6] !== undefined ? Number(match[6]) : null
        }]
    })
}

// --- the summary --------------------------------------------------------------------------------

export interface EcSummary {
    materialVersion: string
    // the factors as the server assigned them (same keys), and the readable key
    valenceOrder: string | null
    namePairs: string | null
    ecKey: string | null
    uiLanguage: string | null
    orderSeed: number | null
    // the run reached its end (all ratings, the word check and the questions presented)
    complete: boolean
    // both blocks of 24 pairings ran through
    pairingComplete: boolean
    pairingsShown: number
    studyInterrupted: boolean
    interruptReason: EcInterruptReason | null
    skipped: boolean
    skippedAt: EcSkipPoint | null
    repeat: boolean
    // read by the server (qualityExclusion.ts): a pairing phase that is not
    // complete (interrupted, skipped) and a repeated run stay out of every
    // class figure and are counted apart
    qualityExclude: boolean
    // the main value: posChange - negChange, scale points (-12 to +12),
    // only with the four-name set
    ecContrast: number | null
    // the mean change of the two names of a group, with both valid
    posChange: number | null
    negChange: number | null
    neuChange: number | null
    // the group means before and after: pleasant and unpleasant with the
    // four-name set, neutral with both neutral names valid; the three-group
    // figure takes the six-name set
    posPre: number | null
    posPost: number | null
    negPre: number | null
    negPost: number | null
    neuPre: number | null
    neuPost: number | null
    // the word check: the mean of a group's four words with at least 3 valid
    wordPosMean: number | null
    wordNegMean: number | null
    wordNeuMean: number | null
    // the attribution questions against the own assignment (of 6)
    attribCorrect: number
    attribWrong: number
    attribDontKnow: number
    attribMissing: number
    // no answer in time per part
    timeoutsPre: number
    timeoutsPost: number
    timeoutsWord: number
    timeoutsQuestion: number
    // interruptions of a rating or question by a hidden page or another window
    interruptedRatings: number
    practiceRating: number | null
    // the logs (ecRatingCode, ecQuestionCode) and the pairings (encodeEcPairings)
    preLog: string | null
    postLog: string | null
    wordLog: string | null
    questionLog: string | null
    pairingOrder: string | null
    // the measured pairing phases: the largest distance from the plan and
    // the phases more than 50 ms off (reported, never excluded)
    pairingMaxDevMs: number | null
    pairingOffCount: number
    viewport: string | null
    pauseSeconds: number | null
    // the platform's suspect and timeout rules never apply (the task's own rules decide)
    suspectCount: number
    timeoutRate: number
}

function round2(value: number): number {
    return Number(value.toFixed(2))
}

function meanOf(values: readonly number[]): number {
    return values.reduce((sum, value) => sum + value, 0) / values.length
}

export interface EcPersonalValues {
    pre: Partial<Record<EcNameId, number>>
    post: Partial<Record<EcNameId, number>>
}

// the valid ratings before and after by name
export function ecPersonalValues(preLog: unknown, postLog: unknown): EcPersonalValues {
    const read = (text: unknown) => {
        const values: Partial<Record<EcNameId, number>> = {}
        for (const entry of decodeEcRatings(text, "names")) {
            if (entry.status === "answered" && isEcRating(entry.value) && isEcNameId(entry.item)) values[entry.item] = entry.value
        }
        return values
    }
    return { pre: read(preLog), post: read(postLog) }
}

// the change of a name: after minus before, only with both valid
export function ecChangeOf(values: EcPersonalValues, name: EcNameId): number | null {
    const before = values.pre[name]
    const after = values.post[name]
    return typeof before === "number" && typeof after === "number" ? after - before : null
}

export interface EcScores {
    posChange: number | null
    negChange: number | null
    neuChange: number | null
    fourNames: boolean
    sixNames: boolean
    ecContrast: number | null
    posPre: number | null
    posPost: number | null
    negPre: number | null
    negPost: number | null
    neuPre: number | null
    neuPost: number | null
}

export function scoreEcRatings(key: EcKey, values: EcPersonalValues): EcScores {
    const complete = (valence: EcValence) => ecNamesOf(key, valence).every((name) => ecChangeOf(values, name) !== null)
    const change = (valence: EcValence) => (complete(valence) ? round2(meanOf(ecNamesOf(key, valence).map((name) => ecChangeOf(values, name) as number))) : null)
    const mean = (valence: EcValence, side: "pre" | "post") => round2(meanOf(ecNamesOf(key, valence).map((name) => values[side][name] as number)))
    const fourNames = complete("P") && complete("U")
    const neutral = complete("N")
    const posChange = change("P")
    const negChange = change("U")
    return {
        posChange,
        negChange,
        neuChange: change("N"),
        fourNames,
        sixNames: fourNames && neutral,
        ecContrast: fourNames && posChange !== null && negChange !== null ? round2(posChange - negChange) : null,
        posPre: fourNames ? mean("P", "pre") : null,
        posPost: fourNames ? mean("P", "post") : null,
        negPre: fourNames ? mean("U", "pre") : null,
        negPost: fourNames ? mean("U", "post") : null,
        neuPre: neutral ? mean("N", "pre") : null,
        neuPost: neutral ? mean("N", "post") : null
    }
}

// a word group's mean with at least 3 of its 4 words valid
export function ecWordGroupMeans(wordLog: unknown, material: EcMaterial = EC_MATERIAL): Record<EcValence, number | null> {
    const entries = decodeEcRatings(wordLog, "words")
    const result = {} as Record<EcValence, number | null>
    for (const valence of EC_VALENCES) {
        const ids = ecWordIdsOf(valence, material)
        const values = entries.filter((entry) => ids.includes(entry.item as EcWordId) && entry.status === "answered" && isEcRating(entry.value)).map((entry) => entry.value as number)
        result[valence] = values.length >= EC_THRESHOLDS.MIN_VALID_WORDS ? round2(meanOf(values)) : null
    }
    return result
}

export type EcAttributionOutcome = "correct" | "wrong" | "dontKnow" | "missing"

export function ecAttributionOutcome(answer: EcAnswer | null, valence: EcValence): EcAttributionOutcome {
    if (answer === null) return "missing"
    if (answer === "D") return "dontKnow"
    return answer === valence ? "correct" : "wrong"
}

export type EcAttributionCounts = Record<EcValence, Record<EcAttributionOutcome, number>>

const emptyOutcomes = (): Record<EcAttributionOutcome, number> => ({ correct: 0, wrong: 0, dontKnow: 0, missing: 0 })

// the attribution answers of a person by the actual group of the name
export function ecAttributionCounts(summary: Record<string, unknown>): EcAttributionCounts | null {
    const key = ecKeyOfSummary(summary)
    const entries = decodeEcQuestions(summary.questionLog)
    if (!key || entries.length === 0) return null
    const counts: EcAttributionCounts = { P: emptyOutcomes(), U: emptyOutcomes(), N: emptyOutcomes() }
    for (const entry of entries) counts[key[entry.item]][ecAttributionOutcome(entry.answer, key[entry.item])] += 1
    return counts
}

export function computeEcSummary(records: readonly EcRecord[]): EcSummary {
    const end = records.find((record): record is EcEndRecord => record.kind === "end") ?? null
    const ratings = records.filter((record): record is EcRatingRecord => record.kind === "rating")
    const ofPhase = (phase: EcRatingPhase) => ratings.filter((record) => record.phase === phase).sort((a, b) => a.position - b.position)
    const pre = ofPhase("pre")
    const post = ofPhase("post")
    const words = ofPhase("word")
    const practice = ofPhase("practice")
    const questions = records.filter((record): record is EcQuestionRecord => record.kind === "question").sort((a, b) => a.position - b.position)
    const blocks = (Array.isArray(end?.blocks) ? end.blocks : []).filter((block) => block && Array.isArray(block.phaseMs)).sort((a, b) => a.block - b.block)
    const assignment = end && isEcValenceOrder(end.valenceOrder) && isEcNamePairs(end.namePairs) ? { valenceOrder: end.valenceOrder, namePairs: end.namePairs } : null
    const key = assignment ? ecKeyOf(assignment) : null
    // the material the run showed (its names in ecKey); the German set for a
    // run without a known version
    const material = ecMaterialOfVersion(end?.materialVersion)

    const preLog = pre.length > 0 ? pre.map(ecRatingCode).join("|") : null
    const postLog = post.length > 0 ? post.map(ecRatingCode).join("|") : null
    const wordLog = words.length > 0 ? words.map(ecRatingCode).join("|") : null
    const questionLog = questions.length > 0 ? questions.map(ecQuestionCode).join("|") : null
    const values = ecPersonalValues(preLog, postLog)
    const scores = key ? scoreEcRatings(key, values) : null
    const wordMeans = ecWordGroupMeans(wordLog, material)
    const outcomes = emptyOutcomes()
    for (const question of questions) {
        if (!key) break
        outcomes[ecAttributionOutcome(question.status === "answered" ? question.answer : null, key[question.item])] += 1
    }
    const timeouts = (list: ReadonlyArray<{ status: EcItemStatus }>) => list.filter((record) => record.status === "timeout").length
    const interruptions = [...pre, ...post, ...words, ...questions].reduce((sum, record) => sum + Math.max(0, record.attempts - 1) + (record.status === "interrupted" ? 1 : 0), 0)
    const phaseMs = blocks.flatMap((block) => block.phaseMs)
    const timing = ecTimingQuality(phaseMs)
    const pairingComplete = end?.pairingComplete === true && end.studyInterrupted !== true
    const repeat = end?.repeat === true
    const practiceRecord = practice.find((record) => record.status === "answered" && isEcRating(record.value))
    const plan = assignment && end && isSeed(end.seed) ? buildEcRunPlan(assignment, end.seed, material) : null

    return {
        materialVersion: end?.materialVersion ?? EC_MATERIAL_VERSION,
        valenceOrder: assignment?.valenceOrder ?? null,
        namePairs: assignment?.namePairs ?? null,
        ecKey: key ? formatEcKey(key, material) : null,
        uiLanguage: end?.uiLanguage ?? null,
        orderSeed: end && isSeed(end.seed) ? end.seed : null,
        complete: pairingComplete && end?.completed === true,
        pairingComplete,
        pairingsShown: blocks.reduce((sum, block) => sum + (Number.isFinite(block.pairingsShown) ? block.pairingsShown : 0), 0),
        studyInterrupted: end?.studyInterrupted === true,
        interruptReason: end?.studyInterrupted === true ? end.interruptReason ?? null : null,
        skipped: end?.skipped === true,
        skippedAt: end?.skipped === true ? end.skippedAt ?? null : null,
        repeat,
        qualityExclude: !pairingComplete || repeat,
        ecContrast: scores?.ecContrast ?? null,
        posChange: scores?.posChange ?? null,
        negChange: scores?.negChange ?? null,
        neuChange: scores?.neuChange ?? null,
        posPre: scores?.posPre ?? null,
        posPost: scores?.posPost ?? null,
        negPre: scores?.negPre ?? null,
        negPost: scores?.negPost ?? null,
        neuPre: scores?.neuPre ?? null,
        neuPost: scores?.neuPost ?? null,
        wordPosMean: wordMeans.P,
        wordNegMean: wordMeans.U,
        wordNeuMean: wordMeans.N,
        attribCorrect: outcomes.correct,
        attribWrong: outcomes.wrong,
        attribDontKnow: outcomes.dontKnow,
        attribMissing: outcomes.missing,
        timeoutsPre: timeouts(pre),
        timeoutsPost: timeouts(post),
        timeoutsWord: timeouts(words),
        timeoutsQuestion: timeouts(questions),
        interruptedRatings: interruptions,
        practiceRating: practiceRecord ? (practiceRecord.value as number) : null,
        preLog,
        postLog,
        wordLog,
        questionLog,
        pairingOrder: plan ? encodeEcPairings(plan.blocks) : null,
        pairingMaxDevMs: timing.maxDeviationMs,
        pairingOffCount: timing.offCount,
        viewport: end?.viewport ?? null,
        pauseSeconds: end && typeof end.pauseMs === "number" && Number.isFinite(end.pauseMs) ? Number((end.pauseMs / 1000).toFixed(1)) : null,
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- the class view -------------------------------------------------------------------------------

// the headline's people: the four pleasantly and unpleasantly paired names
// rated validly before and after
export function hasEcContrast(summary: Record<string, unknown>): boolean {
    return typeof summary.ecContrast === "number" && Number.isFinite(summary.ecContrast)
}

// the three-group figure's people: all six names
export function hasEcSixNames(summary: Record<string, unknown>): boolean {
    return hasEcContrast(summary)
        && [summary.posPre, summary.posPost, summary.negPre, summary.negPost, summary.neuPre, summary.neuPost].every((value) => typeof value === "number" && Number.isFinite(value))
}

// a person's word ratings for the per-word overview (one column), under the
// words of the run's own material version (a German run under P1 ... N4, a
// French one under fr:P1 ... fr:N4); a run without a version is German, a run
// of a version this build does not know gives none (as DRM and the truth effect)
export function ecWordValues(summary: Record<string, unknown>): Array<{ itemId: string; columnId: string; value: number }> {
    const language = ecRunMaterialLanguage(summary)
    if (language === null) return []
    return decodeEcRatings(summary.wordLog, "words").flatMap((entry) => (entry.status === "answered" && isEcRating(entry.value) && isEcWordId(entry.item) ? [{ itemId: ecWordItemId(language, entry.item), columnId: "rating", value: entry.value }] : []))
}

// --- rehearsal --------------------------------------------------------------------------------------

// A synthetic person for "Simulate class": a starting liking per name, a
// change by the pairing (pleasant names gain, unpleasant ones lose, both
// varying a lot between persons, some reversed), word ratings in the
// intended order, mostly correct attributions, a few timeouts
export interface SimulatedEcProfile {
    baseline: Record<EcNameId, number>
    pleasantShift: number
    unpleasantShift: number
    noise: number
    timeout: number
    wordMeans: Record<EcValence, number>
    attribution: { correct: number; dontKnow: number; wrong: number }
    rtMs: number
}

const clampRating = (value: number) => Math.max(-3, Math.min(3, Math.round(value)))

export function drawSimulatedEcProfile(random: () => number): SimulatedEcProfile {
    const normal = () => (random() + random() + random() + random() - 2) * 1.2
    const baseline = Object.fromEntries(EC_NAME_IDS.map((name) => [name, normal() * 0.8])) as Record<EcNameId, number>
    const effect = 0.6 + normal() * 0.6
    return {
        baseline,
        pleasantShift: effect,
        unpleasantShift: -(0.5 + normal() * 0.6),
        noise: 0.7,
        timeout: 0.02,
        wordMeans: { P: 2.2, U: -2.1, N: 0.1 },
        attribution: { correct: 0.68, dontKnow: 0.18, wrong: 0.1 },
        rtMs: 1400 + random() * 900
    }
}

export function simulateEcRecords(random: () => number, profile: SimulatedEcProfile, assignment: EcAssignment, options: { uiLanguage: string; seed?: number; materialVersion?: string }): EcRecord[] {
    const seed = options.seed ?? drawSeed(random)
    const material = ecMaterialOfVersion(options.materialVersion)
    const plan = buildEcRunPlan(assignment, seed, material)
    const timestampIso = new Date().toISOString()
    const noise = () => (random() + random() + random() - 1.5) * profile.noise * 1.4
    const rt = (limitMs: number) => Math.min(limitMs - 50, Math.round(profile.rtMs * (0.6 + random() * 0.9)))
    const rating = (phase: EcRatingPhase, position: number, item: string, centre: number, limitMs: number): EcRatingRecord => {
        const isPractice = phase === "practice"
        if (random() < profile.timeout && !isPractice) return { kind: "rating", phase, isPractice, position, item, value: null, status: "timeout", rtMs: null, mode: null, attempts: 1, timestampIso }
        return { kind: "rating", phase, isPractice, position, item, value: clampRating(centre + noise()), status: "answered", rtMs: rt(limitMs), mode: random() < 0.5 ? "pointer" : "key", attempts: 1, timestampIso }
    }
    const shift = (name: EcNameId) => (plan.key[name] === "P" ? profile.pleasantShift : plan.key[name] === "U" ? profile.unpleasantShift : 0)
    const records: EcRecord[] = [rating("practice", 1, "D", 0, Number.POSITIVE_INFINITY)]
    plan.preOrder.forEach((name, index) => records.push(rating("pre", index + 1, name, profile.baseline[name], EC_TIMING.NAME_LIMIT_MS)))
    const phaseMs = () => Array.from({ length: EC_STRUCTURE.PAIRINGS_PER_BLOCK * EC_PAIRING_STEPS.length }, (_, index) => EC_STEP_MS[EC_PAIRING_STEPS[index % 4]] + Math.round((random() - 0.5) * 16))
    const blocks: EcBlockLog[] = [
        { block: 1, complete: true, pairingsShown: EC_STRUCTURE.PAIRINGS_PER_BLOCK, phaseMs: phaseMs() },
        { block: 2, complete: true, pairingsShown: EC_STRUCTURE.PAIRINGS_PER_BLOCK, phaseMs: phaseMs() }
    ]
    plan.postOrder.forEach((name, index) => records.push(rating("post", index + 1, name, profile.baseline[name] + shift(name), EC_TIMING.NAME_LIMIT_MS)))
    plan.wordOrder.forEach((word, index) => records.push(rating("word", index + 1, word, profile.wordMeans[word[0] as EcValence], EC_TIMING.WORD_LIMIT_MS)))
    plan.questionOrder.forEach((name, index) => {
        if (random() < profile.timeout) {
            records.push({ kind: "question", position: index + 1, item: name, answer: null, status: "timeout", rtMs: null, mode: null, attempts: 1, timestampIso })
            return
        }
        const draw = random()
        const actual = plan.key[name]
        const others = EC_VALENCES.filter((valence) => valence !== actual)
        const answer: EcAnswer = draw < profile.attribution.correct ? actual : draw < profile.attribution.correct + profile.attribution.dontKnow ? "D" : others[Math.floor(random() * others.length) % others.length]
        records.push({ kind: "question", position: index + 1, item: name, answer, status: "answered", rtMs: rt(EC_TIMING.QUESTION_LIMIT_MS), mode: random() < 0.5 ? "pointer" : "key", attempts: 1, timestampIso })
    })
    records.push({
        kind: "end",
        materialVersion: material.version,
        valenceOrder: assignment.valenceOrder,
        namePairs: assignment.namePairs,
        seed,
        uiLanguage: options.uiLanguage,
        pairingComplete: true,
        studyInterrupted: false,
        interruptReason: null,
        interruptBlock: null,
        skipped: false,
        skippedAt: null,
        completed: true,
        repeat: false,
        pauseMs: Math.round(3000 + random() * 9000),
        viewport: random() < 0.6 ? "390x844@3" : "1280x800@1",
        blocks
    })
    return records
}

// "Simulate class": every synthetic student is a fresh, complete run of the
// assignment the session gave them (applyAssignmentToSummary has set the
// summary's valenceOrder and namePairs), scored by the task's own summary,
// so the changes, the contrast, the word means, the attributions and the
// logs agree; the language stays the seed's, and so does the material
// version (the seed's own, else the set of its interface language)
export function reconcileSimulatedEvaluativeConditioningSummary(variant: Record<string, unknown>, seed: Record<string, unknown>, random: () => number): Record<string, unknown> {
    const assignment = ecAssignmentFrom({ valenceOrder: variant.valenceOrder, namePairs: variant.namePairs }, random)
    const uiLanguage = typeof seed.uiLanguage === "string" ? seed.uiLanguage : "de"
    const materialVersion = isEcMaterialVersion(seed.materialVersion) ? seed.materialVersion : ecMaterialOfLanguage(uiLanguage.split(/[-_]/)[0]).version
    const records = simulateEcRecords(random, drawSimulatedEcProfile(random), assignment, { uiLanguage, materialVersion })
    return computeEcSummary(records) as unknown as Record<string, unknown>
}
