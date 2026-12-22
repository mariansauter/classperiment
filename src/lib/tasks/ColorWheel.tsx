"use client"
// The colour wheel of the colour report (v0.16.2): a ring of the 180
// palette segments (inner radius 108, outer radius 132 CSS px around the
// field's centre), each reaching from 1 degree before to 1 degree after the
// middle of its hue with a hair of overlap against seams between
// neighbours. The segments are drawn once, at rotation 0; a trial's
// rotation turns the whole ring (one transform, nothing redrawn while a
// selection is dragged), and the selection marker sits outside the ring at
// its palette angle inside the same turned group. No numbers and no colour
// names: the widget draws only colours. The selection rules (angles,
// rounding, the first arrow key) live in colorReportLogic.ts; the runner
// handles the pointer and the keys.

import React, { memo } from "react"

import { CCR_PALETTE } from "./colorReportMaterials"
import { CCR_GEOMETRY } from "./taskMetadata"

// the overlap of two neighbouring segments (degrees on each side)
const SEAM_OVERLAP_DEG = 0.12

function pointAt(centre: number, radius: number, angleDeg: number): [number, number] {
    const radians = (angleDeg * Math.PI) / 180
    return [centre + radius * Math.sin(radians), centre - radius * Math.cos(radians)]
}

// an annular sector from startDeg to endDeg (screen angles: 0 at the top, clockwise)
export function annularSectorPath(centre: number, inner: number, outer: number, startDeg: number, endDeg: number): string {
    const [ox1, oy1] = pointAt(centre, outer, startDeg)
    const [ox2, oy2] = pointAt(centre, outer, endDeg)
    const [ix2, iy2] = pointAt(centre, inner, endDeg)
    const [ix1, iy1] = pointAt(centre, inner, startDeg)
    const large = endDeg - startDeg > 180 ? 1 : 0
    const f = (value: number) => value.toFixed(3)
    return `M ${f(ox1)} ${f(oy1)} A ${outer} ${outer} 0 ${large} 1 ${f(ox2)} ${f(oy2)} L ${f(ix2)} ${f(iy2)} A ${inner} ${inner} 0 ${large} 0 ${f(ix1)} ${f(iy1)} Z`
}

// the 180 segments at rotation 0 (the runner turns their group)
export const ColorWheelRing = memo(function ColorWheelRing({ centre }: { centre: number }) {
    return (
        <g data-ccr-ring="">
            {CCR_PALETTE.map((color, index) => {
                const middle = index * 2
                return (
                    <path
                        key={index}
                        d={annularSectorPath(centre, CCR_GEOMETRY.WHEEL_INNER_PX, CCR_GEOMETRY.WHEEL_OUTER_PX, middle - 1 - SEAM_OVERLAP_DEG, middle + 1 + SEAM_OVERLAP_DEG)}
                        fill={color}
                        data-ccr-hue={middle}
                    />
                )
            })}
        </g>
    )
})

// The selection marker outside the ring: a dark wedge with a light edge
// pointing at the selected segment, plus a thin tick across the ring's
// outer edge. Drawn in the turned group at the palette angle.
export function ColorWheelMarker({ centre, paletteAngle }: { centre: number; paletteAngle: number }) {
    const tipRadius = CCR_GEOMETRY.WHEEL_OUTER_PX + 2
    const baseRadius = CCR_GEOMETRY.WHEEL_OUTER_PX + 14
    const [tx, ty] = pointAt(centre, tipRadius, paletteAngle)
    const [lx, ly] = pointAt(centre, baseRadius, paletteAngle - 3.4)
    const [rx, ry] = pointAt(centre, baseRadius, paletteAngle + 3.4)
    const [ax, ay] = pointAt(centre, CCR_GEOMETRY.WHEEL_OUTER_PX - 6, paletteAngle)
    return (
        <g data-ccr-marker={paletteAngle} pointerEvents="none">
            <line x1={ax} y1={ay} x2={tx} y2={ty} stroke="#111111" strokeWidth={2.5} strokeLinecap="round" />
            <path d={`M ${tx} ${ty} L ${lx} ${ly} L ${rx} ${ry} Z`} fill="#111111" stroke="#ffffff" strokeWidth={1.5} strokeLinejoin="round" />
        </g>
    )
}
