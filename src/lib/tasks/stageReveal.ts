// The stimulus area actually on screen before an onset (v0.18.0, Batch 4
// Lane C): the whole area and its answer fields inside the visual viewport,
// below the page's sticky header, with nothing covering a corner. The room
// gate before a start (useStageFit, StageFitNotice) says whether the area
// can fit; this is the step that scrolls it into place and checks it,
// at the start of a field, a block or a trial sequence and after a pause:
// never during a trial and before the stage guard is armed (the guard
// ignores vertical moves, but a scroll must not race a trial). It
// generalises the task-local copies (affect_misattribution.tsx: the AMP's
// scrollBy below the header; color_report.tsx and line_bisection.tsx:
// scrollIntoView "nearest", which ignores the header; line_bisection's
// fieldVisible: the visual viewport without the header). While a task runs
// on a viewport below 480 px height the header is display: none
// (globals.css, the task-focus rule), so its bottom is 0 there.
//
// The pure part (the scroll delta, the in-view test, the corner points) has
// no imports and touches no DOM at module level: tests/stageReveal.test.ts
// compiles it in node. The DOM helpers read the browser only when called.
// No React.

export interface RevealRect {
    top: number
    bottom: number
    left: number
    right: number
}

// the visual viewport in layout-viewport coordinates (the coordinates of
// getBoundingClientRect: offsetTop/offsetLeft of window.visualViewport)
export interface RevealViewport {
    top: number
    left: number
    width: number
    height: number
}

// --- pure ------------------------------------------------------------------

// The vertical scroll (positive: the page moves up) that puts the area
// between the header's bottom + gap (or the visual viewport's top + gap,
// whichever is lower) and the viewport's bottom − gap. An area taller than
// that room puts preferTop (e.g. the stage's top; default the area's top)
// at the top of the room (the AMP rule). 0 when it is already inside.
export function revealScrollDelta(area: RevealRect, viewport: RevealViewport, headerBottom: number, gapPx: number, preferTop?: number): number {
    const gap = Number.isFinite(gapPx) ? Math.max(0, gapPx) : 0
    const top = Math.max(viewport.top, Number.isFinite(headerBottom) ? headerBottom : 0) + gap
    const bottom = viewport.top + viewport.height - gap
    const height = area.bottom - area.top
    if (height > bottom - top) {
        const anchor = typeof preferTop === "number" && Number.isFinite(preferTop) ? preferTop : area.top
        return anchor - top
    }
    if (area.top < top) return area.top - top
    if (area.bottom > bottom) return area.bottom - bottom
    return 0
}

// The rect lies inside the visual viewport and its top at or below the
// header's bottom, with slack for sub-pixel snapping (default 1 px).
export function rectInView(rect: RevealRect, viewport: RevealViewport, headerBottom: number, slackPx = 1): boolean {
    const slack = Number.isFinite(slackPx) ? Math.max(0, slackPx) : 0
    const top = Math.max(viewport.top, Number.isFinite(headerBottom) ? headerBottom : 0)
    return (
        rect.top >= top - slack &&
        rect.bottom <= viewport.top + viewport.height + slack &&
        rect.left >= viewport.left - slack &&
        rect.right <= viewport.left + viewport.width + slack
    )
}

// The four corners moved inside by insetPx (default 2; at most half the
// side): top left, top right, bottom right, bottom left.
export function insetCorners(rect: RevealRect, insetPx = 2): Array<[number, number]> {
    const width = Math.max(0, rect.right - rect.left)
    const height = Math.max(0, rect.bottom - rect.top)
    const inset = Number.isFinite(insetPx) ? Math.max(0, insetPx) : 0
    const dx = Math.min(inset, width / 2)
    const dy = Math.min(inset, height / 2)
    return [
        [rect.left + dx, rect.top + dy],
        [rect.right - dx, rect.top + dy],
        [rect.right - dx, rect.bottom - dy],
        [rect.left + dx, rect.bottom - dy]
    ]
}

// The inset that keeps a corner point inside a rounded corner: a point on
// the corner's diagonal lies inside the arc from radius·(1 − 1/√2) on (plus
// a pixel of slack); never less than insetPx.
export function roundedCornerInset(radiusPx: number, insetPx = 2): number {
    const inset = Number.isFinite(insetPx) ? Math.max(0, insetPx) : 0
    const radius = Number.isFinite(radiusPx) ? Math.max(0, radiusPx) : 0
    return radius > 0 ? Math.max(inset, Math.ceil(radius * (1 - Math.SQRT1_2)) + 1) : inset
}

// the smallest rect around all given rects (null for none)
export function unionRect(rects: readonly RevealRect[]): RevealRect | null {
    if (rects.length === 0) return null
    return rects.reduce((union, rect) => ({
        top: Math.min(union.top, rect.top),
        bottom: Math.max(union.bottom, rect.bottom),
        left: Math.min(union.left, rect.left),
        right: Math.max(union.right, rect.right)
    }))
}

// --- DOM -------------------------------------------------------------------

function hasDocument(): boolean {
    return typeof window !== "undefined" && typeof document !== "undefined"
}

// The bottom of .app-header when it is sticky or fixed and displayed, else 0.
export function stickyHeaderBottom(): number {
    if (!hasDocument()) return 0
    const header = document.querySelector<HTMLElement>(".app-header")
    if (!header) return 0
    const style = getComputedStyle(header)
    if (style.display === "none" || style.visibility === "hidden") return 0
    if (style.position !== "sticky" && style.position !== "fixed") return 0
    return Math.max(0, header.getBoundingClientRect().bottom)
}

// window.visualViewport (pinch zoom: its offset and size), else the window
export function currentViewport(): RevealViewport {
    if (!hasDocument()) return { top: 0, left: 0, width: 0, height: 0 }
    const visual = window.visualViewport
    if (visual) return { top: visual.offsetTop, left: visual.offsetLeft, width: visual.width, height: visual.height }
    return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }
}

function toRect(rect: DOMRect): RevealRect {
    return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
}

// the four corner points of an element (top left, top right, bottom right,
// bottom left), each moved inside its own rounded corner
function cornerPoints(element: HTMLElement, rect: RevealRect, insetPx: number): Array<[number, number]> {
    const style = getComputedStyle(element)
    const width = rect.right - rect.left
    const radius = (value: string) => {
        const first = value.split(" ")[0] ?? "0"
        const amount = parseFloat(first)
        if (!Number.isFinite(amount)) return 0
        return first.endsWith("%") ? (amount / 100) * width : amount
    }
    const radii = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(radius)
    const plain = insetCorners(rect, insetPx)
    return plain.map((point, index) => {
        const inset = roundedCornerInset(radii[index], insetPx)
        if (inset === Math.max(0, insetPx)) return point
        return insetCorners(rect, inset)[index]
    })
}

// the nearest ancestor that scrolls vertically itself (null: the page scrolls)
function scrollParentOf(element: HTMLElement): HTMLElement | null {
    let node = element.parentElement
    while (node && node !== document.body && node !== document.documentElement) {
        const overflow = getComputedStyle(node).overflowY
        if ((overflow === "auto" || overflow === "scroll" || overflow === "overlay") && node.scrollHeight > node.clientHeight + 1) return node
        node = node.parentElement
    }
    return null
}

// scrolls the area given by the elements' union into the room (instant)
function revealElements(elements: ReadonlyArray<HTMLElement>, gapPx: number, prefer: HTMLElement | null | undefined): void {
    const first = elements[0]
    const area = unionRect(elements.map((element) => toRect(element.getBoundingClientRect())))
    if (!first || !area) return
    const preferTop = prefer ? prefer.getBoundingClientRect().top : undefined
    const header = stickyHeaderBottom()
    const visual = currentViewport()
    const scroller = scrollParentOf(first)
    if (scroller) {
        // the room is the part of the scroller inside the visual viewport
        const box = scroller.getBoundingClientRect()
        const top = Math.max(visual.top, box.top)
        const bottom = Math.min(visual.top + visual.height, box.bottom)
        const left = Math.max(visual.left, box.left)
        const right = Math.min(visual.left + visual.width, box.right)
        const delta = revealScrollDelta(area, { top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }, header, gapPx, preferTop)
        if (delta !== 0) scroller.scrollBy({ top: delta, left: 0, behavior: "instant" })
        return
    }
    const delta = revealScrollDelta(area, visual, header, gapPx, preferTop)
    if (delta !== 0) window.scrollBy({ top: delta, left: 0, behavior: "instant" })
}

// The element into the room below the header (instant, never smooth): the
// window scrolls, or the nearest scrollable ancestor. gap default 4 px;
// prefer: the element whose top goes under the header when the area is
// taller than the room (the stage inside a taller area).
export function revealArea(element: HTMLElement, options?: { gapPx?: number; prefer?: HTMLElement | null }): void {
    if (!hasDocument() || !element) return
    revealElements([element], options?.gapPx ?? 4, options?.prefer)
}

// For the element and every `also` element (a null entry counts as not
// visible): its rect inside the visual viewport, its top at or below the
// header's bottom, and document.elementFromPoint at the four inset corners
// (default 2 px; further inside a rounded corner, roundedCornerInset)
// returns that element or a descendant, so nothing covers a corner. False on
// a hidden page and for an element without area. An element with
// pointer-events: none is never hit and so never counts as visible.
export function isAreaFullyVisible(element: HTMLElement, options?: { also?: ReadonlyArray<HTMLElement | null>; insetPx?: number }): boolean {
    if (!hasDocument() || !element) return false
    if (document.visibilityState === "hidden") return false
    const viewport = currentViewport()
    const header = stickyHeaderBottom()
    for (const target of [element, ...(options?.also ?? [])]) {
        if (!target || !target.isConnected) return false
        const rect = target.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return false
        if (!rectInView(toRect(rect), viewport, header)) return false
        for (const [x, y] of cornerPoints(target, toRect(rect), options?.insetPx ?? 2)) {
            const hit = document.elementFromPoint(x, y)
            if (!hit || !(hit === target || target.contains(hit))) return false
        }
    }
    return true
}

// two frames, or false at the deadline or on a hidden page
function afterTwoFrames(deadline: number): Promise<boolean> {
    return new Promise((resolve) => {
        let settled = false
        let frame = 0
        const finish = (value: boolean) => {
            if (settled) return
            settled = true
            window.clearTimeout(timer)
            if (frame) window.cancelAnimationFrame(frame)
            resolve(value)
        }
        const timer = window.setTimeout(() => finish(false), Math.max(0, deadline - performance.now()))
        frame = window.requestAnimationFrame(() => {
            frame = window.requestAnimationFrame(() => {
                frame = 0
                finish(document.visibilityState !== "hidden")
            })
        })
    })
}

// Reveal (the union of the element and the `also` elements), wait two
// frames, check (isAreaFullyVisible); if not visible and time remains,
// reveal once more and check after two frames. Resolves false on timeout
// (default 500 ms) or a hidden page; never throws. A runner that unmounts
// meanwhile ignores the result.
export async function waitForAreaVisible(
    element: HTMLElement,
    options?: { also?: ReadonlyArray<HTMLElement | null>; gapPx?: number; prefer?: HTMLElement | null; timeoutMs?: number }
): Promise<boolean> {
    try {
        if (!hasDocument() || !element) return false
        if (document.visibilityState === "hidden") return false
        const deadline = performance.now() + Math.max(0, options?.timeoutMs ?? 500)
        const also = options?.also ?? []
        const present = [element, ...also.filter((item): item is HTMLElement => item !== null && item !== undefined)]
        for (let attempt = 0; attempt < 2; attempt++) {
            revealElements(present, options?.gapPx ?? 4, options?.prefer)
            if (!(await afterTwoFrames(deadline))) return false
            if (isAreaFullyVisible(element, { also })) return true
            if (performance.now() >= deadline) return false
        }
        return false
    } catch {
        return false
    }
}
