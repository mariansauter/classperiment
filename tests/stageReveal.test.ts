import assert from "node:assert/strict"
import test from "node:test"

import { insetCorners, rectInView, revealScrollDelta, roundedCornerInset, unionRect, type RevealRect, type RevealViewport } from "../src/lib/tasks/stageReveal"

// a 390 × 844 phone, the sticky header 57 px high
const PHONE: RevealViewport = { top: 0, left: 0, width: 390, height: 844 }
const HEADER = 57
const GAP = 4

function rect(top: number, height: number, left = 20, width = 320): RevealRect {
    return { top, bottom: top + height, left, right: left + width }
}

test("revealScrollDelta: an area below the fold scrolls up just enough", () => {
    const area = rect(700, 400)
    const delta = revealScrollDelta(area, PHONE, HEADER, GAP)
    assert.equal(delta, 1100 - (844 - GAP), "its bottom to the viewport's bottom − gap")
    assert.ok(area.top - delta >= HEADER + GAP, "its top stays below the header")
})

test("revealScrollDelta: an area above, under the header, scrolls down to the header's bottom + gap", () => {
    assert.equal(revealScrollDelta(rect(20, 300), PHONE, HEADER, GAP), 20 - (HEADER + GAP))
    assert.equal(revealScrollDelta(rect(-500, 300), PHONE, HEADER, GAP), -500 - (HEADER + GAP), "scrolled away above")
})

test("revealScrollDelta: already inside → 0", () => {
    assert.equal(revealScrollDelta(rect(HEADER + GAP, 500), PHONE, HEADER, GAP), 0, "at the top of the room")
    assert.equal(revealScrollDelta(rect(200, 844 - GAP - 200), PHONE, HEADER, GAP), 0, "at the bottom of the room")
    assert.equal(revealScrollDelta(rect(300, 200), PHONE, HEADER, GAP), 0)
})

test("revealScrollDelta: taller than the room → preferTop (or its top) under the header", () => {
    const tall = rect(400, 900)
    assert.equal(revealScrollDelta(tall, PHONE, HEADER, GAP), 400 - (HEADER + GAP), "without preferTop: the area's top")
    assert.equal(revealScrollDelta(tall, PHONE, HEADER, GAP, 460), 460 - (HEADER + GAP), "the stage's top inside the area")
    assert.equal(revealScrollDelta(rect(HEADER + GAP, 900), PHONE, HEADER, GAP), 0, "its top already there")
    assert.equal(revealScrollDelta(rect(300, 400), PHONE, HEADER, GAP, 360), 0, "preferTop only matters for a taller area")
})

test("revealScrollDelta: without a header (task focus below 480 px height) the room starts at the top", () => {
    const landscape: RevealViewport = { top: 0, left: 0, width: 844, height: 390 }
    assert.equal(revealScrollDelta(rect(2, 300), landscape, 0, GAP), 2 - GAP)
    assert.equal(revealScrollDelta(rect(200, 300), landscape, 0, GAP), 500 - (390 - GAP))
    assert.equal(revealScrollDelta(rect(GAP, 382), landscape, 0, GAP), 0, "exactly the room")
})

test("revealScrollDelta: a pinch-zoomed viewport with offsets", () => {
    // zoomed 2×: the visual viewport is 195 × 422 at offset (100, 300) of the layout viewport
    const zoomed: RevealViewport = { top: 300, left: 100, width: 195, height: 422 }
    assert.equal(revealScrollDelta(rect(350, 200), zoomed, HEADER, GAP), 0, "inside the visual viewport (the header is above it)")
    assert.equal(revealScrollDelta(rect(200, 200), zoomed, HEADER, GAP), 200 - (300 + GAP), "the room starts at the visual viewport's top, not the header")
    assert.equal(revealScrollDelta(rect(600, 200), zoomed, HEADER, GAP), 800 - (722 - GAP), "its bottom to the visual viewport's bottom")
    const partly: RevealViewport = { top: 30, left: 0, width: 195, height: 422 }
    assert.equal(revealScrollDelta(rect(40, 100), partly, HEADER, GAP), 40 - (HEADER + GAP), "the header still covers the top of the visual viewport")
})

test("revealScrollDelta: a negative or invalid gap counts as 0, an invalid header as none", () => {
    assert.equal(revealScrollDelta(rect(50, 100), PHONE, HEADER, -10), 50 - HEADER)
    assert.equal(revealScrollDelta(rect(-10, 100), PHONE, Number.NaN, GAP), -10 - GAP)
})

test("rectInView: the header boundary and the slack", () => {
    assert.equal(rectInView(rect(HEADER, 300), PHONE, HEADER), true, "its top at the header's bottom")
    assert.equal(rectInView(rect(HEADER - 1, 300), PHONE, HEADER), true, "one pixel of slack")
    assert.equal(rectInView(rect(HEADER - 1.5, 300), PHONE, HEADER), false, "more than the slack under the header")
    assert.equal(rectInView(rect(HEADER - 3, 300), PHONE, HEADER, 3), true, "a larger slack")
    assert.equal(rectInView(rect(HEADER - 1, 300), PHONE, HEADER, 0), false, "no slack")
    assert.equal(rectInView(rect(500, 345), PHONE, HEADER), true, "its bottom 1 px past the viewport: slack")
    assert.equal(rectInView(rect(500, 346), PHONE, HEADER), false, "2 px past")
    assert.equal(rectInView(rect(100, 100, -2, 100), PHONE, HEADER), false, "cut on the left")
    assert.equal(rectInView(rect(100, 100, 300, 92), PHONE, HEADER), false, "cut on the right")
    assert.equal(rectInView(rect(10, 100), PHONE, 0), true, "no header")
})

test("rectInView: a pinch-zoomed viewport that cuts the area", () => {
    const zoomed: RevealViewport = { top: 300, left: 100, width: 195, height: 422 }
    assert.equal(rectInView(rect(350, 200, 120, 150), zoomed, HEADER), true)
    assert.equal(rectInView(rect(350, 200, 20, 320), zoomed, HEADER), false, "wider than the zoomed viewport")
    assert.equal(rectInView(rect(250, 200, 120, 150), zoomed, HEADER), false, "above the zoomed viewport")
    assert.equal(rectInView(rect(350, 200, 90, 150), zoomed, HEADER), false, "cut on the left only (left 90 < the panned viewport's 100)")
    assert.equal(rectInView(rect(350, 200, 99, 150), zoomed, HEADER), true, "within the slack of the panned left edge")
    assert.equal(rectInView(rect(350, 200, 140, 157), zoomed, HEADER), false, "cut on the right only (right 297 > 295 + slack)")
    assert.equal(rectInView(rect(600, 124, 120, 150), zoomed, HEADER), false, "cut at the bottom only (724 > 722 + slack)")
})

test("insetCorners: four points moved inside, at most half the side", () => {
    assert.deepEqual(insetCorners(rect(100, 50, 10, 200)), [[12, 102], [208, 102], [208, 148], [12, 148]])
    assert.deepEqual(insetCorners(rect(0, 10, 0, 10), 3), [[3, 3], [7, 3], [7, 7], [3, 7]])
    assert.deepEqual(insetCorners(rect(0, 2, 0, 2), 5), [[1, 1], [1, 1], [1, 1], [1, 1]], "a tiny rect: its centre")
    assert.deepEqual(insetCorners(rect(0, 10, 0, 10), 0), [[0, 0], [10, 0], [10, 10], [0, 10]])
})

test("unionRect: the area of a stage and its answer fields", () => {
    assert.equal(unionRect([]), null)
    assert.deepEqual(unionRect([rect(100, 300, 35, 320), rect(412, 64, 20, 140), rect(412, 64, 230, 140)]), { top: 100, bottom: 476, left: 20, right: 370 })
})

test("roundedCornerInset: a corner point inside a rounded corner", () => {
    assert.equal(roundedCornerInset(0), 2, "square: the plain inset")
    assert.equal(roundedCornerInset(0, 5), 5)
    assert.equal(roundedCornerInset(4), 3, "4-px radius: ceil(1.17) + 1")
    assert.equal(roundedCornerInset(12), 5, "rounded-xl (12 px): ceil(3.51) + 1")
    assert.equal(roundedCornerInset(16), 6, "rounded-2xl (16 px)")
    assert.equal(roundedCornerInset(2, 6), 6, "never less than the given inset")
    assert.equal(roundedCornerInset(Number.NaN), 2, "an invalid radius counts as square")
    // the point (inset, inset) lies inside the arc of the corner's circle
    for (const radius of [4, 8, 12, 16, 22, 40]) {
        const inset = roundedCornerInset(radius)
        assert.ok(Math.hypot(radius - inset, radius - inset) <= radius, `radius ${radius}`)
    }
})
