import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { FOCUS_HEADER_GAP_PX, focusUnderHeaderDelta } from "../src/lib/focusClearOfHeader"

// v0.26 (A11Y-5, WCAG 2.2 2.4.11): a control reached with Tab or Shift+Tab
// that ends up under the opaque sticky header is scrolled out from under it

// a phone in German: the header wraps to three rows, 150 px high
const HEADER = 150

test("focusUnderHeaderDelta: a control under the header moves to just below it", () => {
    // wholly covered
    assert.equal(focusUnderHeaderDelta({ top: 40, bottom: 84 }, HEADER), 40 - HEADER - FOCUS_HEADER_GAP_PX)
    // partly covered
    assert.equal(focusUnderHeaderDelta({ top: 130, bottom: 174 }, HEADER), 130 - HEADER - FOCUS_HEADER_GAP_PX)
    // after the scroll its top sits the gap below the header
    const delta = focusUnderHeaderDelta({ top: 10, bottom: 54 }, HEADER)
    assert.equal(10 - delta, HEADER + FOCUS_HEADER_GAP_PX)
})

test("focusUnderHeaderDelta: a control below the header, or a hidden header, changes nothing", () => {
    assert.equal(focusUnderHeaderDelta({ top: HEADER, bottom: HEADER + 44 }, HEADER), 0)
    assert.equal(focusUnderHeaderDelta({ top: 400, bottom: 444 }, HEADER), 0)
    // the header is display: none (task focus on a short landscape phone): its rect is empty
    assert.equal(focusUnderHeaderDelta({ top: 0, bottom: 44 }, 0), 0)
    assert.equal(focusUnderHeaderDelta({ top: Number.NaN, bottom: 44 }, HEADER), 0)
    assert.equal(focusUnderHeaderDelta({ top: 10, bottom: 54 }, Number.NaN), 0)
})

test("the locale layout mounts the helper next to the header", () => {
    const layout = fs.readFileSync(path.resolve(process.cwd(), "src/app/[locale]/layout.tsx"), "utf8")
    assert.match(layout, /<FocusClearOfHeader \/>/)
})
