// The pictures of the schema-guided scene memory task as SVG elements
// (v0.17.9): the shared office background and the eight objects of a form at
// their places, or one object alone (the size examples), from the drawing
// data in schemaSceneArt.ts. Fixed colours in both themes (a stimulus, not
// page chrome). The runner gives the picture its frozen size in CSS pixels;
// the result view and the projector panel let it follow their width. The
// accessible name is neutral and never lists the objects.
import React from "react"

import { groupTransform, sceneLayers, type ArtShape } from "./schemaSceneArt"
import { SCM_SCENE, type ScmForm } from "./taskMetadata"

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

// One form's picture. width: a fixed width in CSS pixels (the runner), or
// none: the picture fills its container's width at 8:5
export function SchemaScene({ form, width, label, className, style }: { form: ScmForm; width?: number; label?: string; className?: string; style?: React.CSSProperties }) {
    const sized = typeof width === "number" ? { width, height: (width * SCM_SCENE.VIEW_HEIGHT) / SCM_SCENE.VIEW_WIDTH } : {}
    return (
        <svg
            viewBox={`0 0 ${SCM_SCENE.VIEW_WIDTH} ${SCM_SCENE.VIEW_HEIGHT}`}
            {...sized}
            className={className}
            style={{ display: "block", ...(typeof width === "number" ? {} : { width: "100%", height: "auto" }), ...style }}
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            focusable="false"
            data-scm-scene={form}
        >
            {sceneLayers(form).map((layer) => (
                <g key={layer.id ?? "background"} transform={layer.id ? `translate(${layer.x} ${layer.y}) scale(${layer.scale})` : undefined} data-scm-layer={layer.id ?? "background"}>
                    <ArtShapes shapes={layer.shapes} />
                </g>
            ))}
        </svg>
    )
}

// one object or size example alone, in its 100 x 100 box, at a size in CSS pixels
export function SchemaObject({ shapes, size, id }: { shapes: readonly ArtShape[]; size: number; id?: string }) {
    return (
        <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: "block" }} aria-hidden="true" focusable="false" data-scm-object={id}>
            <ArtShapes shapes={shapes} />
        </svg>
    )
}
