// Flower-insect IAT (iat_flowers_insects): the section plan, the trial
// order, the records and the D score, shared by the runner
// (iat_flowers_insects.tsx), the rehearsal reconciler and the unit tests.
//
// Seven sections, 190 trials (Greenwald, McGhee & Schwartz, 1998; standard
// structure after Greenwald et al., 2022): 1 flowers / insects (20), 2
// pleasant / unpleasant (20), 3 and 4 the first combination (20 and 40), 5
// flowers and insects on swapped sides (30), 6 and 7 the other combination
// (20 and 40). Combination A puts flowers and pleasant on one side (insects
// and unpleasant on the other), combination B flowers with unpleasant. The
// start order (A first: AB, B first: BA) and the side of "pleasant" are
// assigned per student; the evaluation sides stay the same for the whole
// run, only the target sides swap at section 5.
//
// D (Greenwald, Nosek & Banaji, 2003, with built-in error correction): only
// technically valid trials of the four combined sections, times above
// 10 000 ms dropped (whole ms; exactly 10 000 stays); no D when more than
// 10 % of the remaining trials are under 300 ms; the means of A1, A2, B1, B2
// (the short and the long section of each combination); SD1 the sample SD
// (N - 1) of the pooled remaining times of A1 and B1, SD2 of A2 and B2; D =
// 0.5 * [(M(B1) - M(A1)) / SD1 + (M(B2) - M(A2)) / SD2]. Times run to the
// correct answer, so errors carry their correction time; no 600 ms penalty
// is added. Positive: faster under A (flowers + pleasant together).
// Classperiment's own minimum: the run reached its end, at least 16 of 20
// trials remain in each short and 32 of 40 in each long combined section,
// SD1 and SD2 above zero. Error frequency never excludes.

import { inputToken, type KeyLike } from "../keys"
import { IAT_SIDES, IAT_START_ORDERS, IAT_STRUCTURE, IAT_THRESHOLDS, type IatSide, type IatStartOrder } from "./taskMetadata"
import { roundOrNull } from "./taskMath"
import { arrangeSequence, longestRun, satisfiesConstraints, seededRandom, type SequenceConstraints } from "./taskSequence"
import { IAT_ATTRIBUTES, IAT_CATEGORIES, IAT_MATERIAL, IAT_TARGETS, iatSideLabel, type IatCategory, type IatMaterial } from "./iatMaterials"

export type IatCombination = "A" | "B"
// the short (1) and the long (2) combined section of each combination
export type IatRole = "A1" | "A2" | "B1" | "B2"
export const IAT_ROLES: readonly IatRole[] = ["A1", "A2", "B1", "B2"]
export type IatSectionKind = "target" | "attribute" | "combined"
export type IatWordType = "target" | "attribute"

export function isStartOrder(value: unknown): value is IatStartOrder {
    return typeof value === "string" && (IAT_START_ORDERS as readonly string[]).includes(value)
}

export function isIatSide(value: unknown): value is IatSide {
    return typeof value === "string" && (IAT_SIDES as readonly string[]).includes(value)
}

export function drawStartOrder(random: () => number = Math.random): IatStartOrder {
    return random() < 0.5 ? "AB" : "BA"
}

export function drawIatSide(random: () => number = Math.random): IatSide {
    return random() < 0.5 ? "left" : "right"
}

export function oppositeSide(side: IatSide): IatSide {
    return side === "left" ? "right" : "left"
}

// F = left, J = right (the shared pad sends the same keys); the runner
// passes the keydown (keys.ts decides the key on any layout), a string is a
// token or a key value (the held-key matcher passes tokens)
export function sideForKey(key: string | KeyLike): IatSide | null {
    const token = inputToken(key)
    if (token === "f") return "left"
    if (token === "j") return "right"
    return null
}

// --- the sections ---------------------------------------------------------------

export interface IatSectionLayout {
    // 1 to 7
    section: number
    kind: IatSectionKind
    trials: number
    // the categories on each side, the target first
    left: IatCategory[]
    right: IatCategory[]
    // the side of each category in this section (null: not in this section)
    sides: Record<IatCategory, IatSide | null>
    combination: IatCombination | null
    role: IatRole | null
}

// how often each word of the section's categories appears
const WORD_REPEATS: Readonly<Record<number, number>> = { 1: 2, 2: 2, 3: 1, 4: 2, 5: 3, 6: 1, 7: 2 }

// The seven sections of one person. A first with pleasant on the left is
// the specification's table: 1 Blumen / Insekten, 2 Angenehm / Unangenehm,
// 3 and 4 Blumen oder angenehm / Insekten oder unangenehm, 5 Insekten /
// Blumen, 6 and 7 Insekten oder angenehm / Blumen oder unangenehm. B first
// starts the flowers on the side opposite pleasant; pleasant on the right
// mirrors every side.
export function buildSectionLayouts(startOrder: IatStartOrder, pleasantSide: IatSide): IatSectionLayout[] {
    const unpleasantSide = oppositeSide(pleasantSide)
    const flowersFirst = startOrder === "AB" ? pleasantSide : unpleasantSide
    return IAT_STRUCTURE.SECTION_TRIALS.map((trials, index) => {
        const section = index + 1
        const kind: IatSectionKind = section === 2 ? "attribute" : section === 1 || section === 5 ? "target" : "combined"
        // only the target sides change, from section 5 on
        const flowersSide = section >= 5 ? oppositeSide(flowersFirst) : flowersFirst
        const sides: Record<IatCategory, IatSide | null> = {
            flowers: kind === "attribute" ? null : flowersSide,
            insects: kind === "attribute" ? null : oppositeSide(flowersSide),
            pleasant: kind === "target" ? null : pleasantSide,
            unpleasant: kind === "target" ? null : unpleasantSide
        }
        const on = (side: IatSide) => IAT_CATEGORIES.filter((category) => sides[category] === side)
        const combination: IatCombination | null = kind === "combined" ? (flowersSide === pleasantSide ? "A" : "B") : null
        const role: IatRole | null = combination ? (`${combination}${section === 3 || section === 6 ? 1 : 2}` as IatRole) : null
        return { section, kind, trials, left: on("left"), right: on("right"), sides, combination, role }
    })
}

// the two labels of a section, left and right
export function sectionLabels(layout: Pick<IatSectionLayout, "left" | "right">, material: IatMaterial = IAT_MATERIAL): [string, string] {
    return [iatSideLabel(layout.left, material), iatSideLabel(layout.right, material)]
}

export interface IatItem {
    word: string
    category: IatCategory
    wordType: IatWordType
    correctSide: IatSide
    // the word's place in its category's list (0 to 4)
    wordIndex: number
}

// The words of a section, each as often as the section asks: 1 and 2 each
// word twice, 3 and 6 each of the 20 once, 4 and 7 each twice, 5 each
// target word three times
export function buildSectionItems(layout: IatSectionLayout, material: IatMaterial = IAT_MATERIAL): IatItem[] {
    const categories = layout.kind === "target" ? IAT_TARGETS : layout.kind === "attribute" ? IAT_ATTRIBUTES : IAT_CATEGORIES
    const repeats = WORD_REPEATS[layout.section] ?? 1
    return categories.flatMap((category) => material.words[category].flatMap((word, wordIndex) => Array.from({ length: repeats }, (): IatItem => ({
        word,
        category,
        wordType: IAT_TARGETS.includes(category) ? "target" : "attribute",
        correctSide: layout.sides[category] as IatSide,
        wordIndex
    }))))
}

// At most three equal correct sides in a row and never the same word twice
// in a row; in a combined section the odd trials (1, 3, ...) hold target
// words and the even ones evaluation words
export function iatSequenceConstraints(kind: IatSectionKind): SequenceConstraints<IatItem> {
    return {
        runs: [{ value: (item) => item.correctSide, maxRun: IAT_STRUCTURE.MAX_RUN }],
        noRepeat: [(item) => item.word],
        ...(kind === "combined" ? { allowedAt: (item: IatItem, position: number) => (position % 2 === 0) === (item.wordType === "target") } : {})
    }
}

export function satisfiesIatConstraints(kind: IatSectionKind, order: readonly IatItem[]): boolean {
    return satisfiesConstraints(order, iatSequenceConstraints(kind)) && longestRun(order, (item) => item.correctSide) <= IAT_STRUCTURE.MAX_RUN
}

// The whole plan of a run, drawn once from one seed before the first
// section: answers never change it
export interface IatRunPlan {
    seed: number
    startOrder: IatStartOrder
    pleasantSide: IatSide
    sections: Array<{ layout: IatSectionLayout; items: IatItem[] }>
}

export function buildIatRunPlan(seed: number, startOrder: IatStartOrder, pleasantSide: IatSide, material: IatMaterial = IAT_MATERIAL): IatRunPlan {
    const random = seededRandom(seed)
    const layouts = buildSectionLayouts(startOrder, pleasantSide)
    return {
        seed,
        startOrder,
        pleasantSide,
        sections: layouts.map((layout) => ({ layout, items: arrangeSequence(buildSectionItems(layout, material), iatSequenceConstraints(layout.kind), random) }))
    }
}

// --- records ---------------------------------------------------------------------

// why a trial is technically invalid: the page hidden or covered (a phone
// turned upright, under the rotate overlay) or the window without focus
// while the word was on screen (the trial ends there and the run pauses),
// "End run" opened while the word was on screen (the trial ends there and
// the confirmation shows), or keys and side buttons both used for one word
// (the trial runs on to its correct answer)
export type IatTechnical = "hidden" | "blur" | "endDialog" | "inputSwitch"

export interface IatTrial extends IatItem {
    kind: "trial"
    // 0 to 189 over the whole run
    trialIndex: number
    section: number
    // 1-based place within the section
    position: number
    combination: IatCombination | null
    role: IatRole | null
    // the first accepted press and its time from the word's onset
    firstSide: IatSide | null
    firstMs: number | null
    // presses on the wrong side before the correct one
    errors: number
    // from the word's onset to the correct answer, whole ms, the correction
    // time included; null when the trial ended without one
    rtMs: number | null
    inputMode: "key" | "rail" | "mixed" | null
    // the 10-s line was shown
    reminderShown: boolean
    technical: IatTechnical | null
    timestampIso: string
}

export interface IatEndRecord {
    kind: "end"
    startOrder: IatStartOrder
    pleasantSide: IatSide
    orderSeed: number
    materialVersion: string
    uiLanguage: string
    // ended with the confirmed "End run" before the last trial (a stop
    // after the last planned word is no stop: the runner writes false)
    stopped: boolean
    // the section the run was ended in (1 to 7)
    stoppedSection: number | null
    // pauses after a hidden or covered page or a window without focus
    pauses: number
    // a later run of the same device in the same session run: section 1 had
    // been started there before (repeatMarker.ts); optional for records
    // from before the marker
    repeat?: boolean
}

export type IatRecord = IatTrial | IatEndRecord

export function isIatEndRecord(record: unknown): record is IatEndRecord {
    return typeof record === "object" && record !== null && (record as { kind?: unknown }).kind === "end"
}

export function isIatTrial(record: unknown): record is IatTrial {
    return typeof record === "object" && record !== null && (record as { kind?: unknown }).kind === "trial"
}

// --- one word on screen ------------------------------------------------------------

// how a word presentation ends without its correct answer: the page hidden
// or covered, the window without focus, or "End run" opened
export type IatInterruption = Exclude<IatTechnical, "inputSwitch">

// what one word on screen has collected so far
export interface IatWordState {
    // when the word reached the screen (performance.now() scale); null
    // until the runner has committed it
    onset: number | null
    firstSide: IatSide | null
    firstMs: number | null
    errors: number
    modes: Set<"key" | "rail">
    reminderShown: boolean
}

export function freshIatWordState(): IatWordState {
    return { onset: null, firstSide: null, firstMs: null, errors: 0, modes: new Set(), reminderShown: false }
}

// A press of a side while the word is up. Before the word is on screen
// (no onset yet) the press is ignored and leaves no trace; otherwise the
// first press is noted with its time, a wrong side counts an error (the
// cross) and the correct side ends the word.
export function pressIatWord(state: IatWordState, correctSide: IatSide, side: IatSide, mode: "key" | "rail", now: number): "ignored" | "wrong" | "correct" {
    if (state.onset === null) return "ignored"
    state.modes.add(mode)
    if (state.firstSide === null) {
        state.firstSide = side
        state.firstMs = Math.round(now - state.onset)
    }
    if (side === correctSide) return "correct"
    state.errors += 1
    return "wrong"
}

export type IatWordEnd = { correct: true; at: number } | { interrupted: IatInterruption }

// The record of one word presentation (one per presentation): rtMs from
// the onset to the correct answer in whole ms, the correction time after a
// cross included; null for an interrupted word, which is technically
// invalid by its interruption. A word answered with keys and side buttons
// keeps its time and is technically invalid ("inputSwitch").
export function buildIatTrial(input: {
    item: IatItem
    layout: Pick<IatSectionLayout, "section" | "combination" | "role">
    // 0-based place within the section
    position: number
    trialIndex: number
    state: IatWordState
    end: IatWordEnd
    timestampIso: string
}): IatTrial {
    const { item, layout, position, trialIndex, state, end, timestampIso } = input
    const interrupted = "interrupted" in end ? end.interrupted : null
    const technical: IatTechnical | null = interrupted ?? (state.modes.size > 1 ? "inputSwitch" : null)
    const rtMs = !interrupted && "correct" in end && state.onset !== null ? Math.round(end.at - state.onset) : null
    return {
        kind: "trial",
        word: item.word,
        category: item.category,
        wordType: item.wordType,
        correctSide: item.correctSide,
        wordIndex: item.wordIndex,
        trialIndex,
        section: layout.section,
        position: position + 1,
        combination: layout.combination,
        role: layout.role,
        firstSide: state.firstSide,
        firstMs: state.firstMs,
        errors: state.errors,
        rtMs,
        inputMode: state.modes.size === 0 ? null : state.modes.size > 1 ? "mixed" : [...state.modes][0],
        reminderShown: state.reminderShown,
        technical,
        timestampIso
    }
}

// What an interruption (a hidden or covered page, a window without focus)
// does in each phase of the runner: a word on screen is voided and the run
// pauses (after Continue the next planned word follows, nothing is
// repeated); the empty word area only pauses; the screens with buttons and
// the end-run confirmation wait as they are.
export function iatInterruptionEffect(phase: string): "voidWord" | "pause" | "none" {
    if (phase === "WORD") return "voidWord"
    if (phase === "BLANK" || phase === "ITI") return "pause"
    return "none"
}

// every planned word has been recorded (one record per presentation)
export function allIatTrialsRecorded(records: readonly IatRecord[]): boolean {
    return records.filter(isIatTrial).length >= IAT_STRUCTURE.TOTAL_TRIALS
}

// --- the D score -------------------------------------------------------------------

// the reasons a run gets no D, each documented on its own; several can apply
// stopped: ended before the last trial; technical: a combined section under
// its minimum with technically invalid trials in it; over10s: one under its
// minimum with answers over 10 s in it; fast: more than 10 % of the remaining
// combined trials under 300 ms; tooFew: a combined section under its
// minimum; noSpread: SD1 or SD2 zero
export type IatReason = "stopped" | "technical" | "over10s" | "fast" | "tooFew" | "noSpread"
export const IAT_REASONS: readonly IatReason[] = ["stopped", "technical", "over10s", "fast", "tooFew", "noSpread"]

// the summary key of each reason
export const IAT_REASON_KEYS: Readonly<Record<IatReason, string>> = {
    stopped: "exStopped",
    technical: "exTechnical",
    over10s: "exOver10s",
    fast: "exFast",
    tooFew: "exTooFew",
    noSpread: "exNoSpread"
}

// the sample standard deviation (N - 1) around the mean of the values
// themselves; null with fewer than two values
export function sampleSd(values: readonly number[]): number | null {
    if (values.length < 2) return null
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1)
    return Math.sqrt(variance)
}

function meanOf(values: readonly number[]): number | null {
    return values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length
}

export interface IatDParts {
    d: number | null
    dShort: number | null
    dLong: number | null
    sd1: number | null
    sd2: number | null
    means: Record<IatRole, number | null>
}

// The D formula on the remaining times of the four combined sections
// (exact, unrounded): no D when a mean is missing or SD1 or SD2 is not
// above zero
export function computeIatD(times: Readonly<Record<IatRole, readonly number[]>>): IatDParts {
    const means = Object.fromEntries(IAT_ROLES.map((role) => [role, meanOf(times[role])])) as Record<IatRole, number | null>
    const sd1 = sampleSd([...times.A1, ...times.B1])
    const sd2 = sampleSd([...times.A2, ...times.B2])
    const dShort = means.A1 !== null && means.B1 !== null && sd1 !== null && sd1 > 0 ? (means.B1 - means.A1) / sd1 : null
    const dLong = means.A2 !== null && means.B2 !== null && sd2 !== null && sd2 > 0 ? (means.B2 - means.A2) / sd2 : null
    return { d: dShort !== null && dLong !== null ? 0.5 * (dShort + dLong) : null, dShort, dLong, sd1, sd2, means }
}

// the time of a trial as the scoring reads it: whole ms (the 10 000 ms rule
// works on whole numbers)
export function scoredTime(trial: Pick<IatTrial, "rtMs">): number | null {
    return typeof trial.rtMs === "number" && Number.isFinite(trial.rtMs) ? Math.round(trial.rtMs) : null
}

function minimumFor(role: IatRole): number {
    return role.endsWith("1") ? IAT_THRESHOLDS.MIN_SHORT : IAT_THRESHOLDS.MIN_LONG
}

export interface IatScore extends IatDParts {
    reasons: IatReason[]
    kept: Record<IatRole, number>
    meanA: number | null
    meanB: number | null
    fastCount: number
    fastPct: number | null
    over10sCount: number
    technicalCount: number
    // first answers on the wrong side, and the technically valid trials of
    // each combination (the denominator of the first-error rate)
    firstErrors: Record<IatCombination, number>
    validTrials: Record<IatCombination, number>
}

// complete: every planned trial was recorded
export function scoreIat(trials: readonly IatTrial[], complete: boolean): IatScore {
    const combined = trials.filter((trial) => trial.role !== null)
    const valid = combined.filter((trial) => trial.technical === null && scoredTime(trial) !== null)
    const kept = valid.filter((trial) => (scoredTime(trial) as number) <= IAT_THRESHOLDS.MAX_RT_MS)
    const fastCount = kept.filter((trial) => (scoredTime(trial) as number) < IAT_THRESHOLDS.FAST_RT_MS).length
    const times = Object.fromEntries(IAT_ROLES.map((role) => [role, kept.filter((trial) => trial.role === role).map((trial) => scoredTime(trial) as number)])) as Record<IatRole, number[]>
    const keptCounts = Object.fromEntries(IAT_ROLES.map((role) => [role, times[role].length])) as Record<IatRole, number>
    const parts = computeIatD(times)

    const reasons: IatReason[] = []
    if (!complete) {
        reasons.push("stopped")
    } else {
        const failing = IAT_ROLES.filter((role) => keptCounts[role] < minimumFor(role))
        const inFailing = (match: (trial: IatTrial) => boolean) => combined.some((trial) => failing.includes(trial.role as IatRole) && match(trial))
        if (failing.length > 0 && inFailing((trial) => trial.technical !== null)) reasons.push("technical")
        if (failing.length > 0 && inFailing((trial) => trial.technical === null && (scoredTime(trial) ?? 0) > IAT_THRESHOLDS.MAX_RT_MS)) reasons.push("over10s")
        // exactly 10 % stays allowed (the epsilon only absorbs float noise)
        if (kept.length > 0 && fastCount - kept.length * IAT_THRESHOLDS.MAX_FAST_SHARE > 1e-9) reasons.push("fast")
        if (failing.length > 0) reasons.push("tooFew")
        if ((parts.sd1 !== null && !(parts.sd1 > 0)) || (parts.sd2 !== null && !(parts.sd2 > 0))) reasons.push("noSpread")
    }

    const keptOf = (combination: IatCombination) => kept.filter((trial) => trial.combination === combination).map((trial) => scoredTime(trial) as number)
    const validOf = (combination: IatCombination) => combined.filter((trial) => trial.combination === combination && trial.technical === null)
    const firstErrorsOf = (combination: IatCombination) => validOf(combination).filter((trial) => trial.firstSide !== null && trial.firstSide !== trial.correctSide).length

    return {
        ...parts,
        // D only for a run without any reason
        d: reasons.length === 0 ? parts.d : null,
        dShort: reasons.length === 0 ? parts.dShort : null,
        dLong: reasons.length === 0 ? parts.dLong : null,
        reasons,
        kept: keptCounts,
        meanA: meanOf(keptOf("A")),
        meanB: meanOf(keptOf("B")),
        fastCount,
        fastPct: kept.length > 0 ? roundOrNull((fastCount / kept.length) * 100, 1) : null,
        over10sCount: valid.length - kept.length,
        technicalCount: combined.filter((trial) => trial.technical !== null).length,
        firstErrors: { A: firstErrorsOf("A"), B: firstErrorsOf("B") },
        validTrials: { A: validOf("A").length, B: validOf("B").length }
    }
}

// --- the summary -------------------------------------------------------------------

export interface IatSummary {
    // the D score (3 decimals) and its two halves; null with the reasons below
    dScore: number | null
    dShort: number | null
    dLong: number | null
    // the D of a person with that start order, else null (the start-order view)
    dAFirst: number | null
    dBFirst: number | null
    // the person's mean of all remaining combined times per combination, and
    // per section, ms (the correction time included)
    meanA: number | null
    meanB: number | null
    mA1: number | null
    mA2: number | null
    mB1: number | null
    mB2: number | null
    sd1: number | null
    sd2: number | null
    // first answers on the wrong side / technically valid trials, percent
    errPctA: number | null
    errPctB: number | null
    errorsA: number
    errorsB: number
    // remaining trials of each combined section (of 20 or 40)
    keptA1: number
    keptA2: number
    keptB1: number
    keptB2: number
    // of the remaining combined trials: under 300 ms (count and percent)
    fastCount: number
    fastPct: number | null
    // technically valid combined trials over 10 000 ms
    over10sCount: number
    // technically invalid combined trials
    technicalCount: number
    // technically invalid trials of the whole run by cause (hidden: the
    // page hidden or covered; endDialog: "End run" opened on the word)
    invalidHidden: number
    invalidBlur: number
    invalidEndDialog: number
    invalidSwitch: number
    // wrong presses of the whole run, and trials with the 10-s line
    wrongPresses: number
    reminderCount: number
    // trials ended (190 in a complete run); complete: all 190 recorded,
    // whatever the stop flag
    completedTrials: number
    complete: boolean
    stoppedSection: number | null
    // a later run of the same device in the same session run
    // (repeatMarker.ts): the server keeps it apart from the device's
    // earlier run, and qualityExclude leaves it out of the class figures
    // (the first participation counts)
    repeat: boolean
    qualityExclude: boolean
    // the reasons, each in its own key (several can be true)
    exStopped: boolean
    exTechnical: boolean
    exOver10s: boolean
    exFast: boolean
    exTooFew: boolean
    exNoSpread: boolean
    // the assigned (or drawn) factors, under the keys of the design
    startOrder: IatStartOrder | null
    pleasantSide: IatSide | null
    // the input of the accepted presses over the run
    inputMode: "key" | "rail" | "mixed" | null
    pauses: number
    materialSet: string
    uiLanguage: string | null
    orderSeed: number | null
}

function percentOrNull(numerator: number, denominator: number): number | null {
    return denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null
}

export function computeIatSummary(records: readonly IatRecord[]): IatSummary {
    const trials = records.filter(isIatTrial)
    const end = records.find(isIatEndRecord) ?? null
    // every planned trial ended: complete even when "End run" came after the
    // last word (a pause after it offers no stop, but older pages did)
    const complete = end !== null && trials.length >= IAT_STRUCTURE.TOTAL_TRIALS
    const repeat = end?.repeat === true
    const score = scoreIat(trials, complete)
    const startOrder = end && isStartOrder(end.startOrder) ? end.startOrder : null
    const reasonFlag = (reason: IatReason) => score.reasons.includes(reason)
    const dScore = roundOrNull(score.d, 3)
    const modes = new Set(trials.map((trial) => trial.inputMode).filter((mode): mode is "key" | "rail" | "mixed" => mode !== null))
    const inputMode = modes.size === 0 ? null : modes.size === 1 ? [...modes][0] : "mixed"

    return {
        dScore,
        dShort: roundOrNull(score.dShort, 3),
        dLong: roundOrNull(score.dLong, 3),
        dAFirst: startOrder === "AB" ? dScore : null,
        dBFirst: startOrder === "BA" ? dScore : null,
        meanA: roundOrNull(score.meanA, 1),
        meanB: roundOrNull(score.meanB, 1),
        mA1: roundOrNull(score.means.A1, 1),
        mA2: roundOrNull(score.means.A2, 1),
        mB1: roundOrNull(score.means.B1, 1),
        mB2: roundOrNull(score.means.B2, 1),
        sd1: roundOrNull(score.sd1, 1),
        sd2: roundOrNull(score.sd2, 1),
        errPctA: percentOrNull(score.firstErrors.A, score.validTrials.A),
        errPctB: percentOrNull(score.firstErrors.B, score.validTrials.B),
        errorsA: score.firstErrors.A,
        errorsB: score.firstErrors.B,
        keptA1: score.kept.A1,
        keptA2: score.kept.A2,
        keptB1: score.kept.B1,
        keptB2: score.kept.B2,
        fastCount: score.fastCount,
        fastPct: score.fastPct,
        over10sCount: score.over10sCount,
        technicalCount: score.technicalCount,
        invalidHidden: trials.filter((trial) => trial.technical === "hidden").length,
        invalidBlur: trials.filter((trial) => trial.technical === "blur").length,
        invalidEndDialog: trials.filter((trial) => trial.technical === "endDialog").length,
        invalidSwitch: trials.filter((trial) => trial.technical === "inputSwitch").length,
        wrongPresses: trials.reduce((sum, trial) => sum + (Number.isFinite(trial.errors) ? trial.errors : 0), 0),
        reminderCount: trials.filter((trial) => trial.reminderShown).length,
        completedTrials: trials.length,
        complete,
        stoppedSection: end?.stopped && !complete ? end.stoppedSection : null,
        repeat,
        qualityExclude: repeat,
        exStopped: reasonFlag("stopped"),
        exTechnical: reasonFlag("technical"),
        exOver10s: reasonFlag("over10s"),
        exFast: reasonFlag("fast"),
        exTooFew: reasonFlag("tooFew"),
        exNoSpread: reasonFlag("noSpread"),
        startOrder,
        pleasantSide: end && isIatSide(end.pleasantSide) ? end.pleasantSide : null,
        inputMode,
        pauses: end?.pauses ?? 0,
        materialSet: end?.materialVersion ?? IAT_MATERIAL.version,
        uiLanguage: end?.uiLanguage ?? null,
        orderSeed: end?.orderSeed ?? null
    }
}

// the reasons of a summary, in the fixed order (several can apply)
export function reasonsOf(summary: Record<string, unknown>): IatReason[] {
    return IAT_REASONS.filter((reason) => summary[IAT_REASON_KEYS[reason]] === true)
}

// --- "Simulate class" ----------------------------------------------------------------

// the seed's keys a synthetic student takes over unchanged: whole-trial
// counts, the reasons and the run's bookkeeping, the repeat flag included
// (a jittered copy would leave 20 or 40 trials per section, or contradict
// the reasons)
const SIMULATION_COPIED_KEY = /^(kept(A1|A2|B1|B2)|errors(A|B)|fastCount|fastPct|over10sCount|technicalCount|invalid(Hidden|Blur|EndDialog|Switch)|wrongPresses|reminderCount|completedTrials|complete|stoppedSection|repeat|qualityExclude|ex[A-Z][A-Za-z0-9]*|pauses|orderSeed)$/

function seedNumber(seed: Record<string, unknown>, key: string): number | null {
    const value = seed[key]
    return typeof value === "number" && Number.isFinite(value) ? value : null
}

// "Simulate class": every synthetic student scales the seed's four section
// means by one common factor, draws a personal size of the A/B gap (B first
// a little smaller, as order effects usually make it) and a little noise per
// section, and scales the two SDs; D and its halves follow from these with
// the formula, so the headline, the means and the start-order cards agree.
// The counts and the reasons are the seed's; a seed without D gives none.
// The start order and the side come from the session's assignment.
export function reconcileSimulatedIatSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const out: Record<string, unknown> = { ...variant }
    for (const [key, value] of Object.entries(seed)) {
        if (SIMULATION_COPIED_KEY.test(key)) out[key] = value
    }
    if (!isStartOrder(out.startOrder)) out.startOrder = drawStartOrder(random)
    if (!isIatSide(out.pleasantSide)) out.pleasantSide = drawIatSide(random)

    const factor = 0.8 + random() * 0.4
    const gapScale = (0.3 + random() * 1.4) * (out.startOrder === "BA" ? 0.75 : 1)
    const noise = () => (random() + random() + random() - 1.5) * 50
    const pair = (aKey: string, bKey: string): [number | null, number | null] => {
        const a = seedNumber(seed, aKey)
        const b = seedNumber(seed, bKey)
        if (a === null || b === null) return [a === null ? null : a * factor, b === null ? null : b * factor]
        const centre = (a + b) / 2
        const half = ((b - a) / 2) * gapScale
        return [Math.max(300, (centre - half) * factor + noise()), Math.max(300, (centre + half) * factor + noise())]
    }
    const [a1, b1] = pair("mA1", "mB1")
    const [a2, b2] = pair("mA2", "mB2")
    const sd = (key: string) => {
        const value = seedNumber(seed, key)
        return value === null ? null : value * factor * (0.85 + random() * 0.3)
    }
    const sd1 = sd("sd1")
    const sd2 = sd("sd2")
    out.mA1 = roundOrNull(a1, 1)
    out.mB1 = roundOrNull(b1, 1)
    out.mA2 = roundOrNull(a2, 1)
    out.mB2 = roundOrNull(b2, 1)
    out.sd1 = roundOrNull(sd1, 1)
    out.sd2 = roundOrNull(sd2, 1)
    const weighted = (short: number | null, long: number | null, shortKey: string, longKey: string) => {
        const nShort = seedNumber(seed, shortKey) ?? 0
        const nLong = seedNumber(seed, longKey) ?? 0
        if (short === null || long === null || nShort + nLong === 0) return short ?? long
        return (short * nShort + long * nLong) / (nShort + nLong)
    }
    out.meanA = roundOrNull(weighted(a1, a2, "keptA1", "keptA2"), 1)
    out.meanB = roundOrNull(weighted(b1, b2, "keptB1", "keptB2"), 1)
    const valid = IAT_REASONS.every((reason) => out[IAT_REASON_KEYS[reason]] !== true) && seedNumber(seed, "dScore") !== null
    const dShort = valid && a1 !== null && b1 !== null && sd1 !== null && sd1 > 0 ? (b1 - a1) / sd1 : null
    const dLong = valid && a2 !== null && b2 !== null && sd2 !== null && sd2 > 0 ? (b2 - a2) / sd2 : null
    const d = dShort !== null && dLong !== null ? roundOrNull(0.5 * (dShort + dLong), 3) : null
    out.dScore = d
    out.dShort = d === null ? null : roundOrNull(dShort, 3)
    out.dLong = d === null ? null : roundOrNull(dLong, 3)
    out.dAFirst = out.startOrder === "AB" ? d : null
    out.dBFirst = out.startOrder === "BA" ? d : null
    return out
}
