import assert from "node:assert/strict"
import test from "node:test"

import { keyToken, type KeyLike } from "../src/lib/keys"

// v0.22.0: keys.ts sits in every runner's keydown, before the reaction-time
// stamp of the 29 legacy runners: one million calls must take under 50 ms in
// node (no allocation on the hot path). The best of three rounds counts, after
// a warm-up, so a busy CI machine does not fail it by one slow round; on CI
// (shared runners, often 1.5 to 2 times slower) the budget is twice as large.

const EVENTS: KeyLike[] = [
    { key: "f", code: "KeyF", isTrusted: true },
    { key: "J", code: "KeyJ", shiftKey: true, isTrusted: true },
    { key: "F", isTrusted: false },
    { key: " ", code: "Space", isTrusted: true },
    { key: "7", code: "Digit7", isTrusted: true },
    { key: "Process", code: "KeyJ", isTrusted: true },
    { key: "а", code: "KeyF", isTrusted: true },
    { key: "Enter", code: "Enter", isTrusted: true }
]

function round(calls: number): number {
    let sink = 0
    const start = performance.now()
    for (let index = 0; index < calls; index++) {
        const token = keyToken(EVENTS[index & 7])
        if (token !== null) sink += token.length
    }
    const elapsed = performance.now() - start
    assert.ok(sink > 0)
    return elapsed
}

const BUDGET_MS = process.env.CI ? 100 : 50

test(`one million keyToken calls take under ${BUDGET_MS} ms`, () => {
    round(200000)
    const best = Math.min(round(1e6), round(1e6), round(1e6))
    console.log(`keyToken: 1e6 calls in ${best.toFixed(1)} ms (best of 3, budget ${BUDGET_MS} ms)`)
    assert.ok(best < BUDGET_MS, `${best.toFixed(1)} ms`)
})
