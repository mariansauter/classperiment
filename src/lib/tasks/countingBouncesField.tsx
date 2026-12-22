"use client"
// Counting Bounces (counting_bounces, v0.20.4): the grey field with the eight
// moving shapes and the cross, its frame driver and the replay of round 3.
//
// The field (CbFieldSvg) draws in field units: 320 x 320, a shape's box 24 x
// 24 with 6-unit bars that reach every edge of the box (so a touch is visible
// on every side), the eight shapes in the plan's drawing order and the cross
// under all of them (it never hides a touch). In the runner it is exactly 320
// x 320 CSS px inside a 2-px border; the replay and the projector's panel
// scale the same drawing through the viewBox. Colours never follow the theme
// (forced-color-adjust: none on the box).
//
// The driver (startCbRound) shows the shapes at their start positions for
// 1,000 ms (the still frame, whose frame intervals give the round's median
// frame), then moves them for 15,000 ms: in every animation frame it sets
// each shape's transform from the time since the motion's first frame (the
// analytic positions of countingBouncesLogic.ts, never step by step, so a
// dropped frame never changes a path) and writes data-cb-motion-ms; in
// rounds 3 and 4 it shows the cross from 5,000 to 10,000 ms. Everything is
// imperative (no React render per frame). It logs every frame interval of the
// motion (frames, long ones, the longest, the longest touching the cross's
// window, a stall over 500 ms there) and the first and last frame that showed
// the cross. At 15,000 ms the field empties and onDone receives the log.

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { frameIntervals, isFrameDue, medianFrameMs } from "./frameTiming"
import { cbCrossVisible, cbCrossX, cbShapePosition, generateCbRoundPlan, type CbDirection, type CbRoundPlan, type CbShapeKind } from "./countingBouncesLogic"
import type { CbColour } from "./countingBouncesMaterials"
import { revealArea } from "./stageReveal"
import { CB_GEOMETRY, CB_THRESHOLDS, CB_TIMING } from "./taskMetadata"

const FIELD = CB_GEOMETRY.FIELD_PX
const BOX = CB_GEOMETRY.SHAPE_PX
const BAR = CB_GEOMETRY.BAR_PX
// assumed until the still frame has given a median
const FALLBACK_FRAME_MS = 1000 / 60

export function cbColourHex(colour: CbColour): string {
    return colour === "white" ? CB_GEOMETRY.WHITE : CB_GEOMETRY.BLACK
}

export function cbOtherColour(colour: CbColour): CbColour {
    return colour === "white" ? "black" : "white"
}

// the bars of the L, the T and the cross in a 24 x 24 box (x, y, width, height)
export const CB_GLYPH_BARS: Readonly<Record<CbShapeKind | "cross", ReadonlyArray<readonly [number, number, number, number]>>> = {
    L: [[0, 0, BAR, BOX], [0, BOX - BAR, BOX, BAR]],
    T: [[0, 0, BOX, BAR], [(BOX - BAR) / 2, 0, BAR, BOX]],
    cross: [[0, (BOX - BAR) / 2, BOX, BAR], [(BOX - BAR) / 2, 0, BAR, BOX]]
}

// one glyph in its box at the origin, scaled to `size`
export const CbGlyph = ({ kind, fill, size = BOX }: { kind: CbShapeKind | "cross"; fill: string; size?: number }) => {
    const scale = size / BOX
    return (
        <>
            {CB_GLYPH_BARS[kind].map(([x, y, width, height], index) => (
                <rect key={index} x={x * scale} y={y * scale} width={width * scale} height={height * scale} fill={fill} />
            ))}
        </>
    )
}

export interface CbFieldElements {
    items: Array<SVGGElement | null>
    cross: SVGGElement | null
    ring: SVGCircleElement | null
}

// The drawing of one round: every shape and the cross start hidden; the
// driver shows and moves them. Remount it (a key) for every attempt.
export const CbFieldSvg = ({ plan, countedColour, withCross, elementsRef, fluid = false, withRing = false }: {
    plan: CbRoundPlan | null
    countedColour: CbColour
    withCross: boolean
    elementsRef: React.MutableRefObject<CbFieldElements>
    // the replay and the panel: the viewBox fills the box; the runner: 320 x 320 CSS px
    fluid?: boolean
    withRing?: boolean
}) => {
    const setItem = useCallback((index: number) => (element: SVGGElement | null) => {
        elementsRef.current.items[index] = element
    }, [elementsRef])
    const setCross = useCallback((element: SVGGElement | null) => {
        elementsRef.current.cross = element
    }, [elementsRef])
    const setRing = useCallback((element: SVGCircleElement | null) => {
        elementsRef.current.ring = element
    }, [elementsRef])
    const other = cbOtherColour(countedColour)
    // a clip id of its own (several fields can share a page)
    const clipId = `cb-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
    return (
        <svg
            className="block"
            width={fluid ? "100%" : FIELD}
            height={fluid ? "100%" : FIELD}
            viewBox={`0 0 ${FIELD} ${FIELD}`}
            aria-hidden="true"
            focusable="false"
            data-cb-svg=""
        >
            {/* the field clips everything outside it */}
            <defs>
                <clipPath id={clipId}>
                    <rect x={0} y={0} width={FIELD} height={FIELD} />
                </clipPath>
            </defs>
            <rect x={0} y={0} width={FIELD} height={FIELD} fill={CB_GEOMETRY.FIELD_COLOUR} />
            <g clipPath={`url(#${clipId})`}>
                {/* the cross lies under every shape */}
                {withCross && (
                    <g ref={setCross} visibility="hidden" data-cb-cross="" data-cb-cross-visible="false">
                        <CbGlyph kind="cross" fill={CB_GEOMETRY.BLACK} />
                    </g>
                )}
                {plan?.drawOrder.map((index) => {
                    const shape = plan.shapes[index]
                    const colour = shape.attended ? countedColour : other
                    return (
                        <g
                            key={index}
                            ref={setItem(index)}
                            visibility="hidden"
                            data-cb-item={index}
                            data-cb-item-colour={colour}
                            data-cb-item-shape={shape.kind}
                        >
                            <CbGlyph kind={shape.kind} fill={cbColourHex(colour)} />
                        </g>
                    )
                })}
                {withRing && (
                    <circle
                        ref={setRing}
                        r={CB_GEOMETRY.RING_RADIUS}
                        cx={0}
                        cy={0}
                        fill="none"
                        stroke="#FFD60A"
                        strokeWidth={CB_GEOMETRY.RING_STROKE}
                        strokeDasharray="5 4"
                        visibility="hidden"
                        data-cb-ring=""
                    />
                )}
            </g>
        </svg>
    )
}

export interface CbRoundLog {
    // the median frame interval of the still frame
    frameMs: number | null
    // the motion's frames and their intervals
    frames: number
    longFrames: number
    maxGapMs: number | null
    // the longest interval touching the cross's window (rounds with the cross)
    maxGapCrossMs: number | null
    crossFirstMs: number | null
    crossLastMs: number | null
    // the motion time of the last painted frame (null before the motion)
    lastMotionMs: number | null
    // the start of the first stall over 500 ms touching the cross's window
    stallAtMs: number | null
    motionOnset: number | null
}

export interface CbRoundDriver {
    stop: () => CbRoundLog
    log: () => CbRoundLog
}

function translate(x: number, y: number): string {
    return `translate(${x.toFixed(2)} ${y.toFixed(2)})`
}

// Runs one round on the field's elements from the next animation frame.
export function startCbRound(options: {
    field: () => HTMLElement | null
    elements: () => CbFieldElements
    plan: CbRoundPlan
    // the cross's direction, or null in a round without it
    crossDirection: CbDirection | null
    // the replay: whether the ring marks the cross
    markCross?: () => boolean
    onCrossFirstFrame?: (motionMs: number) => void
    onFrame?: (motionMs: number) => void
    onDone: (log: CbRoundLog) => void
}): CbRoundDriver {
    const { plan, crossDirection } = options
    let stopped = false
    let request = 0
    let stillOnset: number | null = null
    let motionOnset: number | null = null
    let previous: number | null = null
    const stillStamps: number[] = []
    const log: CbRoundLog = { frameMs: null, frames: 0, longFrames: 0, maxGapMs: null, maxGapCrossMs: null, crossFirstMs: null, crossLastMs: null, lastMotionMs: null, stallAtMs: null, motionOnset: null }

    const showShapes = (visible: boolean) => {
        const { items, cross, ring } = options.elements()
        for (const item of items) item?.setAttribute("visibility", visible ? "visible" : "hidden")
        if (!visible) {
            cross?.setAttribute("visibility", "hidden")
            cross?.setAttribute("data-cb-cross-visible", "false")
            ring?.setAttribute("visibility", "hidden")
        }
    }

    const placeShapes = (t: number) => {
        const { items } = options.elements()
        for (const shape of plan.shapes) {
            const element = items[shape.index]
            if (!element) continue
            const { x, y } = cbShapePosition(shape, t)
            element.setAttribute("transform", translate(x, y))
        }
    }

    const paintCross = (t: number) => {
        if (!crossDirection) return
        const { cross, ring } = options.elements()
        if (!cross) return
        if (cbCrossVisible(t)) {
            const x = cbCrossX(t, crossDirection)
            cross.setAttribute("transform", translate(x, CB_GEOMETRY.CROSS_Y_PX))
            cross.setAttribute("visibility", "visible")
            cross.setAttribute("data-cb-cross-visible", "true")
            if (log.crossFirstMs === null) {
                log.crossFirstMs = t
                options.onCrossFirstFrame?.(t)
            }
            log.crossLastMs = t
            if (ring) {
                const marked = options.markCross?.() === true
                ring.setAttribute("cx", (x + BOX / 2).toFixed(2))
                ring.setAttribute("cy", String(CB_GEOMETRY.CROSS_Y_PX + BOX / 2))
                ring.setAttribute("visibility", marked ? "visible" : "hidden")
            }
        } else {
            cross.setAttribute("visibility", "hidden")
            cross.setAttribute("data-cb-cross-visible", "false")
            ring?.setAttribute("visibility", "hidden")
        }
    }

    const paint = (t: number) => {
        placeShapes(t)
        paintCross(t)
        log.lastMotionMs = t
        options.field()?.setAttribute("data-cb-motion-ms", t.toFixed(1))
        options.onFrame?.(t)
    }

    const finish = () => {
        stopped = true
        showShapes(false)
        options.onDone({ ...log })
    }

    const tick = (stamp: number) => {
        if (stopped) return
        if (stillOnset === null) {
            // the still frame: the shapes at their start positions
            stillOnset = stamp
            previous = stamp
            stillStamps.push(stamp)
            options.field()?.removeAttribute("data-cb-motion-onset")
            options.field()?.removeAttribute("data-cb-motion-ms")
            placeShapes(0)
            showShapes(true)
            request = requestAnimationFrame(tick)
            return
        }
        if (motionOnset === null) {
            stillStamps.push(stamp)
            previous = stamp
            const median = medianFrameMs(frameIntervals(stillStamps)) ?? FALLBACK_FRAME_MS
            if (isFrameDue(stillOnset, stamp, median, CB_TIMING.STILL_MS)) {
                motionOnset = stamp
                log.motionOnset = stamp
                log.frameMs = medianFrameMs(frameIntervals(stillStamps))
                options.field()?.setAttribute("data-cb-motion-onset", stamp.toFixed(1))
                paint(0)
            }
            request = requestAnimationFrame(tick)
            return
        }
        const t = stamp - motionOnset
        const interval = previous === null ? 0 : stamp - previous
        previous = stamp
        const before = t - interval
        log.frames += 1
        log.maxGapMs = log.maxGapMs === null ? interval : Math.max(log.maxGapMs, interval)
        const frameMs = log.frameMs ?? FALLBACK_FRAME_MS
        if (interval > CB_THRESHOLDS.LONG_FRAME_FACTOR * frameMs) log.longFrames += 1
        if (crossDirection && t >= CB_TIMING.CROSS_FROM_MS && before < CB_TIMING.CROSS_UNTIL_MS) {
            log.maxGapCrossMs = log.maxGapCrossMs === null ? interval : Math.max(log.maxGapCrossMs, interval)
            if (interval > CB_THRESHOLDS.STALL_MS && log.stallAtMs === null) log.stallAtMs = Math.max(0, before)
        }
        if (t >= CB_TIMING.MOTION_MS) {
            log.lastMotionMs = t
            options.field()?.setAttribute("data-cb-motion-ms", t.toFixed(1))
            finish()
            return
        }
        paint(t)
        request = requestAnimationFrame(tick)
    }

    request = requestAnimationFrame(tick)
    return {
        stop: () => {
            if (!stopped) {
                stopped = true
                cancelAnimationFrame(request)
                showShapes(false)
            }
            return { ...log }
        },
        log: () => ({ ...log })
    }
}

// --- the replay of round 3 ------------------------------------------------------------

export interface CbReplayTexts {
    // the button before, during and after a run
    idle: string
    playing: string
    again: string
    mark: string
    // the line beside the field (result page) or above it (panel)
    note: string
}

// The own round 3 (or the panel's example) again from the seed: the same
// shapes, colours, paths and direction, 1,000 ms still and 15,000 ms of
// motion, on a button press and once; no guard, nothing is sent. The drawing
// scales through the viewBox in a square frame of the given outer width (its
// 2-px border included, as the runner's 324-px field).
export const CbReplay = ({ seed, countedColour, direction, texts, boxWidth, variant }: {
    seed: number
    countedColour: CbColour
    direction: CbDirection
    texts: CbReplayTexts
    // the frame's outer CSS width with its border: min(324px, 100%) on the result page, min(50vh, 60vw) on the projector
    boxWidth: string
    variant: "result" | "panel"
}) => {
    const plan = useMemo(() => generateCbRoundPlan(seed, 3), [seed])
    const [state, setState] = useState<"idle" | "playing" | "done">("idle")
    const [mark, setMark] = useState(false)
    const [run, setRun] = useState(0)
    const markRef = useRef(false)
    const fieldRef = useRef<HTMLDivElement>(null)
    const elementsRef = useRef<CbFieldElements>({ items: [], cross: null, ring: null })
    const driverRef = useRef<CbRoundDriver | null>(null)
    const markId = useId()

    useEffect(() => {
        markRef.current = mark
        // a ring while the cross stands still between frames (the change
        // shows at the next frame anyway)
        const ring = elementsRef.current.ring
        if (ring && !mark) ring.setAttribute("visibility", "hidden")
    }, [mark])

    useEffect(() => () => {
        driverRef.current?.stop()
        driverRef.current = null
    }, [])

    // a run starts once its fresh drawing is mounted
    useEffect(() => {
        if (run === 0) return
        driverRef.current?.stop()
        driverRef.current = startCbRound({
            field: () => fieldRef.current,
            elements: () => elementsRef.current,
            plan,
            crossDirection: direction,
            markCross: () => markRef.current,
            onDone: () => {
                driverRef.current = null
                setState("done")
            }
        })
    }, [direction, plan, run])

    const onPlay = (event: React.MouseEvent) => {
        event.stopPropagation()
        if (state === "playing") return
        elementsRef.current = { items: [], cross: null, ring: null }
        // on the result page the whole field comes into view below the
        // sticky header first (the panel always shows it whole)
        if (variant === "result" && fieldRef.current) revealArea(fieldRef.current, { gapPx: 8 })
        setState("playing")
        setRun((value) => value + 1)
    }

    const label = state === "playing" ? texts.playing : state === "done" ? texts.again : texts.idle
    return (
        <div
            className={cn("flex w-full flex-col items-center", variant === "panel" ? "gap-[1.6vmin]" : "gap-3")}
            onClick={(event) => event.stopPropagation()}
            data-cb-replay=""
            data-cb-replay-state={state}
        >
            {variant === "panel" && <p className="max-w-[min(60vh,60vw,60rem)] text-center font-medium leading-snug text-slate-900" data-cb-replay-note="">{texts.note}</p>}
            <div
                ref={fieldRef}
                className="box-border shrink-0 [forced-color-adjust:none]"
                style={{ width: boxWidth, aspectRatio: "1 / 1", borderStyle: "solid", borderWidth: CB_GEOMETRY.BORDER_PX, borderColor: CB_GEOMETRY.BORDER_COLOUR, background: CB_GEOMETRY.FIELD_COLOUR }}
                data-cb-replay-field=""
            >
                <CbFieldSvg key={run} plan={plan} countedColour={countedColour} withCross elementsRef={elementsRef} fluid withRing />
            </div>
            {variant === "result" && <p className="text-center text-xs text-muted-foreground" data-cb-replay-note="">{texts.note}</p>}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                <Button type="button" variant={variant === "panel" ? "default" : "outline"} size={variant === "panel" ? "lg" : "default"} className="min-h-[44px]" disabled={state === "playing"} onClick={onPlay} data-cb-replay-play="">
                    {label}
                </Button>
                <label htmlFor={markId} className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium">
                    <input
                        id={markId}
                        type="checkbox"
                        className="h-5 w-5 cursor-pointer accent-current"
                        checked={mark}
                        onChange={(event) => setMark(event.target.checked)}
                        onClick={(event) => event.stopPropagation()}
                        data-cb-replay-mark=""
                    />
                    <span>{texts.mark}</span>
                </label>
            </div>
        </div>
    )
}
