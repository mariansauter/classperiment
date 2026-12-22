// Deck, rule progression and scoring of the card sorting task (taskVersion
// 2.1): a classic Wisconsin/Berg-type card sort after Grant & Berg (1948) and
// Berg (1948). Each card shows 1-4 identical shapes in one colour; it goes on
// one of four key cards. The sorting rule (colour, shape or number) is never
// named: it has to be found from "Correct"/"Wrong" feedback alone, and it
// changes WITHOUT announcement once criterionRun cards in a row were sorted
// correctly (a completed category). Rule order: colour, shape, number, twice.
//
// Pure TypeScript with relative imports only, so the unit tests
// (tests/cardSorting.test.ts) and the server's ingest guard (serverStore.ts)
// can import it without JSX or the @/ alias.
//
// SCORING (v2), main cards only (practice is never scored):
// - categoriesCompleted: categories completed (0-6).
// - trialsAdministered: main cards dealt, timeouts included.
// - totalErrors: wrong sorts. A timeout (no answer within timeoutMs) is NOT
//   an error: it is reported as `timeouts` / `timeoutRate`, but it resets the
//   run of correct sorts like an error does (owner decision 2026-10-03).
// - perseverativeErrors: wrong sorts that match the "perseverated-to
//   principle", after Heaton et al. (1993). The manual itself was not at
//   hand: the rules follow its account in Howlett & Moseley (2024) and in
//   the documentation of a published rebuild, which agree on (a) to (c):
//   (a) category 1 starts without a principle; the first wrong sort that
//       matches a dimension sets it to that dimension and is not
//       perseverative itself;
//   (b) after a completed category the principle is that category's rule;
//   (c) three consecutive wrong sorts to one other dimension make that
//       dimension the principle, in category 1 as well. The second and the
//       third of them are perseverative (the second in retrospect, once the
//       third came), the first is not; from then on a wrong sort to the old
//       principle is a plain error. (taskVersion 2.0 counted none of the
//       three; 2.1 since v0.33.3.)
//   A correct sort, a timeout and a sort to the key card that shares nothing
//   with the card ("other") break a run of three in (c), and none of them is
//   ever perseverative. The two sources differ on whether a correct or an
//   "other" sort may lie between the three; this task takes the stricter
//   reading, three in a row. Texts may say "after Heaton et al. (1993)", not
//   "scored by the manual".
//   Every card of the deck shares at most one attribute with each key card,
//   so every answer matches exactly one dimension or none, and Heaton's
//   "sandwich rule" for ambiguous answers is not needed. For the same reason
//   a perseverative response is always an error here.
// - nonPerseverativeErrors = totalErrors - perseverativeErrors.
// - trialsToFirstCategory: 1-based number of the main card that completed
//   category 1 (Heaton's "trials to complete first category"); null if never.
// - failuresToMaintainSet: wrong sorts right after a run of at least
//   failureToMaintainSetThreshold(criterion) correct sorts in a category not
//   yet completed (Heaton: 5 correct at criterion 10, scaled to the criterion).
// - errorsCategory1..6: wrong sorts within category k, only for COMPLETED
//   categories (null otherwise): a category cut off by the card cap would
//   otherwise count a stuck student's errors and leave the projector plot
//   with a survivorship artefact.
// - timeouts, timeoutRate (percent 0-100), medianRt (correct sorts),
//   suspectCount (sorts faster than SUSPECT_RT_MS) and the two warnings.
// The error counts are null when no card was sorted at all (only timeouts):
// a student who never answered has no error count, not a perfect 0.
// Not included on purpose: % conceptual-level responses, learning to learn
// and % perseverative responses, which are defined on 128-card Heaton runs.

import { CARD_SORTING_CATEGORIES } from "./taskMetadata"
import { differenceOrNull, medianOrNull, roundOrNull, shuffle } from "./taskMath"
import { localeInfo } from "../locale"
import { CARD_SORTING_MATERIAL_SPEC } from "./material/neutralSpecs"
import { resolveMaterial } from "./material/resolve"
import { applyRuntimeReplacements } from "./runtimeCopy/apply"
import type { RuntimeReplacementTable } from "./runtimeCopy/types"
import GERMAN_CARD_SORTING from "./runtimeCopy/de/card_sorting"

export type SortingRule = "color" | "shape" | "count"
export type CardColor = "red" | "green" | "yellow" | "blue"
export type CardShape = "triangle" | "star" | "cross" | "circle"
export type CardCount = 1 | 2 | 3 | 4

export interface SortingCard {
    color: CardColor
    shape: CardShape
    count: CardCount
}

// What a sort matched: the one shared dimension, "identical" (a practice card
// on its twin) or "other" (a key card that shares nothing with the card)
export type ResponseMatch = SortingRule | "identical" | "other"

// Grant & Berg (1948): one red triangle, two green stars, three yellow
// crosses, four blue circles; keys 1-4 from left to right
export const KEY_CARDS: readonly SortingCard[] = [
    { color: "red", shape: "triangle", count: 1 },
    { color: "green", shape: "star", count: 2 },
    { color: "yellow", shape: "cross", count: 3 },
    { color: "blue", shape: "circle", count: 4 }
]

export const SORTING_RULES: readonly SortingRule[] = ["color", "shape", "count"]

// The rule of category k is RULE_SEQUENCE[k - 1]
export const RULE_SEQUENCE: readonly SortingRule[] = ["color", "shape", "count", "color", "shape", "count"]

// Faster sorts cannot follow from looking at the card: key mashing
export const SUSPECT_RT_MS = 150

// Nelson (1976): colour, shape and number each from a DIFFERENT key card,
// 4 * 3 * 2 = 24 cards. Under every rule exactly one pile is right, the three
// rules point to three different piles, and the fourth key card matches
// nothing, so every sort tells which dimension it followed.
function buildUnambiguousDeck(): SortingCard[] {
    const deck: SortingCard[] = []
    KEY_CARDS.forEach((colorKey, colorIndex) => {
        KEY_CARDS.forEach((shapeKey, shapeIndex) => {
            KEY_CARDS.forEach((countKey, countIndex) => {
                if (colorIndex === shapeIndex || colorIndex === countIndex || shapeIndex === countIndex) return
                deck.push({ color: colorKey.color, shape: shapeKey.shape, count: countKey.count })
            })
        })
    })
    return deck
}

export const UNAMBIGUOUS_DECK: readonly SortingCard[] = buildUnambiguousDeck()

export function sameCard(a: SortingCard, b: SortingCard): boolean {
    return a.color === b.color && a.shape === b.shape && a.count === b.count
}

// Pile that is right for the card under the rule (-1 cannot happen for deck
// or key cards: every attribute value belongs to exactly one key card)
export function correctPileFor(card: SortingCard, rule: SortingRule): number {
    return KEY_CARDS.findIndex((key) => key[rule] === card[rule])
}

export function classifyResponse(card: SortingCard, pile: number): ResponseMatch {
    const key = KEY_CARDS[pile]
    if (!key) return "other"
    const matches = SORTING_RULES.filter((rule) => key[rule] === card[rule])
    if (matches.length === SORTING_RULES.length) return "identical"
    // deck cards share at most one attribute with a key card
    return matches[0] ?? "other"
}

function wholeCount(value: number) {
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
}

// Shuffled passes of `cards`, re-shuffled for every pass, never the same card
// twice in a row across a pass boundary
function dealPasses(cards: readonly SortingCard[], total: number, random: () => number): SortingCard[] {
    const dealt: SortingCard[] = []
    while (dealt.length < total) {
        const pass = shuffle(cards, random)
        if (dealt.length > 0 && pass.length > 1 && sameCard(pass[0], dealt[dealt.length - 1])) {
            ;[pass[0], pass[1]] = [pass[1], pass[0]]
        }
        dealt.push(...pass)
    }
    return dealt.slice(0, total)
}

// Main cards: the 24 unambiguous cards dealt without replacement in passes,
// so within each pass every pile is right for 6 cards under every rule
export function buildMainDeck(maxCards: number, random: () => number = Math.random): SortingCard[] {
    return dealPasses(UNAMBIGUOUS_DECK, wholeCount(maxCards), random)
}

// Practice cards are copies of the key cards: a card matches its twin on all
// three dimensions, so practice teaches the mechanics and the feedback but
// gives away no sorting rule
export function buildPracticeDeck(count: number, random: () => number = Math.random): SortingCard[] {
    return dealPasses(KEY_CARDS, wholeCount(count), random)
}

export function failureToMaintainSetThreshold(criterion: number): number {
    return Math.max(3, Math.ceil(criterion / 2))
}

// --- Rule progression (runner) -------------------------------------------

export interface SortingState {
    // category being worked on, 1-based (7 once all six are done)
    category: number
    // correct sorts in a row within this category
    run: number
    categoriesCompleted: number
}

export const INITIAL_SORTING_STATE: SortingState = { category: 1, run: 0, categoriesCompleted: 0 }

export interface SortOutcome {
    rule: SortingRule
    correctPile: number
    responseMatch: ResponseMatch | null
    correct: boolean
    runBefore: number
    completedCategory: boolean
    next: SortingState
}

// One main card. responsePile null = timeout: no sort, so it is never
// correct and never an error, but it resets the run. The card that completes
// a category gets ordinary "Correct" feedback; the next card is simply scored
// under the next rule.
export function scoreSort(state: SortingState, card: SortingCard, responsePile: number | null, criterion: number): SortOutcome {
    const rule = RULE_SEQUENCE[Math.min(Math.max(state.category, 1), RULE_SEQUENCE.length) - 1]
    const correctPile = correctPileFor(card, rule)
    const responseMatch = responsePile === null ? null : classifyResponse(card, responsePile)
    const correct = responsePile !== null && responsePile === correctPile
    const runAfter = correct ? state.run + 1 : 0
    const completedCategory = runAfter >= Math.max(1, criterion)

    return {
        rule,
        correctPile,
        responseMatch,
        correct,
        runBefore: state.run,
        completedCategory,
        next: completedCategory
            ? { category: state.category + 1, run: 0, categoriesCompleted: state.categoriesCompleted + 1 }
            : { ...state, run: runAfter }
    }
}

// After 6 categories or maxCards main cards, whichever comes first
export function isRunFinished(state: SortingState, mainCardsDealt: number, maxCards: number): boolean {
    return state.categoriesCompleted >= CARD_SORTING_CATEGORIES || mainCardsDealt >= maxCards
}

// An auto-repeated Enter/Space keydown on a focused key card. Browsers fire
// a click for every repeated Enter, so a held key would sort card after card
// onto the same pile once the feedback is over; the runner prevents the
// default of these keydowns, which suppresses that click. A fresh press
// (repeat false) still sorts, and keys 1-4 have their own repeat guard.
export function isHeldActivationKey(event: { key: string; repeat: boolean }): boolean {
    return event.repeat && (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
}

// --- Trials ----------------------------------------------------------------

// v2 trial (taskVersion 2.0 and later)
export interface CardSortingTrial {
    // 0-based over practice and main cards
    trialIndex: number
    isPractice: boolean
    card: SortingCard
    // "identity" in practice: the card's twin is the right pile
    rule: SortingRule | "identity"
    // category being worked on (1-6); 0 in practice
    category: number
    // config.criterionRun, so the summary needs no config
    criterion: number
    // correct sorts in a row in this category before this card
    runBefore: number
    correctPile: number
    // null = timeout
    responsePile: number | null
    responseMatch: ResponseMatch | null
    correct: boolean
    // this sort completed the category
    completedCategory: boolean
    // time the card was visible until the answer (time in the background is
    // left out); timeoutMs on a timeout
    rtMs: number
    timeout: boolean
    timestampIso: string
}

export interface SortInput {
    trialIndex: number
    card: SortingCard
    responsePile: number | null
    rtMs: number
    timestampIso: string
}

export function buildPracticeTrial(input: SortInput, criterion: number): CardSortingTrial {
    const correctPile = KEY_CARDS.findIndex((key) => sameCard(key, input.card))
    const timeout = input.responsePile === null

    return {
        trialIndex: input.trialIndex,
        isPractice: true,
        card: input.card,
        rule: "identity",
        category: 0,
        criterion,
        runBefore: 0,
        correctPile,
        responsePile: input.responsePile,
        responseMatch: input.responsePile === null ? null : classifyResponse(input.card, input.responsePile),
        correct: !timeout && input.responsePile === correctPile,
        completedCategory: false,
        rtMs: input.rtMs,
        timeout,
        timestampIso: input.timestampIso
    }
}

export function buildMainTrial(state: SortingState, input: SortInput, criterion: number): { trial: CardSortingTrial; next: SortingState } {
    const outcome = scoreSort(state, input.card, input.responsePile, criterion)

    return {
        trial: {
            trialIndex: input.trialIndex,
            isPractice: false,
            card: input.card,
            rule: outcome.rule,
            category: state.category,
            criterion,
            runBefore: outcome.runBefore,
            correctPile: outcome.correctPile,
            responsePile: input.responsePile,
            responseMatch: outcome.responseMatch,
            correct: outcome.correct,
            completedCategory: outcome.completedCategory,
            rtMs: input.rtMs,
            timeout: input.responsePile === null,
            timestampIso: input.timestampIso
        },
        next: outcome.next
    }
}

// v1 trial (taskVersion 1.0: text cards, fixed blocks of ruleRunLength
// trials). Still in the localStorage of students who ran the task before the
// rebuild: the result page recomputes the summary from these trials.
export interface LegacyCardSortingTrial {
    trialIndex: number
    isPractice: boolean
    rule: SortingRule
    ruleSegment: number
    previousRule: SortingRule | null
    card: { color: string; shape: string; count: number }
    correctPile: number
    responsePile: number | null
    correct: boolean
    perseverativeError: boolean
    rtMs: number
    timeout: boolean
    timestampIso: string
}

export type CardSortingAnyTrial = CardSortingTrial | LegacyCardSortingTrial

// --- Summary -----------------------------------------------------------------

export interface CardSortingSummary {
    categoriesCompleted: number
    // headline (distribution, hero, ranking)
    totalErrors: number | null
    perseverativeErrors: number | null
    nonPerseverativeErrors: number | null
    // the v2 marker: v1 summaries never have it (see isCardSortingV2Summary)
    trialsAdministered: number
    trialsToFirstCategory: number | null
    failuresToMaintainSet: number | null
    errorsCategory1: number | null
    errorsCategory2: number | null
    errorsCategory3: number | null
    errorsCategory4: number | null
    errorsCategory5: number | null
    errorsCategory6: number | null
    timeouts: number
    // 0-100, main cards
    timeoutRate: number
    medianRt: number | null
    suspectCount: number
    timeoutWarning: boolean
    suspectWarning: boolean
}

// v1 summary, unchanged shape
export interface LegacyCardSortingSummary {
    categoriesCompleted: number
    totalErrors: number
    perseverativeErrors: number
    medianRt: number | null
    setShiftCost: number | null
    timeoutWarning: boolean
    suspectWarning: boolean
}

export type CardSortingAnySummary = CardSortingSummary | LegacyCardSortingSummary

// v2 summaries carry trialsAdministered; v1 summaries (and the empty summary
// an old JS bundle sends for a v2 config) never do
export function isCardSortingV2Summary(summary: unknown): summary is CardSortingSummary {
    return typeof summary === "object" && summary !== null &&
        typeof (summary as Record<string, unknown>).trialsAdministered === "number"
}

// Ingest shape guard (serverStore.ingestSummary via summaryShapeGuards.ts),
// checked after the version label matched the session. A session of version
// 1.0 takes any shape (summaries of the current app, labelled 2.1, never
// reach it: the version check refuses them). Any later version takes v2
// summaries only: a page of v0.12.3 or earlier, opened before the deploy,
// runs the v1 runner on the v2 config, labels its summary with the session's
// version, deals no main card and sends { perseverativeErrors: 0,
// totalErrors: 0, ... }, which would be the best value in the histogram, the
// hero and the ranking.
export function isCardSortingSummaryAccepted(taskVersion: string, summary: unknown): boolean {
    if (taskVersion === "1.0") return true
    return isCardSortingV2Summary(summary)
}

function isLegacyTrialList(trials: ReadonlyArray<CardSortingAnyTrial>): trials is ReadonlyArray<LegacyCardSortingTrial> {
    return trials.length > 0 &&
        !trials.some((trial) => typeof (trial as Partial<CardSortingTrial>).category === "number") &&
        trials.some((trial) => typeof (trial as Partial<LegacyCardSortingTrial>).ruleSegment === "number")
}

// The v1 scoring, unchanged (card_sorting.tsx at v0.12.3). A student who
// finished before the rebuild still sees their own old result on the result
// page. The server keeps the summary it accepted then; a re-send is refused
// (version check in a 1.0 session, the shape guard in a later session).
export function computeLegacyCardSortingSummary(trials: ReadonlyArray<LegacyCardSortingTrial>): LegacyCardSortingSummary {
    const mainTrials = trials.filter((trial) => trial.isPractice !== true)
    const blockMap = new Map<number, LegacyCardSortingTrial[]>()

    mainTrials.forEach((trial) => {
        const block = blockMap.get(trial.ruleSegment) ?? []
        block.push(trial)
        blockMap.set(trial.ruleSegment, block)
    })

    const blocks = Array.from(blockMap.values())

    const categoriesCompleted = blocks.filter((block) => block.length > 0 && block.filter((trial) => trial.correct).length >= Math.max(4, Math.ceil(block.length * 0.67))).length
    const shiftTrials = mainTrials.filter((trial) => trial.previousRule !== null)

    return {
        categoriesCompleted,
        totalErrors: mainTrials.filter((trial) => !trial.correct).length,
        perseverativeErrors: mainTrials.filter((trial) => trial.perseverativeError).length,
        // no correct trial: no median RT (null), not 0 ms
        medianRt: roundOrNull(medianOrNull(mainTrials.filter((trial) => trial.correct).map((trial) => trial.rtMs))),
        // needs trials both before and after a rule change, otherwise no cost
        setShiftCost: roundOrNull(differenceOrNull(
            medianOrNull(shiftTrials.map((trial) => trial.rtMs)),
            medianOrNull(mainTrials.filter((trial) => trial.previousRule === null).map((trial) => trial.rtMs))
        )),
        timeoutWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.timeout).length / mainTrials.length) > 0.1,
        suspectWarning: mainTrials.length > 0 && (mainTrials.filter((trial) => trial.responsePile !== null && trial.rtMs < 150).length / mainTrials.length) > 0.1
    }
}

// Perseverative flags for the main cards in order, per rules (a) to (c) in
// the header. Recomputed from the answers on every summary, so a corrected
// definition also applies to runs stored before the correction.
export function markPerseverativeErrors(main: ReadonlyArray<CardSortingTrial>): boolean[] {
    let principle: SortingRule | null = null
    let candidate: SortingRule | null = null
    let candidateErrors = 0
    const flags = main.map(() => false)

    main.forEach((trial, index) => {
        const match = trial.responseMatch

        if (trial.timeout || trial.correct || match === null || match === "other" || match === "identical") {
            candidate = null
            candidateErrors = 0
        } else if (principle === null) {
            // (a) the first wrong sort to a dimension sets the principle; it
            // is not perseverative itself
            principle = match
            candidate = null
            candidateErrors = 0
        } else if (match === principle) {
            flags[index] = true
            candidate = null
            candidateErrors = 0
        } else {
            // (c) three wrong sorts in a row to one other dimension make it
            // the principle: the second and the third are perseverative, the
            // first is not. Every other answer resets the run, so the three
            // are the cards index - 2, index - 1 and index.
            candidateErrors = candidate === match ? candidateErrors + 1 : 1
            candidate = match
            if (candidateErrors >= 3) {
                flags[index - 1] = true
                flags[index] = true
                principle = match
                candidate = null
                candidateErrors = 0
            }
        }

        // (b) after a completed category its rule is the principle
        if (trial.completedCategory && trial.rule !== "identity") {
            principle = trial.rule
            candidate = null
            candidateErrors = 0
        }
    })

    return flags
}

const CATEGORY_NUMBERS = [1, 2, 3, 4, 5, 6] as const

export function computeCardSortingSummary(trials: ReadonlyArray<CardSortingAnyTrial>): CardSortingAnySummary {
    if (isLegacyTrialList(trials)) return computeLegacyCardSortingSummary(trials)

    // practice is never scored; untagged trials count
    const main = (trials as ReadonlyArray<CardSortingTrial>).filter((trial) => trial.isPractice !== true)
    const sorts = main.filter((trial) => !trial.timeout)
    const hasSorts = sorts.length > 0
    const wrongSorts = sorts.filter((trial) => !trial.correct)
    const perseverativeFlags = markPerseverativeErrors(main)
    const perseverativeErrors = perseverativeFlags.filter(Boolean).length
    const completedCategories = new Set(main.filter((trial) => trial.completedCategory).map((trial) => trial.category))
    const firstCompletion = main.findIndex((trial) => trial.completedCategory)
    const criterion = Number.isFinite(main[0]?.criterion) ? main[0].criterion : 6
    const fmsThreshold = failureToMaintainSetThreshold(criterion)
    const timeouts = main.length - sorts.length
    const suspectCount = sorts.filter((trial) => trial.rtMs < SUSPECT_RT_MS).length

    const errorsInCategory = (category: number) => completedCategories.has(category)
        ? wrongSorts.filter((trial) => trial.category === category).length
        : null
    const [errors1, errors2, errors3, errors4, errors5, errors6] = CATEGORY_NUMBERS.map(errorsInCategory)

    return {
        categoriesCompleted: Math.min(CARD_SORTING_CATEGORIES, completedCategories.size),
        totalErrors: hasSorts ? wrongSorts.length : null,
        perseverativeErrors: hasSorts ? perseverativeErrors : null,
        nonPerseverativeErrors: hasSorts ? wrongSorts.length - perseverativeErrors : null,
        trialsAdministered: main.length,
        trialsToFirstCategory: firstCompletion >= 0 ? firstCompletion + 1 : null,
        failuresToMaintainSet: hasSorts ? wrongSorts.filter((trial) => trial.runBefore >= fmsThreshold).length : null,
        errorsCategory1: errors1,
        errorsCategory2: errors2,
        errorsCategory3: errors3,
        errorsCategory4: errors4,
        errorsCategory5: errors5,
        errorsCategory6: errors6,
        timeouts,
        timeoutRate: main.length ? Math.round((timeouts / main.length) * 100) : 0,
        medianRt: roundOrNull(medianOrNull(sorts.filter((trial) => trial.correct).map((trial) => trial.rtMs))),
        suspectCount,
        timeoutWarning: main.length > 0 && timeouts / main.length > 0.1,
        suspectWarning: main.length > 0 && suspectCount / main.length > 0.1
    }
}

// --- Card descriptions (screen readers, preview) ---------------------------
// English sentences; their German comes from the substring pairs of the
// runner in runtimeCopy/de/card_sorting.ts (one pair per description, since
// German needs gender and plural: "ein rotes Dreieck", "ein grüner Stern",
// "drei gelbe Kreuze", and one per frame), applied here so the German page
// renders German from the start. A further language gets the English
// sentences and the DOM rewrite applies its own pairs (v0.23; until v0.22
// a German grammar table in this file, English for every other language).
// No shared runtime-copy substring occurs in these strings.

const COUNT_WORDS_EN = ["one", "two", "three", "four"] as const
const SHAPE_WORDS_EN: Record<CardShape, readonly [string, string]> = {
    triangle: ["triangle", "triangles"],
    star: ["star", "stars"],
    cross: ["cross", "crosses"],
    circle: ["circle", "circles"]
}

// the German pairs, longest first (as the DOM rewrite applies them)
const GERMAN_DESCRIPTIONS: RuntimeReplacementTable = {
    exact: {},
    substringEntries: Object.entries(GERMAN_CARD_SORTING.runner?.substring ?? {}).sort(([left], [right]) => right.length - left.length)
}

// the descriptions' language: the registry code of the tag (de, de-AT, "DE"
// -> German), English for every other language
function isGerman(locale: string) {
    return resolveMaterial(CARD_SORTING_MATERIAL_SPEC, localeInfo(locale).code).materialLanguage === "de"
}

function inLanguage(english: string, locale: string): string {
    return isGerman(locale) ? applyRuntimeReplacements(english, GERMAN_DESCRIPTIONS) : english
}

function englishDescription(card: SortingCard): string {
    const [singular, plural] = SHAPE_WORDS_EN[card.shape]
    return `${COUNT_WORDS_EN[card.count - 1]} ${card.color} ${card.count === 1 ? singular : plural}`
}

// "three blue triangles" / "drei blaue Dreiecke"
export function describeSortingCard(card: SortingCard, locale: string): string {
    return inLanguage(englishDescription(card), locale)
}

// position: 1-4
export function describeKeyCard(position: number, card: SortingCard, locale: string): string {
    return inLanguage(`Key card ${position}: ${englishDescription(card)}`, locale)
}

export function describeCardToSort(card: SortingCard, locale: string): string {
    return inLanguage(`Card to sort: ${englishDescription(card)}`, locale)
}

export function describeExample(card: SortingCard, locale: string): string {
    const keys = KEY_CARDS.map((key) => englishDescription(key)).join(", ")
    return inLanguage(`Example: key cards ${keys}; card to sort: ${englishDescription(card)}`, locale)
}
