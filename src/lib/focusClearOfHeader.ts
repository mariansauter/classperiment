// Keyboard focus clear of the sticky header (v0.26, A11Y-5, WCAG 2.2
// 2.4.11). The header is opaque and two to three rows high on phones and in
// German. A browser scrolls a newly focused control into view only when it is
// outside the viewport, so a control that Shift+Tab reaches under the header
// stays hidden behind it. The helper (FocusClearOfHeader) scrolls such a
// control out from under it. A global scroll-padding-top would do the same
// for focus but would also add to the anchors' scroll-mt-28 and change the
// scrollIntoView stage reveal of the task runners, so it is not used.
//
// No imports and no DOM at module level: tests/focusClearOfHeader.test.ts
// compiles it in node.

// the room left between the header's bottom and the focused control
export const FOCUS_HEADER_GAP_PX = 8

// The vertical scroll (negative: the page moves down, the content with it)
// that puts a focused control whose top lies under the header just below it.
// 0 when its top is at or below the header's bottom, or the header takes no
// room (display: none gives an empty rect).
export function focusUnderHeaderDelta(focus: { top: number; bottom: number }, headerBottom: number, gapPx = FOCUS_HEADER_GAP_PX): number {
    if (!Number.isFinite(headerBottom) || headerBottom <= 0 || !Number.isFinite(focus.top)) return 0
    if (focus.top >= headerBottom) return 0
    return focus.top - headerBottom - gapPx
}
