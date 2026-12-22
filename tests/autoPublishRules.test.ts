import assert from "node:assert/strict"
import test from "node:test"

import {
    AUTO_PUBLISH_HOLD_KEEP_MS,
    HOLD_EXCLUDED_MIN,
    HOLD_EXCLUDED_SHARE,
    HOLD_SERIAL_MIN,
    HOLD_SERIAL_SHARE,
    INTERNATIONAL_COUNTRY_CODE,
    SERIAL_GAP_MS,
    SERIAL_OVERLAP_TOLERANCE_MS,
    autoPublishCountry,
    autoPublishHold,
    countAutoPublishHolds,
    isAutoPublishHoldRule,
    isAutoPublishOutcome,
    longestSerialRun,
    startOfMonthUtc,
    type SerialRunRow
} from "../src/lib/autoPublishRules"
import { COUNTRY_CODES } from "../src/lib/countries"

// v0.34.0: the rules of the automatic, anonymous publication (owner
// decisions of 2026-12-11). No rule reads the result itself.

const PHONE = { userAgent: "phone-browser", viewportWidth: 390, viewportHeight: 844 }
const LAPTOP = { userAgent: "laptop-browser", viewportWidth: 1440, viewportHeight: 900 }
const MINUTE = 60 * 1000

// one device after the other: each run begins `gapMs` after the previous result arrived
function oneAfterTheOther(count: number, device: typeof PHONE, gapMs: number, runMs = 2 * MINUTE, fromMs = 1_000_000): SerialRunRow[] {
    const rows: SerialRunRow[] = []
    let clock = fromMs
    for (let index = 0; index < count; index++) {
        const startedAtMs = clock
        const arrivedAtMs = startedAtMs + runMs
        rows.push({ ...device, startedAtMs, arrivedAtMs })
        clock = arrivedAtMs + gapMs
    }
    return rows
}

// a class: everybody starts within a minute, the results arrive minutes later
function together(count: number, device: typeof PHONE, fromMs = 1_000_000): SerialRunRow[] {
    return Array.from({ length: count }, (_, index) => ({ ...device, startedAtMs: fromMs + index * 2000, arrivedAtMs: fromMs + 3 * MINUTE + index * 3000 }))
}

test("the thresholds are the decided ones", () => {
    assert.equal(HOLD_EXCLUDED_SHARE, 0.2)
    assert.equal(HOLD_EXCLUDED_MIN, 3)
    assert.equal(HOLD_SERIAL_SHARE, 0.2)
    assert.equal(HOLD_SERIAL_MIN, 5)
    assert.equal(SERIAL_GAP_MS, 2 * MINUTE)
    assert.equal(SERIAL_OVERLAP_TOLERANCE_MS, 5000)
    assert.equal(AUTO_PUBLISH_HOLD_KEEP_MS, 3 * 24 * 60 * MINUTE)
})

test("\"International\" is no country code", () => {
    assert.equal(INTERNATIONAL_COUNTRY_CODE, "ZZ")
    assert.equal(COUNTRY_CODES.has(INTERNATIONAL_COUNTRY_CODE), false)
})

test("a series: the same kind of device, each run begun after the previous result", () => {
    assert.equal(longestSerialRun([]), 0)
    assert.equal(longestSerialRun(oneAfterTheOther(1, PHONE, 10_000)), 1)
    assert.equal(longestSerialRun(oneAfterTheOther(6, PHONE, 10_000)), 6)
    // exactly two minutes still belongs to the series, a second more ends it
    assert.equal(longestSerialRun(oneAfterTheOther(4, PHONE, SERIAL_GAP_MS)), 4)
    assert.equal(longestSerialRun(oneAfterTheOther(4, PHONE, SERIAL_GAP_MS + 1000)), 1)
    // the clocks disagree by a few seconds: a start just before the arrival counts
    assert.equal(longestSerialRun(oneAfterTheOther(4, PHONE, -SERIAL_OVERLAP_TOLERANCE_MS)), 4)
    assert.equal(longestSerialRun(oneAfterTheOther(4, PHONE, -SERIAL_OVERLAP_TOLERANCE_MS - 1000)), 1)
})

test("a class on identical devices is no series: the runs begin before the earlier results arrive", () => {
    assert.equal(longestSerialRun(together(30, PHONE)), 1)
    assert.equal(longestSerialRun([...together(20, PHONE), ...together(10, LAPTOP)]), 1)
})

test("another window size or browser breaks a series, a row without server times belongs to none", () => {
    const mixed = oneAfterTheOther(6, PHONE, 10_000).map((row, index) => (index % 2 === 0 ? row : { ...row, viewportWidth: 412 }))
    // the two kinds alternate; within each kind the next run begins minutes after the previous result
    assert.equal(longestSerialRun(mixed), 1)
    const noTimes = oneAfterTheOther(6, PHONE, 10_000).map((row) => ({ ...row, startedAtMs: null }))
    assert.equal(longestSerialRun(noTimes), 0)
    const half = oneAfterTheOther(6, PHONE, 10_000).map((row, index) => (index < 3 ? row : { ...row, arrivedAtMs: null }))
    assert.equal(longestSerialRun(half), 3)
    // the order of the rows does not matter
    assert.equal(longestSerialRun(oneAfterTheOther(6, PHONE, 10_000).reverse()), 6)
})

test("rule 1: more than a fifth of the submissions excluded, and at least three", () => {
    const rows = together(10, PHONE)
    assert.equal(autoPublishHold({ submissions: 12, excluded: 2, evaluable: 10, rows }), null)
    // three of fifteen is exactly a fifth: not more than a fifth
    assert.equal(autoPublishHold({ submissions: 15, excluded: 3, evaluable: 12, rows }), null)
    assert.equal(autoPublishHold({ submissions: 14, excluded: 3, evaluable: 11, rows }), "exclusions")
    assert.equal(autoPublishHold({ submissions: 40, excluded: 9, evaluable: 31, rows }), "exclusions")
    assert.equal(autoPublishHold({ submissions: 40, excluded: 8, evaluable: 32, rows }), null)
})

test("rule 2: a series of at least five that is more than a fifth of the evaluable results", () => {
    const series = oneAfterTheOther(5, PHONE, 10_000, 2 * MINUTE, 50_000_000)
    assert.equal(autoPublishHold({ submissions: 12, excluded: 0, evaluable: 12, rows: [...together(7, LAPTOP), ...series] }), "serial")
    // four in a row are too few
    assert.equal(autoPublishHold({ submissions: 12, excluded: 0, evaluable: 12, rows: [...together(8, LAPTOP), ...series.slice(0, 4)] }), null)
    // five of twenty-five is exactly a fifth
    assert.equal(autoPublishHold({ submissions: 25, excluded: 0, evaluable: 25, rows: [...together(20, LAPTOP), ...series] }), null)
    assert.equal(autoPublishHold({ submissions: 24, excluded: 0, evaluable: 24, rows: [...together(19, LAPTOP), ...series] }), "serial")
    // rule 1 is named first when both apply
    assert.equal(autoPublishHold({ submissions: 16, excluded: 4, evaluable: 12, rows: [...together(7, LAPTOP), ...series] }), "exclusions")
})

test("the country: the lecturer's when at least half of the located joins came from it", () => {
    assert.equal(autoPublishCountry("DE", { DE: 20, AT: 3 }), "DE")
    assert.equal(autoPublishCountry("DE", { DE: 10, GB: 10 }), "DE")
    assert.equal(autoPublishCountry("DE", { DE: 9, GB: 10 }), INTERNATIONAL_COUNTRY_CODE)
    assert.equal(autoPublishCountry("DE", { GB: 12, US: 3 }), INTERNATIONAL_COUNTRY_CODE)
    // no join could be located: nothing speaks against the lecturer's country
    assert.equal(autoPublishCountry("DE", {}), "DE")
    assert.equal(autoPublishCountry("DE", null), "DE")
    // without a country for the lecturer there is none to name
    assert.equal(autoPublishCountry(null, { DE: 20 }), INTERNATIONAL_COUNTRY_CODE)
    assert.equal(autoPublishCountry(undefined, { DE: 20 }), INTERNATIONAL_COUNTRY_CODE)
    assert.equal(autoPublishCountry("de", { DE: 20 }), INTERNATIONAL_COUNTRY_CODE)
    assert.equal(autoPublishCountry("", {}), INTERNATIONAL_COUNTRY_CODE)
})

test("month only: the stored time is the first instant of the month, UTC", () => {
    assert.equal(startOfMonthUtc(new Date("2026-12-11T19:43:12.345Z")).toISOString(), "2026-12-01T00:00:00.000Z")
    assert.equal(startOfMonthUtc(new Date("2026-12-31T23:59:59.999Z")).toISOString(), "2026-12-01T00:00:00.000Z")
    assert.equal(startOfMonthUtc(new Date("2027-01-01T00:00:00.000Z")).toISOString(), "2027-01-01T00:00:00.000Z")
})

test("the evening report counts the held-back entries of its period per rule", () => {
    const holds = [
        { atIso: "2026-12-10T18:00:00.000Z", rule: "serial" as const },
        { atIso: "2026-12-11T09:00:00.000Z", rule: "serial" as const },
        { atIso: "2026-12-11T10:00:00.000Z", rule: "exclusions" as const },
        { atIso: "not a date", rule: "exclusions" as const }
    ]
    const from = new Date("2026-12-10T19:00:00.000Z").getTime()
    const to = new Date("2026-12-11T19:00:00.000Z").getTime()
    assert.deepEqual(countAutoPublishHolds(holds, from, to), { exclusions: 1, serial: 1 })
    assert.deepEqual(countAutoPublishHolds([], from, to), { exclusions: 0, serial: 0 })
})

test("the stored words are checked when a snapshot is read", () => {
    for (const outcome of ["published", "held", "too_few", "not_listed", "unavailable"]) assert.equal(isAutoPublishOutcome(outcome), true)
    for (const other of ["", "pending", null, 1, undefined]) assert.equal(isAutoPublishOutcome(other), false)
    assert.equal(isAutoPublishHoldRule("exclusions"), true)
    assert.equal(isAutoPublishHoldRule("serial"), true)
    assert.equal(isAutoPublishHoldRule("effect"), false)
})
