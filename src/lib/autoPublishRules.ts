// The automatic, anonymous publication of a class result (v0.34.0, owner
// decisions of 2026-12-11): what holds an entry back and which country it
// names. Pure functions, no server imports: the tests and the dashboard read
// the same numbers.
//
// PRINCIPLE: no rule looks at the result itself. How large an effect is, or
// in which direction it points, never decides whether a class appears;
// otherwise the rankings would show only the classes that deliver the
// expected. The rules look at how the data came about.

// the code an automatic entry carries when the class did not sit, in its
// majority, in the lecturer's country (ISO 3166 user-assigned, never a
// country): shown as "International"
export const INTERNATIONAL_COUNTRY_CODE = "ZZ"

// rule 1: more than this share of the submissions is excluded from the
// class result, and at least this many
export const HOLD_EXCLUDED_SHARE = 0.2
export const HOLD_EXCLUDED_MIN = 3

// rule 2: more than this share of the evaluable results, and at least this
// many, form one tight series from one kind of device
export const HOLD_SERIAL_SHARE = 0.2
export const HOLD_SERIAL_MIN = 5
// a run belongs to a series when it began at most this long after the
// previous result of the series arrived
export const SERIAL_GAP_MS = 2 * 60 * 1000
// the clock of the page and the clock of the server never agree to the
// second: a run that began this little before the previous result arrived
// still counts as begun after it
export const SERIAL_OVERLAP_TOLERANCE_MS = 5 * 1000

export type AutoPublishHoldRule = "exclusions" | "serial"

// What became of a session's automatic entry, for the lecturer's dashboard:
// published: the entry exists; held: a rule held it back; too_few: fewer
// than ten evaluable results; not_listed: a kind of session the rankings
// never list (publishEligibility.ts); unavailable: no database, or it failed
export type AutoPublishOutcome = "published" | "held" | "too_few" | "not_listed" | "unavailable"
const AUTO_PUBLISH_OUTCOMES: readonly AutoPublishOutcome[] = ["published", "held", "too_few", "not_listed", "unavailable"]

export function isAutoPublishOutcome(value: unknown): value is AutoPublishOutcome {
    return typeof value === "string" && (AUTO_PUBLISH_OUTCOMES as readonly string[]).includes(value)
}

export function isAutoPublishHoldRule(value: unknown): value is AutoPublishHoldRule {
    return value === "exclusions" || value === "serial"
}

// Per session, beside its meta (which every device of the class receives):
// the manage token of the automatic entry and what became of it. Only the
// lecturer's dashboard ever gets this.
export interface AutoPublicationState {
    manageToken: string
    // the option of the Create page; the lecturer can switch it off in the
    // dashboard ("Do not publish"), and taking the entry back or publishing
    // it under the institution's name closes it as well
    enabled: boolean
    outcome?: AutoPublishOutcome
    publicationId?: string
}

// held-back entries older than this are dropped from the list (the evening
// report looks back one day)
export const AUTO_PUBLISH_HOLD_KEEP_MS = 3 * 24 * 60 * 60 * 1000

// the held-back entries of a period per rule, for the evening report
export function countAutoPublishHolds(holds: readonly AutoPublishHold[], fromMs: number, toMs: number): Record<AutoPublishHoldRule, number> {
    const counts: Record<AutoPublishHoldRule, number> = { exclusions: 0, serial: 0 }
    for (const hold of holds) {
        const at = new Date(hold.atIso).getTime()
        if (Number.isFinite(at) && at >= fromMs && at < toMs) counts[hold.rule] += 1
    }
    return counts
}

// one held-back entry, for the operator's evening report: when and which
// rule, nothing of the session
export interface AutoPublishHold {
    atIso: string
    rule: AutoPublishHoldRule
}

export interface SerialRunRow {
    // the browser's identification and the window size, as the summary reports them
    userAgent: string
    viewportWidth: number
    viewportHeight: number
    // server time of the device's "started" ping and of its summary's
    // arrival; null when the server did not see it (kept in memory only, so
    // gone after a restart): such a row belongs to no series
    startedAtMs: number | null
    arrivedAtMs: number | null
}

// The longest series among the rows: results of the same kind of device
// (same browser identification, same window size) where every run began
// after the previous result of the series had arrived, and at most two
// minutes after it. That is what one person looks like who runs the task
// again and again in a new private window. A lecture hall of identical
// computers does not form one: there the runs begin before the earlier
// results arrive.
export function longestSerialRun(rows: readonly SerialRunRow[]): number {
    const bySignature = new Map<string, Array<{ startedAtMs: number; arrivedAtMs: number }>>()
    for (const row of rows) {
        if (row.startedAtMs === null || row.arrivedAtMs === null) continue
        if (!Number.isFinite(row.startedAtMs) || !Number.isFinite(row.arrivedAtMs)) continue
        const signature = `${row.userAgent}|${row.viewportWidth}x${row.viewportHeight}`
        const list = bySignature.get(signature)
        if (list) list.push({ startedAtMs: row.startedAtMs, arrivedAtMs: row.arrivedAtMs })
        else bySignature.set(signature, [{ startedAtMs: row.startedAtMs, arrivedAtMs: row.arrivedAtMs }])
    }

    let longest = 0
    for (const list of bySignature.values()) {
        list.sort((a, b) => a.arrivedAtMs - b.arrivedAtMs)
        let current = 1
        longest = Math.max(longest, current)
        for (let index = 1; index < list.length; index++) {
            const sincePrevious = list[index].startedAtMs - list[index - 1].arrivedAtMs
            current = sincePrevious >= -SERIAL_OVERLAP_TOLERANCE_MS && sincePrevious <= SERIAL_GAP_MS ? current + 1 : 1
            longest = Math.max(longest, current)
        }
    }
    return longest
}

// Which rule holds the automatic entry back, or null.
// submissions: every received run (the dashboard's participant count);
// excluded: those the quality rule left out; evaluable: the persons the
// entry would speak for; rows: the evaluable results with their times.
export function autoPublishHold(input: { submissions: number; excluded: number; evaluable: number; rows: readonly SerialRunRow[] }): AutoPublishHoldRule | null {
    if (input.excluded >= HOLD_EXCLUDED_MIN && input.submissions > 0 && input.excluded / input.submissions > HOLD_EXCLUDED_SHARE) {
        return "exclusions"
    }
    const series = longestSerialRun(input.rows)
    if (series >= HOLD_SERIAL_MIN && input.evaluable > 0 && series / input.evaluable > HOLD_SERIAL_SHARE) {
        return "serial"
    }
    return null
}

// The country of an automatic entry: the lecturer's country code (from the
// creating request, usage statistics) when at least half of the joins with
// a known country came from it; else "International". A join whose country
// could not be resolved says nothing either way and is left out of the
// share. Without a known country for the lecturer there is nothing to name.
export function autoPublishCountry(instructorCountry: string | null | undefined, studentCountries: Readonly<Record<string, number>> | null | undefined): string {
    if (typeof instructorCountry !== "string" || !/^[A-Z]{2}$/.test(instructorCountry)) return INTERNATIONAL_COUNTRY_CODE
    const counts = Object.values(studentCountries ?? {}).filter((count) => Number.isFinite(count) && count > 0)
    const resolved = counts.reduce((sum, count) => sum + count, 0)
    if (!(resolved > 0)) return instructorCountry
    const fromThere = studentCountries?.[instructorCountry] ?? 0
    return fromThere * 2 >= resolved ? instructorCountry : INTERNATIONAL_COUNTRY_CODE
}

// "Month only": the time an automatic entry stores is the first instant of
// its month (UTC), so the day never exists in the database.
export function startOfMonthUtc(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
}
