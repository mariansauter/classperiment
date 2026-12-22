import assert from "node:assert/strict"
import test from "node:test"
import { aggregateDemographics, toDashboardDemographics, toPublishableDemographics, type StudentDemographics } from "../src/lib/demographics"

const MIN_RESPONDENTS = 10
const MIN_CELL = 3

function publishable(ageBands: Record<string, number>, languageMatch: Record<string, number>) {
    const respondedCount = Math.max(
        Object.values(ageBands).reduce((sum, count) => sum + count, 0),
        Object.values(languageMatch).reduce((sum, count) => sum + count, 0)
    )
    return toPublishableDemographics({ respondedCount, ageBands, languageMatch }, MIN_RESPONDENTS, MIN_CELL)
}

test("'prefer not to say' does not count towards the respondent minimum", () => {
    // the audit case: nine students decline, one answers — the live summary
    // reports ten "responses", but nothing of it may be published
    const events: Array<{ demographics?: StudentDemographics }> = [
        { demographics: { ageBand: "31+", languageMatch: "no" } },
        ...Array.from({ length: 9 }, () => ({ demographics: { ageBand: "na" as const, languageMatch: "na" as const } }))
    ]
    const live = aggregateDemographics(events)
    assert.equal(live?.respondedCount, 10)
    assert.equal(toPublishableDemographics(live, MIN_RESPONDENTS, MIN_CELL), null)
})

test("each question needs its own ten real answers", () => {
    const result = publishable({ "18-20": 8, "21-25": 6, na: 4 }, { yes: 5, no: 4, na: 9 })
    assert.deepEqual(result, { respondedCount: 14, ageBands: { "18-20": 8, "21-25": 6 }, languageMatch: {} })
})

test("a sparse upper age band is folded into its neighbour", () => {
    const result = publishable({ "18-20": 30, "21-25": 12, "26-30": 2, "31+": 1 }, {})
    assert.deepEqual(result?.ageBands, { "18-20": 30, "21-25": 12, "26+": 3 })
    assert.equal(result?.respondedCount, 45)
})

test("a sparse lowest age band is folded upwards", () => {
    const result = publishable({ "18-20": 2, "21-25": 30, "26-30": 12, "31+": 5 }, {})
    assert.deepEqual(result?.ageBands, { "18-25": 32, "26-30": 12, "31+": 5 })
})

test("folding continues across empty bands and gives up when one band would swallow everyone", () => {
    assert.deepEqual(publishable({ "18-20": 20, "21-25": 1, "31+": 3 }, {})?.ageBands, { "18-20": 20, "21+": 4 })
    // two outliers cannot be hidden in any band of three: the question is dropped
    assert.equal(publishable({ "18-20": 20, "21-25": 1, "31+": 1 }, {}), null)
    assert.equal(publishable({ "18-20": 1, "31+": 30 }, {}), null)
})

test("a class that really sits in one band keeps it", () => {
    assert.deepEqual(publishable({ "18-20": 25 }, {})?.ageBands, { "18-20": 25 })
})

test("a yes/no question with a sparse side is left out, never published with a small cell", () => {
    assert.deepEqual(publishable({}, { yes: 28, no: 2 }), null)
    assert.deepEqual(publishable({}, { yes: 28, no: 3 })?.languageMatch, { yes: 28, no: 3 })
    assert.deepEqual(publishable({}, { yes: 28 })?.languageMatch, { yes: 28 })
})

test("no published cell is ever smaller than the minimum, and 'na' never appears", () => {
    for (let a = 0; a <= 12; a += 3) {
        for (let b = 0; b <= 12; b += 2) {
            for (let c = 0; c <= 4; c++) {
                for (let d = 0; d <= 4; d++) {
                    const result = publishable({ "18-20": a, "21-25": b, "26-30": c, "31+": d, na: 5 }, { yes: a + b, no: c + d, na: 5 })
                    if (!result) continue
                    const cells = [...Object.entries(result.ageBands), ...Object.entries(result.languageMatch)]
                    for (const [key, count] of cells) {
                        assert.notEqual(key, "na")
                        assert.ok(count >= MIN_CELL, `cell ${key}=${count} for ${a},${b},${c},${d}`)
                    }
                    // folding never loses or invents students
                    const ageTotal = Object.values(result.ageBands).reduce((sum, count) => sum + count, 0)
                    assert.ok(ageTotal === 0 || ageTotal === a + b + c + d)
                }
            }
        }
    }
})

test("the filter is idempotent, so stored publications can pass it again when read", () => {
    const once = publishable({ "18-20": 30, "21-25": 12, "26-30": 2, "31+": 1 }, { yes: 40, no: 5 })
    const twice = toPublishableDemographics(once, MIN_RESPONDENTS, MIN_CELL)
    assert.deepEqual(twice, once)
})

test("malformed stored values yield nothing instead of throwing", () => {
    assert.equal(toPublishableDemographics(null, MIN_RESPONDENTS, MIN_CELL), null)
    assert.equal(toPublishableDemographics({ respondedCount: 50 } as never, MIN_RESPONDENTS, MIN_CELL), null)
    assert.equal(toPublishableDemographics({ respondedCount: 50, ageBands: { "18-20": "many" }, languageMatch: null } as never, MIN_RESPONDENTS, MIN_CELL), null)
})

// The dashboard rule works on the summaries in the order they arrived
function repeated(count: number, demographics: StudentDemographics): Array<{ demographics?: StudentDemographics }> {
    return Array.from({ length: count }, () => ({ demographics }))
}

const declined: StudentDemographics = { ageBand: "na", languageMatch: "na" }

test("the dashboard counts whole steps of ten answers only, in the order they arrived", () => {
    const firstTen = [...repeated(7, { ageBand: "18-20", languageMatch: "yes" }), ...repeated(3, { ageBand: "26-30", languageMatch: "no" })]
    const shown = toDashboardDemographics(firstTen, MIN_RESPONDENTS, MIN_CELL)
    assert.deepEqual(shown, { respondedCount: 10, ageBands: { "18-20": 7, "26-30": 3 }, languageMatch: { yes: 7, no: 3 } })

    // up to nine more answers, "prefer not to say" or no answers change nothing
    for (let more = 1; more <= 9; more++) {
        const later = [...firstTen, { demographics: declined }, {}, ...repeated(more, { ageBand: "31+", languageMatch: "no" })]
        assert.deepEqual(toDashboardDemographics(later, MIN_RESPONDENTS, MIN_CELL), shown, `${more} more`)
    }

    const twenty = [...firstTen, ...repeated(10, { ageBand: "31+", languageMatch: "no" })]
    assert.deepEqual(
        toDashboardDemographics(twenty, MIN_RESPONDENTS, MIN_CELL),
        { respondedCount: 20, ageBands: { "18-20": 7, "26-30": 3, "31+": 10 }, languageMatch: { yes: 7, no: 13 } }
    )
})

test("each question of the dashboard moves in its own steps", () => {
    // 14 answers to the age question (the first 10 count), 10 to the language question
    const events = [
        ...repeated(6, { ageBand: "18-20", languageMatch: "yes" }),
        ...repeated(4, { ageBand: "21-25", languageMatch: "no" }),
        ...repeated(4, { ageBand: "31+" })
    ]
    assert.deepEqual(
        toDashboardDemographics(events, MIN_RESPONDENTS, MIN_CELL),
        { respondedCount: 10, ageBands: { "18-20": 6, "21-25": 4 }, languageMatch: { yes: 6, no: 4 } }
    )
})

test("the dashboard leaves out a question that everyone answered alike", () => {
    assert.equal(toDashboardDemographics(repeated(12, { ageBand: "21-25", languageMatch: "no" }), MIN_RESPONDENTS, MIN_CELL), null)
    const oneAgeBand = [...repeated(7, { ageBand: "18-20", languageMatch: "yes" }), ...repeated(3, { ageBand: "18-20", languageMatch: "no" })]
    assert.deepEqual(toDashboardDemographics(oneAgeBand, MIN_RESPONDENTS, MIN_CELL), { respondedCount: 10, ageBands: {}, languageMatch: { yes: 7, no: 3 } })
    // "prefer not to say" next to it does not make the one answer safe to show
    const withDeclined = [...repeated(10, { ageBand: "18-20", languageMatch: "yes" }), ...repeated(5, declined)]
    assert.equal(toDashboardDemographics(withDeclined, MIN_RESPONDENTS, MIN_CELL), null)
})

test("the dashboard counts pass the publication rule unchanged", () => {
    const ageBands = ["18-20", "21-25", "26-30", "31+", "na"] as const
    const languageAnswers = ["yes", "no", "na"] as const
    let shownCount = 0
    for (let size = 0; size <= 45; size++) {
        for (let seed = 1; seed <= 6; seed++) {
            // Park-Miller generator: a fixed, varied sequence per size and seed
            let state = seed * 7919 + size
            const next = (modulo: number) => {
                state = (state * 48271) % 2147483647
                return state % modulo
            }
            const events = Array.from({ length: size }, () => ({
                demographics: { ageBand: ageBands[next(ageBands.length)], languageMatch: languageAnswers[next(languageAnswers.length)] }
            }))
            const shown = toDashboardDemographics(events, MIN_RESPONDENTS, MIN_CELL)
            if (!shown) continue
            shownCount++
            assert.deepEqual(toPublishableDemographics(shown, MIN_RESPONDENTS, MIN_CELL), shown, `size ${size}, seed ${seed}`)
            for (const counts of [shown.ageBands, shown.languageMatch]) {
                const cells = Object.entries(counts)
                if (cells.length === 0) continue
                assert.ok(cells.length >= 2, `one cell for size ${size}, seed ${seed}`)
                for (const [bucket, count] of cells) {
                    assert.notEqual(bucket, "na")
                    assert.ok(count >= MIN_CELL, `${bucket}=${count} for size ${size}, seed ${seed}`)
                }
                assert.equal(cells.reduce((sum, [, count]) => sum + count, 0) % MIN_RESPONDENTS, 0)
            }
        }
    }
    assert.ok(shownCount > 20, `only ${shownCount} cases were shown`)
})
