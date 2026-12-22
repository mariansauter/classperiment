import assert from "node:assert/strict"
import test from "node:test"

import { createKeyPressTracker } from "../src/lib/tasks/keyPressGuard"
import { applyPress, ariaKeyShortcuts, classifyPress, createOpening, isAssistiveClick, isHeldFieldKey, isModifierChord, isPrimaryPress, matchResponseKey, plausibleStamp, pointerMethod, routeResponseKey, type ResponseOpening } from "../src/lib/tasks/responseFieldsLogic"

const FJ = [["f"], ["j"]]
const DIGITS = [["1", "Numpad1"], ["2", "Numpad2"], ["3", "Numpad3"], ["4", "Numpad4"], ["5", "Numpad5"]]

test("matchResponseKey: event.key case-insensitively", () => {
    assert.equal(matchResponseKey(FJ, { key: "f" }), 0)
    assert.equal(matchResponseKey(FJ, { key: "F" }), 0, "Shift or Caps Lock")
    assert.equal(matchResponseKey(FJ, { key: "J", code: "KeyJ" }), 1)
    assert.equal(matchResponseKey([["F"]], { key: "f" }), 0, "an upper-case entry matches too")
})

test("matchResponseKey: event.code exactly, the numpad, two keys per field", () => {
    assert.equal(matchResponseKey([["KeyF"], ["KeyJ"]], { key: "a", code: "KeyF" }), 0, "the physical key whatever the layout")
    assert.equal(matchResponseKey([["KeyF"]], { key: "f", code: "keyf" }), -1, "code is matched exactly")
    assert.equal(matchResponseKey(DIGITS, { key: "3", code: "Digit3" }), 2, "the top row by key")
    assert.equal(matchResponseKey(DIGITS, { key: "3", code: "Numpad3" }), 2, "the numpad by key")
    assert.equal(matchResponseKey([["Numpad5"]], { key: "Clear", code: "Numpad5" }), 0, "the numpad without Num Lock by code")
    assert.equal(matchResponseKey(DIGITS, { key: "5" }), 4)
    assert.equal(matchResponseKey([["f", "KeyF"], ["j", "KeyJ"]], { key: "j" }), 1)
})

test("matchResponseKey: no match", () => {
    assert.equal(matchResponseKey(FJ, { key: "g", code: "KeyG" }), -1)
    assert.equal(matchResponseKey(FJ, { key: "Enter" }), -1)
    assert.equal(matchResponseKey(DIGITS, { key: "6", code: "Digit6" }), -1)
    assert.equal(matchResponseKey([], { key: "f" }), -1)
    assert.equal(matchResponseKey([[""]], { key: "", code: "" }), -1, "an empty entry never matches")
})

test("plausibleStamp: implausible event times fall back to now", () => {
    const now = 5000
    assert.equal(plausibleStamp(0, now), now, "0")
    assert.equal(plausibleStamp(Number.NaN, now), now, "NaN")
    assert.equal(plausibleStamp(-20, now), now, "negative")
    assert.equal(plausibleStamp(5002, now), now, "in the future")
    assert.equal(plausibleStamp(Number.POSITIVE_INFINITY, now), now, "infinite")
    assert.equal(plausibleStamp(4987.25, now), 4987.25, "plausible: kept")
    assert.equal(plausibleStamp(5001, now), 5001, "within a millisecond of now: kept")
})

test("classifyPress: closed or before the onset → early; the first after → answer", () => {
    assert.equal(classifyPress(null, 1000), "early", "closed")
    const opening: ResponseOpening = { acceptFrom: 1000, closesAt: null, answered: false }
    assert.equal(classifyPress(opening, 999.9), "early", "before the onset")
    assert.equal(classifyPress(opening, 1000), "answer", "at the onset")
    assert.equal(classifyPress(opening, 1350), "answer")
    assert.equal(classifyPress(opening, Number.NaN), "early", "an invalid stamp never answers")
})

test("classifyPress: after the answer → extra; at or after closesAt → late; a new opening resets", () => {
    const answered: ResponseOpening = { acceptFrom: 1000, closesAt: 2800, answered: true }
    assert.equal(classifyPress(answered, 1400), "extra", "a double tap")
    assert.equal(classifyPress(answered, 2900), "extra", "after the answer even past the deadline")
    const open: ResponseOpening = { acceptFrom: 1000, closesAt: 2800, answered: false }
    assert.equal(classifyPress(open, 2799.9), "answer", "just before the deadline")
    assert.equal(classifyPress(open, 2800), "late", "at the deadline")
    assert.equal(classifyPress(open, 3100), "late", "after it")
    assert.equal(classifyPress({ acceptFrom: 4000, closesAt: 5800, answered: false }, 4100), "answer", "a new opening has its own answer")
    assert.equal(classifyPress({ acceptFrom: 4000, closesAt: 5800, answered: false }, 3900), "early", "a press before the new onset is early")
})

test("pointerMethod and isPrimaryPress", () => {
    assert.equal(pointerMethod("mouse"), "mouse")
    assert.equal(pointerMethod("touch"), "touch")
    assert.equal(pointerMethod("pen"), "pen")
    assert.equal(pointerMethod(""), "mouse", "unknown → mouse")
    assert.equal(pointerMethod("kinect"), "mouse")
    assert.equal(isPrimaryPress({ button: 0 }), true, "mouse left, pen tip, touch contact")
    for (const button of [1, 2, 3, 4, 5, -1]) assert.equal(isPrimaryPress({ button }), false, `button ${button}`)
})

test("isAssistiveClick: only a click without a pointer press before it answers (never the click that ends a tap)", () => {
    // assistive technology, element.click(), keyboard activation: a PointerEvent with pointerType "" (Chromium)
    assert.equal(isAssistiveClick({ detail: 0, pointerType: "" }, false), true)
    // a plain MouseEvent without pointerType (dispatched, or a browser whose click is no PointerEvent)
    assert.equal(isAssistiveClick({ detail: 0 }, false), true)
    // the click at the end of a tap whose pointerdown was prevented: Chromium gives it detail 0 and names the pointer
    for (const pointerType of ["touch", "mouse", "pen"]) assert.equal(isAssistiveClick({ detail: 0, pointerType }, false), false, pointerType)
    // also when the contact began before the onset (its pointerdown was early): the release never answers
    assert.equal(isAssistiveClick({ detail: 0, pointerType: "touch" }, true), false)
    // a browser without pointerType on click: a pointerdown on the field since its last click marks the pointer's click
    assert.equal(isAssistiveClick({ detail: 0 }, true), false)
    assert.equal(isAssistiveClick({ detail: 0, pointerType: "" }, true), false, "a pointer press still waiting for its click wins")
    // a counted click (detail >= 1) is a pointer's click: its pointerdown counted
    for (const detail of [1, 2, 3]) {
        assert.equal(isAssistiveClick({ detail, pointerType: "" }, false), false, `detail ${detail}`)
        assert.equal(isAssistiveClick({ detail }, false), false, `detail ${detail}, no pointerType`)
    }
    assert.equal(isAssistiveClick({ detail: 0, pointerType: undefined }, false), true, "pointerType missing = unknown")
    assert.equal(isAssistiveClick({ detail: 0, pointerType: 7 }, false), true, "a non-string pointerType = unknown")
})

test("isModifierChord and ariaKeyShortcuts", () => {
    assert.equal(isModifierChord({}), false)
    assert.equal(isModifierChord({ ctrlKey: true }), true)
    assert.equal(isModifierChord({ metaKey: true }), true)
    assert.equal(isModifierChord({ altKey: true }), true)
    assert.equal(ariaKeyShortcuts(["f"]), "F")
    assert.equal(ariaKeyShortcuts(["1", "Numpad1"]), "1", "the numpad code names the same key once")
    assert.equal(ariaKeyShortcuts(["KeyJ", "j"]), "J")
    assert.equal(ariaKeyShortcuts(["Digit5"]), "5")
    assert.equal(ariaKeyShortcuts([" "]), "Space")
    assert.equal(ariaKeyShortcuts(["ShiftLeft"]), "", "a code without a key name")
})

// a trusted keydown/keyup as the browser gives it
function down(key: string, code: string, repeat = false) {
    return { key, code, repeat, isTrusted: true }
}

test("isHeldFieldKey: a held key by its name, code entries by the key they name", () => {
    assert.equal(isHeldFieldKey(FJ, "f"), true)
    assert.equal(isHeldFieldKey(FJ, "F"), true, "held with Shift")
    assert.equal(isHeldFieldKey(FJ, "g"), false)
    assert.equal(isHeldFieldKey([["KeyF"], ["KeyJ"]], "f"), true, "a code-only list: KeyF names f")
    assert.equal(isHeldFieldKey([["KeyF"], ["KeyJ"]], "j"), true)
    assert.equal(isHeldFieldKey([["KeyF"], ["KeyJ"]], "g"), false)
    assert.equal(isHeldFieldKey([["Numpad1"], ["Digit2"]], "1"), true, "numpad and top-row codes name their digit")
    assert.equal(isHeldFieldKey([["Numpad1"], ["Digit2"]], "2"), true)
    assert.equal(isHeldFieldKey([["Numpad1"]], "3"), false)
    assert.equal(isHeldFieldKey(FJ, ""), false, "no key")
    assert.equal(isHeldFieldKey([["ShiftLeft"]], "shift"), false, "a code without a key name never matches by name")
})

test("routeResponseKey: chords ignored and untracked; other keys fresh with field -1; held keys never press", () => {
    const tracker = createKeyPressTracker(() => 0)
    assert.deepEqual(routeResponseKey(FJ, tracker, { ...down("f", "KeyF"), ctrlKey: true }, false), { fresh: false, field: -1, route: "ignored" })
    assert.equal(tracker.isHeld(down("f", "KeyF")), false, "a chord is not tracked")
    assert.deepEqual(routeResponseKey(FJ, tracker, down("g", "KeyG"), false), { fresh: true, field: -1, route: "other" }, "the runner may use fresh for its own key")
    assert.deepEqual(routeResponseKey(FJ, tracker, down("g", "KeyG"), false), { fresh: false, field: -1, route: "other" }, "G still held: not fresh")
    // F goes down before the onset, then repeats (flagged and unflagged)
    assert.deepEqual(routeResponseKey(FJ, tracker, down("f", "KeyF"), false), { fresh: true, field: 0, route: "press" }, "the first F is a press (early or an answer: the opening decides)")
    assert.deepEqual(routeResponseKey(FJ, tracker, down("f", "KeyF", true), false), { fresh: false, field: 0, route: "held" }, "an auto-repeat")
    assert.deepEqual(routeResponseKey(FJ, tracker, down("f", "KeyF"), false), { fresh: false, field: 0, route: "held" }, "a repeat without the flag")
    tracker.keyUp(down("f", "KeyF"))
    assert.deepEqual(routeResponseKey(FJ, tracker, down("f", "KeyF"), false), { fresh: true, field: 0, route: "press" }, "released and pressed again: fresh")
})

test("routeResponseKey: blockWhileOtherHeld blocks a fresh field key while another field's key is held, also for code-only lists", () => {
    for (const keys of [FJ, [["KeyF"], ["KeyJ"]], [["f", "KeyF"], ["j", "KeyJ"]]]) {
        const tracker = createKeyPressTracker(() => 0)
        routeResponseKey(keys, tracker, down("f", "KeyF"), true)
        assert.deepEqual(routeResponseKey(keys, tracker, down("j", "KeyJ"), true), { fresh: true, field: 1, route: "blocked" }, JSON.stringify(keys))
        assert.deepEqual(routeResponseKey(keys, tracker, down("j", "KeyJ"), false), { fresh: false, field: 1, route: "held" }, `${JSON.stringify(keys)}: J is held now`)
        tracker.keyUp(down("j", "KeyJ"))
        tracker.keyUp(down("f", "KeyF"))
        assert.deepEqual(routeResponseKey(keys, tracker, down("j", "KeyJ"), true), { fresh: true, field: 1, route: "press" }, `${JSON.stringify(keys)}: nothing else held`)
    }
    const digits = createKeyPressTracker(() => 0)
    routeResponseKey(DIGITS, digits, down("1", "Numpad1"), true)
    assert.equal(routeResponseKey(DIGITS, digits, down("2", "Digit2"), true).route, "blocked", "numpad 1 held, top-row 2 pressed")
    const free = createKeyPressTracker(() => 0)
    routeResponseKey(FJ, free, down("g", "KeyG"), true)
    assert.equal(routeResponseKey(FJ, free, down("j", "KeyJ"), true).route, "press", "a held key of no field never blocks")
    const off = createKeyPressTracker(() => 0)
    routeResponseKey(FJ, off, down("f", "KeyF"), false)
    assert.equal(routeResponseKey(FJ, off, down("j", "KeyJ"), false).route, "press", "without the option nothing is blocked")
})

test("createOpening and applyPress: one answer per opening, a new opening resets", () => {
    assert.deepEqual(createOpening(1000, 2800, 5000), { acceptFrom: 1000, closesAt: 2800, answered: false })
    assert.deepEqual(createOpening(Number.NaN, undefined, 5000), { acceptFrom: 5000, closesAt: null, answered: false }, "an invalid onset is now, no deadline")
    assert.deepEqual(createOpening(1000, Number.POSITIVE_INFINITY, 5000).closesAt, null, "an invalid deadline is none")
    let opening: ResponseOpening | null = createOpening(1000, 2800, 5000)
    const first = applyPress(opening, 1200)
    assert.equal(first.outcome, "answer")
    assert.deepEqual(first.opening, { acceptFrom: 1000, closesAt: 2800, answered: true }, "the answer marks the opening answered")
    assert.equal(opening.answered, false, "the input is not mutated")
    opening = first.opening
    const second = applyPress(opening, 1300)
    assert.equal(second.outcome, "extra", "a second press of the same opening")
    assert.equal(second.opening, opening, "an extra leaves the opening as it was")
    const early = applyPress(createOpening(4000, null, 5000), 3990)
    assert.equal(early.outcome, "early")
    assert.equal(early.opening?.answered, false, "an early press leaves the new opening open")
    const late = applyPress(createOpening(1000, 2800, 5000), 2800)
    assert.equal(late.outcome, "late")
    assert.equal(late.opening?.answered, false, "a late press is no answer")
    assert.deepEqual(applyPress(null, 100), { outcome: "early", opening: null }, "closed")
    const next = applyPress(createOpening(4000, 5800, 6000), 4100)
    assert.equal(next.outcome, "answer", "a new opening has its own answer")
})

// v0.22.0 (Batch 7, module D): the lists hold key tokens; keys.ts decides per keydown
test("matchResponseKey with keyMode physicalAlso reproduces the union rule of the former [\"f\", \"KeyF\"] lists", () => {
    const hybrid = [["f", "KeyF"], ["j", "KeyJ"]]
    const events = [
        { key: "f", code: "KeyF" }, { key: "F", code: "KeyF", shiftKey: true }, { key: "u", code: "KeyF" }, { key: "j" }, { key: "J", code: "" },
        { key: "ƒ", code: "KeyF", altKey: true }, { key: "Process", code: "KeyJ" }, { key: "g", code: "KeyG" }, { key: "f", code: "KeyY" }, { key: "F", isTrusted: false }
    ]
    for (const event of events) {
        assert.equal(matchResponseKey(FJ, event, "physicalAlso"), matchResponseKey(hybrid, event), JSON.stringify(event))
    }
    assert.equal(matchResponseKey(FJ, { key: "u", code: "KeyF" }), -1, "standard mode: Dvorak's u is no f")
    assert.equal(matchResponseKey(FJ, { key: "а", code: "KeyF" }), 0, "standard mode: the physical F of a Russian layout")
    assert.equal(matchResponseKey(FJ, { key: "а", code: "KeyF", ctrlKey: true }), -1, "no physical fallback with a modifier")
})

test("ariaKeyShortcuts over token lists equals the former lists' output", () => {
    assert.equal(ariaKeyShortcuts(["f"]), ariaKeyShortcuts(["f", "KeyF"]))
    assert.equal(ariaKeyShortcuts(["d"]), "D")
    assert.equal(ariaKeyShortcuts(["space", "enter"]), ariaKeyShortcuts([" ", "Space", "Enter", "NumpadEnter"]), "change blindness: Space only, as before")
    assert.equal(ariaKeyShortcuts(["1"]), "1")
})

test("the key-press tracker keeps tokens: a Russian layout blocks the other key, US and German keys as before", () => {
    const ru = createKeyPressTracker(() => 0)
    routeResponseKey(FJ, ru, down("а", "KeyF"), true)
    assert.equal(routeResponseKey(FJ, ru, down("о", "KeyJ"), true).route, "blocked")
    const de = createKeyPressTracker(() => 0)
    routeResponseKey([["z"], ["y"]], de, down("z", "KeyY"), true)
    assert.equal(routeResponseKey([["z"], ["y"]], de, down("y", "KeyZ"), true).route, "blocked", "QWERTZ: the printed letters")
    assert.equal(isHeldFieldKey(FJ, "space"), false)
    assert.equal(isHeldFieldKey([["space"]], "space"), true, "a token as the held value")
})
