// Emotional Stroop task (emotional_stroop, v0.18.2): the pure part. The run
// plan from one seed (practice rounds and the four blocks in the assigned
// order), the classification of a trial, the per-block admission and
// medians, the personal contrast, the error rates, the compact trial codes,
// the summary, the presenter's getters and the simulation reconciler.
// Pure TypeScript with relative imports only, so the unit tests load it.
//
// Scoring (the specification's rules):
// - a trial's answer is the first press after the word's painted onset;
//   its time is rounded to whole milliseconds and every boundary is decided
//   on that integer: under 200 ms "too fast", 200 to 1800 ms inclusive a
//   valid time, no answer within 1800 ms a timeout (an answer whose time
//   rounds above 1800 is a timeout too; the runner's answer window and time
//   limit end at 1800.5 ms, so a press rounding to 1800 counts);
// - "correct" = the answered colour is the shown colour, whatever the time
//   (a right colour under 200 ms counts for the 18-of-24 admission, never
//   for a median and never as an error); a technically invalid trial (the
//   page hidden or another window in front between fixation and answer) is
//   never correct;
// - a block is evaluable with at least 18 correct of 24 (wrong answers,
//   timeouts and technical trials stay in the denominator) and at least 12
//   valid times (correct, not too fast, not technical, 200 to 1800 ms); its
//   value is the median of those times;
// - the personal contrast needs all four blocks: negative = the mean of the
//   two E-block medians, neutral = the mean of the two N-block medians,
//   contrast = negative minus neutral (ms, one decimal, from the rounded
//   values, so the paired panel equals the headline); a measured 0 stays 0,
//   negative contrasts stand;
// - error rate per category = (wrong colour + timeout) / (48 − technical
//   trials of the category), complete runs only; an answer under the
//   minimum time counts by its colour (wrong colour: an error, right
//   colour: no error, and no valid time either).

import { ES_BLOCK_ORDERS, ES_COLOUR_IDS, ES_MATERIAL_VERSIONS, ES_SET_IDS, ES_STRUCTURE, ES_TIMING, type EsBlockOrder, type EsColourId, type EsSetId } from "./taskMetadata"
import { ES_COLOURS, ES_PRACTICE_STRING, esCategoryOf, esColourOfCode, getEsColour, getEsMaterial, type EsCategory, type EsLanguage } from "./emotionalStroopMaterials"
import { arrangeSequence, drawSeed, isSeed, seededRandom } from "./taskSequence"

// --- the plan --------------------------------------------------------------------------------------

export interface EsItem {
    colour: EsColourId
    // null in the practice ("####")
    set: EsSetId | null
    wordIndex: number | null
    word: string
}

export interface EsRunPlan {
    seed: number
    blockOrder: EsBlockOrder
    language: EsLanguage
    // the sets in the order of the four blocks
    order: EsSetId[]
    // two prepared practice rounds (the second is used only after a repeat)
    practice: EsItem[][]
    // the four blocks in the order shown
    blocks: EsItem[][]
}

export function isEsBlockOrder(value: unknown): value is EsBlockOrder {
    return typeof value === "string" && (ES_BLOCK_ORDERS as readonly string[]).includes(value)
}

export function parseEsBlockOrder(value: unknown): EsSetId[] | null {
    return isEsBlockOrder(value) ? (value.split("-") as EsSetId[]) : null
}

export function drawEsBlockOrder(random: () => number = Math.random): EsBlockOrder {
    return ES_BLOCK_ORDERS[Math.min(ES_BLOCK_ORDERS.length - 1, Math.floor(random() * ES_BLOCK_ORDERS.length))]
}

const colourRun = { value: (item: EsItem) => item.colour, maxRun: ES_STRUCTURE.MAX_COLOUR_RUN }

// 12 x "####", three times each colour, at most three equal colours in a row
export function buildEsPracticeRound(random: () => number): EsItem[] {
    const items: EsItem[] = []
    for (const colour of ES_COLOUR_IDS) {
        for (let repeat = 0; repeat < ES_STRUCTURE.PRACTICE_TRIALS / ES_COLOUR_IDS.length; repeat++) {
            items.push({ colour, set: null, wordIndex: null, word: ES_PRACTICE_STRING })
        }
    }
    return arrangeSequence(items, { runs: [colourRun] }, random)
}

// one block: the set's six words, each once in each colour (24), in a
// random order with at most three equal colours in a row and never the same
// word twice in a row; permutations only, so the counts never change
export function buildEsBlock(set: EsSetId, language: EsLanguage, random: () => number): EsItem[] {
    const words = getEsMaterial(language).sets[set]
    const items: EsItem[] = []
    words.forEach((word, wordIndex) => {
        for (const colour of ES_COLOUR_IDS) items.push({ colour, set, wordIndex, word })
    })
    return arrangeSequence(items, { runs: [colourRun], noRepeat: [(item) => item.wordIndex ?? -1] }, random)
}

export function buildEsRunPlan(seed: number, blockOrder: EsBlockOrder, language: EsLanguage): EsRunPlan {
    const random = seededRandom(seed)
    const order = parseEsBlockOrder(blockOrder) ?? [...ES_SET_IDS]
    const practice = [buildEsPracticeRound(random), buildEsPracticeRound(random)]
    const blocks = order.map((set) => buildEsBlock(set, language, random))
    return { seed, blockOrder, language, order, practice, blocks }
}

// --- records ---------------------------------------------------------------------------------------

export type EsTechnicalReason = "hidden" | "blur"
export type EsMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
export type EsOutcome = "correct" | "wrong" | "fast" | "timeout" | "technical"
// where a run was ended with "End task"
export type EsAbortPhase = "practice" | "afterPractice" | "main" | "blockPause"
// why a run has no contrast
export type EsContrastReason = "skipped" | "aborted" | "incomplete" | "blockAccuracy" | "blockRt"

export interface EsTrialRecord {
    kind: "trial"
    isPractice: boolean
    practiceRound: number | null
    // the block's position (1 to 4); 0 in the practice
    block: number
    // 1 to 24 in a block, 1 to 12 in a practice round
    position: number
    set: EsSetId | null
    wordIndex: number | null
    word: string
    colour: EsColourId
    // the colour answered, or null (no answer, or a technical trial)
    response: EsColourId | null
    // whole ms from the word's painted onset
    rtMs: number | null
    technical: EsTechnicalReason | null
    method: EsMethod | null
    // presses before the word (ignored)
    earlyPresses: number
}

export interface EsEndRecord {
    kind: "end"
    language: EsLanguage
    materialVersion: string
    blockOrder: EsBlockOrder
    orderSeed: number
    skipped: boolean
    aborted: boolean
    abortPhase: EsAbortPhase | null
    repeat: boolean
    practiceRounds: number
    practiceCorrect: number[]
    // from the first main fixation to the end
    durationSec: number | null
    // the planned items of every block (the codes of trials not shown)
    plannedBlocks?: Array<Array<Pick<EsItem, "colour" | "wordIndex">>>
}

export type EsRecord = EsTrialRecord | EsEndRecord

export function isEsEndRecord(record: EsRecord): record is EsEndRecord {
    return record.kind === "end"
}

// --- classification --------------------------------------------------------------------------------

export interface EsClassified {
    outcome: EsOutcome
    // the shown colour was answered (any time); never for a technical trial
    correctColour: boolean
    // a correct answer with a time from 200 to 1800 ms (inclusive)
    validRt: boolean
    // an error for the error rate: another colour, or no answer
    error: boolean
}

export function classifyEsTrial(trial: Pick<EsTrialRecord, "colour" | "response" | "rtMs" | "technical">): EsClassified {
    if (trial.technical !== null) return { outcome: "technical", correctColour: false, validRt: false, error: false }
    const rt = trial.rtMs
    if (trial.response === null || rt === null || !Number.isFinite(rt) || rt > ES_TIMING.WORD_LIMIT_MS) {
        return { outcome: "timeout", correctColour: false, validRt: false, error: true }
    }
    const correctColour = trial.response === trial.colour
    if (rt < ES_TIMING.RT_MIN_MS) return { outcome: "fast", correctColour, validRt: false, error: !correctColour }
    return correctColour
        ? { outcome: "correct", correctColour: true, validRt: true, error: false }
        : { outcome: "wrong", correctColour: false, validRt: false, error: true }
}

// --- blocks ----------------------------------------------------------------------------------------

export interface EsBlockStats {
    position: number
    set: EsSetId
    shown: number
    // the shown colour answered (too fast ones included)
    correct: number
    valid: number
    // another colour answered (too fast ones included)
    wrong: number
    timeout: number
    fast: number
    technical: number
    median: number | null
    evaluable: boolean
}

export function esMedian(values: readonly number[]): number | null {
    if (values.length === 0) return null
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function round1(value: number): number {
    const rounded = Math.round(value * 10) / 10
    return Object.is(rounded, -0) ? 0 : rounded
}

export function esBlockStats(trials: readonly EsTrialRecord[], position: number, set: EsSetId): EsBlockStats {
    let correct = 0
    let wrong = 0
    let timeout = 0
    let fast = 0
    let technical = 0
    const times: number[] = []
    for (const trial of trials) {
        const classified = classifyEsTrial(trial)
        if (classified.correctColour) correct += 1
        if (classified.outcome === "fast") fast += 1
        if (classified.outcome === "timeout") timeout += 1
        if (classified.outcome === "technical") technical += 1
        if (trial.technical === null && trial.response !== null && classified.outcome !== "timeout" && !classified.correctColour) wrong += 1
        if (classified.validRt && trial.rtMs !== null) times.push(trial.rtMs)
    }
    const median = esMedian(times)
    return {
        position,
        set,
        shown: trials.length,
        correct,
        valid: times.length,
        wrong,
        timeout,
        fast,
        technical,
        median: median === null ? null : round1(median),
        evaluable: trials.length === ES_STRUCTURE.TRIALS_PER_BLOCK && correct >= ES_STRUCTURE.MIN_CORRECT && times.length >= ES_STRUCTURE.MIN_VALID_RT
    }
}

// --- trial codes -----------------------------------------------------------------------------------

const OUTCOME_CODES: Record<EsOutcome | "hidden" | "blur", string> = {
    correct: "c",
    wrong: "w",
    fast: "f",
    timeout: "t",
    // (never written: a technical trial is coded by its cause, h or u)
    technical: "x",
    hidden: "h",
    blur: "u"
}

function colourCode(colour: EsColourId | null): string {
    return colour === null ? "-" : getEsColour(colour).code
}

// One trial: the word (0-5; "#" in the practice), the colour, the answer
// (a colour letter or "-"), the outcome (c correct with a valid time, f too
// fast, w another colour, t no answer within 1.8 s, h page hidden, u another
// window in front) and the time in ms when answered: "3bbc642", "5o-t",
// "0gvw711", "2oof187", "4b-h". A planned trial that was not shown (the run
// ended): "1g.".
export function encodeEsTrial(trial: Pick<EsTrialRecord, "wordIndex" | "colour" | "response" | "rtMs" | "technical">): string {
    const word = trial.wordIndex === null ? "#" : String(trial.wordIndex)
    const classified = classifyEsTrial(trial)
    const outcome = trial.technical !== null ? OUTCOME_CODES[trial.technical] : OUTCOME_CODES[classified.outcome]
    const answered = trial.technical === null && classified.outcome !== "timeout"
    return `${word}${colourCode(trial.colour)}${answered ? colourCode(trial.response) : "-"}${outcome}${answered && trial.rtMs !== null ? trial.rtMs : ""}`
}

export function encodeEsPlanned(item: Pick<EsItem, "wordIndex" | "colour">): string {
    return `${item.wordIndex === null ? "#" : item.wordIndex}${colourCode(item.colour)}.`
}

export interface EsDecodedTrial {
    wordIndex: number | null
    colour: EsColourId | null
    response: EsColourId | null
    // c, w, f, t, h, u, or "." for a planned trial that was not shown
    outcome: string
    rtMs: number | null
}

export function decodeEsTrials(value: unknown): EsDecodedTrial[] {
    if (typeof value !== "string" || value.length === 0) return []
    return value.split("|").map((code) => {
        const word = code.charAt(0)
        const wordIndex = word === "#" ? null : Number(word)
        const colour = esColourOfCode(code.charAt(1))
        if (code.charAt(2) === ".") return { wordIndex, colour, response: null, outcome: ".", rtMs: null }
        const response = esColourOfCode(code.charAt(2))
        const outcome = code.charAt(3)
        const rest = code.slice(4)
        const rtMs = rest.length > 0 && Number.isFinite(Number(rest)) ? Number(rest) : null
        return { wordIndex: Number.isInteger(wordIndex) ? wordIndex : null, colour, response, outcome, rtMs }
    })
}

// --- the summary -----------------------------------------------------------------------------------

export interface EsSummary {
    language: EsLanguage
    materialVersion: string
    blockOrder: string
    orderSeed: number | null
    // how the main answers were given: key, touch, mouse, mixed (null: none)
    inputMode: string | null
    skipped: boolean
    aborted: boolean
    abortPhase: EsAbortPhase | null
    // all 96 main trials shown (an ended run is never complete)
    complete: boolean
    mainTrials: number
    repeat: boolean
    // the task's own rule: a repeated run on the device stays out of the class results
    qualityExclude: boolean
    contrastMs: number | null
    negMs: number | null
    neuMs: number | null
    contrastReason: EsContrastReason | null
    // the block median of each set (null without a valid time)
    medE1: number | null
    medE2: number | null
    medN1: number | null
    medN2: number | null
    // complete runs: (wrong + timeout) / (48 − technical), percent
    errNegPct: number | null
    errNeuPct: number | null
    // per block position 1|2|3|4
    correctByBlock: string
    validByBlock: string
    wrongByBlock: string
    timeoutByBlock: string
    fastByBlock: string
    technicalByBlock: string
    techHidden: number
    techBlur: number
    earlyPresses: number
    practiceRounds: number
    // the correct answers per practice round ("9" or "7|10")
    practiceCorrect: string
    practicePassed: boolean
    durationSec: number | null
    trialsPractice: string
    trialsB1: string
    trialsB2: string
    trialsB3: string
    trialsB4: string
    // the task's own rules decide; the generic quality rates stay at 0
    suspectCount: number
    timeoutRate: number
}

const EMPTY_BLOCKS = "0|0|0|0"

function inputModeOf(methods: ReadonlyArray<EsMethod | null>): string | null {
    const kinds = new Set<string>()
    for (const method of methods) {
        if (method === null) continue
        kinds.add(method === "pen" ? "touch" : method)
    }
    if (kinds.size === 0) return null
    if (kinds.size > 1) return "mixed"
    return [...kinds][0]
}

function mean2(a: number | null, b: number | null): number | null {
    return a === null || b === null ? null : (a + b) / 2
}

export function computeEmotionalStroopSummary(records: readonly EsRecord[]): EsSummary {
    const end = records.find(isEsEndRecord) ?? null
    const trials = records.filter((record): record is EsTrialRecord => record.kind === "trial")
    const main = trials.filter((trial) => !trial.isPractice)
    const practice = trials.filter((trial) => trial.isPractice)
    const language: EsLanguage = end?.language === "de" ? "de" : "en"
    const blockOrder = end && isEsBlockOrder(end.blockOrder) ? end.blockOrder : ES_BLOCK_ORDERS[0]
    const order = parseEsBlockOrder(blockOrder) ?? [...ES_SET_IDS]
    const skipped = end?.skipped === true
    const aborted = end?.aborted === true
    const repeat = end?.repeat === true

    const stats = order.map((set, index) => esBlockStats(main.filter((trial) => trial.block === index + 1), index + 1, set))
    const complete = !skipped && !aborted && main.length === ES_STRUCTURE.MAIN_TRIALS && stats.every((block) => block.shown === ES_STRUCTURE.TRIALS_PER_BLOCK)
    const medianOf = (set: EsSetId) => stats.find((block) => block.set === set)?.median ?? null

    let contrastReason: EsContrastReason | null = null
    if (skipped) contrastReason = "skipped"
    else if (aborted) contrastReason = "aborted"
    else if (!complete) contrastReason = "incomplete"
    else if (stats.some((block) => block.correct < ES_STRUCTURE.MIN_CORRECT)) contrastReason = "blockAccuracy"
    else if (stats.some((block) => block.valid < ES_STRUCTURE.MIN_VALID_RT)) contrastReason = "blockRt"

    let negMs: number | null = null
    let neuMs: number | null = null
    let contrastMs: number | null = null
    if (contrastReason === null) {
        const neg = mean2(medianOf("E1"), medianOf("E2"))
        const neu = mean2(medianOf("N1"), medianOf("N2"))
        if (neg !== null && neu !== null) {
            negMs = round1(neg)
            neuMs = round1(neu)
            contrastMs = round1(negMs - neuMs)
        } else {
            contrastReason = "blockRt"
        }
    }

    // error rates per category over the complete run
    const errorPct = (category: EsCategory): number | null => {
        if (!complete) return null
        const own = main.filter((trial) => trial.set !== null && esCategoryOf(trial.set) === category)
        const valid = own.filter((trial) => trial.technical === null)
        if (valid.length === 0) return null
        const errors = valid.filter((trial) => classifyEsTrial(trial).error).length
        return round1((errors / valid.length) * 100)
    }

    // the practice: the final attempt of every position per round
    const rounds = end?.practiceRounds ?? Math.max(0, ...practice.map((trial) => trial.practiceRound ?? 0))
    const practiceCodes: string[] = []
    for (let round = 1; round <= rounds; round++) {
        const own = practice.filter((trial) => trial.practiceRound === round).sort((a, b) => a.position - b.position)
        practiceCodes.push(own.map(encodeEsTrial).join("|"))
    }
    const practiceCorrect = end?.practiceCorrect ?? []
    const blockCodes = order.map((_, index) => {
        const shown = main.filter((trial) => trial.block === index + 1).sort((a, b) => a.position - b.position)
        const planned = end?.plannedBlocks?.[index] ?? []
        const codes = shown.map(encodeEsTrial)
        for (let position = shown.length; position < planned.length; position++) codes.push(encodeEsPlanned(planned[position]))
        return codes.join("|")
    })
    const joinBlocks = (pick: (block: EsBlockStats) => number) => (main.length === 0 ? EMPTY_BLOCKS : stats.map(pick).join("|"))

    return {
        language,
        materialVersion: end?.materialVersion ?? ES_MATERIAL_VERSIONS[language],
        blockOrder,
        orderSeed: end && isSeed(end.orderSeed) ? end.orderSeed : null,
        inputMode: inputModeOf(main.map((trial) => trial.method)),
        skipped,
        aborted,
        abortPhase: aborted ? end?.abortPhase ?? null : null,
        complete,
        mainTrials: main.length,
        repeat,
        qualityExclude: repeat,
        contrastMs,
        negMs,
        neuMs,
        contrastReason,
        medE1: medianOf("E1"),
        medE2: medianOf("E2"),
        medN1: medianOf("N1"),
        medN2: medianOf("N2"),
        errNegPct: errorPct("neg"),
        errNeuPct: errorPct("neu"),
        correctByBlock: joinBlocks((block) => block.correct),
        validByBlock: joinBlocks((block) => block.valid),
        wrongByBlock: joinBlocks((block) => block.wrong),
        timeoutByBlock: joinBlocks((block) => block.timeout),
        fastByBlock: joinBlocks((block) => block.fast),
        technicalByBlock: joinBlocks((block) => block.technical),
        techHidden: main.filter((trial) => trial.technical === "hidden").length,
        techBlur: main.filter((trial) => trial.technical === "blur").length,
        earlyPresses: main.reduce((sum, trial) => sum + trial.earlyPresses, 0),
        practiceRounds: rounds,
        practiceCorrect: practiceCorrect.join("|"),
        practicePassed: practiceCorrect.some((count) => count >= ES_STRUCTURE.PRACTICE_PASS),
        durationSec: end?.durationSec ?? null,
        trialsPractice: practiceCodes.join("/"),
        trialsB1: blockCodes[0] ?? "",
        trialsB2: blockCodes[1] ?? "",
        trialsB3: blockCodes[2] ?? "",
        trialsB4: blockCodes[3] ?? "",
        suspectCount: 0,
        timeoutRate: 0
    }
}

// --- readers for the presenter and the result page --------------------------------------------------

const asNumber = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null)

export function esHasContrast(summary: Record<string, unknown>): boolean {
    return asNumber(summary.contrastMs) !== null && asNumber(summary.negMs) !== null && asNumber(summary.neuMs) !== null
}

// the values of a "1|2|3|4" string by block position
export function esPipeNumbers(value: unknown): number[] {
    if (typeof value !== "string" || value.length === 0) return []
    return value.split("|").map(Number).filter((number) => Number.isFinite(number))
}

export function esSumOf(value: unknown): number {
    return esPipeNumbers(value).reduce((sum, number) => sum + number, 0)
}

// the median of the block shown at position 1 to 4 (from the set medians and the order)
export function esPositionMedian(summary: Record<string, unknown>, position: number): number | null {
    const order = parseEsBlockOrder(summary.blockOrder)
    const set = order?.[position - 1]
    return set ? asNumber(summary[`med${set}`]) : null
}

// a complete first run (the error figure's people)
export function esCompleteRun(summary: Record<string, unknown>): boolean {
    return summary.complete === true && summary.repeat !== true
}

// --- simulation ------------------------------------------------------------------------------------

export interface EsSimulationProfile {
    // a person's typical colour response (ms)
    base: number
    // negative minus neutral (ms)
    contrast: number
    // faster per later block (ms)
    speedUp: number
    errorRate: number
    // a person with many errors in their first block
    lowAccuracy: boolean
    // a person with many errors in the first practice round (a second
    // round follows only when the first stays below 9 correct)
    weakFirstPractice: boolean
    method: EsMethod
}

function normal(random: () => number): number {
    const u = Math.max(1e-9, random())
    const v = random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function drawEsSimulationProfile(random: () => number): EsSimulationProfile {
    return {
        base: Math.min(900, Math.max(430, 600 + 80 * normal(random))),
        contrast: 10 + 30 * normal(random),
        speedUp: Math.max(0, 12 + 6 * normal(random)),
        errorRate: 0.02 + 0.04 * random(),
        lowAccuracy: random() < 0.06,
        weakFirstPractice: random() < 0.1,
        method: random() < 0.5 ? "key" : "touch"
    }
}

// complete simulated runs, scored by the task's own summary, so the
// headline, the set medians, the counts and the trial codes agree
export function simulateEsRecords(random: () => number, profile: EsSimulationProfile, options: { blockOrder: EsBlockOrder; language: EsLanguage; seed: number }): EsRecord[] {
    const plan = buildEsRunPlan(options.seed, options.blockOrder, options.language)
    const records: EsRecord[] = []
    const answer = (item: EsItem, extra: number, errorRate: number): Pick<EsTrialRecord, "response" | "rtMs"> => {
        const rt = Math.round(profile.base + extra + 70 * normal(random) - 60 * Math.log(Math.max(1e-6, random())) - 60)
        if (rt > ES_TIMING.WORD_LIMIT_MS || random() < 0.004) return { response: null, rtMs: null }
        const wrong = random() < errorRate
        const response = wrong ? ES_COLOURS[(ES_COLOUR_IDS.indexOf(item.colour) + 1 + Math.floor(random() * 3)) % 4].id : item.colour
        // now and then an answer under 200 ms (too fast), otherwise at least 230 ms
        return { response, rtMs: random() < 0.003 ? Math.min(150, rt) : Math.max(230, rt) }
    }
    // the runner's rule: the main part follows the first round with at
    // least 9 correct, a second round only after a first one below 9
    const practiceCorrect: number[] = []
    for (let round = 1; round <= ES_STRUCTURE.PRACTICE_ATTEMPTS; round++) {
        let correct = 0
        plan.practice[round - 1].forEach((item, index) => {
            const result = answer(item, 80, profile.weakFirstPractice && round === 1 ? 0.35 : profile.errorRate)
            if (result.response === item.colour) correct += 1
            records.push({ kind: "trial", isPractice: true, practiceRound: round, block: 0, position: index + 1, set: null, wordIndex: null, word: item.word, colour: item.colour, ...result, technical: null, method: profile.method, earlyPresses: 0 })
        })
        practiceCorrect.push(correct)
        if (correct >= ES_STRUCTURE.PRACTICE_PASS) break
    }
    plan.blocks.forEach((block, blockIndex) => {
        block.forEach((item, index) => {
            const category = item.set ? esCategoryOf(item.set) : "neu"
            const extra = (category === "neg" ? profile.contrast / 2 : -profile.contrast / 2) - profile.speedUp * (blockIndex - 1.5)
            const errorRate = profile.lowAccuracy && blockIndex === 0 ? 0.3 : profile.errorRate
            records.push({ kind: "trial", isPractice: false, practiceRound: null, block: blockIndex + 1, position: index + 1, set: item.set, wordIndex: item.wordIndex, word: item.word, colour: item.colour, ...answer(item, extra, errorRate), technical: null, method: profile.method, earlyPresses: random() < 0.05 ? 1 : 0 })
        })
    })
    const mainTimes = records.filter((record): record is EsTrialRecord => record.kind === "trial" && !record.isPractice)
    const durationSec = Math.round(mainTimes.reduce((sum, trial) => sum + ES_TIMING.FIXATION_MS + (trial.rtMs ?? ES_TIMING.WORD_LIMIT_MS) + ES_TIMING.BLANK_MS, 0) / 1000 + 3 * ES_TIMING.PAUSE_MS / 1000)
    records.push({
        kind: "end",
        language: options.language,
        materialVersion: ES_MATERIAL_VERSIONS[options.language],
        blockOrder: options.blockOrder,
        orderSeed: options.seed,
        skipped: false,
        aborted: false,
        abortPhase: null,
        repeat: false,
        practiceRounds: practiceCorrect.length,
        practiceCorrect,
        durationSec,
        plannedBlocks: plan.blocks.map((block) => block.map((item) => ({ colour: item.colour, wordIndex: item.wordIndex })))
    })
    return records
}

// "Simulate class": fresh complete runs in the assigned order and the
// seed's material language, scored by the task's own summary
export function reconcileSimulatedEmotionalStroopSummary(
    variant: Record<string, unknown>,
    seed: Record<string, unknown>,
    random: () => number
): Record<string, unknown> {
    const language: EsLanguage = seed.language === "de" ? "de" : "en"
    const blockOrder = isEsBlockOrder(variant.blockOrder) ? variant.blockOrder : drawEsBlockOrder(random)
    const records = simulateEsRecords(random, drawEsSimulationProfile(random), { blockOrder, language, seed: drawSeed(random) })
    return { ...computeEmotionalStroopSummary(records) }
}
