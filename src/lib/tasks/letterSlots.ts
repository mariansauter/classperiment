// The entry state of a positional letter answer (v0.16.8, the letter pad of
// the Sperling partial report, LetterSlotPad.tsx): a fixed number of slots,
// each empty (""), a letter of the task's pool or "?" ("Don't know"), and
// the current slot that the next input fills. A letter or "?" goes into the
// current slot and moves on to the next one; selecting a slot allows a
// correction; Backspace clears the current slot when it holds something,
// otherwise it moves back one slot and clears that one. No input ever
// shifts the other slots: an empty slot stays at its place. Pure, so the
// unit tests load it directly.

import { inputToken, type KeyLike } from "../keys"

export const DONT_KNOW = "?"

export interface SlotEntryState {
    slots: string[]
    current: number
}

export function emptySlotState(count: number): SlotEntryState {
    return { slots: Array.from({ length: Math.max(1, Math.floor(count)) }, () => ""), current: 0 }
}

function clampIndex(state: SlotEntryState, index: number): number {
    return Math.min(state.slots.length - 1, Math.max(0, Math.floor(index)))
}

// a letter of the pool or "?" into the current slot, then the next slot (the
// last slot stays current)
export function enterSlotValue(state: SlotEntryState, value: string): SlotEntryState {
    const slots = [...state.slots]
    const current = clampIndex(state, state.current)
    slots[current] = value
    return { slots, current: clampIndex(state, current + 1) }
}

export function backspaceSlot(state: SlotEntryState): SlotEntryState {
    const current = clampIndex(state, state.current)
    const slots = [...state.slots]
    if (slots[current] !== "") {
        slots[current] = ""
        return { slots, current }
    }
    if (current === 0) return { slots, current }
    slots[current - 1] = ""
    return { slots, current: current - 1 }
}

export function selectSlot(state: SlotEntryState, index: number): SlotEntryState {
    return { slots: [...state.slots], current: clampIndex(state, index) }
}

// every slot holds a letter or "?": the answer can be confirmed
export function slotsComplete(state: Pick<SlotEntryState, "slots">): boolean {
    return state.slots.length > 0 && state.slots.every((value) => value !== "")
}

// A key of the physical keyboard as an input: a letter of the pool (either
// case) as the capital letter, "?" as "Don't know", anything else null. The
// runner passes the keydown: keys.ts decides the letter, so the physical B of
// a Russian layout ("и") enters B (a string is a key value, as before v0.22.0)
export function slotValueForKey(key: string | KeyLike, pool: readonly string[]): string | null {
    const value = typeof key === "string" ? key : key.key
    if (value === DONT_KNOW) return DONT_KNOW
    if (typeof key === "string" && key.length !== 1) return null
    const token = inputToken(key)
    if (token === null || token.length !== 1) return null
    const upper = token.toUpperCase()
    return pool.includes(upper) ? upper : null
}
