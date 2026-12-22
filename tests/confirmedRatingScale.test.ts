import assert from "node:assert/strict"
import test from "node:test"

import {
    RATING_ALWAYS_ONE_ROW_MAX,
    RATING_ANCHOR_CLASS,
    RATING_GRID_CLASS,
    RATING_ONE_ROW_MAX,
    RATING_ONE_ROW_MIN_PX,
    RATING_OFFSET_CLASS,
    RATING_TARGET_PX,
    isRatingConfirmKey,
    ratingAnchorPlacements,
    ratingGridClass,
    ratingOneRowWidth,
    ratingScaleLayout
} from "../src/lib/tasks/confirmedRatingScaleLogic"

const SCALE_1_7 = [1, 2, 3, 4, 5, 6, 7]

test("a 1-7 scale stands in one row from 344 px and wraps into 4 + 3 below", () => {
    assert.deepEqual(ratingScaleLayout(7), { columns: 7, wrapColumns: 4, wrap: "narrow", offsetChild: 5 })
    assert.equal(ratingOneRowWidth(7), RATING_ONE_ROW_MIN_PX, "7 targets of 44 px and 6 gaps of 6 px fill the threshold exactly")
    const grid = ratingGridClass(ratingScaleLayout(7))
    assert.ok(grid.includes(`[@container(min-width:${RATING_ONE_ROW_MIN_PX}px)]:grid-cols-[repeat(var(--rating-columns),minmax(0,1fr))]`), "one row from the threshold")
    assert.ok(grid.includes("grid-cols-[repeat(var(--rating-wrap-columns),minmax(0,1fr))]"), "two rows below it")
    assert.ok(grid.includes("[&>*:nth-child(5)]:col-start-2"), "the second row (5 6 7) starts one column in, so 7 stands at the right end")
    assert.ok(grid.includes(`[@container(min-width:${RATING_ONE_ROW_MIN_PX}px)]:[&>*:nth-child(5)]:col-start-auto`), "no offset in one row")
})

test("every class string uses the same threshold", () => {
    const strings = [
        ...Object.values(RATING_GRID_CLASS),
        ...Object.values(RATING_OFFSET_CLASS.narrow),
        ...Object.values(RATING_ANCHOR_CLASS).flatMap((entry) => [entry.row, entry.anchor, entry.value, ...Object.values(entry.align)])
    ]
    for (const value of strings) {
        for (const match of value.matchAll(/min-width:(\d+)px/g)) {
            assert.equal(Number(match[1]), RATING_ONE_ROW_MIN_PX, `${value} should switch at ${RATING_ONE_ROW_MIN_PX} px`)
        }
    }
})

test("short scales always fit one row, long ones always take two", () => {
    for (let count = 1; count <= RATING_ALWAYS_ONE_ROW_MAX; count++) {
        const layout = ratingScaleLayout(count)
        assert.equal(layout.wrap, "never", `${count} values`)
        assert.equal(layout.offsetChild, null)
        assert.ok(ratingOneRowWidth(count) <= 288, `${count} values fit the 288 px of a 320 px phone`)
        assert.equal(ratingGridClass(layout), RATING_GRID_CLASS.never)
    }
    assert.ok(ratingOneRowWidth(RATING_ALWAYS_ONE_ROW_MAX + 1) > 288, "6 values no longer fit 288 px")
    assert.ok(ratingOneRowWidth(RATING_ONE_ROW_MAX) <= RATING_ONE_ROW_MIN_PX)
    assert.ok(ratingOneRowWidth(RATING_ONE_ROW_MAX + 1) > RATING_ONE_ROW_MIN_PX, "8 values do not fit the threshold")
    assert.deepEqual(ratingScaleLayout(6), { columns: 6, wrapColumns: 3, wrap: "narrow", offsetChild: null }, "3 + 3 needs no offset")
    assert.equal(ratingGridClass(ratingScaleLayout(6)), RATING_GRID_CLASS.narrow)
    assert.deepEqual(ratingScaleLayout(11), { columns: 11, wrapColumns: 6, wrap: "always", offsetChild: 7 })
    assert.ok(ratingGridClass(ratingScaleLayout(11)).includes("[&>*:nth-child(7)]:col-start-2"))
    assert.deepEqual(ratingScaleLayout(8), { columns: 8, wrapColumns: 4, wrap: "always", offsetChild: null })
    assert.deepEqual(ratingScaleLayout(0), { columns: 1, wrapColumns: 1, wrap: "never", offsetChild: null }, "a degenerate count still gives a grid")
})

test("every odd count that wraps has its offset class", () => {
    for (let count = 2; count <= 13; count++) {
        const layout = ratingScaleLayout(count)
        if (layout.wrap === "never" || layout.offsetChild === null) continue
        assert.ok(RATING_OFFSET_CLASS[layout.wrap][layout.offsetChild], `${count} values: offset at child ${layout.offsetChild}`)
        assert.ok(ratingGridClass(layout).includes(`nth-child(${layout.offsetChild})`))
    }
})

test("anchors under 1, 4 and 7 share the seven columns without overlap", () => {
    const placements = ratingAnchorPlacements(SCALE_1_7, [
        { value: 1, label: "not at all" },
        { value: 4, label: "medium" },
        { value: 7, label: "very much" }
    ])
    assert.deepEqual(placements, [
        { value: 1, label: "not at all", index: 0, columnStart: 1, columnSpan: 2, align: "start" },
        { value: 4, label: "medium", index: 3, columnStart: 3, columnSpan: 3, align: "center" },
        { value: 7, label: "very much", index: 6, columnStart: 6, columnSpan: 2, align: "end" }
    ])
})

test("anchors under the ends only take up to the middle", () => {
    const placements = ratingAnchorPlacements(SCALE_1_7, [{ value: 7, label: "very easy" }, { value: 1, label: "very hard" }])
    assert.deepEqual(placements.map(({ value, columnStart, columnSpan, align }) => ({ value, columnStart, columnSpan, align })), [
        { value: 1, columnStart: 1, columnSpan: 3, align: "start" },
        { value: 7, columnStart: 5, columnSpan: 3, align: "end" }
    ], "sorted by the scale; the middle column stays free")
})

test("anchors never overlap and always cover their own value", () => {
    const sets = [[1], [4], [1, 7], [2, 6], [1, 2, 3], [1, 4, 7], [3, 4], [1, 2, 3, 4, 5, 6, 7]]
    for (const set of sets) {
        const placements = ratingAnchorPlacements(SCALE_1_7, set.map((value) => ({ value, label: String(value) })))
        let lastEnd = 0
        for (const placement of placements) {
            const start = placement.columnStart
            const end = placement.columnStart + placement.columnSpan - 1
            assert.ok(start > lastEnd, `${set.join("/")}: anchor ${placement.value} starts after the one before`)
            assert.ok(start <= placement.index + 1 && placement.index + 1 <= end, `${set.join("/")}: anchor ${placement.value} covers its value`)
            assert.ok(start >= 1 && end <= SCALE_1_7.length)
            if (placement.align === "center") assert.equal(placement.index + 1 - start, end - (placement.index + 1), "a centred anchor is centred on its value")
            lastEnd = end
        }
    }
})

test("anchors for values off the scale and second anchors for a value are dropped", () => {
    const placements = ratingAnchorPlacements(SCALE_1_7, [
        { value: 0, label: "zero" },
        { value: 4, label: "first" },
        { value: 4, label: "second" },
        { value: 8, label: "eight" }
    ])
    assert.deepEqual(placements, [{ value: 4, label: "first", index: 3, columnStart: 1, columnSpan: 7, align: "center" }])
    assert.deepEqual(ratingAnchorPlacements(SCALE_1_7, []), [])
    assert.deepEqual(ratingAnchorPlacements([5], [{ value: 5, label: "only" }]), [{ value: 5, label: "only", index: 0, columnStart: 1, columnSpan: 1, align: "center" }])
})

test("one row keeps the anchor values for screen readers only; two rows show them", () => {
    assert.equal(RATING_ANCHOR_CLASS.never.value, "sr-only")
    assert.equal(RATING_ANCHOR_CLASS.narrow.value, `[@container(min-width:${RATING_ONE_ROW_MIN_PX}px)]:sr-only`)
    assert.equal(RATING_ANCHOR_CLASS.always.value, "")
    assert.ok(RATING_TARGET_PX >= 44, "touch targets of at least 44 px")
})

test("Enter and Space confirm, other keys do not", () => {
    for (const key of ["Enter", " ", "Spacebar"]) assert.equal(isRatingConfirmKey(key), true, JSON.stringify(key))
    for (const key of ["Tab", "1", "7", "ArrowRight", "Escape", "s"]) assert.equal(isRatingConfirmKey(key), false, JSON.stringify(key))
})
