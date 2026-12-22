import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { END_TASK_DEFAULT_ARM_MS, END_TASK_INITIAL, endTaskReducer, endTaskStateName, type EndTaskEvent, type EndTaskState } from "../src/lib/tasks/endTaskControlLogic"

function run(events: readonly EndTaskEvent[], from: EndTaskState = END_TASK_INITIAL): EndTaskState {
    return events.reduce(endTaskReducer, from)
}

test("the initial state and the arm time", () => {
    assert.deepEqual(END_TASK_INITIAL, { open: false, pending: false, confirmed: false, phase: null })
    assert.equal(END_TASK_DEFAULT_ARM_MS, 400)
    assert.equal(endTaskStateName(END_TASK_INITIAL), "idle")
})

test("a request outside a trial opens at once and keeps the phase", () => {
    const state = run([{ type: "request", inTrial: false, phase: "start" }])
    assert.deepEqual(state, { open: true, pending: false, confirmed: false, phase: "start" })
    assert.equal(endTaskStateName(state), "open")
})

test("a request in a trial waits; trialEnded opens it with the phase of the request", () => {
    const pending = run([{ type: "request", inTrial: true, phase: "main" }])
    assert.deepEqual(pending, { open: false, pending: true, confirmed: false, phase: "main" })
    assert.equal(endTaskStateName(pending), "pending")
    const opened = endTaskReducer(pending, { type: "trialEnded" })
    assert.deepEqual(opened, { open: true, pending: false, confirmed: false, phase: "main" })
})

test("a second press during the trial withdraws the request", () => {
    const withdrawn = run([{ type: "request", inTrial: true, phase: "main" }, { type: "request", inTrial: true, phase: "main" }])
    assert.deepEqual(withdrawn, { open: false, pending: false, confirmed: false, phase: null })
    assert.equal(endTaskStateName(withdrawn), "idle")
    const again = endTaskReducer(withdrawn, { type: "request", inTrial: true, phase: "test" })
    assert.deepEqual(again, { open: false, pending: true, confirmed: false, phase: "test" }, "a third press waits again, with the new phase")
    assert.deepEqual(endTaskReducer(withdrawn, { type: "trialEnded" }), withdrawn, "nothing opens after a withdrawn request")
})

test("trialEnded without a waiting request changes nothing", () => {
    assert.equal(endTaskReducer(END_TASK_INITIAL, { type: "trialEnded" }), END_TASK_INITIAL)
    const open = run([{ type: "request", inTrial: false, phase: "pause" }])
    assert.equal(endTaskReducer(open, { type: "trialEnded" }), open)
})

test("the inline variant opens at once, in a trial too", () => {
    const inline = run([{ type: "request", inTrial: true, phase: "round", inline: true }])
    assert.deepEqual(inline, { open: true, pending: false, confirmed: false, phase: "round" })
    const fromPending = run([{ type: "request", inTrial: true, phase: "main" }, { type: "request", inTrial: true, phase: "round", inline: true }])
    assert.deepEqual(fromPending, { open: true, pending: false, confirmed: false, phase: "round" }, "an inline request opens even while one waits")
})

test("a request while open is ignored", () => {
    const open = run([{ type: "request", inTrial: false, phase: "start" }])
    assert.equal(endTaskReducer(open, { type: "request", inTrial: false, phase: "practice" }), open)
    assert.equal(endTaskReducer(open, { type: "request", inTrial: true, phase: "main" }), open)
    assert.equal(endTaskReducer(open, { type: "request", inTrial: true, phase: "main", inline: true }), open)
})

test("cancel clears everything", () => {
    for (const events of [
        [{ type: "request", inTrial: false, phase: "start" }],
        [{ type: "request", inTrial: true, phase: "main" }],
        [{ type: "request", inTrial: true, phase: "main" }, { type: "trialEnded" }]
    ] as EndTaskEvent[][]) {
        assert.deepEqual(run([...events, { type: "cancel" }]), END_TASK_INITIAL)
    }
    assert.equal(endTaskReducer(END_TASK_INITIAL, { type: "cancel" }), END_TASK_INITIAL, "nothing to cancel: the same object")
})

test("confirm works only while open", () => {
    assert.equal(endTaskReducer(END_TASK_INITIAL, { type: "confirm" }), END_TASK_INITIAL)
    const pending = run([{ type: "request", inTrial: true, phase: "main" }])
    assert.equal(endTaskReducer(pending, { type: "confirm" }), pending, "a waiting request cannot be confirmed")
    const confirmed = run([{ type: "request", inTrial: true, phase: "main" }, { type: "trialEnded" }, { type: "confirm" }])
    assert.deepEqual(confirmed, { open: true, pending: false, confirmed: true, phase: "main" })
    assert.equal(endTaskStateName(confirmed), "confirmed")
})

test("confirmed is terminal", () => {
    const confirmed = run([{ type: "request", inTrial: false, phase: "pause" }, { type: "confirm" }])
    for (const event of [
        { type: "request", inTrial: false, phase: "start" },
        { type: "request", inTrial: true, phase: "main" },
        { type: "request", inTrial: true, phase: "main", inline: true },
        { type: "trialEnded" },
        { type: "cancel" },
        { type: "confirm" }
    ] as EndTaskEvent[]) {
        assert.equal(endTaskReducer(confirmed, event), confirmed, event.type)
    }
    assert.equal(confirmed.phase, "pause", "the phase of the request is kept for abortPhase")
})

test("the reducer never mutates its input", () => {
    const frozen = Object.freeze({ ...END_TASK_INITIAL })
    const next = endTaskReducer(frozen, { type: "request", inTrial: true, phase: "main" })
    assert.notEqual(next, frozen)
    assert.deepEqual(frozen, END_TASK_INITIAL)
})

// --- v0.19.0 (Batch 5 Lane C6): returnFocusRef ---

const controlSource = () => fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/EndTaskControl.tsx"), "utf8").replace(/\r\n/g, "\n")

test("returnFocusRef is optional, typed as a ref of any element and documented in the header", () => {
    const source = controlSource()
    assert.match(source, /\n    returnFocusRef\?: \{ current: HTMLElement \| null \}\n/, "an optional prop of EndTaskControlProps")
    assert.match(source, /hidden = false, returnFocusRef, className \}: EndTaskControlProps/, "destructured without a default")
    const header = source.slice(0, source.indexOf("\nimport "))
    assert.match(header, /v0\.19\.0 \(Batch 5 Lane C6\): returnFocusRef/)
    assert.match(header, /Unset, or when the element is not in the page, the end button\n\/\/ as before; the inline variant and the confirm ignore it/)
})

interface FocusStandIn {
    isConnected: boolean
    focus: (options?: { preventScroll?: boolean }) => void
}

// The control's layout effect, run as it is written (its body is plain
// JavaScript; the test compile has neither JSX nor a DOM) with stand-ins
// for the refs: which element takes the focus when the dialog opens and
// when it closes again without a confirm.
function focusTrail({ variant = "dialog", returnFocusRef, confirmed = false, hidden = false }: { variant?: "dialog" | "inline"; returnFocusRef?: { current: FocusStandIn | null }; confirmed?: boolean; hidden?: boolean }): string[] {
    const match = /useLayoutEffect\(\(\) => \{\n([\s\S]*?)\n    \}, \[hidden, open, returnFocusRef, state\.confirmed, variant\]\)/.exec(controlSource())
    assert.ok(match, "the focus effect, with returnFocusRef among its dependencies")
    const effect = new Function("hidden", "open", "state", "variant", "returnFocusRef", "wasOpenRef", "openedAtRef", "confirmFiredRef", "continueRef", "dialogRef", "buttonRef", "revealArea", "performance", match[1]) as (...args: unknown[]) => void
    const trail: string[] = []
    const standIn = (name: string): FocusStandIn => ({ isConnected: true, focus: (options) => trail.push(options?.preventScroll ? name : `${name} (scrolls)`) })
    const refs = [{ current: false }, { current: 0 }, { current: false }, { current: standIn("continue") }, { current: null }, { current: standIn("end button") }]
    const clock = { now: () => 1000 }
    const reveal = () => trail.push("reveal")
    // the dialog opens, then Cancel (or the confirm) closes it
    effect(hidden, true, { confirmed: false }, variant, returnFocusRef, ...refs, reveal, clock)
    effect(hidden, false, { confirmed }, variant, returnFocusRef, ...refs, reveal, clock)
    return trail
}

test("without returnFocusRef the focus returns to the end button after Cancel, as before", () => {
    assert.deepEqual(focusTrail({}), ["continue", "end button"])
    assert.deepEqual(focusTrail({ variant: "inline" }), ["continue"], "the inline variant leaves it on the page")
    assert.deepEqual(focusTrail({ confirmed: true }), ["continue"], "no focus move after the confirm")
    assert.deepEqual(focusTrail({ hidden: true }), [], "a hidden control moves nothing")
})

test("with returnFocusRef the dialog variant returns the focus to the runner's element after Cancel", () => {
    const field: string[] = []
    const input: FocusStandIn = { isConnected: true, focus: (options) => field.push(options?.preventScroll ? "field" : "field (scrolls)") }
    assert.deepEqual(focusTrail({ returnFocusRef: { current: input } }), ["continue"], "the end button stays unfocused")
    assert.deepEqual(field, ["field"], "the field, without scrolling")
    assert.deepEqual(focusTrail({ returnFocusRef: { current: null } }), ["continue", "end button"], "no element: the end button")
    const detached: FocusStandIn = { isConnected: false, focus: () => field.push("detached") }
    assert.deepEqual(focusTrail({ returnFocusRef: { current: detached } }), ["continue", "end button"], "an element not in the page: the end button")
    field.length = 0
    assert.deepEqual(focusTrail({ variant: "inline", returnFocusRef: { current: input } }), ["continue"], "the inline variant ignores it")
    assert.deepEqual(focusTrail({ confirmed: true, returnFocusRef: { current: input } }), ["continue"], "and so does the confirm")
    assert.deepEqual(field, [])
})
