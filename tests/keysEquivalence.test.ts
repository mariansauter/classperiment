import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { keyToken, matchesKey, responseIndex, type KeyLike } from "../src/lib/keys"
import { sideForKey as ampSide } from "../src/lib/tasks/affectMisattributionLogic"
import { sideForKey as afpSide } from "../src/lib/tasks/affectivePrimingLogic"
import { AAZ_FIELD_KEYS } from "../src/lib/tasks/approachAvoidanceZoomLogic"
import { colourForKey } from "../src/lib/tasks/contingencyLearningLogic"
import { sideForKey as drmSide } from "../src/lib/tasks/drmLogic"
import { ES_FIELD_KEYS } from "../src/lib/tasks/emotionalStroopMaterials"
import { sideForKey as ewmSide } from "../src/lib/tasks/emotionalWordMemoryLogic"
import { sideForKey as iatSide } from "../src/lib/tasks/iatLogic"
import { iorShapeForKey } from "../src/lib/tasks/inhibitionOfReturnLogic"
import { createKeyPressTracker } from "../src/lib/tasks/keyPressGuard"
import { slotValueForKey } from "../src/lib/tasks/letterSlots"
import { posnerShapeForKey } from "../src/lib/tasks/posnerCueingLogic"
import { ariaKeyShortcuts, matchResponseKey, routeResponseKey } from "../src/lib/tasks/responseFieldsLogic"
import { sideForKey as scmSide } from "../src/lib/tasks/schemaSceneLogic"
import { responseForKey } from "../src/lib/tasks/semanticPrimingLogic"
import { SPR_POOL } from "../src/lib/tasks/sperlingLogic"
import { directionForKey } from "../src/lib/tasks/visualMaskingLogic"
import { layoutMatrix, type MatrixEvent } from "./fixtures/keyboardLayouts"
import * as L from "./fixtures/legacyKeyMaps"

// v0.22.0 (Batch 7, module D): the oracle. For every response-key site the
// mapping before v0.22.0 (tests/fixtures/legacyKeyMaps.ts, verbatim copies)
// and the mapping now (the migrated helpers where they live in a .ts file,
// else the runner's new lines, copied here and pinned against the runner's
// source below) give identical outputs over the FULL US and German matrices:
// every code of a full keyboard (letters, digits, punctuation and umlaut
// keys, dead keys, named keys, modifiers on their own, F1–F12, the numeric
// keypad) × Shift × each modifier (Ctrl, Meta, Alt, Mac Option, German AltGr
// as Windows reports it and as Linux/ChromeOS report it) × repeat, Num Lock
// off, synthetic { key } events without code (isTrusted false) and Android's
// empty code.
// The tests cannot import the .tsx runners, so this proves the mapping; the
// runner wiring is proven by the source pins, the grep ban
// (tests/keysGuard.test.ts) and the browser key-press check.

const ROOT = path.resolve(__dirname, "..", "..")
const source = (file: string) => fs.readFileSync(path.join(ROOT, "src", "lib", "tasks", file), "utf8")

const US = layoutMatrix("US-QWERTY")
const DE = layoutMatrix("DE-QWERTZ")
const DVORAK = layoutMatrix("Dvorak")
const MATRIX: readonly MatrixEvent[] = [...US, ...DE]

const PHYSICAL_ALSO = { mode: "physicalAlso" as const }
const CODE_FIRST = { mode: "codeFirst" as const }
const tok = (e: KeyLike) => keyToken(e) ?? ""

interface Site {
    name: string
    group: "a" | "b" | "c" | "d" | "e" | "f"
    legacy: (e: MatrixEvent) => unknown
    modern: (e: MatrixEvent) => unknown
}

// group a: the runners' maps with token keys (pinned against the sources below)
const lowerMap = (map: Readonly<Record<string, unknown>>) => Object.fromEntries(Object.entries(map).map(([key, value]) => [key.toLowerCase(), value]))
const GROUP_A_RUNNERS = Object.keys(L.GROUP_A_MAPS)
const NEW_MAPS: Record<string, Record<string, unknown>> = Object.fromEntries(GROUP_A_RUNNERS.map((name) => [name, lowerMap(L.GROUP_A_MAPS[name])]))

const SRT_TOKENS = [{ token: "f", position: 0 }, { token: "g", position: 1 }, { token: "h", position: 2 }, { token: "j", position: 3 }]
const PLM_KEYS: Record<string, string> = { f: "different", j: "same" }
const RTE_KEYS = new Set(["j", "space", "enter"])
const FJ_TOKENS = [["f"], ["j"]]

const NEW_FIELD_LISTS: Record<string, { keys: ReadonlyArray<readonly string[]>; mode?: "physicalAlso" }> = {
    emotional_face_search: { keys: [["f"], ["j"]] },
    valence_contingency: { keys: [["f"], ["j"]] },
    four_deck_learning_main: { keys: [["f"], ["g"], ["h"], ["j"]] },
    four_deck_learning_practice: { keys: [["f", "g", "h", "j"]] },
    emotional_stroop: { keys: ES_FIELD_KEYS },
    approach_avoidance_zoom: { keys: AAZ_FIELD_KEYS, mode: "physicalAlso" },
    emotional_dot_probe: { keys: FJ_TOKENS, mode: "physicalAlso" },
    habituation_sensitisation: { keys: FJ_TOKENS, mode: "physicalAlso" },
    oddball: { keys: FJ_TOKENS, mode: "physicalAlso" },
    prior_entry: { keys: FJ_TOKENS, mode: "physicalAlso" },
    psychological_refractory_period: { keys: [["d"], ["f"], ["j"], ["k"]], mode: "physicalAlso" },
    response_priming: { keys: FJ_TOKENS, mode: "physicalAlso" },
    retrieval_induced_forgetting: { keys: FJ_TOKENS, mode: "physicalAlso" },
    snarc: { keys: FJ_TOKENS, mode: "physicalAlso" },
    change_blindness: { keys: [["space", "enter"]], mode: "physicalAlso" }
}

const SITES: Site[] = [
    // group a
    ...GROUP_A_RUNNERS.map((name): Site => ({ name, group: "a", legacy: L.legacyGroupA(L.GROUP_A_MAPS[name]), modern: (e) => NEW_MAPS[name][tok(e)] })),
    { name: "serial_reaction_time", group: "a", legacy: L.legacySerialReactionTime, modern: (e) => SRT_TOKENS.find((item) => item.token === tok(e))?.position ?? null },
    { name: "psychomotor_vigilance", group: "a", legacy: L.legacyPsychomotorVigilance, modern: (e) => ["j", "space", "enter"].includes(tok(e)) },
    { name: "donders_response_types (fixation)", group: "a", legacy: L.legacyDondersFixation, modern: (e) => ["f", "j", "space", "enter"].includes(tok(e)) },
    { name: "donders_response_types (choice)", group: "a", legacy: L.legacyDondersChoice, modern: (e) => (tok(e) === "f" ? "left" : tok(e) === "j" ? "right" : null) },
    { name: "donders_response_types (go)", group: "a", legacy: L.legacyDondersGo, modern: (e) => (["j", "space", "enter"].includes(tok(e)) ? "go" : null) },
    { name: "attentional_blink", group: "a", legacy: L.legacyAttentionalBlink, modern: (e) => { const num = parseInt(tok(e)); return isNaN(num) || ![2, 3, 4, 5, 6, 7, 8, 9].includes(num) ? null : num } },
    { name: "symbol_digit_substitution", group: "a", legacy: L.legacySymbolDigit, modern: (e) => { const response = Number(tok(e)); return [1, 2, 3, 4].includes(response) ? response : null } },
    { name: "digit_span_legacy", group: "a", legacy: L.legacyDigitSpanLegacy, modern: (e) => { const t = tok(e); return /^\d$/.test(t) ? `digit:${Number(t)}` : t === "backspace" ? "backspace" : t === "enter" ? "submit" : null } },
    { name: "posner_cueing", group: "a", legacy: (e) => L.legacyPosnerShape(e.key), modern: (e) => posnerShapeForKey(tok(e)) },
    { name: "inhibition_of_return", group: "a", legacy: (e) => L.legacyPosnerShape(e.key), modern: (e) => iorShapeForKey(tok(e)) },
    // group b
    { name: "affective_priming", group: "b", legacy: (e) => L.legacyAffectivePrimingSide(e.key), modern: (e) => afpSide(e) },
    { name: "iat_flowers_insects", group: "b", legacy: (e) => L.legacyIatSide(e.key), modern: (e) => iatSide(e) },
    { name: "semantic_priming", group: "b", legacy: (e) => L.legacySemanticResponse(e.key), modern: (e) => responseForKey(e) },
    { name: "contingency_learning", group: "b", legacy: (e) => L.legacyColourForKey(e.key), modern: (e) => colourForKey(e) },
    { name: "posner_letter_match", group: "b", legacy: L.legacyPosnerLetterMatch, modern: (e) => (e.repeat ? undefined : PLM_KEYS[keyToken(e) ?? ""]) },
    { name: "location_probability", group: "b", legacy: L.legacyLocationProbability, modern: (e) => { if (e.repeat) return null; const key = keyToken(e); return key === "f" ? "left" : key === "j" ? "right" : null } },
    { name: "redundant_target", group: "b", legacy: L.legacyRedundantTarget, modern: (e) => { const key = keyToken(e); if (key === null || !RTE_KEYS.has(key)) return null; if (e.ctrlKey || e.metaKey || e.altKey) return null; return key } },
    { name: "transitive_inference / weather_prediction", group: "b", legacy: L.legacyFjLower, modern: (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return null; const key = keyToken(e); return key !== "f" && key !== "j" ? null : key } },
    { name: "truth_effect filler", group: "b", legacy: L.legacyTruthFiller, modern: (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return null; const key = keyToken(e); if (key !== "f" && key !== "j") return null; return key === "f" ? "even" : "odd" } },
    { name: "sperling_partial_report", group: "b", legacy: (e) => (e.ctrlKey || e.metaKey || e.altKey ? null : L.legacySlotValueForKey(e.key, SPR_POOL)), modern: (e) => (e.ctrlKey || e.metaKey || e.altKey ? null : slotValueForKey(e, SPR_POOL)) },
    // groups c and d: the answer fields
    ...Object.keys(NEW_FIELD_LISTS).map((name): Site => ({
        name,
        group: L.LEGACY_FIELD_LISTS[name].some((entries) => entries.some((entry) => /^(Key|Space|Numpad)/.test(entry))) ? "d" : "c",
        legacy: (e) => L.legacyMatchResponseKey(L.LEGACY_FIELD_LISTS[name], e),
        modern: (e) => matchResponseKey(NEW_FIELD_LISTS[name].keys, e, NEW_FIELD_LISTS[name].mode)
    })),
    { name: "affect_misattribution", group: "d", legacy: L.legacyCodeFirstSide, modern: (e) => ampSide(e) },
    { name: "gabor_contrast", group: "d", legacy: L.legacyCodeFirstSide, modern: (e) => { const field = responseIndex(e, FJ_TOKENS, { mode: "physicalAlso", physicalFirst: true }); return field === 0 ? "left" : field === 1 ? "right" : null } },
    { name: "drm_false_recognition", group: "d", legacy: L.legacyUnionSide, modern: (e) => drmSide(e) },
    { name: "emotional_word_memory", group: "d", legacy: L.legacyUnionSide, modern: (e) => ewmSide(e) },
    { name: "schema_scene_memory", group: "d", legacy: L.legacyUnionSide, modern: (e) => scmSide(e) },
    { name: "operant_fixed_schedules (space)", group: "d", legacy: L.legacyIsSpaceKey, modern: (e) => matchesKey(e, ["space"], PHYSICAL_ALSO) },
    // group e
    { name: "digit_span", group: "e", legacy: L.legacyDigitSpan, modern: (e) => { if (typeof e.key !== "string" || e.ctrlKey || e.metaKey || e.altKey) return null; const token = keyToken(e); return token !== null && /^\d$/.test(token) ? `digit:${Number(token)}` : token === "backspace" ? "delete" : token === "enter" ? "submit" : null } },
    { name: "card_sorting", group: "e", legacy: L.legacyCardSorting, modern: (e) => (e.repeat || e.ctrlKey || e.metaKey || e.altKey ? -1 : ["1", "2", "3", "4"].indexOf(keyToken(e) ?? "")) },
    ...[[1, 2, 3], [1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]].map((values): Site => ({
        name: `TimedRatingScale digitKeys ${values.join("")}`,
        group: "e",
        legacy: (e) => L.legacyRatingDigit(e, values),
        modern: (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return -1; const token = keyToken(e); if (token === null || !/^[0-9]$/.test(token)) return -1; return values.indexOf(Number(token)) }
    })),
    { name: "TimedRatingScale (the scale's own onKeyDown)", group: "e", legacy: L.legacyRatingDigitDefaultBranch, modern: (e) => /^[0-9]$/.test(keyToken(e) ?? "") },
    // group f
    { name: "emotional_attentional_blink", group: "f", legacy: L.legacyEabChoice, modern: (e) => { const token = keyToken(e, CODE_FIRST); const digit = token !== null && /^[1-5]$/.test(token) ? token : null; return digit === null ? null : digit === "5" ? "dontKnow" : Number(digit) - 1 } },
    { name: "visual_masking", group: "f", legacy: L.legacyMaskingDirection, modern: (e) => directionForKey(e) }
]

function compare(site: Site, events: readonly MatrixEvent[]): string[] {
    const failures: string[] = []
    for (const event of events) {
        const before = site.legacy(event)
        const after = site.modern(event)
        if (JSON.stringify(before) !== JSON.stringify(after)) failures.push(`${event.label}: ${JSON.stringify(before)} → ${JSON.stringify(after)}`)
    }
    return failures
}

test("the oracle covers every group and runs over the full US and German matrices", () => {
    const groups = new Set(SITES.map((site) => site.group))
    assert.deepEqual([...groups].sort(), ["a", "b", "c", "d", "e", "f"])
    assert.equal(SITES.filter((site) => site.group === "a").length, 21 + 10, "the 21 map runners and the 8 others (donders three times)")
    assert.ok(MATRIX.length > 4000, String(MATRIX.length))
    // Backspace reaches the two digit-span sites, AltGr on Linux every site
    assert.ok(MATRIX.some((event) => event.key === "Backspace" && event.code === "Backspace" && !event.ctrlKey && !event.altKey && !event.metaKey))
    assert.ok(MATRIX.some((event) => event.label.includes("AltGr-Linux") && event.key === "đ"))
})

test("oracle: Backspace deletes in both digit spans as before", () => {
    const backspace = MATRIX.filter((event) => event.key === "Backspace")
    assert.ok(backspace.length > 10)
    for (const name of ["digit_span", "digit_span_legacy"]) {
        const site = SITES.find((entry) => entry.name === name)
        assert.ok(site, name)
        assert.equal(compare(site, backspace).length, 0, name)
        assert.ok(backspace.some((event) => site.modern(event) !== null), `${name}: Backspace is a response key`)
    }
})

test("oracle: the code-first helpers (affect misattribution, Gabor) let the physical key win as before on any layout", () => {
    // a layout that prints f on the physical J key and j on the physical F key
    const crossed: MatrixEvent[] = [
        { key: "f", code: "KeyJ", isTrusted: true, label: "f on KeyJ" },
        { key: "j", code: "KeyF", isTrusted: true, label: "j on KeyF" },
        { key: "F", code: "KeyJ", shiftKey: true, isTrusted: true, label: "F on KeyJ" },
        { key: "f", code: "KeyG", isTrusted: true, label: "f on KeyG" },
        { key: "j", code: "KeyH", isTrusted: true, label: "j on KeyH" }
    ]
    for (const name of ["affect_misattribution", "gabor_contrast"]) {
        const site = SITES.find((entry) => entry.name === name)
        assert.ok(site, name)
        const failures = compare(site, crossed)
        assert.equal(failures.length, 0, `${name}: ${failures.join("; ")}`)
    }
})

for (const site of SITES) {
    test(`oracle ${site.group}: ${site.name} maps every US and German key as before`, () => {
        const failures = compare(site, MATRIX)
        assert.equal(failures.length, 0, failures.slice(0, 12).join("\n"))
    })
}

test("oracle: Dvorak gives the same result as before at every site", () => {
    const failures = SITES.flatMap((site) => compare(site, DVORAK).map((failure) => `${site.name} ${failure}`))
    assert.equal(failures.length, 0, failures.slice(0, 12).join("\n"))
})

test("oracle: the aria-keyshortcuts of every field list are unchanged", () => {
    for (const name of Object.keys(NEW_FIELD_LISTS)) {
        const before = L.LEGACY_FIELD_LISTS[name].map((entries) => L.legacyAriaKeyShortcuts(entries))
        const after = NEW_FIELD_LISTS[name].keys.map((entries) => ariaKeyShortcuts(entries))
        assert.deepEqual(after, before, name)
    }
})

// the held-key guard: every press after every press (US and German, with and
// without Shift, plus the rails), the route of the second press as before
const PAIR_EVENTS = MATRIX.filter((event) => !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat && event.code !== "")

test("oracle: the key-press tracker and the field route block, hold and press as before for every pair of keys", () => {
    const lists = ["emotional_face_search", "psychological_refractory_period", "approach_avoidance_zoom", "four_deck_learning_main", "change_blindness"]
    let pairs = 0
    for (const name of lists) {
        const { keys, mode } = NEW_FIELD_LISTS[name]
        const legacyKeys = L.LEGACY_FIELD_LISTS[name]
        for (const first of PAIR_EVENTS) {
            for (const second of PAIR_EVENTS) {
                const oldTracker = L.legacyCreateKeyPressTracker(() => 0)
                const newTracker = createKeyPressTracker(() => 0)
                const a1 = L.legacyRouteResponseKey(legacyKeys, oldTracker, first, true)
                const b1 = routeResponseKey(keys, newTracker, first, true, mode)
                const a2 = L.legacyRouteResponseKey(legacyKeys, oldTracker, second, true)
                const b2 = routeResponseKey(keys, newTracker, second, true, mode)
                pairs++
                if (JSON.stringify([a1, a2]) !== JSON.stringify([b1, b2])) {
                    assert.fail(`${name}: ${first.label} then ${second.label}: ${JSON.stringify([a1, a2])} → ${JSON.stringify([b1, b2])}`)
                }
            }
        }
    }
    assert.ok(pairs > 100000, String(pairs))
})

test("oracle: the IAT, transitive inference and weather matchers of isOtherHeld block as before", () => {
    const matchers: Array<[string, (key: string) => boolean, (token: string) => boolean]> = [
        ["iat", (key) => L.legacyIatSide(key) !== null, (token) => iatSide(token) !== null],
        ["transitive inference / weather", L.legacyIsAnswerKey, (token) => token === "f" || token === "j"]
    ]
    for (const [name, oldMatch, newMatch] of matchers) {
        for (const first of PAIR_EVENTS) {
            for (const second of PAIR_EVENTS) {
                const oldTracker = L.legacyCreateKeyPressTracker(() => 0)
                const newTracker = createKeyPressTracker(() => 0)
                const oldFresh = [oldTracker.keyDown(first), oldTracker.keyDown(second)]
                const newFresh = [newTracker.keyDown(first), newTracker.keyDown(second)]
                assert.deepEqual(newFresh, oldFresh, `${name} fresh: ${first.label} / ${second.label}`)
                const before = oldTracker.isOtherHeld(second, oldMatch)
                const after = newTracker.isOtherHeld(second, newMatch)
                if (before !== after) assert.fail(`${name}: ${first.label} held, ${second.label}: ${before} → ${after}`)
            }
        }
    }
})

// the runners' new lines (the modern side above) exactly as they stand in the sources
const SOURCE_PINS: Array<[string, string]> = [
    ["serial_reaction_time.tsx", "const responseEntry = RESPONSE_KEYS.find((item) => item.token === keyValue)"],
    ["serial_reaction_time.tsx", "const keydown = (event: KeyboardEvent) => handleInput(keyToken(event) ?? \"\")"],
    ["psychomotor_vigilance.tsx", "if (![\"j\", \"space\", \"enter\"].includes(keyValue)) return"],
    ["donders_response_types.tsx", "if ([\"f\", \"j\", \"space\", \"enter\"].includes(key)) {"],
    ["donders_response_types.tsx", "} else if ([\"j\", \"space\", \"enter\"].includes(key)) {"],
    ["attentional_blink.tsx", "const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? \"\")"],
    ["attentional_blink.tsx", "const num = parseInt(keyVal)"],
    ["symbol_digit_substitution.tsx", "const response = Number(keyValue)"],
    ["digit_span_legacy.tsx", "const keydown = (event: KeyboardEvent) => handleResponseKey(keyToken(event) ?? \"\")"],
    ["digit_span_legacy.tsx", "if (keyValue === \"backspace\") {"],
    ["digit_span_legacy.tsx", "if (keyValue === \"enter\") {"],
    ["posner_cueing.tsx", "const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? \"\")"],
    ["inhibition_of_return.tsx", "const keydown = (e: KeyboardEvent) => handleInput(keyToken(e) ?? \"\")"],
    ["affective_priming.tsx", "const side = sideForKey(event)"],
    ["iat_flowers_insects.tsx", "const side = sideForKey(event)"],
    ["iat_flowers_insects.tsx", "if (keyGuard.isOtherHeld(event, (token) => sideForKey(token) !== null)) return"],
    ["semantic_priming.tsx", "const response = responseForKey(event)"],
    ["contingency_learning.tsx", "const colour = colourForKey(event)"],
    ["sperling_partial_report.tsx", "const value = slotValueForKey(event, SPR_POOL)"],
    ["posner_letter_match.tsx", "const RESPONSE_KEYS: Record<string, \"same\" | \"different\"> = { f: \"different\", j: \"same\" }"],
    ["posner_letter_match.tsx", "const response = RESPONSE_KEYS[keyToken(event) ?? \"\"]"],
    ["location_probability.tsx", "const key = keyToken(event)\n            const response = key === \"f\" ? \"left\" : key === \"j\" ? \"right\" : null"],
    ["redundant_target.tsx", "const RESPONSE_KEYS = new Set([\"j\", \"space\", \"enter\"])"],
    ["redundant_target.tsx", "const key = keyToken(event)\n            if (key === null || !RESPONSE_KEYS.has(key)) return"],
    ["redundant_target.tsx", "if (key === \"space\") return target.closest("],
    ["redundant_target.tsx", "if (key === \"enter\") return target.closest("],
    ["transitive_inference.tsx", "const key = keyToken(event)\n            if (key !== \"f\" && key !== \"j\") return"],
    ["weather_prediction.tsx", "const key = keyToken(event)\n            if (key !== \"f\" && key !== \"j\") return"],
    ["truth_effect.tsx", "const key = keyToken(event)\n            if (key !== \"f\" && key !== \"j\") return"],
    ["gabor_contrast.tsx", "const field = responseIndex(event, SIDE_KEYS, { mode: \"physicalAlso\", physicalFirst: true })"],
    ["gabor_contrast.tsx", "const SIDE_KEYS: ReadonlyArray<readonly string[]> = [[\"f\"], [\"j\"]]"],
    ["emotional_face_search.tsx", "keys: [[\"f\"], [\"j\"]],"],
    ["valence_contingency.tsx", "const RESPONSE_KEYS: ReadonlyArray<readonly string[]> = [[\"f\"], [\"j\"]]"],
    ["four_deck_learning.tsx", "const MAIN_KEYS: ReadonlyArray<readonly string[]> = [[\"f\"], [\"g\"], [\"h\"], [\"j\"]]"],
    ["four_deck_learning.tsx", "const PRACTICE_KEYS: ReadonlyArray<readonly string[]> = [[\"f\", \"g\", \"h\", \"j\"]]"],
    ["emotional_stroop.tsx", "keys: ES_FIELD_KEYS,"],
    ["approach_avoidance_zoom.tsx", "keys: AAZ_FIELD_KEYS,\n        keyMode: \"physicalAlso\","],
    ["psychological_refractory_period.tsx", "const FIELD_KEYS: ReadonlyArray<readonly string[]> = [[\"d\"], [\"f\"], [\"j\"], [\"k\"]]"],
    ["psychological_refractory_period.tsx", "useResponseFields({ keys: FIELD_KEYS, keyMode: \"physicalAlso\","],
    ["retrieval_induced_forgetting.tsx", "useResponseFields({ keys: FIELD_KEYS, keyMode: \"physicalAlso\","],
    ["change_blindness.tsx", "const FOUND_KEYS: ReadonlyArray<readonly string[]> = [[\"space\", \"enter\"]]"],
    ["change_blindness.tsx", "keys: keysActive ? FOUND_KEYS : NO_KEYS, keyMode: \"physicalAlso\","],
    ["operant_fixed_schedules.tsx", "return matchesKey(event, [\"space\"], { mode: \"physicalAlso\" })"],
    ["digit_span.tsx", "const token = keyToken(event)\n            if (token !== null && /^\\d$/.test(token)) {"],
    ["digit_span.tsx", "} else if (token === \"backspace\") {"],
    ["digit_span.tsx", "} else if (token === \"enter\") {"],
    ["card_sorting.tsx", "const pile = RESPONSE_KEYS.indexOf(keyToken(event) ?? \"\")"],
    ["TimedRatingScale.tsx", "const token = keyToken(event)\n            if (token === null || !/^[0-9]$/.test(token)) return"],
    ["TimedRatingScale.tsx", "const index = values.indexOf(Number(token))"],
    ["TimedRatingScale.tsx", "if (digitKeys && /^[0-9]$/.test(keyToken(event) ?? \"\")) return"],
    ["emotional_attentional_blink.tsx", "const token = keyToken(event, { mode: \"codeFirst\" })"]
]

test("the runners' new key lines stand in their sources as the oracle reads them", () => {
    for (const [file, line] of SOURCE_PINS) {
        assert.ok(source(file).replace(/\r\n/g, "\n").includes(line), `${file}: ${line}`)
    }
    for (const name of ["emotional_dot_probe", "habituation_sensitisation", "oddball", "prior_entry", "response_priming", "snarc"]) {
        const text = source(`${name}.tsx`).replace(/\r\n/g, "\n")
        assert.ok(text.includes("const FIELD_KEYS: ReadonlyArray<readonly string[]> = [[\"f\"], [\"j\"]]"), name)
        assert.ok(/useResponseFields\(\{ keys: FIELD_KEYS, keyMode: "physicalAlso",/.test(text), name)
    }
})

// group a: each runner's map literal (token keys, the same values) and its keydown line
test("group a: every runner's map has the legacy entries with token keys, and its keydown passes the token", () => {
    const normalize = (text: string) => text.replace(/[\s'"]/g, "")
    for (const name of GROUP_A_RUNNERS) {
        const text = source(`${name}.tsx`).replace(/\r\n/g, "\n")
        const head = /const (\w+): Record<string, [^=]+= \{/.exec(text)
        assert.ok(head, name)
        // the literal up to its matching brace
        let depth = 1
        let end = head.index + head[0].length
        while (depth > 0 && end < text.length) {
            if (text[end] === "{") depth++
            else if (text[end] === "}") depth--
            end++
        }
        const decl = [head[0], head[1], text.slice(head.index + head[0].length, end - 1)]
        const entries = [...decl[2].matchAll(/(?:^|[\s,{])'?([a-zA-Z])'?:\s*('[^']*'|"[^"]*"|\{[^}]*\})/g)].map((match) => [match[1], normalize(match[2])])
        const expected = Object.entries(L.GROUP_A_MAPS[name]).map(([key, value]) => [key.toLowerCase(), normalize(JSON.stringify(value))])
        assert.deepEqual(entries, expected, name)
        assert.ok(text.includes(`${decl[1]}[keyVal]`) || text.includes(`${decl[1]}[keyValue]`), `${name}: the lookup takes the token as it is`)
        assert.ok(/const keydown = \((e|event): KeyboardEvent\) => handleInput\(keyToken\(\1\) \?\? ""\)/.test(text), `${name}: the keydown line`)
    }
})

// new behaviour beyond US and German keyboards (not part of the zero-change proof)
test("new: the physical F and J answer on Russian, Hindi and CJK layouts; AZERTY digits without Shift", () => {
    assert.equal(iatSide({ key: "а", code: "KeyF", isTrusted: true }), "left")
    assert.equal(afpSide({ key: "о", code: "KeyJ", isTrusted: true }), "J")
    assert.equal(responseForKey({ key: "Process", code: "KeyF", isTrusted: true }), "word")
    assert.equal(colourForKey({ key: "ы", code: "KeyS", isTrusted: true }), "blue")
    assert.equal(matchResponseKey(FJ_TOKENS, { key: "ि", code: "KeyF" }), 0)
    assert.equal(slotValueForKey({ key: "и", code: "KeyB", isTrusted: true }, SPR_POOL), SPR_POOL.includes("B") ? "B" : null)
    assert.equal(posnerShapeForKey(keyToken({ key: "а", code: "KeyF" }) ?? ""), "up")
    assert.equal(directionForKey({ key: "&", code: "Digit1" }), "up", "code first as before")
    assert.equal(keyToken({ key: "&", code: "Digit1" }), "1", "AZERTY digit row without Shift in standard mode")
})

test("new: the held-key guard blocks the other key on a Russian layout (tokens), US and German unchanged", () => {
    const tracker = createKeyPressTracker(() => 0)
    tracker.keyDown({ key: "а", code: "KeyF", isTrusted: true })
    assert.equal(tracker.isOtherHeld({ key: "о", code: "KeyJ", isTrusted: true }, (token) => iatSide(token) !== null), true, "Russian: F held, J blocked")
    const legacy = L.legacyCreateKeyPressTracker(() => 0)
    legacy.keyDown({ key: "а", code: "KeyF", isTrusted: true })
    assert.equal(legacy.isOtherHeld({ key: "о", code: "KeyJ", isTrusted: true }, (key) => L.legacyIatSide(key) !== null), false, "before v0.22.0 the Russian layout was never blocked")
    const fields = createKeyPressTracker(() => 0)
    routeResponseKey(FJ_TOKENS, fields, { key: "а", code: "KeyF", isTrusted: true }, true)
    assert.equal(routeResponseKey(FJ_TOKENS, fields, { key: "о", code: "KeyJ", isTrusted: true }, true).route, "blocked")
    const ime = createKeyPressTracker(() => 0)
    routeResponseKey(FJ_TOKENS, ime, { key: "Process", code: "KeyJ", isTrusted: true }, true)
    assert.equal(routeResponseKey(FJ_TOKENS, ime, { key: "Process", code: "KeyF", isTrusted: true }, true).route, "blocked", "an input method")
})
