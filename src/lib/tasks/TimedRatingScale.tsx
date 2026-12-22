"use client"
// A labelled rating scale answered once per page within a time limit
// (v0.16.1): the judgements of learning of the font-size task (0 to 100 %,
// eleven buttons), later the truth ratings (entry 15). No value is
// preselected and no button has the focus when the page appears; the group
// itself takes it, so a key held from the page before answers nothing.
//
// Pointer and touch: a click on a value answers, from armedAt on (the second
// click of a double-click on the page before does nothing). Keyboard: Tab
// or an arrow key moves into the scale, arrows / Home / End move between the
// values (one tab stop), Enter or Space answers with the value in focus;
// only a fresh press answers (keyPressGuard.ts: no auto-repeat, no key held
// from before). Below 620 px the values wrap into two rows (0-50, 60-100),
// with the end texts under both ends. A quiet bar shows the time left.
// The group is named by the question and described by the two end texts, so
// a screen reader announces the question when the group takes the focus.
// Every text comes from the task module.
//
// v0.16.4 (the truth effect): the digit keys can answer directly ("1" to
// "6", wherever the focus is, a fresh press only); a task can lay the
// buttons out itself (two rows of three on phones) and give them taller
// labelled faces; a changeable scale keeps the chosen value marked and
// reports every new choice until the page ends (the interest rating: the
// last choice counts); the end texts are optional (labelled buttons need
// none); presses before the arm time are reported (onEarlyPress); the
// element that shows what is rated (the statement) can describe the group
// (describedBy), so a screen reader reads it with the question.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"
import type { KeyPressTracker } from "./keyPressGuard"
import { useKeyPressGuard } from "./useKeyPressGuard"
import { keyToken } from "@/lib/keys"

export type RatingInputMode = "pointer" | "key"

export interface TimedRatingScaleProps {
    values: readonly number[]
    renderValue: (value: number) => ReactNode
    // the question: also the accessible name of the group of values
    question: ReactNode
    // the end texts: the group's description (optional, v0.16.4)
    lowLabel?: ReactNode
    highLabel?: ReactNode
    // v0.16.4: the id of the element that shows what is rated (the truth
    // effect's statement); it describes the group before the end texts
    describedBy?: string
    // presses within this time of the page's appearance do nothing (the
    // second click of a double-click on a page with buttons before); 0 when
    // the page before had none (the font-size task: a decision ends the page
    // at once)
    armMs: number
    // the page's limit for the quiet bar (none without it)
    limitMs?: number
    // under the scale (the practice: a reminder of the time limit)
    hint?: ReactNode
    // the runner's held-key guard, so a key held across pages never answers
    keyGuard?: KeyPressTracker
    onAnswer: (value: number, mode: RatingInputMode) => void
    className?: string
    // v0.16.4: a digit key answers with the value it names
    digitKeys?: boolean
    // v0.16.4: the grid of the buttons (columns per width) and their faces
    gridClassName?: string
    buttonClassName?: string
    // v0.16.4: the choice stays marked (selected) and can be changed; every
    // choice is reported
    changeable?: boolean
    selected?: number | null
    // v0.16.4: a press before the arm time (it does nothing else)
    onEarlyPress?: () => void
}

const TWO_ROWS_BELOW = "min-[620px]:grid-cols-11"

export function TimedRatingScale({ values, renderValue, question, lowLabel, highLabel, describedBy, armMs, limitMs, hint, keyGuard, onAnswer, className, digitKeys = false, gridClassName, buttonClassName, changeable = false, selected = null, onEarlyPress }: TimedRatingScaleProps) {
    const idPrefix = useId()
    const questionId = `${idPrefix}-question`
    const lowId = `${idPrefix}-low`
    const highId = `${idPrefix}-high`
    const ownGuard = useKeyPressGuard()
    const guard = keyGuard ?? ownGuard
    const groupRef = useRef<HTMLDivElement>(null)
    const buttonsRef = useRef<Array<HTMLButtonElement | null>>([])
    const answeredRef = useRef(false)
    // set when the page is in the DOM; until then nothing answers
    const armedAtRef = useRef(Number.POSITIVE_INFINITY)
    // the value that holds the one tab stop of the group
    const [tabIndex, setTabIndex] = useState(0)
    const [barRunning, setBarRunning] = useState(false)
    const half = Math.ceil(values.length / 2)
    const description = [describedBy, ...(lowLabel || highLabel ? [lowId, highId] : [])].filter(Boolean).join(" ")

    // the group takes the focus: no value is focused or selected
    useLayoutEffect(() => {
        armedAtRef.current = performance.now() + armMs
        groupRef.current?.focus({ preventScroll: true })
        // the arm time counts from the first appearance only
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // the bar starts full and runs empty over the limit
    useEffect(() => {
        if (!limitMs) return
        const frame = requestAnimationFrame(() => setBarRunning(true))
        return () => cancelAnimationFrame(frame)
    }, [limitMs])

    const answer = useCallback((index: number, mode: RatingInputMode) => {
        if (answeredRef.current) return
        if (performance.now() < armedAtRef.current) {
            // the arm time counts from the page's appearance: before it the
            // press is only reported
            if (Number.isFinite(armedAtRef.current)) onEarlyPress?.()
            return
        }
        const value = values[index]
        if (typeof value !== "number") return
        if (!changeable) answeredRef.current = true
        onAnswer(value, mode)
    }, [changeable, onAnswer, onEarlyPress, values])

    // the digit keys, wherever the focus is (v0.16.4); a field for typing
    // keeps its digits
    useEffect(() => {
        if (!digitKeys) return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
            const token = keyToken(event)
            if (token === null || !/^[0-9]$/.test(token)) return
            const target = event.target as HTMLElement | null
            if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return
            const index = values.indexOf(Number(token))
            if (index < 0) return
            event.preventDefault()
            if (!guard.keyDown(event)) return
            if (changeable) setTabIndex(index)
            answer(index, "key")
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [answer, changeable, digitKeys, guard, values])

    const focusValue = (index: number) => {
        const next = Math.max(0, Math.min(values.length - 1, index))
        setTabIndex(next)
        buttonsRef.current[next]?.focus()
    }

    const focusedIndex = () => buttonsRef.current.findIndex((button) => button !== null && button === document.activeElement)

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        const current = focusedIndex()
        switch (event.key) {
            case "ArrowRight":
            case "ArrowDown":
                event.preventDefault()
                focusValue(current < 0 ? 0 : current + 1)
                return
            case "ArrowLeft":
            case "ArrowUp":
                event.preventDefault()
                focusValue(current < 0 ? values.length - 1 : current - 1)
                return
            case "Home":
                event.preventDefault()
                focusValue(0)
                return
            case "End":
                event.preventDefault()
                focusValue(values.length - 1)
                return
            case "Enter":
            case " ":
            case "Spacebar": {
                // the button's own activation is replaced by this one, which
                // only a fresh press reaches
                event.preventDefault()
                const fresh = guard.keyDown(event.nativeEvent)
                if (!fresh || current < 0) return
                answer(current, "key")
                return
            }
            default:
                // a digit key is the window's (v0.16.4): one press, one answer
                if (digitKeys && /^[0-9]$/.test(keyToken(event) ?? "")) return
                guard.keyDown(event.nativeEvent)
        }
    }

    const onKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        // Space would click the button on release
        if (event.key === " " || event.key === "Spacebar") event.preventDefault()
    }

    return (
        <div className={cn("flex w-full flex-col items-stretch gap-3", className)} data-rating-scale="">
            <div id={questionId} className="text-center text-lg font-semibold leading-snug text-foreground [@media(max-height:480px)]:text-base">{question}</div>
            {limitMs ? (
                <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-muted" data-rating-timebar="">
                    <div
                        className="h-full rounded-full bg-primary/45"
                        style={{ width: barRunning ? "0%" : "100%", transition: barRunning ? `width ${limitMs}ms linear` : "none" }}
                    />
                </div>
            ) : null}
            <div
                ref={groupRef}
                role="group"
                aria-labelledby={questionId}
                aria-describedby={description || undefined}
                tabIndex={-1}
                onKeyDown={onKeyDown}
                onKeyUp={onKeyUp}
                className="rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <div className={gridClassName ?? cn("grid grid-cols-6 gap-1", TWO_ROWS_BELOW)}>
                    {values.map((value, index) => (
                        <button
                            key={value}
                            ref={(element) => {
                                buttonsRef.current[index] = element
                            }}
                            type="button"
                            tabIndex={index === tabIndex ? 0 : -1}
                            onFocus={() => setTabIndex(index)}
                            onClick={() => answer(index, "pointer")}
                            aria-pressed={changeable ? selected === value : undefined}
                            data-rating-value={value}
                            data-rating-selected={changeable && selected === value ? "" : undefined}
                            className={cn(
                                // hover only where a pointer hovers: a tapped phone keeps
                                // the hover on the spot, which would look like a choice on
                                // the next page
                                "flex min-h-[44px] min-w-0 items-center justify-center rounded-xl border border-border bg-card px-0.5 text-sm font-semibold tabular-nums text-foreground shadow-sm transition-colors [@media(hover:hover)]:hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 active:bg-primary/20",
                                // two rows: the second starts one column in, so 100 stands at the right end
                                !gridClassName && index === half && "col-start-2 min-[620px]:col-start-auto",
                                buttonClassName,
                                // the kept choice of a changeable scale: a quiet mark, no feedback
                                changeable && selected === value && "border-primary bg-primary/15 ring-1 ring-primary"
                            )}
                        >
                            {renderValue(value)}
                        </button>
                    ))}
                </div>
                {(lowLabel || highLabel) && (
                    <div className="mt-1.5 flex items-start justify-between gap-4 text-xs font-medium text-muted-foreground">
                        <span id={lowId} className="text-left">{lowLabel}</span>
                        <span id={highId} className="text-right">{highLabel}</span>
                    </div>
                )}
            </div>
            {hint}
        </div>
    )
}
