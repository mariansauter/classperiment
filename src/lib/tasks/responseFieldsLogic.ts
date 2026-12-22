// The answer fields of a reaction-time runner (v0.18.0, Batch 4 Lane C),
// pure so the tests reach it; useResponseFields.ts wires it to the keys and
// the pointer, ResponseField.tsx draws a field. One answer per opening of
// the answer window: the first fresh press stamped at or after the
// frame-stamped onset (and before the deadline, when there is one); a press
// before the onset or with the window closed is early, one after the answer
// extra, one at or after the deadline late. The rules follow the answer
// fields of the AMP and the weather task (affect_misattribution.tsx,
// weather_prediction.tsx) and the event-time guard of the location
// probability task. The hook's own rules (the route of a keydown, one
// answer per opening, a new opening) are here too, so the tests reach them
// with the real key-press tracker. Which field a key belongs to is decided
// by src/lib/keys.ts (v0.22.0: the key token, decided per keydown, so a
// Russian layout or an input method answers with the physical F and J too);
// no DOM: tests/responseFields.test.ts loads it in node.
//
// The file is not called responseFields.ts on purpose (the Windows import
// clash with a same-named .tsx; see choiceCardsLogic.ts).

import { codeEntryToken, isCodeName, isModifierChord as isKeyModifierChord, keyLabel, responseIndex, toToken, type KeyMode } from "../keys"
import type { KeyLike, KeyPressTracker } from "./keyPressGuard"

export type ResponseMethod = "key" | "mouse" | "touch" | "pen" | "assistive"
export type PressOutcome = "answer" | "early" | "extra" | "late" | "held" | "blocked"

export interface ResponseOpening {
    // the onset: the frame timestamp that painted the stimulus
    acceptFrom: number
    // the deadline (a press stamped at or after it is late), null for none
    closesAt: number | null
    // this opening has its answer
    answered: boolean
}

// a keydown as the matcher reads it (keys.ts KeyLike: key, code, Shift and the modifiers)
export type ResponseKeyLike = KeyLike

// The field a key belongs to, or -1 (keys.ts responseIndex). An entry is a
// key token ("f", "1", "space"; a key value such as "F" or " " counts as its
// token), matched against the keydown's token, so "f" also takes Shift+F and,
// in the standard mode, the physical F of a Russian layout; mode
// "physicalAlso" adds the physical key on any layout (the hybrid runners). A
// code entry ("KeyF", "Numpad1"; no runner list holds one since v0.22.0)
// matches that physical key exactly. A field may list several entries.
export function matchResponseKey(keys: ReadonlyArray<readonly string[]>, event: ResponseKeyLike, mode?: KeyMode): number {
    return responseIndex(event, keys, mode === undefined ? undefined : { mode })
}

// The event's own time where it is plausible (finite, positive, not in the
// future beyond a millisecond), else now (location_probability.tsx).
export function plausibleStamp(eventTimeStamp: number, now: number): number {
    return Number.isFinite(eventTimeStamp) && eventTimeStamp > 0 && eventTimeStamp <= now + 1 ? eventTimeStamp : now
}

// What a press stamped at `stamp` is for the current opening (null: the
// window is closed). Precedence: closed or before the onset → early; after
// this opening's answer → extra (a double tap); at or after the deadline →
// late (never an answer, even when it beats the runner's timer); else the
// answer.
export function classifyPress(opening: ResponseOpening | null, stamp: number): "answer" | "early" | "extra" | "late" {
    if (!opening || !Number.isFinite(stamp) || stamp < opening.acceptFrom) return "early"
    if (opening.answered) return "extra"
    if (opening.closesAt !== null && stamp >= opening.closesAt) return "late"
    return "answer"
}

// the input method of a pointer press ("mouse" for an unknown type)
export function pointerMethod(pointerType: string): ResponseMethod {
    if (pointerType === "touch") return "touch"
    if (pointerType === "pen") return "pen"
    return "mouse"
}

// the primary press only: the left mouse button, the pen tip, a touch contact
export function isPrimaryPress(event: { button: number }): boolean {
    return event.button === 0
}

// Whether a click on a field is an activation by assistive technology (an
// answer of its own) rather than the click that ends a pointer press, whose
// pointerdown already counted. detail 0 alone does not tell them apart:
// Chromium gives a tap's click detail 0 once its pointerdown was prevented,
// as the fields' pointerdown is. So a click counts only when its detail is
// 0, it names no pointer (a click is a PointerEvent in current browsers:
// pointerType "mouse", "touch" or "pen" when a pointer made it, "" for
// assistive technology, element.click() and keyboard activation) and no
// primary pointerdown on that field came since its last click (the rule
// for a browser whose click is a plain MouseEvent without pointerType). So
// a contact that began before the onset never answers at its release.
export function isAssistiveClick(event: { detail: number; pointerType?: unknown }, pointerPressedSinceLastClick: boolean): boolean {
    if (event.detail !== 0) return false
    if (typeof event.pointerType === "string" && event.pointerType !== "") return false
    return !pointerPressedSinceLastClick
}

// a key with Ctrl, Cmd or Alt belongs to the browser: ignored, not tracked
// (keys.ts since v0.22.0; kept here for the callers)
export const isModifierChord = isKeyModifierChord

// the token an entry stands for: a code entry by the key it names on a
// QWERTY layout ("KeyF" → "f", "Digit1"/"Numpad1" → "1"), else its token
function entryToken(entry: string): string | null {
    return isCodeName(entry) ? codeEntryToken(entry) : toToken(entry)
}

// The aria-keyshortcuts value of a field: its letters and digits as their
// key label ("f" → "F", keys.ts keyLabel), the space bar as "Space", code
// entries as the key they name ("KeyF" → "F", "Digit1"/"Numpad1" → "1"),
// each once; other named keys are not announced (as before v0.22.0); ""
// when none can be named.
export function ariaKeyShortcuts(entries: readonly string[]): string {
    const names: string[] = []
    for (const entry of entries) {
        const token = entryToken(entry)
        let name: string | null = null
        if (token === "space") name = "Space"
        else if (token !== null && token.length === 1) name = keyLabel(token)
        else if (token === null && entry.length === 1) name = entry.toUpperCase()
        if (name !== null && !names.includes(name)) names.push(name)
    }
    return names.join(" ")
}

// Whether a held key belongs to a field, for blockWhileOtherHeld. The
// key-press tracker keeps the token of a held press (isOtherHeld), so an
// entry matches by its token, and a code entry by the key it names on a
// QWERTY layout ("KeyF" → "f", "Digit1"/"Numpad1" → "1"). A key value
// ("F", "End") counts as its token.
export function isHeldFieldKey(keys: ReadonlyArray<readonly string[]>, key: string): boolean {
    if (typeof key !== "string" || key.length === 0) return false
    const token = toToken(key)
    if (token === null) return false
    return keys.some((entries) => entries.some((entry) => entry.length > 0 && entryToken(entry) === token))
}

// --- the hook's rules (useResponseFields.ts), pure with the runner's tracker ---

export type ResponseKeyRoute = "ignored" | "other" | "held" | "blocked" | "press"

export interface ResponseKeyEvent extends KeyLike {
    ctrlKey?: boolean
    metaKey?: boolean
    altKey?: boolean
}

// The route of one keydown. A modifier chord is "ignored" and not tracked
// (fresh false). Otherwise the tracker's keyDown decides `fresh` (the hook
// is its single caller for the keydowns the runner passes); a key of no
// field is "other" (field -1; the runner may use `fresh` for its own keys);
// a field key that is not fresh (auto-repeat, or held from before) is
// "held"; with blockWhileOtherHeld a fresh field key while another field's
// key is held is "blocked"; else "press", classified against the opening.
// `mode`: the keys.ts mode of the runner's keys (default "standard").
export function routeResponseKey(keys: ReadonlyArray<readonly string[]>, tracker: KeyPressTracker, event: ResponseKeyEvent, blockWhileOtherHeld: boolean, mode?: KeyMode): { fresh: boolean; field: number; route: ResponseKeyRoute } {
    if (isModifierChord(event)) return { fresh: false, field: -1, route: "ignored" }
    const fresh = tracker.keyDown(event)
    const field = matchResponseKey(keys, event, mode)
    if (field < 0) return { fresh, field: -1, route: "other" }
    if (!fresh) return { fresh, field, route: "held" }
    if (blockWhileOtherHeld && tracker.isOtherHeld(event, (token) => isHeldFieldKey(keys, token))) return { fresh, field, route: "blocked" }
    return { fresh, field, route: "press" }
}

// A new opening of the answer window (open()): the onset (an invalid one
// is now), the deadline (null for none or an invalid one), no answer yet.
export function createOpening(acceptFrom: number, closesAt: number | null | undefined, now: number): ResponseOpening {
    return {
        acceptFrom: Number.isFinite(acceptFrom) ? acceptFrom : now,
        closesAt: typeof closesAt === "number" && Number.isFinite(closesAt) ? closesAt : null,
        answered: false
    }
}

// One press against the opening and the opening after it: the answer marks
// it answered (one answer per opening; later presses are extra until a new
// opening); every other outcome leaves it as it was.
export function applyPress(opening: ResponseOpening | null, stamp: number): { outcome: "answer" | "early" | "extra" | "late"; opening: ResponseOpening | null } {
    const outcome = classifyPress(opening, stamp)
    if (outcome === "answer" && opening) return { outcome, opening: { ...opening, answered: true } }
    return { outcome, opening }
}
