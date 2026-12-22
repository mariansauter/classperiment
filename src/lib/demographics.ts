// Optional, voluntary student demographics (UGo! milestone M4).
// Only collected when the instructor enables it at session creation; students
// can always answer "prefer not to say". Per-student values stay inside the
// live in-memory session — everything that leaves it (dashboard, publication)
// carries bucket COUNTS only, filtered by toDashboardDemographics and
// toPublishableDemographics, never a demographic value linked to a result;
// the CSV export carries none at all.

export const AGE_BANDS = ["18-20", "21-25", "26-30", "31+", "na"] as const
export type AgeBand = (typeof AGE_BANDS)[number]

// whether the session's language of instruction is the student's first language
export const LANGUAGE_MATCH_OPTIONS = ["yes", "no", "na"] as const
export type LanguageMatch = (typeof LANGUAGE_MATCH_OPTIONS)[number]

export interface StudentDemographics {
    ageBand?: AgeBand
    languageMatch?: LanguageMatch
}

export interface DemographicsSummary {
    respondedCount: number
    ageBands: Record<string, number>
    languageMatch: Record<string, number>
}

// keep only recognized values; anything unexpected is dropped silently
export function sanitizeDemographics(input: unknown): StudentDemographics | undefined {
    if (!input || typeof input !== "object") return undefined
    const raw = input as Record<string, unknown>
    const result: StudentDemographics = {}

    if (typeof raw.ageBand === "string" && (AGE_BANDS as readonly string[]).includes(raw.ageBand)) {
        result.ageBand = raw.ageBand as AgeBand
    }
    if (typeof raw.languageMatch === "string" && (LANGUAGE_MATCH_OPTIONS as readonly string[]).includes(raw.languageMatch)) {
        result.languageMatch = raw.languageMatch as LanguageMatch
    }

    return result.ageBand || result.languageMatch ? result : undefined
}

export function aggregateDemographics(events: Array<{ demographics?: StudentDemographics }>): DemographicsSummary | null {
    const ageBands: Record<string, number> = {}
    const languageMatch: Record<string, number> = {}
    let respondedCount = 0

    for (const event of events) {
        const d = event.demographics
        if (!d || (!d.ageBand && !d.languageMatch)) continue
        respondedCount++
        if (d.ageBand) ageBands[d.ageBand] = (ageBands[d.ageBand] ?? 0) + 1
        if (d.languageMatch) languageMatch[d.languageMatch] = (languageMatch[d.languageMatch] ?? 0) + 1
    }

    if (respondedCount === 0) return null
    return { respondedCount, ageBands, languageMatch }
}

// "Prefer not to say" is a recorded choice, but not an answer to the question.
const NOT_ANSWERED = "na"

function countOf(counts: Record<string, number>, bucket: string): number {
    const value = counts?.[bucket]
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
}

// Age bands are ordered, so a band chosen by only one or two students is
// folded into its neighbour instead of being published as a small cell:
// "26-30" + "31+" becomes "26+", "18-20" + "21-25" becomes "18-25". Returns
// null when fewer than two bands would remain after folding (a single band
// spanning everyone says nothing) — unless the class really sits in one band.
function foldSparseAgeBands(counts: Record<string, number>, minCell: number): Record<string, number> | null {
    const bands = AGE_BANDS
        .filter((band) => band !== NOT_ANSWERED)
        .map((band) => {
            const [low, high] = band.split("-")
            return { low: parseInt(low, 10), high: high ? parseInt(high, 10) : null, count: countOf(counts, band) }
        })
    const occupiedBefore = bands.filter((band) => band.count > 0).length

    for (;;) {
        const sparseIndex = bands.findIndex((band) => band.count > 0 && band.count < minCell)
        if (sparseIndex === -1 || bands.length === 1) break
        // fold upwards; the oldest band folds downwards
        const lowerIndex = sparseIndex === bands.length - 1 ? sparseIndex - 1 : sparseIndex
        const lower = bands[lowerIndex]
        const upper = bands[lowerIndex + 1]
        bands.splice(lowerIndex, 2, { low: lower.low, high: upper.high, count: lower.count + upper.count })
    }

    const occupied = bands.filter((band) => band.count > 0)
    if (occupied.some((band) => band.count < minCell)) return null
    if (occupied.length < 2 && occupiedBefore > 1) return null

    const folded: Record<string, number> = {}
    for (const band of occupied) {
        folded[band.high === null ? `${band.low}+` : `${band.low}-${band.high}`] = band.count
    }
    return folded
}

// The only form in which demographic counts may be published or shown on a
// public page (privacy policy section 8); the instructor dashboard gets even
// less (toDashboardDemographics). Per question: at least
// `minRespondents` students gave a real answer, and no published cell is
// smaller than `minCell` — sparse age bands are folded together, a yes/no
// question with a sparse side is left out entirely. "Prefer not to say" is
// never published. Applied when a publication is written AND when one is
// read, so rows stored before this rule existed are covered too.
export function toPublishableDemographics(
    summary: DemographicsSummary | null | undefined,
    minRespondents: number,
    minCell: number
): DemographicsSummary | null {
    if (!summary || typeof summary !== "object") return null

    let ageBands: Record<string, number> = {}
    const ageCounts = summary.ageBands ?? {}
    // already-folded keys ("26+", "18-25") from an earlier pass count as
    // answered but cannot be folded again; they pass through unchanged
    const foldedKeys = Object.keys(ageCounts).filter((key) => key !== NOT_ANSWERED && !(AGE_BANDS as readonly string[]).includes(key))
    if (foldedKeys.length > 0) {
        const entries = Object.keys(ageCounts).filter((key) => key !== NOT_ANSWERED && countOf(ageCounts, key) > 0)
        const total = entries.reduce((sum, key) => sum + countOf(ageCounts, key), 0)
        if (total >= minRespondents && entries.every((key) => countOf(ageCounts, key) >= minCell)) {
            for (const key of entries) ageBands[key] = countOf(ageCounts, key)
        }
    } else {
        const total = AGE_BANDS.reduce((sum, band) => band === NOT_ANSWERED ? sum : sum + countOf(ageCounts, band), 0)
        if (total >= minRespondents) ageBands = foldSparseAgeBands(ageCounts, minCell) ?? {}
    }

    const languageMatch: Record<string, number> = {}
    const languageCounts = summary.languageMatch ?? {}
    const yes = countOf(languageCounts, "yes")
    const no = countOf(languageCounts, "no")
    if (yes + no >= minRespondents && (yes === 0 || yes >= minCell) && (no === 0 || no >= minCell)) {
        if (yes > 0) languageMatch.yes = yes
        if (no > 0) languageMatch.no = no
    }

    const ageTotal = Object.values(ageBands).reduce((sum, count) => sum + count, 0)
    const languageTotal = yes + no >= minRespondents && Object.keys(languageMatch).length > 0 ? yes + no : 0
    if (ageTotal === 0 && languageTotal === 0) return null

    return { respondedCount: Math.max(ageTotal, languageTotal), ageBands, languageMatch }
}

// What the instructor dashboard gets (serverStore.getAggregates), and with it
// a publication of the session. The publication rule alone is not enough
// there: the instructor knows who is in the room and sees the counts change
// as students finish. So on top of it:
// - the counts of a question move only in steps of `minRespondents` real
//   answers, taken in the order they arrived: a change on the screen is the
//   answers of that many students together, never the answer of the student
//   who just finished;
// - a question whose counted answers all fall into one cell is left out,
//   because that cell is every student's answer.
// The result passes toPublishableDemographics unchanged.
export function toDashboardDemographics(
    events: Array<{ demographics?: StudentDemographics }>,
    minRespondents: number,
    minCell: number
): DemographicsSummary | null {
    const step = Math.max(1, Math.floor(minRespondents))
    const ageAnswers: string[] = []
    const languageAnswers: string[] = []
    for (const event of events) {
        const answers = event.demographics
        if (answers?.ageBand && answers.ageBand !== NOT_ANSWERED) ageAnswers.push(answers.ageBand)
        if (answers?.languageMatch && answers.languageMatch !== NOT_ANSWERED) languageAnswers.push(answers.languageMatch)
    }
    const countWholeSteps = (answers: string[]) => {
        const counts: Record<string, number> = {}
        for (const answer of answers.slice(0, answers.length - (answers.length % step))) {
            counts[answer] = (counts[answer] ?? 0) + 1
        }
        return counts
    }

    const filtered = toPublishableDemographics(
        { respondedCount: 0, ageBands: countWholeSteps(ageAnswers), languageMatch: countWholeSteps(languageAnswers) },
        minRespondents,
        minCell
    )
    if (!filtered) return null

    const ageBands = Object.keys(filtered.ageBands).length > 1 ? filtered.ageBands : {}
    const languageMatch = Object.keys(filtered.languageMatch).length > 1 ? filtered.languageMatch : {}
    const ageTotal = Object.values(ageBands).reduce((sum, count) => sum + count, 0)
    const languageTotal = Object.values(languageMatch).reduce((sum, count) => sum + count, 0)
    if (ageTotal === 0 && languageTotal === 0) return null

    return { respondedCount: Math.max(ageTotal, languageTotal), ageBands, languageMatch }
}
