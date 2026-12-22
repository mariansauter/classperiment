// Trial plan and scoring of the Posner letter match (taskVersion 2.0): the
// classic name-identity task of Posner & Mitchell (1967). One instruction for
// every trial ("do the two letters have the same NAME?"), both letters shown
// together until the response. "Same" is faster for physically identical
// pairs (AA) than for pairs that share only the name (Aa); the difference is
// the name cost.
//
// Pure TypeScript with relative imports only, so the unit tests
// (tests/posnerLetterMatch.test.ts) can import it without JSX or the @/ alias.

import { differenceOrNull, medianOrNull, roundOrNull } from "./taskMath"

export type PosnerPairType = "physical" | "name" | "different"
export type PosnerCaseCondition = "same_case" | "mixed_case"

// The four cells of the design, each a quarter of the trials:
// physical  AA / aa  (Same)        name                Aa / aA  (Same)
// differentSameCase  AB / ab (Different)   differentMixedCase  Ab / aB (Different)
// 50 % Same overall, and P(Same | same case) = P(Same | mixed case) = .5, so
// case agreement carries no information about the answer.
export type PosnerCell = "physical" | "name" | "differentSameCase" | "differentMixedCase"

export const POSNER_CELLS: readonly PosnerCell[] = ["physical", "name", "differentSameCase", "differentMixedCase"]

// Letters whose upper and lower case clearly differ in shape; otherwise an Aa
// pair is nearly an AA pair and the name cost shrinks. What was checked: the
// two cases side by side in the app font (Public Sans 900, double-story a and
// g), by eye. Left out: letters whose two cases look alike (C K O P S U V W X
// Y Z, I/l/J), and N, whose n repeats the arch of N and is the weakest pair
// of the earlier proposal A B E G N R. The set has NOT been checked against
// published ratings: Boles & Clifford (1989, upper/lower-case similarity
// ratings) is the reference to check it against, cited from memory and not
// verified. The order matters for the "different" rotation below.
export const POSNER_LETTERS = ["A", "B", "E", "R", "D", "G"] as const

const LETTER_COUNT = POSNER_LETTERS.length
const LETTER_INDICES = POSNER_LETTERS.map((_, index) => index)

// "Different" pairs come from a cyclic rotation: in a round with offset d,
// letter i is paired with letter i + d (mod 6), so every round of six pairs
// shows each letter once on the left and once on the right (a Latin-square
// rotation instead of random partners: no letter is more often part of a
// Different answer than another). Offset 3 is left out because it pairs B
// with D (b and d are mirror images in lower case); E-G and A-R go with it.
// Rhyme was not a criterion: B, D, E and G all rhyme (bee/dee/ee/gee, German
// be/de/e/ge), and Different pairs of rhyming letters (B-E, B-G, D-E, D-G
// and back) stay in on purpose. They only enter differentRt and accDifferent,
// never the name cost (Same trials only). The remaining offsets give all
// other 24 ordered pairs.
export const DIFFERENT_PAIR_OFFSETS: readonly number[] = [1, 2, 4, 5]

// At most this many trials in a row with the same correct answer
export const MAX_SAME_ANSWER_RUN = 4

// Practice block: the first p cells of this cycle (2 trials: one Aa and one
// Ab pair; 4 or more: every cell), then shuffled. The Aa pair comes first in
// the cycle because it is the pair that is misread when appearance is judged.
const PRACTICE_CYCLE: readonly PosnerCell[] = ["name", "differentMixedCase", "physical", "differentSameCase"]

export interface PosnerPlannedPair {
    isPractice: boolean
    pairType: PosnerPairType
    caseCondition: PosnerCaseCondition
    leftLetter: string
    rightLetter: string
    // pairType !== "different"
    isSame: boolean
}

// v2 trial (taskVersion 2.0)
export interface PosnerLetterMatchTrial extends PosnerPlannedPair {
    trialIndex: number
    response: "same" | "different" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    // rt < 150 ms
    suspectRT: boolean
    timestampIso: string
}

// v1 trial (cued rule switching, taskVersion 1.0). Still in the localStorage
// of students who ran the task before the rebuild: the result page recomputes
// their own old result from these trials. Re-sending it is refused (version
// check in a 1.0 session, the shape guard in a 2.0 session).
export interface PosnerLetterMatchLegacyTrial {
    trialIndex: number
    rule: "physical" | "name"
    leftLetter: string
    rightLetter: string
    isSame: boolean
    response: "same" | "different" | null
    correct: boolean
    rtMs: number
    timeout: boolean
    suspectRT: boolean
    timestampIso: string
}

export interface PosnerLetterMatchSummary {
    // median RT of correct Same answers to AA/aa pairs
    physicalRt: number | null
    // median RT of correct Same answers to Aa/aA pairs
    nameRt: number | null
    // nameRt - physicalRt (headline, distribution, ranking)
    nameCost: number | null
    // median RT of correct Different answers
    differentRt: number | null
    // percent correct per pair type, timeouts count as errors (null: no trial)
    accPhysical: number | null
    accName: number | null
    accDifferent: number | null
    suspectCount: number
    suspectWarning: boolean
    // 0-100, main trials
    timeoutRate: number
    timeoutWarning: boolean
}

// v1 summary, unchanged shape (physicalAcc/nameAcc were per RULE and included
// different trials: never read them as per-type accuracy)
export interface PosnerLetterMatchLegacySummary {
    physicalRt: number | null
    nameRt: number | null
    nameCost: number | null
    physicalAcc: number
    nameAcc: number
    suspectWarning: boolean
    timeoutWarning: boolean
}

export type PosnerLetterMatchAnyTrial = PosnerLetterMatchTrial | PosnerLetterMatchLegacyTrial
export type PosnerLetterMatchAnySummary = PosnerLetterMatchSummary | PosnerLetterMatchLegacySummary

// v2 summaries always carry the accName key (null when the run had no Aa
// pair); v1 summaries carry physicalAcc/nameAcc and never accName
export function isPosnerLetterMatchV2Summary(summary: unknown): boolean {
    if (typeof summary !== "object" || summary === null) return false
    const accName = (summary as Record<string, unknown>).accName
    return typeof accName === "number" || accName === null
}

// Ingest shape guard (serverStore.ingestSummary via summaryShapeGuards.ts),
// checked after the version label matched the session. A session of version
// 1.0 takes any shape (summaries of the current app, labelled 2.0, never
// reach it: the version check refuses them). Any later version takes v2
// summaries only: a page of v0.12.3 or earlier still runs the cued
// rule-switching task on the v2 config, labels its summary with the
// session's version and sends a v1 summary whose nameCost includes cue and
// rule-switch costs; it would enter the 2.0 hero, histogram, paired panel
// and ranking.
export function isPosnerLetterMatchSummaryAccepted(taskVersion: string, summary: unknown): boolean {
    if (taskVersion === "1.0") return true
    return isPosnerLetterMatchV2Summary(summary)
}

export type PosnerRng = () => number

// --- Trial plan --------------------------------------------------------------

// Exact cell sizes for any trial count (the steppers step by 4, but a typed
// value such as 9 or 50 is reachable): Same and Different differ by at most
// one, and so do the two cells within each answer.
export function countPosnerCells(trialsCount: number): Record<PosnerCell, number> {
    const total = Number.isFinite(trialsCount) ? Math.max(0, Math.floor(trialsCount)) : 0
    const same = Math.floor(total / 2)
    const different = total - same
    const physical = Math.floor(same / 2)
    const differentSameCase = Math.floor(different / 2)

    return {
        physical,
        name: same - physical,
        differentSameCase,
        differentMixedCase: different - differentSameCase
    }
}

function randomIndex(length: number, rng: PosnerRng) {
    // guards an rng that returns exactly 1
    return Math.min(length - 1, Math.floor(rng() * length))
}

// Fisher-Yates with an injectable rng (taskMath.shuffle has none)
function shuffleWith<T>(values: readonly T[], rng: PosnerRng): T[] {
    const copy = [...values]

    for (let index = copy.length - 1; index > 0; index--) {
        const swapIndex = randomIndex(index + 1, rng)
        ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
    }

    return copy
}

// Letter indices of one pair plus its case variant: variant 0 starts upper
// case on the left, variant 1 lower case.
interface LetterSlot {
    left: number
    right: number
    variant: 0 | 1
}

// One cell after its full rounds, and what its partial last round needs
interface CellRounds {
    slots: LetterSlot[]
    // slots of the partial last round (0 to 5)
    missing: number
    // case variant of each left letter in that round
    variants: ReadonlyArray<0 | 1>
    // different cells: the rotation offsets not used yet in the current
    // cycle of four ([0] for same-name cells)
    openOffsets: readonly number[]
}

// Letters and case variants of one cell, built in rounds of six: every round
// uses each letter once (same-name cells) or one rotation offset (different
// cells), and half of its slots in each variant. The next round swaps the
// variants letter by letter, so every two rounds each letter appears in both
// variants. Only full rounds are dealt here; the partial last rounds of the
// two cells of one answer are chosen jointly (pickSameNameLeftovers,
// pickDifferentLeftovers), so that at any trial count, not only at multiples
// of 24, each letter is part of the Same and of the Different trials equally
// often, give or take one. Within a cell, the counts of each letter on the
// left and on the right also differ by at most one.
function buildFullRounds(count: number, offsets: readonly number[] | null, rng: PosnerRng): CellRounds {
    const slots: LetterSlot[] = []
    let offsetQueue: number[] = []
    let upperFirst = new Set<number>()
    let roundIndex = 0

    const roundVariants = () => {
        if (roundIndex % 2 === 0) {
            upperFirst = new Set(shuffleWith(LETTER_INDICES, rng).slice(0, LETTER_COUNT / 2))
        }
        const swapped = roundIndex % 2 === 1
        return LETTER_INDICES.map((left): 0 | 1 => (upperFirst.has(left) !== swapped ? 0 : 1))
    }

    while (count - slots.length >= LETTER_COUNT) {
        const variants = roundVariants()
        let offset = 0
        if (offsets) {
            if (offsetQueue.length === 0) offsetQueue = shuffleWith(offsets, rng)
            offset = offsetQueue.shift() as number
        }

        slots.push(...LETTER_INDICES.map((left) => ({ left, right: (left + offset) % LETTER_COUNT, variant: variants[left] })))
        roundIndex += 1
    }

    const missing = Math.max(0, count - slots.length)
    return {
        slots,
        missing,
        variants: missing > 0 ? roundVariants() : [],
        openOffsets: offsets ? (offsetQueue.length > 0 ? offsetQueue : [...offsets]) : [0]
    }
}

// Slots of a partial round for the chosen left letters. Each letter keeps the
// variant its round gives it, except that the two variants are evened out to
// within one (by switching random letters of the larger group).
function partialSlots(lefts: readonly number[], offset: number, variants: ReadonlyArray<0 | 1>, rng: PosnerRng): LetterSlot[] {
    const slots: LetterSlot[] = lefts.map((left) => ({ left, right: (left + offset) % LETTER_COUNT, variant: variants[left] }))
    let upper = slots.filter((slot) => slot.variant === 0)
    let lower = slots.filter((slot) => slot.variant === 1)

    while (Math.abs(upper.length - lower.length) > 1) {
        const larger = upper.length > lower.length ? upper : lower
        const slot = larger[randomIndex(larger.length, rng)]
        slot.variant = slot.variant === 0 ? 1 : 0
        upper = slots.filter((candidate) => candidate.variant === 0)
        lower = slots.filter((candidate) => candidate.variant === 1)
    }

    return slots
}

// Same-name cells (physical, name): the partial round of the name cell takes
// the letters the physical cell left out first, so each letter is part of
// the same number of Same trials, give or take one.
function pickSameNameLeftovers(physical: CellRounds, name: CellRounds, rng: PosnerRng): [LetterSlot[], LetterSlot[]] {
    const order = shuffleWith(LETTER_INDICES, rng)
    const physicalLetters = order.slice(0, physical.missing)
    const nameLetters = [...order.slice(physical.missing), ...shuffleWith(physicalLetters, rng)].slice(0, name.missing)

    return [
        partialSlots(physicalLetters, 0, physical.variants, rng),
        partialSlots(nameLetters, 0, name.variants, rng)
    ]
}

// Every k-letter subset of the letter indices (k = 0..5), in index order
function letterSubsets(size: number): number[][] {
    const subsets: number[][] = []
    const extend = (start: number, chosen: number[]) => {
        if (chosen.length === size) {
            subsets.push(chosen)
            return
        }
        for (let index = start; index < LETTER_COUNT; index++) extend(index + 1, [...chosen, index])
    }
    extend(0, [])
    return subsets
}

const LETTER_SUBSETS = LETTER_INDICES.map(letterSubsets)

interface LeftoverOption {
    offset: number
    lefts: number[]
    // how often each letter is shown by these slots (left or right)
    coverage: number[]
    // 1 when the offset was already used in the cell's current cycle
    penalty: number
}

function leftoverOptions(cell: CellRounds, offsets: readonly number[]): LeftoverOption[] {
    return offsets.flatMap((offset) => LETTER_SUBSETS[cell.missing].map((lefts) => {
        const coverage = LETTER_INDICES.map(() => 0)
        for (const left of lefts) {
            coverage[left] += 1
            coverage[(left + offset) % LETTER_COUNT] += 1
        }
        return { offset, lefts, coverage, penalty: cell.openOffsets.includes(offset) ? 0 : 1 }
    }))
}

// A random one of the option pairs whose letters are spread most evenly
// (largest minus smallest count), preferring offsets of the open cycle
function mostEvenOptions(optionsA: LeftoverOption[], optionsB: LeftoverOption[], rng: PosnerRng) {
    let best = { a: optionsA[0], b: optionsB[0], spread: Infinity, score: Infinity }
    let ties = 0

    for (const a of optionsA) {
        for (const b of optionsB) {
            let max = -Infinity
            let min = Infinity
            for (let letter = 0; letter < LETTER_COUNT; letter++) {
                const total = a.coverage[letter] + b.coverage[letter]
                max = Math.max(max, total)
                min = Math.min(min, total)
            }
            const spread = max - min
            // one step of spread outweighs both penalties
            const score = spread * 3 + a.penalty + b.penalty
            if (score < best.score) {
                best = { a, b, spread, score }
                ties = 1
            } else if (score === best.score) {
                ties += 1
                if (randomIndex(ties, rng) === 0) best = { a, b, spread, score }
            }
        }
    }

    return best
}

// Different cells: in a round with offset d, slot i shows the letters i and
// i + d, so a random subset of a round can show one letter twice and another
// not at all, and P(Different | letter) would differ between letters. The
// partial rounds of both different cells are therefore chosen together: of
// all slot combinations within each cell's open offsets, a random one of the
// most even wins. Offsets 1 and 5 link the six letters in one cycle, offsets
// 2 and 4 in two triangles, and some combinations of open offsets cannot
// cover the letters evenly; only then may an offset outside the open cycle
// be used.
function pickDifferentLeftovers(sameCase: CellRounds, mixedCase: CellRounds, rng: PosnerRng): [LetterSlot[], LetterSlot[]] {
    // 2 letters per slot: an even cover is possible when 6 divides the total
    const evenest = (2 * (sameCase.missing + mixedCase.missing)) % LETTER_COUNT === 0 ? 0 : 1
    let choice = mostEvenOptions(leftoverOptions(sameCase, sameCase.openOffsets), leftoverOptions(mixedCase, mixedCase.openOffsets), rng)
    if (choice.spread > evenest) {
        choice = mostEvenOptions(leftoverOptions(sameCase, DIFFERENT_PAIR_OFFSETS), leftoverOptions(mixedCase, DIFFERENT_PAIR_OFFSETS), rng)
    }

    return [
        partialSlots(choice.a.lefts, choice.a.offset, sameCase.variants, rng),
        partialSlots(choice.b.lefts, choice.b.offset, mixedCase.variants, rng)
    ]
}

// Letters and case variants of all four cells
function buildCellSlots(counts: Record<PosnerCell, number>, rng: PosnerRng): Record<PosnerCell, LetterSlot[]> {
    const physical = buildFullRounds(counts.physical, null, rng)
    const name = buildFullRounds(counts.name, null, rng)
    const sameCase = buildFullRounds(counts.differentSameCase, DIFFERENT_PAIR_OFFSETS, rng)
    const mixedCase = buildFullRounds(counts.differentMixedCase, DIFFERENT_PAIR_OFFSETS, rng)
    const [physicalLeftover, nameLeftover] = pickSameNameLeftovers(physical, name, rng)
    const [sameCaseLeftover, mixedCaseLeftover] = pickDifferentLeftovers(sameCase, mixedCase, rng)

    return {
        physical: [...physical.slots, ...physicalLeftover],
        name: [...name.slots, ...nameLeftover],
        differentSameCase: [...sameCase.slots, ...sameCaseLeftover],
        differentMixedCase: [...mixedCase.slots, ...mixedCaseLeftover]
    }
}

function withCase(letter: string, upper: boolean) {
    return upper ? letter.toUpperCase() : letter.toLowerCase()
}

function makePair(cell: PosnerCell, slot: LetterSlot, isPractice: boolean): PosnerPlannedPair {
    const leftUpper = slot.variant === 0
    const leftLetter = withCase(POSNER_LETTERS[slot.left], leftUpper)
    const pairType: PosnerPairType = cell === "physical" ? "physical" : cell === "name" ? "name" : "different"
    const caseCondition: PosnerCaseCondition = cell === "physical" || cell === "differentSameCase" ? "same_case" : "mixed_case"
    const rightBase = pairType === "different" ? POSNER_LETTERS[slot.right] : POSNER_LETTERS[slot.left]
    const rightLetter = withCase(rightBase, caseCondition === "same_case" ? leftUpper : !leftUpper)

    return {
        isPractice,
        pairType,
        caseCondition,
        leftLetter,
        rightLetter,
        isSame: pairType !== "different"
    }
}

// The pairs of each cell, in POSNER_CELLS order
function buildCellPairs(counts: Record<PosnerCell, number>, isPractice: boolean, rng: PosnerRng): PosnerPlannedPair[][] {
    const slots = buildCellSlots(counts, rng)
    return POSNER_CELLS.map((cell) => slots[cell].map((slot) => makePair(cell, slot, isPractice)))
}

// Whether `runAnswers` more trials of the answer that ends the sequence (in a
// run of runLength) and `otherAnswers` of the other answer can still follow
// without a run longer than MAX_SAME_ANSWER_RUN. The other answers form m
// runs (ceil(other / max) <= m <= other); the run answers fill the gap before
// the first of them (which extends the current run), the m - 1 gaps between
// them (1 to max each) and the gap after the last (0 to max).
function canFinishSequence(runAnswers: number, otherAnswers: number, runLength: number) {
    const max = MAX_SAME_ANSWER_RUN
    const headRoom = Math.max(0, max - runLength)
    if (otherAnswers === 0) return runAnswers <= headRoom

    const minRuns = Math.max(1, Math.ceil(otherAnswers / max), Math.ceil((runAnswers - headRoom - max) / max) + 1)
    const maxRuns = Math.min(otherAnswers, runAnswers + 1)
    return minRuns <= maxRuns
}

// Correct answers in trial order (true = Same), built constructively: each
// step draws Same or Different in proportion to how many are left, among the
// choices that keep the rest completable within the run limit. (Rejection
// sampling of whole shuffles almost never succeeds above ~120 trials.)
function buildAnswerSequence(sameCount: number, differentCount: number, rng: PosnerRng): boolean[] {
    const answers: boolean[] = []
    let same = sameCount
    let different = differentCount
    let runAnswer: boolean | null = null
    let runLength = 0

    while (same + different > 0) {
        const choices: Array<{ answer: boolean; weight: number }> = []

        for (const answer of [true, false]) {
            const left = answer ? same : different
            if (left === 0) continue
            const nextRunLength = runAnswer === answer ? runLength + 1 : 1
            if (nextRunLength > MAX_SAME_ANSWER_RUN) continue
            const runAnswersAfter = left - 1
            const otherAnswersAfter = answer ? different : same
            if (!canFinishSequence(runAnswersAfter, otherAnswersAfter, nextRunLength)) continue
            choices.push({ answer, weight: left })
        }

        // only for counts that cannot meet the run limit at all (never with
        // the planner's own counts): take any answer that is left
        if (choices.length === 0) {
            choices.push({ answer: same > 0, weight: 1 })
        }

        const totalWeight = choices.reduce((sum, choice) => sum + choice.weight, 0)
        let draw = rng() * totalWeight
        let chosen = choices[choices.length - 1].answer
        for (const choice of choices) {
            if (draw < choice.weight) {
                chosen = choice.answer
                break
            }
            draw -= choice.weight
        }

        answers.push(chosen)
        if (chosen) same -= 1
        else different -= 1
        runLength = runAnswer === chosen ? runLength + 1 : 1
        runAnswer = chosen
    }

    return answers
}

function pairKey(pair: PosnerPlannedPair) {
    return `${pair.leftLetter}${pair.rightLetter}`
}

function repeatsNeighbour(pairs: PosnerPlannedPair[], index: number) {
    const key = pairKey(pairs[index])
    return (index > 0 && pairKey(pairs[index - 1]) === key) ||
        (index < pairs.length - 1 && pairKey(pairs[index + 1]) === key)
}

// Removes identical pairs on consecutive trials by swapping one of them with
// another trial of the same answer, so the answer sequence stays intact.
function separateIdenticalNeighbours(pairs: PosnerPlannedPair[], rng: PosnerRng) {
    for (let index = 1; index < pairs.length; index++) {
        if (pairKey(pairs[index]) !== pairKey(pairs[index - 1])) continue

        for (const other of shuffleWith(pairs.map((_, otherIndex) => otherIndex), rng)) {
            if (other === index || pairs[other].isSame !== pairs[index].isSame) continue
            if (pairKey(pairs[other]) === pairKey(pairs[index])) continue

            ;[pairs[index], pairs[other]] = [pairs[other], pairs[index]]
            if (!repeatsNeighbour(pairs, index) && !repeatsNeighbour(pairs, other)) break
            ;[pairs[index], pairs[other]] = [pairs[other], pairs[index]]
        }
    }

    return pairs
}

// Main trials in random order: the cells of countPosnerCells, at most
// MAX_SAME_ANSWER_RUN equal answers in a row, and never the same pair twice
// in a row.
export function buildPosnerMainPairs(trialsCount: number, rng: PosnerRng = Math.random): PosnerPlannedPair[] {
    const cellPairs = buildCellPairs(countPosnerCells(trialsCount), false, rng)
    const samePool = shuffleWith([...cellPairs[0], ...cellPairs[1]], rng)
    const differentPool = shuffleWith([...cellPairs[2], ...cellPairs[3]], rng)
    const answers = buildAnswerSequence(samePool.length, differentPool.length, rng)
    const ordered = answers.map((isSame) => (isSame ? samePool : differentPool).pop() as PosnerPlannedPair)

    return separateIdenticalNeighbours(ordered, rng)
}

export function buildPosnerPracticePairs(practiceTrials: number, rng: PosnerRng = Math.random): PosnerPlannedPair[] {
    const total = Number.isFinite(practiceTrials) ? Math.max(0, Math.floor(practiceTrials)) : 0
    const counts: Record<PosnerCell, number> = { physical: 0, name: 0, differentSameCase: 0, differentMixedCase: 0 }
    for (let index = 0; index < total; index++) {
        counts[PRACTICE_CYCLE[index % PRACTICE_CYCLE.length]] += 1
    }

    const pairs = buildCellPairs(counts, true, rng).flat()
    return separateIdenticalNeighbours(shuffleWith(pairs, rng), rng)
}

// Practice first, then the main block
export function buildPosnerTrialPlan(trialsCount: number, practiceTrials: number, rng: PosnerRng = Math.random): PosnerPlannedPair[] {
    return [...buildPosnerPracticePairs(practiceTrials, rng), ...buildPosnerMainPairs(trialsCount, rng)]
}

// --- Summary -----------------------------------------------------------------

function isLegacyTrialList(trials: ReadonlyArray<PosnerLetterMatchAnyTrial>): trials is ReadonlyArray<PosnerLetterMatchLegacyTrial> {
    return trials.length > 0 &&
        !trials.some((trial) => typeof (trial as Partial<PosnerLetterMatchTrial>).pairType === "string") &&
        trials.some((trial) => typeof (trial as Partial<PosnerLetterMatchLegacyTrial>).rule === "string")
}

// The v1 scoring, unchanged: a student who finished before the rebuild sees
// their own old result; the server keeps the summary it accepted then.
export function computeLegacyPosnerSummary(trials: ReadonlyArray<PosnerLetterMatchLegacyTrial>): PosnerLetterMatchLegacySummary {
    const validSame = trials.filter((trial) => !trial.timeout && !trial.suspectRT && trial.correct && trial.isSame)
    const physicalTrials = validSame.filter((trial) => trial.rule === "physical")
    const nameTrials = validSame.filter((trial) => trial.rule === "name")
    const allPhysical = trials.filter((trial) => trial.rule === "physical")
    const allName = trials.filter((trial) => trial.rule === "name")
    // Null (not 0) when a condition has no valid responses — e.g. an all-timeout
    // participant — so the server-side aggregation skips these fields instead of
    // pulling the class median toward 0.
    const physicalRt = roundOrNull(medianOrNull(physicalTrials.map((trial) => trial.rtMs)))
    const nameRt = roundOrNull(medianOrNull(nameTrials.map((trial) => trial.rtMs)))

    return {
        physicalRt,
        nameRt,
        nameCost: differenceOrNull(nameRt, physicalRt),
        physicalAcc: allPhysical.length ? Math.round((allPhysical.filter((trial) => trial.correct).length / allPhysical.length) * 100) : 0,
        nameAcc: allName.length ? Math.round((allName.filter((trial) => trial.correct).length / allName.length) * 100) : 0,
        suspectWarning: trials.length > 0 && (trials.filter((trial) => trial.suspectRT).length / trials.length) > 0.1,
        timeoutWarning: trials.length > 0 && (trials.filter((trial) => trial.timeout).length / trials.length) > 0.1
    }
}

export function computePosnerLetterMatchSummary(trials: ReadonlyArray<PosnerLetterMatchAnyTrial>): PosnerLetterMatchAnySummary {
    if (isLegacyTrialList(trials)) return computeLegacyPosnerSummary(trials)

    // practice is never scored; untagged trials count
    const main = (trials as ReadonlyArray<PosnerLetterMatchTrial>).filter((trial) => trial.isPractice !== true)
    const ofType = (pairType: PosnerPairType) => main.filter((trial) => trial.pairType === pairType)
    // RT: correct answers only, without timeouts and anticipations (< 150 ms)
    const rtOf = (pairType: PosnerPairType) => roundOrNull(medianOrNull(ofType(pairType)
        .filter((trial) => trial.correct && !trial.timeout && !trial.suspectRT)
        .map((trial) => trial.rtMs)))
    // accuracy: every trial of the type, a timeout is an error
    const accuracyOf = (pairType: PosnerPairType) => {
        const cell = ofType(pairType)
        return cell.length ? Math.round((cell.filter((trial) => trial.correct).length / cell.length) * 100) : null
    }

    const physicalRt = rtOf("physical")
    const nameRt = rtOf("name")
    const suspectCount = main.filter((trial) => trial.suspectRT).length
    const timeoutCount = main.filter((trial) => trial.timeout).length

    return {
        physicalRt,
        nameRt,
        nameCost: differenceOrNull(nameRt, physicalRt),
        differentRt: rtOf("different"),
        accPhysical: accuracyOf("physical"),
        accName: accuracyOf("name"),
        accDifferent: accuracyOf("different"),
        suspectCount,
        suspectWarning: main.length > 0 && suspectCount / main.length > 0.1,
        timeoutRate: main.length ? Math.round((timeoutCount / main.length) * 100) : 0,
        timeoutWarning: main.length > 0 && timeoutCount / main.length > 0.1
    }
}

// Aa pairs mostly answered Different while AA pairs were right: the letters
// were compared by appearance, not by name. Works on a student's summary and
// on the class aggregate; false for v1 summaries (no accName).
export function looksLikeAppearanceJudging(summary: Record<string, unknown>): boolean {
    return typeof summary.accName === "number" && summary.accName < 50 &&
        typeof summary.accPhysical === "number" && summary.accPhysical >= 80
}
