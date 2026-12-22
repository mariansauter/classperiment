import assert from "node:assert/strict"
import test from "node:test"
import type { SummaryEvent } from "../src/lib/apiContract"
import { SIMULATED_DEVICE_MIX, SIMULATED_USER_AGENT, buildSimulatedSummaryEvent, getSummaryFieldBounds, jitterSummary, simulatedDeviceClass, simulatedStreamCounts } from "../src/lib/simulateSummary"
import type { DeviceClass } from "../src/lib/deviceClass"
import { buildInstructorPresenterData, instructorPresenterTaskNames } from "../src/lib/tasks/instructorPresenter"

// deterministic LCG so jitter assertions are reproducible
function makeRng(seedValue = 42) {
    let state = seedValue
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296
        return state / 4294967296
    }
}

const seedEvent: SummaryEvent = {
    version: "1.0",
    sessionCode: "ABC123",
    taskName: "stroop_short",
    taskVersion: "1.0",
    clientId: "seed-client",
    summaryId: "seed-summary",
    summary: {
        trials: 24,
        medCongruent: 520,
        medIncongruent: 660.5,
        stroopEffect: 140,
        errCongruent: "2.0",
        errIncongruent: "4.2",
        suspectWarning: false,
        note: null
    },
    quality: { suspectRate: 0, timeoutRate: 0, completedTrials: 24, focusLostRate: 0, isLowPrecision: false },
    meta: { userAgent: "seed", viewportWidth: 1280, viewportHeight: 800 },
    isTest: true,
    sentAtIso: "2026-07-13T10:00:00.000Z"
}

test("jitterSummary keeps every numeric field within the ±25% spread", () => {
    const rng = makeRng()
    for (let round = 0; round < 20; round++) {
        const variant = jitterSummary(seedEvent.summary, rng)
        for (const key of ["trials", "medCongruent", "medIncongruent", "stroopEffect"] as const) {
            const seedValue = seedEvent.summary[key] as number
            const value = variant[key] as number
            assert.ok(Math.abs(value - seedValue) <= Math.abs(seedValue) * 0.25 + 1, `${key}: ${value} vs seed ${seedValue}`)
        }
    }
})

test("jitterSummary preserves value types: integers, decimal strings, booleans, nulls", () => {
    const variant = jitterSummary(seedEvent.summary, makeRng())

    assert.ok(Number.isInteger(variant.trials), "integer fields stay integers")
    assert.equal(typeof variant.errCongruent, "string", "numeric strings stay strings")
    assert.match(variant.errCongruent as string, /^\d+\.\d$/, "one decimal place preserved")
    assert.equal(variant.suspectWarning, false, "booleans copied unchanged")
    assert.equal(variant.note, null, "nulls copied unchanged")
})

test("jitterSummary survives hostile numeric strings without throwing", () => {
    const rng = makeRng()
    // 150 decimals passes the 400-char ingest limit but would make a naive
    // toFixed(decimals) throw RangeError (cap is 100)
    const hostile = {
        longDecimals: "0." + "1".repeat(150),
        exponent: "1e3",
        padded: "007",
        negative: "-12.5",
        empty: ""
    }
    const variant = jitterSummary(hostile, rng)

    assert.equal(typeof variant.longDecimals, "string")
    assert.ok((variant.longDecimals as string).length < 20, "decimal places capped")
    assert.equal(typeof variant.exponent, "string")
    assert.equal(typeof variant.negative, "string")
    assert.ok(Number(variant.negative) < 0, "sign preserved")
    assert.equal(variant.empty, "", "empty strings copied unchanged")
})

test("jitterSummary keeps zero at zero and produces varied values across students", () => {
    const rng = makeRng()
    const zeroed = jitterSummary({ effect: 0 }, rng)
    assert.equal(zeroed.effect, 0)

    const values = Array.from({ length: 10 }, () => jitterSummary(seedEvent.summary, rng).medCongruent as number)
    assert.ok(new Set(values).size > 1, "synthetic students must not all be identical")
})

test("jitterSummary keeps percentages within 0-100, the lapse proportion within 0-1 and counts non-negative", () => {
    const rng = makeRng(7)
    const seed = {
        accOverall: 100,
        t2AccLag2: 96,
        goAccuracy: 92,
        errRate: "99.5",
        stopSuccessRate: 90,
        slowTrialPct: 85,
        lapseRate: 0.95,
        totalErrors: 3,
        // differences of percentages: negative values, no range
        slopeAcc: -3.2,
        blinkMagnitude: -40
    }
    const seen = new Set<number>()
    for (let round = 0; round < 200; round++) {
        const variant = jitterSummary(seed, rng)
        for (const key of ["accOverall", "t2AccLag2", "goAccuracy", "stopSuccessRate", "slowTrialPct"] as const) {
            const value = variant[key] as number
            assert.ok(value >= 0 && value <= 100, `${key}: ${value}`)
        }
        const errRate = Number(variant.errRate)
        assert.ok(errRate >= 0 && errRate <= 100, `errRate: ${variant.errRate}`)
        assert.match(variant.errRate as string, /^\d+\.\d$/, "string type and decimals preserved")
        const lapseRate = variant.lapseRate as number
        assert.ok(lapseRate >= 0 && lapseRate <= 1, `lapseRate: ${lapseRate}`)
        assert.ok((variant.totalErrors as number) >= 0)
        assert.ok((variant.slopeAcc as number) < 0, "a negative difference keeps its sign")
        assert.ok((variant.blinkMagnitude as number) <= -30, "differences are not clamped to 0-100")
        seen.add(variant.accOverall as number)
    }
    assert.ok(seen.size > 1, "a 100 % seed still varies downwards")
})

test("field bounds follow the summary naming conventions", () => {
    for (const key of ["accOverall", "accuracy", "accName", "clearAcc", "t1Acc", "t2AccLag8", "noGoAccuracy", "errCongruent", "errRate", "hitRate", "falseAlarmRate", "timeoutRate", "reversalRatePct", "awarenessCorrect", "practiceAccuracy", "errRichTrain"]) {
        assert.deepEqual(getSummaryFieldBounds(key), { min: 0, max: 100 }, key)
    }
    assert.deepEqual(getSummaryFieldBounds("lapseRate"), { min: 0, max: 1 })
    for (const key of ["slopeAcc", "blinkMagnitude", "stroopEffect", "switchCost", "alertingBenefit", "magnitudeDelta", "errorsA", "perseverativeErrors", "totalErrors", "medRt", "nameCost", "dPrime", "categoriesCompleted", "effectTrain", "repeatBenefitTest", "outerMinusInner", "awarenessConfidence"]) {
        assert.equal(getSummaryFieldBounds(key), null, key)
    }
})

test("every unsigned percentage the presenter shows is a bounded field", () => {
    // each summary key read by the presenter answers a distinct number, so a
    // plotted or carded mean names the field it came from
    let checked = 0
    for (const taskName of instructorPresenterTaskNames) {
        const keys: string[] = []
        const summary = new Proxy({} as Record<string, unknown>, {
            get(_target, property) {
                if (typeof property !== "string") return undefined
                if (!keys.includes(property)) keys.push(property)
                return 1000 + keys.indexOf(property)
            }
        })
        const data = buildInstructorPresenterData(taskName, [summary, summary])
        if (!data) continue
        for (const item of [...(data.plot?.series ?? []), ...data.cards]) {
            if (!item.metric || item.value.format !== "percent") continue
            const key = keys[item.metric.mean - 1000]
            if (key === undefined) continue
            if (item.value.signed) {
                assert.equal(getSummaryFieldBounds(key), null, `${taskName}.${key} is a signed difference`)
            } else {
                assert.deepEqual(getSummaryFieldBounds(key), { min: 0, max: 100 }, `${taskName}.${key}`)
            }
            checked += 1
        }
    }
    assert.ok(checked >= 20, `only ${checked} percent items checked`)
})

test("buildSimulatedSummaryEvent never propagates the test flag or demographics from the seed", () => {
    const event = buildSimulatedSummaryEvent(
        { ...seedEvent, demographics: { ageBand: "21-25", languageMatch: "yes" } as any },
        { clientId: "sim-1", summaryId: "sum-1", sentAtIso: "2026-07-13T10:05:00.000Z", rng: makeRng() }
    )

    assert.equal(event.isTest, undefined, "simulated students go into the REAL summary lane")
    assert.equal(event.demographics, undefined, "seed demographics must not be cloned")
    assert.equal(event.sessionCode, "ABC123")
    assert.equal(event.taskName, "stroop_short")
    assert.equal(event.taskVersion, "1.0")
    assert.equal(event.clientId, "sim-1")
    assert.ok(event.quality.suspectRate < 0.1 && event.quality.timeoutRate < 0.1, "synthetic quality passes the exclusion filter")
    assert.equal(event.quality.completedTrials, 24)
})

test("buildSimulatedSummaryEvent generates unique client and summary ids by default", () => {
    const first = buildSimulatedSummaryEvent(seedEvent)
    const second = buildSimulatedSummaryEvent(seedEvent)

    assert.notEqual(first.clientId, second.clientId)
    assert.notEqual(first.summaryId, second.summaryId)
    assert.notEqual(first.clientId, seedEvent.clientId)
})

// v0.21.0: the device classes of a simulated class

function countClasses(classes: DeviceClass[]): Record<DeviceClass, number> {
    const counts: Record<DeviceClass, number> = { laptop: 0, phone: 0, tablet: 0, unknown: 0 }
    for (const deviceClass of classes) counts[deviceClass]++
    return counts
}

function streamOf(key: string, length: number, from = 0): DeviceClass[] {
    return Array.from({ length }, (_, index) => simulatedDeviceClass(key, from + index))
}

test("the device mix: 70 % phones, 25 % laptops, 5 % tablets", () => {
    assert.deepEqual(SIMULATED_DEVICE_MIX.map((entry) => [entry.deviceClass, entry.share]), [["phone", 0.7], ["laptop", 0.25], ["tablet", 0.05]])
    for (const key of ["ABC123", "XYZ789", "ABC123:gain", "ABC123:loss", "Q"]) {
        // any 20 in a row hold exactly the mix, wherever the stream begins
        for (const from of [0, 3, 17, 40]) assert.deepEqual(countClasses(streamOf(key, 20, from)), { laptop: 5, phone: 14, tablet: 1, unknown: 0 }, `${key} from ${from}`)
        // a click of 25: 6 or 7 laptops, 1 or 2 tablets
        const click = countClasses(streamOf(key, 25))
        assert.ok(click.laptop >= 6 && click.laptop <= 7, JSON.stringify(click))
        assert.ok(click.tablet >= 1 && click.tablet <= 2, JSON.stringify(click))
        // the laptops are spread: never more than one in a row of three
        const cycle = streamOf(key, 40)
        for (let index = 0; index + 2 < cycle.length; index++) {
            assert.ok(cycle.slice(index, index + 3).filter((deviceClass) => deviceClass === "laptop").length <= 1, `${key} at ${index}`)
        }
    }
})

test("the device classes are deterministic per stream: repeated clicks agree, sessions differ", () => {
    assert.deepEqual(streamOf("ABC123", 25), streamOf("ABC123", 25))
    const patterns = new Set(["ABC123", "DEF456", "GHI789", "JKL012", "MNO345", "PQR678"].map((key) => streamOf(key, 20).join(",")))
    assert.ok(patterns.size > 1, "different sessions start the cycle at different places")
    // an odd index is read as the start of the stream, never as a crash
    assert.equal(simulatedDeviceClass("ABC123", -3), simulatedDeviceClass("ABC123", 0))
    assert.equal(simulatedDeviceClass("ABC123", Number.NaN), simulatedDeviceClass("ABC123", 0))
})

test("a simulated student reports the screen of its device class; without one a class is drawn from the mix", () => {
    const tablet = buildSimulatedSummaryEvent(seedEvent, { rng: makeRng(3), deviceClass: "tablet" })
    assert.deepEqual([tablet.meta.deviceClass, tablet.meta.viewportWidth, tablet.meta.viewportHeight], ["tablet", 820, 1180])
    const phone = buildSimulatedSummaryEvent(seedEvent, { rng: makeRng(3), deviceClass: "phone" })
    assert.deepEqual([phone.meta.deviceClass, phone.meta.viewportWidth, phone.meta.viewportHeight], ["phone", 390, 844])
    const laptop = buildSimulatedSummaryEvent(seedEvent, { rng: makeRng(3), deviceClass: "laptop" })
    assert.deepEqual([laptop.meta.deviceClass, laptop.meta.viewportWidth, laptop.meta.viewportHeight], ["laptop", 1280, 800])
    // the summary does not depend on the class given (no invented effect)
    assert.deepEqual(tablet.summary, phone.summary)
    const rng = makeRng(11)
    const drawn = countClasses(Array.from({ length: 2000 }, () => buildSimulatedSummaryEvent(seedEvent, { rng }).meta.deviceClass as DeviceClass))
    assert.ok(Math.abs(drawn.phone / 2000 - 0.7) < 0.05 && Math.abs(drawn.laptop / 2000 - 0.25) < 0.05 && Math.abs(drawn.tablet / 2000 - 0.05) < 0.03, JSON.stringify(drawn))
})

test("a further click continues each stream (simulatedStreamCounts): two clicks of 25 on two versions give 25 in a row per version", () => {
    const simulated = (clientId: string) => ({ clientId, meta: { userAgent: SIMULATED_USER_AGENT, viewportWidth: 390, viewportHeight: 844 } })
    const events = [
        ...Array.from({ length: 12 }, (_, index) => simulated(`g${index}`)),
        ...Array.from({ length: 13 }, (_, index) => simulated(`l${index}`)),
        // the instructor's own run and a real student are not counted
        { clientId: "seed", meta: { userAgent: "Mozilla/5.0", viewportWidth: 1280, viewportHeight: 800 } }
    ]
    const counts = simulatedStreamCounts(events, (event) => (event.clientId.startsWith("g") ? "S1:gain" : event.clientId.startsWith("l") ? "S1:loss" : "S1"))
    assert.deepEqual({ ...counts }, { "S1:gain": 12, "S1:loss": 13 })
    // the second click starts each version where the first ended, so a
    // version's students are 25 in a row of its cycle: 6 or 7 laptops (the
    // same 12 or 13 again would give 2 to 4, below the view's minimum of 5)
    for (const key of ["S1:gain", "S1:loss"]) {
        const first = streamOf(key, counts[key])
        const second = streamOf(key, 25 - counts[key], counts[key])
        const laptops = countClasses([...first, ...second]).laptop
        assert.ok(laptops >= 6 && laptops <= 7, `${key}: ${laptops}`)
    }
    // over every place a stream may begin, 12 or 13 in a row never reach 5 laptops
    for (let from = 0; from < 20; from++) assert.ok(countClasses(streamOf("ANY", 13, from)).laptop <= 4, `from ${from}`)
})
