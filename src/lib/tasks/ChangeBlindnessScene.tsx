// The scenes of the change blindness task as SVG elements (v0.20.8): one
// scene in version A (whole) or A' (without the change object), drawn from
// the data in changeBlindnessArt.ts. Fixed colours in both colour schemes
// and no forced-colour adjustment (a stimulus, not page chrome). The runner
// gives the picture its frozen ladder width in CSS pixels (height 3/4 of
// it); without a width the picture fills its container. The optional
// overlay (the lecturer panel and the second contact sheet) draws the 4 x 3
// grid twice (a white 3 px line under a black 1 px line) and marks the
// change object's box in black and white. No text: the accessible name is
// neutral and never names an object.
import React from "react"

import {
    CHB_SCENE,
    CHB_SCENES,
    changeBox,
    groupTransform,
    sceneHeightOf,
    versionShapes,
    type ArtShape,
    type ChbSceneId,
    type ChbSceneShape,
    type ChbVersion
} from "./changeBlindnessArt"

function paintProps(shape: Exclude<ArtShape, { kind: "group" }>): React.SVGProps<SVGElement> {
    return {
        fill: shape.kind === "line" ? undefined : shape.fill ?? "none",
        stroke: shape.stroke,
        strokeWidth: shape.stroke ? shape.sw ?? 1 : undefined,
        strokeLinecap: shape.stroke ? shape.cap : undefined,
        strokeLinejoin: shape.stroke ? shape.join : undefined,
        opacity: shape.opacity
    }
}

function ArtElement({ shape }: { shape: ArtShape }) {
    switch (shape.kind) {
        case "group":
            return (
                <g transform={shape.rotate ? groupTransform(shape.rotate) : undefined}>
                    {shape.children.map((child, index) => <ArtElement key={index} shape={child} />)}
                </g>
            )
        case "rect":
            return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.rx} {...(paintProps(shape) as React.SVGProps<SVGRectElement>)} />
        case "circle":
            return <circle cx={shape.cx} cy={shape.cy} r={shape.r} {...(paintProps(shape) as React.SVGProps<SVGCircleElement>)} />
        case "ellipse":
            return <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} {...(paintProps(shape) as React.SVGProps<SVGEllipseElement>)} />
        case "line":
            return <line x1={shape.x1} y1={shape.y1} x2={shape.x2} y2={shape.y2} {...(paintProps(shape) as React.SVGProps<SVGLineElement>)} />
        case "poly":
            return shape.closed
                ? <polygon points={shape.points.join(" ")} {...(paintProps(shape) as React.SVGProps<SVGPolygonElement>)} />
                : <polyline points={shape.points.join(" ")} {...(paintProps(shape) as React.SVGProps<SVGPolylineElement>)} />
        case "path":
            return <path d={shape.d} {...(paintProps(shape) as React.SVGProps<SVGPathElement>)} />
    }
}

export function ArtShapes({ shapes }: { shapes: readonly ArtShape[] }) {
    return <>{shapes.map((shape, index) => <ArtElement key={index} shape={shape} />)}</>
}

// one background shape or one object group of a scene
function SceneShape({ shape }: { shape: ChbSceneShape }) {
    if (shape.layer === "background") {
        const { layer: _layer, ...art } = shape
        void _layer
        return <ArtElement shape={art} />
    }
    return (
        // no hook that tells the change object apart: the page must not give the answer away
        <g transform={shape.rotate ? groupTransform(shape.rotate) : undefined}>
            <ArtShapes shapes={shape.children} />
        </g>
    )
}

export interface ChangeBlindnessOverlay {
    // the 4 x 3 grid of the location answer
    grid?: boolean
    // the box of the change object
    mark?: boolean
}

// the grid lines and the mark, in screen pixels whatever the picture's size
function OverlayLayer({ sceneId, overlay }: { sceneId: ChbSceneId; overlay: ChangeBlindnessOverlay }) {
    const lines: Array<[number, number, number, number]> = []
    for (let column = 1; column < CHB_SCENE.GRID_COLUMNS; column++) {
        const x = column * CHB_SCENE.BOX_UNITS
        lines.push([x, 0, x, CHB_SCENE.VIEW_HEIGHT])
    }
    for (let row = 1; row < CHB_SCENE.GRID_ROWS; row++) {
        const y = row * CHB_SCENE.BOX_UNITS
        lines.push([0, y, CHB_SCENE.VIEW_WIDTH, y])
    }
    const box = changeBox(CHB_SCENES[sceneId])
    const pad = 6
    return (
        <g data-chb-overlay="" pointerEvents="none">
            {overlay.grid
                ? lines.map(([x1, y1, x2, y2], index) => (
                    <g key={index}>
                        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeWidth={3} vectorEffect="non-scaling-stroke" />
                        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000000" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    </g>
                ))
                : null}
            {overlay.mark ? (
                <g data-chb-mark="">
                    <rect x={box.minX - pad} y={box.minY - pad} width={box.maxX - box.minX + 2 * pad} height={box.maxY - box.minY + 2 * pad} fill="none" stroke="#ffffff" strokeWidth={5} vectorEffect="non-scaling-stroke" />
                    <rect x={box.minX - pad} y={box.minY - pad} width={box.maxX - box.minX + 2 * pad} height={box.maxY - box.minY + 2 * pad} fill="none" stroke="#000000" strokeWidth={2} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
                </g>
            ) : null}
        </g>
    )
}

// One scene. width: a ladder width in CSS pixels (the runner), or none: the
// picture fills its container's width at 4:3
export function ChangeBlindnessScene({
    sceneId,
    version,
    width,
    overlay,
    label,
    className,
    style
}: {
    sceneId: ChbSceneId
    version: ChbVersion
    width?: number
    overlay?: ChangeBlindnessOverlay
    label?: string
    className?: string
    style?: React.CSSProperties
}) {
    const sized = typeof width === "number" ? { width, height: sceneHeightOf(width) } : {}
    return (
        <svg
            viewBox={`0 0 ${CHB_SCENE.VIEW_WIDTH} ${CHB_SCENE.VIEW_HEIGHT}`}
            {...sized}
            className={className}
            style={{
                display: "block",
                colorScheme: "light",
                forcedColorAdjust: "none",
                ...(typeof width === "number" ? {} : { width: "100%", height: "auto" }),
                ...style
            }}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            focusable="false"
            data-chb-scene={sceneId}
            data-chb-version={version}
        >
            {versionShapes(CHB_SCENES[sceneId], version).map((shape, index) => <SceneShape key={index} shape={shape} />)}
            {overlay && (overlay.grid || overlay.mark) ? <OverlayLayer sceneId={sceneId} overlay={overlay} /> : null}
        </svg>
    )
}
