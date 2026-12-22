"use client"
// A rating scale that is confirmed with Save or skipped (v0.17.0), shared by
// the 1-7 ratings of Batch 3 (mere exposure, ease of retrieval). It wraps
// TimedRatingScale.tsx in its changeable mode, which stays as it is: nothing
// is preselected and the group takes the focus when the page appears; a
// value is chosen with a click or a tap, with Enter or Space on the value in
// focus (arrow keys, Home, End move between the values) or with its digit
// key; the choice stays marked and can change until Save. Presses within
// armMs of the page's appearance do nothing (the second click of a
// double-click on the page before), on the values and on both buttons.
//
// Save is disabled until a value is chosen (saveHint: the task's line that
// says so, the button's description); Save reports the last choice, how it
// was made (pointer or key) and the time since the page appeared; Skip
// reports the time only. Either ends the page: later presses do nothing
// (one scale per page: give each page its own key, as with TimedRatingScale).
// Enter or Space on Save or Skip counts only as a fresh press (the runner's
// key-press guard: a key held from the page before never saves).
//
// The anchor texts (e.g. under 1, 4 and 7) are rendered here under the
// values and describe the group (after the task's describedBy, e.g. the
// rated shape), so a screen reader reads them with the question. Layout,
// anchors and class strings: confirmedRatingScaleLogic.ts (one row of 7 from
// a scale width of 344 px, 4 + 3 below). Every word comes from the task;
// the scale renders no text of its own.
import React, { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
    RATING_ANCHOR_CLASS,
    isRatingConfirmKey,
    ratingAnchorPlacements,
    ratingGridClass,
    ratingScaleLayout
} from "./confirmedRatingScaleLogic"
import type { KeyPressTracker } from "./keyPressGuard"
import { TimedRatingScale, type RatingInputMode } from "./TimedRatingScale"
import { useKeyPressGuard } from "./useKeyPressGuard"

export type { RatingInputMode } from "./TimedRatingScale"

export interface ConfirmedRatingScaleProps {
    values: readonly number[]
    // the face of a value button (default: the number)
    renderValue?: (value: number) => ReactNode
    // the question: the accessible name of the group of values
    question: ReactNode
    anchors: ReadonlyArray<{ value: number; label: ReactNode }>
    armMs: number
    // the runner's held-key guard, kept across pages
    keyGuard?: KeyPressTracker
    // the id(s) of what is rated (space-separated); the anchors follow
    describedBy?: string
    saveLabel: ReactNode
    skipLabel: ReactNode
    // under the buttons: the task's hint that a value must be chosen first
    saveHint?: ReactNode
    onSave: (value: number, mode: RatingInputMode, ms: number) => void
    onSkip: (ms: number) => void
    className?: string
}

const defaultRenderValue = (value: number): ReactNode => value

export function ConfirmedRatingScale({ values, renderValue = defaultRenderValue, question, anchors, armMs, keyGuard, describedBy, saveLabel, skipLabel, saveHint, onSave, onSkip, className }: ConfirmedRatingScaleProps): React.JSX.Element {
    const idPrefix = useId()
    const hintId = `${idPrefix}-save-hint`
    const ownGuard = useKeyPressGuard()
    const guard = keyGuard ?? ownGuard
    const [selected, setSelected] = useState<number | null>(null)
    const [finished, setFinished] = useState(false)
    const modeRef = useRef<RatingInputMode>("pointer")
    const finishedRef = useRef(false)
    const shownAtRef = useRef(0)
    // set when the page is in the DOM; until then nothing counts
    const armedAtRef = useRef(Number.POSITIVE_INFINITY)

    const layout = ratingScaleLayout(values.length)
    const anchorClass = RATING_ANCHOR_CLASS[layout.wrap]
    const placements = ratingAnchorPlacements(values, anchors)
    const anchorId = (index: number) => `${idPrefix}-anchor-${index}`
    const description = [describedBy, ...placements.map((placement) => anchorId(placement.index))].filter(Boolean).join(" ")
    const hasHint = saveHint !== undefined && saveHint !== null && saveHint !== false
    // the column counts of both layouts, read by the grid classes
    const columnsStyle = { "--rating-columns": layout.columns, "--rating-wrap-columns": layout.wrapColumns } as CSSProperties

    useLayoutEffect(() => {
        shownAtRef.current = performance.now()
        armedAtRef.current = shownAtRef.current + armMs
        // the arm time counts from the first appearance only
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const finish = (kind: "save" | "skip") => {
        if (finishedRef.current) return
        const now = performance.now()
        if (now < armedAtRef.current) return
        if (kind === "save" && selected === null) return
        finishedRef.current = true
        setFinished(true)
        const ms = Math.max(0, Math.round(now - shownAtRef.current))
        if (kind === "save" && selected !== null) onSave(selected, modeRef.current, ms)
        else onSkip(ms)
    }

    // Enter and Space on a button: only a fresh press counts; the button's
    // own activation (Enter on press, Space on release) is replaced. Other
    // keys are not asked about here (a digit belongs to the scale's own
    // listener, which asks the guard itself)
    const onButtonKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, kind: "save" | "skip") => {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        if (!isRatingConfirmKey(event.key)) return
        event.preventDefault()
        if (!guard.keyDown(event.nativeEvent)) return
        finish(kind)
    }

    const onButtonKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }

    return (
        <div className={cn("flex w-full flex-col items-stretch [container-type:inline-size]", className)} style={columnsStyle} data-confirmed-rating="" data-rating-chosen={selected ?? undefined}>
            <TimedRatingScale
                values={values}
                renderValue={renderValue}
                question={question}
                describedBy={description || undefined}
                armMs={armMs}
                keyGuard={guard}
                digitKeys
                changeable
                selected={selected}
                gridClassName={ratingGridClass(layout)}
                buttonClassName="text-base"
                onAnswer={(value, mode) => {
                    if (finishedRef.current) return
                    modeRef.current = mode
                    setSelected(value)
                }}
            />
            {placements.length > 0 && (
                <div className={cn("mt-1.5 text-xs font-medium leading-snug text-muted-foreground", anchorClass.row)} data-rating-anchors="">
                    {placements.map((placement) => (
                        <div
                            key={placement.index}
                            id={anchorId(placement.index)}
                            className={cn(anchorClass.anchor, anchorClass.align[placement.align])}
                            style={{ gridColumn: `${placement.columnStart} / span ${placement.columnSpan}`, gridRow: "1" }}
                            data-rating-anchor={placement.value}
                        >
                            <span className={cn("shrink-0 font-semibold tabular-nums text-foreground/80", anchorClass.value)}>{renderValue(placement.value)}</span>
                            <span>{placement.label}</span>
                        </div>
                    ))}
                </div>
            )}
            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                    type="button"
                    size="lg"
                    disabled={selected === null || finished}
                    aria-describedby={hasHint ? hintId : undefined}
                    onClick={() => finish("save")}
                    onKeyDown={(event) => onButtonKeyDown(event, "save")}
                    onKeyUp={onButtonKeyUp}
                    className="w-full sm:w-auto"
                    data-rating-save=""
                >
                    {saveLabel}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={finished}
                    onClick={() => finish("skip")}
                    onKeyDown={(event) => onButtonKeyDown(event, "skip")}
                    onKeyUp={onButtonKeyUp}
                    className="w-full sm:w-auto"
                    data-rating-skip=""
                >
                    {skipLabel}
                </Button>
            </div>
            {hasHint && (
                <p id={hintId} className="mt-2 text-center text-sm text-muted-foreground" data-rating-save-hint="">
                    {saveHint}
                </p>
            )}
        </div>
    )
}
