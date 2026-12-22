import assert from "node:assert/strict"
import test from "node:test"
import { decodeLessonPreset, encodeLessonPreset } from "../src/lib/presetLink"
import { clampConfigToFields, getTaskDefinition, taskDefinitions } from "../src/lib/tasks/taskMetadata"
import { getTaskLibraryInfo } from "../src/lib/tasks/taskLibrary"

test("lesson presets survive an encode/decode round trip", () => {
    const preset = {
        taskName: "stroop_short",
        config: { trialsCount: 40, timeoutMs: 1500, practiceTrials: 4 },
        feedbackUrl: "https://example.org/survey",
        collectDemographics: true
    }

    const decoded = decodeLessonPreset(encodeLessonPreset(preset))
    assert.deepEqual(decoded, preset)
})

test("a session's completion link never travels in a lesson link", () => {
    const completionUrl = "https://app.prolific.com/submissions/complete?cc=C1A2B3C4"

    // encode side: a caller that still hands the session's link over (the
    // dashboard meta with the instructor key carries it) gets a link without it
    const fromSession = { taskName: "flanker", config: { trialsCount: 24 }, feedbackUrl: "https://example.org/survey", completionUrl }
    const encoded = encodeLessonPreset(fromSession)
    const json = Buffer.from(encoded, "base64url").toString("utf8")
    assert.equal(json.includes("C1A2B3C4"), false, json)
    assert.equal(json.includes("completionUrl"), false, json)

    // decode side: a link that carries one (an earlier development build, or
    // crafted) keeps task, config and feedback link and drops the completion link
    const carrying = Buffer.from(JSON.stringify({
        v: 1, taskName: "flanker", config: { trialsCount: 24 }, feedbackUrl: "https://example.org/survey", completionUrl
    }), "utf8").toString("base64url")
    const decoded = decodeLessonPreset(carrying)
    assert.deepEqual(decoded, { taskName: "flanker", config: { trialsCount: 24 }, feedbackUrl: "https://example.org/survey", collectDemographics: undefined })
    assert.equal(decoded !== null && "completionUrl" in decoded, false)
})

test("unicode in the feedbackUrl survives the round trip", () => {
    // en-dash, curly quotes, CJK — nothing above U+00FF may break the codec
    const preset = {
        taskName: "flanker",
        config: { trialsCount: 24 },
        feedbackUrl: "https://uni.example/umfrage–teil-“b”/調査"
    }

    const decoded = decodeLessonPreset(encodeLessonPreset(preset))
    assert.equal(decoded?.feedbackUrl, preset.feedbackUrl)
})

test("decodeLessonPreset drops the optional fields cleanly when absent", () => {
    const decoded = decodeLessonPreset(encodeLessonPreset({ taskName: "flanker", config: { trialsCount: 24 } }))
    assert.equal(decoded?.taskName, "flanker")
    assert.equal(decoded?.feedbackUrl, undefined)
    assert.equal(decoded?.collectDemographics, undefined)
})

test("an invalid feedbackUrl is dropped without discarding the shared lesson", () => {
    // encode side: a typo'd URL ("Link copied" must never produce a dead link)
    const encoded = encodeLessonPreset({
        taskName: "stroop_short",
        config: { trialsCount: 40 },
        feedbackUrl: "www.uni.de/umfrage"
    })
    const decoded = decodeLessonPreset(encoded)
    assert.equal(decoded?.taskName, "stroop_short")
    assert.equal(decoded?.config.trialsCount, 40)
    assert.equal(decoded?.feedbackUrl, undefined)

    // decode side: a crafted bad OPTIONAL field keeps task + config
    const crafted = Buffer.from(JSON.stringify({
        v: 1, taskName: "flanker", config: { trialsCount: 24 }, feedbackUrl: "javascript:alert(1)"
    }), "utf8").toString("base64url")
    const craftedDecoded = decodeLessonPreset(crafted)
    assert.equal(craftedDecoded?.taskName, "flanker")
    assert.equal(craftedDecoded?.feedbackUrl, undefined)
})

test("every task's link decodes, even with a maximal feedback link of multi-byte or escaped characters", () => {
    // 300 characters: en-dashes take three bytes in UTF-8, control
    // characters six in the JSON (\u0001)
    const links = [
        `https://example.org/${"–".repeat(280)}`,
        `https://example.org/${"\u0001".repeat(280)}`
    ]
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const largest = Object.fromEntries(definition.configFields.map((field) => [field.key, field.max]))
        for (const config of [definition.defaultConfig as Record<string, number>, { ...(definition.defaultConfig as Record<string, number>), ...largest }]) {
            for (const link of links) {
                assert.equal(link.length, 300)
                const encoded = encodeLessonPreset({ taskName, config, feedbackUrl: link, collectDemographics: true })
                const decoded = decodeLessonPreset(encoded)
                assert.ok(decoded, `${taskName}: ${encoded.length} characters did not decode`)
                assert.equal(decoded.feedbackUrl, link)
            }
        }
    }
})

test("decodeLessonPreset rejects hostile payloads", () => {
    const encode = (payload: unknown) => Buffer.from(JSON.stringify(payload), "utf8").toString("base64url")

    assert.equal(decodeLessonPreset("not-base64-json!!"), null)
    assert.equal(decodeLessonPreset(""), null)
    const oversized = encode({ v: 1, taskName: "flanker", config: { trialsCount: 24 }, padding: "x".repeat(4600) })
    assert.ok(oversized.length > 6000)
    assert.equal(decodeLessonPreset(oversized), null, "oversized payloads rejected, even well-formed ones")
    assert.equal(decodeLessonPreset(encode({ v: 99, taskName: "stroop_short", config: {} })), null, "unknown version")
    assert.equal(decodeLessonPreset(encode({ v: 1, taskName: "stroop_short" })), null, "missing config")
    assert.equal(decodeLessonPreset(encode({ v: 1, taskName: "stroop_short", config: { a: "not-a-number" } })), null, "non-numeric config value")
    assert.equal(decodeLessonPreset(encode({ v: 1, taskName: "stroop_short", config: { a: Infinity } })), null, "non-finite rejected by JSON/shape check")
    const tooManyKeys = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`k${i}`, 1]))
    assert.equal(decodeLessonPreset(encode({ v: 1, taskName: "stroop_short", config: tooManyKeys })), null, "config key flood")
})

test("prototype-key task names resolve to undefined, not Object.prototype", () => {
    // a preset link with taskName "__proto__" passes the string shape check;
    // the registry lookups are the guard that must not fail open
    for (const hostileName of ["__proto__", "constructor", "hasOwnProperty", "toString"]) {
        assert.equal(getTaskDefinition(hostileName), undefined, `getTaskDefinition(${hostileName})`)
        assert.equal(getTaskLibraryInfo(hostileName), undefined, `getTaskLibraryInfo(${hostileName})`)
    }
})

test("clampConfigToFields pins declared fields to their bounds and passes the rest through", () => {
    const stroop = taskDefinitions.stroop_short

    const clamped = clampConfigToFields(stroop, {
        trialsCount: 100000,
        timeoutMs: 1,
        practiceTrials: 4,
        undeclaredKey: 42
    })

    const bounds = Object.fromEntries(stroop.configFields.map((field) => [field.key, field]))
    assert.equal(clamped.trialsCount, bounds.trialsCount.max)
    assert.equal(clamped.timeoutMs, bounds.timeoutMs.min)
    assert.equal(clamped.practiceTrials, 4, "in-range values untouched")
    assert.equal(clamped.undeclaredKey, 42, "undeclared keys pass through")

    // non-finite numbers must not fail open past the bounds check
    const infinite = clampConfigToFields(stroop, { trialsCount: Infinity, timeoutMs: NaN })
    assert.equal(infinite.trialsCount, bounds.trialsCount.min)
    assert.equal(infinite.timeoutMs, bounds.timeoutMs.min)
})

test("validateConfig + clamp neutralizes an abusive create payload for every task", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const abusive: Record<string, number> = {}
        for (const field of definition.configFields) {
            abusive[field.key] = 10_000_000
        }
        const finalConfig = clampConfigToFields(definition, definition.validateConfig(abusive)) as Record<string, unknown>
        for (const field of definition.configFields) {
            const value = finalConfig[field.key]
            if (typeof value === "number") {
                assert.ok(value <= field.max, `${taskName}.${field.key}: ${value} exceeds declared max ${field.max}`)
                assert.ok(value >= field.min, `${taskName}.${field.key}: ${value} below declared min ${field.min}`)
            }
        }
    }
})
