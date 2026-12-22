import type { DirectionOutcome } from "../experimentalStatus"
import { buildPresenterMetric, metricSpread, type GroupComparisonData, type InstructorPresenterData, type PresenterMetric } from "./instructorPresenter"

// The central result of a session's class as a number, and for an
// experimental task ("in Erprobung") whether it lies in the direction the
// task expects. The server reads both right before it writes the session's
// anonymous usage row (usageStats.ts): the number for every task from five
// persons (STORED_RESULT_MIN_PERSONS; ten for a session created before
// v0.34.0), the outcome word only for experimental sessions from ten
// persons, so the nightly digest can say how often a task's result went the
// expected way (experimentalStatus.ts, dailyDigest.ts).
//
// Every rule reads a number the dashboard or the projector already shows:
// the headline's class mean with its 95 % interval, a card, a paired
// measure, or the difference between the versions of a between-subjects
// session. The rules were confirmed row by row by the owner on 2026-11-25.
// A task without a rule has no direction; its number is the headline.
//
// The judgement (judgeEstimate): "expected" when the value lies on the
// expected side of its reference; a value of exactly the reference is not
// expected. "opposite" only when the whole 95 % interval lies on the other
// side. Everything else is "unclear". A value without an interval (a
// difference of medians, a single person) can therefore never be "opposite".
// null: the session has no value to judge (nobody evaluable, a version
// without answers).

export type ExpectedSide = "above" | "below"

export interface DirectionEstimate {
    value: number
    // the 95 % interval, null where the app shows none
    low: number | null
    high: number | null
}

// one number of the class result: what it is (id), and the persons behind it
export interface ClassResultPart extends DirectionEstimate {
    id: string
    n: number
}

export interface DirectionInput {
    config: unknown
    // the runs that count for the class result (not quality-excluded, not after a closing reveal)
    summaries: Array<Record<string, unknown>>
    // built on demand: most rules need only one of them
    presenter: () => InstructorPresenterData
    groups: () => GroupComparisonData | null
}

export type DirectionRule =
    // the headline's class mean (the projector's large number)
    | { kind: "hero"; expected: ExpectedSide; reference?: number }
    // a card of the dashboard
    | { kind: "card"; cardId: string; expected: ExpectedSide }
    // one of the task's paired measures
    | { kind: "pairedMeasure"; measureId: string; expected: ExpectedSide }
    // the difference between the two versions of a between-subjects session
    | { kind: "groupOutcome"; outcomeId: string; expected: ExpectedSide }
    // one difference per item: the items with a positive difference are counted
    | { kind: "groupSigns"; atLeast: number }
    | { kind: "subgroupSigns"; atLeast: number }
    // the class mean of a personal value the app shows only per condition
    | { kind: "personal"; id: string; expected: ExpectedSide; getValue: (summary: Record<string, unknown>) => number | null }

export function judgeEstimate(estimate: DirectionEstimate | null, expected: ExpectedSide, reference = 0): DirectionOutcome | null {
    if (!estimate || !Number.isFinite(estimate.value)) return null
    const sign = expected === "above" ? 1 : -1
    const distance = (estimate.value - reference) * sign
    if (distance > 0) return "expected"
    // the interval's bound towards the expected side
    const bound = expected === "above" ? estimate.high : estimate.low
    if (bound !== null && Number.isFinite(bound) && (bound - reference) * sign < 0) return "opposite"
    return "unclear"
}

// Several differences that must not be pooled into one number (different
// units, the specification of the task): expected when at least `atLeast` of
// them are above 0, opposite when at least `atLeast` are below 0.
export function judgeSigns(estimates: Array<number | null>, atLeast: number): DirectionOutcome | null {
    const values = estimates.filter((value): value is number => value !== null && Number.isFinite(value))
    if (values.length === 0) return null
    if (values.filter((value) => value > 0).length >= atLeast) return "expected"
    if (values.filter((value) => value < 0).length >= atLeast) return "opposite"
    return "unclear"
}

// a class mean with its interval; one person's value has no interval
function partOfMetric(id: string, metric: PresenterMetric | null | undefined): ClassResultPart | null {
    if (!metric || !Number.isFinite(metric.mean)) return null
    const interval = metric.count >= 2 && Number.isFinite(metric.ciLow) && Number.isFinite(metric.ciHigh)
    return { id, value: metric.mean, low: interval ? metric.ciLow : null, high: interval ? metric.ciHigh : null, n: metric.count }
}

// a difference of two groups; n = the persons of both groups with a value
function partOfDifference(id: string, difference: { estimate: number | null; ciLow: number | null; ciHigh: number | null } | undefined, n: number): ClassResultPart | null {
    if (!difference || difference.estimate === null || !Number.isFinite(difference.estimate)) return null
    return { id, value: difference.estimate, low: difference.ciLow, high: difference.ciHigh, n }
}

const finite = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null)
const personalPart = (id: string, summaries: Array<Record<string, unknown>>, getValue: (summary: Record<string, unknown>) => number | null) =>
    partOfMetric(id, buildPresenterMetric(summaries.map(getValue).filter((value): value is number => value !== null && Number.isFinite(value))))

const heroPart = (input: DirectionInput) => partOfMetric("hero", input.presenter()?.hero.metric)

const groupPart = (outcome: GroupComparisonData["outcomes"][number]) =>
    partOfDifference(`group:${outcome.id}`, outcome.difference, outcome.groups.reduce((sum, group) => sum + group.evaluable, 0))

const above: DirectionRule = { kind: "hero", expected: "above" }
const below: DirectionRule = { kind: "hero", expected: "below" }

export const directionRules: Record<string, DirectionRule> = {
    // --- the headline is the effect, expected above 0 ---
    risky_lotteries: above,
    mere_exposure: above,
    truth_effect: above,
    evaluative_conditioning: above,
    iat_flowers_insects: above,
    affect_misattribution: above,
    affective_priming: above,
    emotional_attentional_blink: above,
    emotional_stroop: above,
    approach_avoidance_zoom: above,
    valence_contingency: above,
    classical_expectancy: above,
    habituation_sensitisation: above,
    contingency_learning: above,
    discrimination_generalization: above,
    four_deck_learning: above,
    operant_fixed_schedules: above,
    weather_prediction: above,
    paired_associate_interference: above,
    retrieval_induced_forgetting: above,
    schema_scene_memory: above,
    drm_false_recognition: above,
    sperling_partial_report: above,
    font_size_jol: above,
    semantic_priming: above,
    color_report: above,
    change_blindness: above,
    visual_masking: above,
    oddball: above,
    prior_entry: above,
    psychological_refractory_period: above,
    response_priming: above,

    // --- the headline is the effect, expected below 0 ---
    // (mouselab_search: the rankings sort "higher is better"; the expected
    // sign is still negative, so no rule here may read betterDirection)
    mouselab_search: below,
    line_bisection: below,
    snarc: below,
    // more runs per field with targets by colour than with targets by colour and shape
    visual_foraging: above,

    // --- the headline against a reference other than 0 ---
    // untrained inner pairs above the 50 % of guessing
    transitive_inference: { kind: "hero", expected: "above", reference: 50 },

    // --- a number beside the headline ---
    // drinks rule minus letter rule, the same persons
    wason_selection: { kind: "card", cardId: "contentDifference", expected: "above" },
    // negative minus unrelated neutral words
    emotional_word_memory: { kind: "pairedMeasure", measureId: "negMixed", expected: "above" },
    // accuracy at 32 % minus at 1 % contrast, the same persons
    gabor_contrast: {
        kind: "personal",
        id: "acc32MinusAcc1",
        expected: "above",
        getValue: (summary) => {
            const high = finite(summary.acc32)
            const low = finite(summary.acc1)
            return summary.evaluable === true && high !== null && low !== null ? high - low : null
        }
    },
    // the classic pattern A and D more frequent than the reverse B and C,
    // among the persons with two strict choices: +100, -100 or 0 per person,
    // so the class mean is the difference of the two shares in points
    allais_choices: {
        kind: "personal",
        id: "patternADMinusBC",
        expected: "above",
        getValue: (summary) => (summary.strict === true && typeof summary.pattern === "string" ? (summary.pattern === "AD" ? 100 : summary.pattern === "BC" ? -100 : 0) : null)
    },

    // --- the difference between the versions of a between-subjects session ---
    framing: { kind: "groupOutcome", outcomeId: "risky", expected: "above" },
    endowment_hypothetical: { kind: "groupOutcome", outcomeId: "price", expected: "above" },
    ease_of_retrieval: { kind: "groupOutcome", outcomeId: "self", expected: "above" },
    counting_bounces: { kind: "groupOutcome", outcomeId: "noticed", expected: "above" },
    // high anchor minus low anchor, per question: at least 3 of the 4 above 0
    anchoring: { kind: "groupSigns", atLeast: 3 },
    // chose A minus chose B, per question with both groups: at least 3 above 0
    false_consensus: { kind: "subgroupSigns", atLeast: 3 }
}

// Experimental tasks without an expected direction (owner decisions of
// 2026-11-25): they count by their sessions only. digit_span: the
// two-sequence protocol is a performance level without a contrast.
export const NO_DIRECTION_TASKS: readonly string[] = [
    "delay_discounting",
    "cancellation_task",
    "emotional_dot_probe",
    "emotional_face_search",
    "representativeness",
    "repeated_pair_choices",
    "digit_span"
]

export function hasDirectionRule(taskName: string): boolean {
    return Object.prototype.hasOwnProperty.call(directionRules, taskName)
}

// the numbers a rule reads; null for a number that cannot be read
function measureRule(rule: DirectionRule, input: DirectionInput): Array<ClassResultPart | null> {
    switch (rule.kind) {
        case "hero":
            return [heroPart(input)]
        case "card":
            return [partOfMetric(`card:${rule.cardId}`, input.presenter()?.cards.find((card) => card.id === rule.cardId)?.metric)]
        case "pairedMeasure":
            return [partOfMetric(`measure:${rule.measureId}`, input.presenter()?.pairedMeasures?.measures.find((measure) => measure.id === rule.measureId)?.metric)]
        case "groupOutcome":
            return (input.groups()?.outcomes ?? []).filter((outcome) => outcome.id === rule.outcomeId).map(groupPart)
        case "groupSigns":
            return (input.groups()?.outcomes ?? []).map(groupPart)
        case "subgroupSigns":
            return (input.presenter()?.subgroupSets ?? []).map((set) => {
                const persons = (levelId: string | undefined) => set.levels.find((level) => level.id === levelId)?.metric?.count ?? 0
                return partOfDifference(`set:${set.id}`, set.difference, persons(set.difference?.minuend) + persons(set.difference?.subtrahend))
            })
        case "personal":
            return [personalPart(rule.id, input.summaries, rule.getValue)]
    }
}

function judgeRule(rule: DirectionRule, parts: Array<ClassResultPart | null>): DirectionOutcome | null {
    switch (rule.kind) {
        case "hero":
            return judgeEstimate(parts[0] ?? null, rule.expected, rule.reference ?? 0)
        case "card":
        case "pairedMeasure":
        case "groupOutcome":
        case "personal":
            return judgeEstimate(parts[0] ?? null, rule.expected)
        case "groupSigns":
        case "subgroupSigns":
            return judgeSigns(parts.map((part) => part?.value ?? null), rule.atLeast)
    }
}

export interface ClassOutcome {
    // null without a rule for the task or without a value to judge
    direction: DirectionOutcome | null
    // the numbers behind it; for a task without a rule the headline
    parts: ClassResultPart[]
}

// The central result of a session's class: for a task with a rule the
// numbers the rule reads and their judgement, else the headline's class mean
export function classOutcome(taskName: string, input: DirectionInput): ClassOutcome {
    if (!hasDirectionRule(taskName)) {
        const hero = heroPart(input)
        return { direction: null, parts: hero ? [hero] : [] }
    }
    const rule = directionRules[taskName]
    const parts = measureRule(rule, input)
    return { direction: judgeRule(rule, parts), parts: parts.filter((part): part is ClassResultPart => part !== null) }
}

export function classDirection(taskName: string, input: DirectionInput): DirectionOutcome | null {
    return hasDirectionRule(taskName) ? classOutcome(taskName, input).direction : null
}

// --- what the usage row keeps of the numbers ---------------------------------

// A number is kept only when at least this many persons are behind it: the
// class value of one or two persons would be a person's value. v0.34.0
// (owner decision of 2026-12-11, the research clause of the privacy policy,
// section 3): five, the floor every published mean has had since the privacy
// audit; before it was ten (owner decision of 2026-11-25). The privacy
// policy names the number; a test holds the two together.
export const STORED_RESULT_MIN_PERSONS = 5
// a session created before v0.34.0 (its usage record lacks the mark
// classValues) keeps the floor it was created under, and no values per
// condition: the clause applies to sessions created from the change onwards
export const LEGACY_STORED_RESULT_MIN_PERSONS = 10
// the outcome word of an experimental session is kept from this many
// received runs (the floor of a session that counts, experimentalStatus.ts)
export const DIRECTION_MIN_PERSONS = 10

// v0.34.0: mean, spread and number of persons of one condition of the
// class figure (the series of the presenter's plot), or of one version of a
// between-subjects session for one of its outcomes
export interface StoredConditionValue {
    id: string
    mean: number
    // the standard deviation of the persons' values; null where the app has
    // none (a median, a single-person series, a metric without it)
    sd: number | null
    // the 95 % interval the dashboard shows
    low: number | null
    high: number | null
    n: number
}

// the row is read by people: named fields, values at four decimals
export interface StoredClassResult {
    parts: ClassResultPart[]
    // v0.34.0, sessions created from then on
    conditions?: StoredConditionValue[]
    // v0.34.0: the validated task settings of the session, as a publication stores them
    settings?: Record<string, unknown> | null
}

const atFourDecimals = (value: number | null) => (value === null || !Number.isFinite(value) ? null : Math.round(value * 10000) / 10000)

// What a session's usage row may hold of its class's conditions: every
// series of the class figure and every version of a between-subjects
// comparison, read from the numbers the dashboard shows. The floor is
// applied by storedClassResult.
export function conditionValues(presenter: InstructorPresenterData, groups: GroupComparisonData | null): StoredConditionValue[] {
    const values: StoredConditionValue[] = []
    const add = (id: string, metric: PresenterMetric | null | undefined) => {
        if (!metric || !Number.isFinite(metric.mean) || !(metric.count > 0)) return
        // a point interval is no interval (a median, one person)
        const hasInterval = metric.ciLow !== metric.ciHigh || metric.count === 1
        values.push({ id, mean: metric.mean, sd: metricSpread(metric), low: hasInterval ? metric.ciLow : null, high: hasInterval ? metric.ciHigh : null, n: metric.count })
    }
    for (const series of presenter?.plot?.series ?? []) add(`plot:${series.id}`, series.metric)
    for (const outcome of groups?.outcomes ?? []) {
        for (const group of outcome.groups) add(`group:${outcome.id}:${group.id}`, group.metric)
    }
    return values
}

// extra: the conditions and the settings of a session created under the
// research clause; minPersons: the floor of an earlier session
export function storedClassResult(parts: readonly ClassResultPart[], extra?: { conditions?: readonly StoredConditionValue[]; settings?: Record<string, unknown> | null; minPersons?: number }): StoredClassResult | null {
    const floor = extra?.minPersons ?? STORED_RESULT_MIN_PERSONS
    const kept = parts
        .filter((part) => part.n >= floor && Number.isFinite(part.value))
        .map((part) => ({ id: part.id, value: atFourDecimals(part.value) as number, low: atFourDecimals(part.low), high: atFourDecimals(part.high), n: part.n }))
    const conditions = (extra?.conditions ?? [])
        .filter((condition) => condition.n >= floor && Number.isFinite(condition.mean))
        .map((condition) => ({ id: condition.id, mean: atFourDecimals(condition.mean) as number, sd: atFourDecimals(condition.sd), low: atFourDecimals(condition.low), high: atFourDecimals(condition.high), n: condition.n }))
    if (kept.length === 0 && conditions.length === 0) return null
    if (!extra || (extra.conditions === undefined && extra.settings === undefined)) return { parts: kept }
    return { parts: kept, conditions, settings: extra.settings ?? null }
}
