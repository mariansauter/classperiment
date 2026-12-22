// The geometry of one Müller-Lyer figure: a horizontal shaft with two fins at
// each end. Kept apart from the runner so a test can check it.
//
// Task version 1.1 (v0.33.6): up to 1.0 each fin was drawn as one polyline
// through the shaft's end, the upper wing end and the lower wing end, in that
// order. That gave one wing and a vertical bar between the two wing ends,
// not an arrowhead. The polyline now runs upper wing end, shaft's end, lower
// wing end: two wings that meet at the end of the shaft.

export const MUELLER_LYER_FIGURE = { startX: 24, y: 40, fin: 12 } as const

// "inward": the wings lie over the shaft (arrowheads, the line looks shorter);
// "outward": the wings point away from it (feathers, the line looks longer)
export type MuellerLyerVariant = "inward" | "outward"

type Point = readonly [number, number]
export type MuellerLyerFin = readonly [upper: Point, tip: Point, lower: Point]

export function muellerLyerFins(lengthPx: number, variant: MuellerLyerVariant): { left: MuellerLyerFin; right: MuellerLyerFin } {
    const { startX, y, fin } = MUELLER_LYER_FIGURE
    const endX = startX + lengthPx
    // where the wing ends lie, seen from each end of the shaft
    const leftWingX = variant === "inward" ? startX + fin : startX - fin
    const rightWingX = variant === "inward" ? endX - fin : endX + fin
    return {
        left: [[leftWingX, y - fin], [startX, y], [leftWingX, y + fin]],
        right: [[rightWingX, y - fin], [endX, y], [rightWingX, y + fin]]
    }
}

// the points attribute of an SVG polyline
export function polylinePoints(points: readonly Point[]): string {
    return points.map(([x, y]) => `${x},${y}`).join(" ")
}
