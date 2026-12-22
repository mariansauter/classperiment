// Which key presses may answer (v0.16.0): only a press that begins while
// the runner listens. An auto-repeat (event.repeat) or a key that is still
// held down from before (some systems repeat without the flag) never
// answers, so holding F from the prime into the target gives no response.
// Presses of the shared pad's side buttons arrive as synthetic keydowns
// (isTrusted false) without a keyup: every one is a new touch.
// v0.16.3: the tracker also knows which key each held press belongs to, so
// a runner can ignore a press that begins while another response key is
// still down (isOtherHeld: the IAT's parallel presses). A key whose keyup
// never came (macOS swallows the keyup of a key released while Cmd is
// down) would block every other response key for good: a new press of
// another key clears every held key that has not been seen for
// STALE_HELD_MS (a key really held down repeats its keydown long before;
// a system without key repeat at worst lets one parallel press through).
// v0.22.0: a held press is matched by its key token (src/lib/keys.ts), so the
// parallel-press block also works on a Russian layout or with an input
// method, where event.key is "а" or "Process"; US and German keyboards give
// the same result as before.
// Pure: useKeyPressGuard.ts wires it to the window's keyup and blur.

import { keyToken, physicalKeyId, type KeyLike as KeyEventLike } from "../keys"

// longer than the usual delay before a held key repeats (250 to 1000 ms)
export const STALE_HELD_MS = 1500

export interface KeyLike extends KeyEventLike {
    repeat?: boolean
}

export interface KeyPressTracker {
    // a keydown: true when it begins a new press
    keyDown: (event: KeyLike) => boolean
    keyUp: (event: KeyLike) => void
    // the page lost the focus: keyups may be lost meanwhile
    reset: () => void
    isHeld: (event: KeyLike) => boolean
    // another physical key than this event's is held down and its key
    // token (keys.ts keyToken at its keydown: "f", "7", "space") matches,
    // e.g. the other response key; a held key without a token never matches
    isOtherHeld: (event: KeyLike, matches: (token: string) => boolean) => boolean
}

// the physical key where the browser names it (KeyF stays KeyF with Shift)
function keyId(event: KeyLike): string {
    return physicalKeyId(event)
}

// now: the clock (performance.now() in the browser; tests pass their own)
export function createKeyPressTracker(now: () => number = defaultNow): KeyPressTracker {
    // physical key id -> the key it produced when it went down, its token,
    // and when a keydown of it (the first or a repeat) was last seen
    const held = new Map<string, { key: string; token: string | null; seenAt: number }>()
    return {
        keyDown: (event) => {
            const at = now()
            const id = event.isTrusted === false ? null : keyId(event)
            const own = id === null ? undefined : held.get(id)
            // a repeat (flagged or not) shows that its key is still down
            if (own) own.seenAt = at
            if (event.repeat === true) return false
            // the side buttons: a new touch every time
            if (id === null) return true
            if (own) return false
            // a new press: keys silent for too long lost their keyup
            for (const [otherId, entry] of held) {
                if (at - entry.seenAt > STALE_HELD_MS) held.delete(otherId)
            }
            held.set(id, { key: event.key, token: keyToken(event), seenAt: at })
            return true
        },
        keyUp: (event) => {
            if (event.isTrusted === false) return
            held.delete(keyId(event))
        },
        reset: () => held.clear(),
        isHeld: (event) => held.has(keyId(event)),
        isOtherHeld: (event, matches) => {
            // a side button's synthetic press has no physical key of its own
            const own = event.isTrusted === false ? null : keyId(event)
            for (const [id, entry] of held) {
                if (id !== own && entry.token !== null && matches(entry.token)) return true
            }
            return false
        }
    }
}

function defaultNow(): number {
    return typeof performance !== "undefined" ? performance.now() : Date.now()
}
