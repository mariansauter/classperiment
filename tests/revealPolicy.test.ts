import assert from "node:assert/strict"
import test from "node:test"

import { canOfferReveal, runsLeftOutByReveal } from "../src/lib/session/revealPolicy"

// v0.24.0 (LEC-1): what the dashboard does before a reveal. The server keeps
// a reveal in the waiting room from closing the collection (see
// tests/serverStoreAfterReveal.test.ts); the dashboard does not offer it there
// and asks first when a closing reveal would leave runs out.

test("Reveal is offered once the session was started, never in the waiting room", () => {
    assert.equal(canOfferReveal("created"), false)
    assert.equal(canOfferReveal("running"), true)
    assert.equal(canOfferReveal("locked"), true)
    assert.equal(canOfferReveal("ended"), true)
})

test("a closing reveal while students are still working names the runs it leaves out", () => {
    assert.equal(runsLeftOutByReveal({ closesAtReveal: true, alreadyClosed: false, status: "running", startedCount: 30, finishedCount: 24 }), 6)
    // ended, with stragglers still inside the grace window
    assert.equal(runsLeftOutByReveal({ closesAtReveal: true, alreadyClosed: false, status: "ended", startedCount: 30, finishedCount: 29 }), 1)
})

test("no question when nothing would be left out", () => {
    // a class that has finished
    assert.equal(runsLeftOutByReveal({ closesAtReveal: true, alreadyClosed: false, status: "running", startedCount: 30, finishedCount: 30 }), 0)
    // more summaries than starts (a start ping lost): never negative
    assert.equal(runsLeftOutByReveal({ closesAtReveal: true, alreadyClosed: false, status: "running", startedCount: 3, finishedCount: 5 }), 0)
    // a task whose reveal does not close the collection
    assert.equal(runsLeftOutByReveal({ closesAtReveal: false, alreadyClosed: false, status: "running", startedCount: 30, finishedCount: 10 }), 0)
    // the collection was closed by an earlier reveal: revealing again changes nothing
    assert.equal(runsLeftOutByReveal({ closesAtReveal: true, alreadyClosed: true, status: "running", startedCount: 30, finishedCount: 10 }), 0)
    // the waiting room (Reveal is not offered there, and the server stamps nothing)
    assert.equal(runsLeftOutByReveal({ closesAtReveal: true, alreadyClosed: false, status: "created", startedCount: 2, finishedCount: 0 }), 0)
})
