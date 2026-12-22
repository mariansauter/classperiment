"use client"
// A comprehension question with exactly one retry (v0.17.0), shared by the
// decision tasks of Batch 3: one question, fixed options as choice cards
// (ChoiceCards.tsx, in the given order), a confirm button and an optional
// skip, either as its own button (skipLabel) or as the last card
// (skipAsOption: a tap on it only chooses; the confirm button skips).
//
// A wrong first answer shows the task's correction (role=alert; it takes the
// focus, since the confirm button is disabled again) and, when given, a text
// shown again (reshow, e.g. the role text), then the same question once more
// with nothing chosen. The second answer ends the check (passed or failed);
// a skip ends it at either attempt. onDone reports once:
// { firstAnswer, secondAnswer, attempts, outcome, ms } (comprehensionCheckLogic.ts);
// what follows is the task's decision. The question takes the focus when it
// appears (a task that focuses its own heading afterwards wins).
// Every word comes from the task; the check renders no text of its own.
import React, { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { ChoiceCards, type ChoiceCardOption, type ChoiceCardsLayout } from "./ChoiceCards"
import {
    comprehensionInitialState,
    comprehensionOutcome,
    comprehensionReducer,
    comprehensionShowsCorrection,
    type ComprehensionEvent,
    type ComprehensionOutcome
} from "./comprehensionCheckLogic"

export {
    COMPREHENSION_SKIPPED,
    comprehensionInitialState,
    comprehensionOutcome,
    comprehensionReducer,
    comprehensionShowsCorrection
} from "./comprehensionCheckLogic"
export type { ComprehensionEvent, ComprehensionOutcome, ComprehensionPhase, ComprehensionResult, ComprehensionState } from "./comprehensionCheckLogic"

// the value of the skip card (skipAsOption); never one of the task's values
const SKIP_OPTION = "__comprehension-skip__"

export interface ComprehensionCheckProps<T extends string> {
    question: ReactNode
    options: ReadonlyArray<{ value: T; label: ReactNode }>
    correct: T
    // shown after a wrong first answer, above the same question once more
    correction: ReactNode
    // shown again on an error, under the correction (entry 30: the role text)
    reshow?: ReactNode
    confirmLabel: ReactNode
    skipLabel?: ReactNode
    // the skip as the last card instead of a button of its own
    skipAsOption?: boolean
    onDone: (result: ComprehensionOutcome<T>) => void
    // the cards' layout (ChoiceCards); default: one card per row
    layout?: ChoiceCardsLayout
}

export function ComprehensionCheck<T extends string>({ question, options, correct, correction, reshow, confirmLabel, skipLabel, skipAsOption = false, onDone, layout = "stack" }: ComprehensionCheckProps<T>): React.JSX.Element {
    const idPrefix = useId()
    const questionId = `${idPrefix}-question`
    const [state, setState] = useState(() => comprehensionInitialState(correct))
    const [selected, setSelected] = useState<T | typeof SKIP_OPTION | null>(null)
    // the state the next event works on: two presses within one frame must
    // not both count
    const stateRef = useRef(state)
    const shownAtRef = useRef(0)
    const questionRef = useRef<HTMLHeadingElement>(null)
    const correctionRef = useRef<HTMLDivElement>(null)
    const onDoneRef = useRef(onDone)
    const hasSkip = skipLabel !== undefined && skipLabel !== null && skipLabel !== false
    const done = state.phase === "done"
    const retried = comprehensionShowsCorrection(state)

    useEffect(() => {
        onDoneRef.current = onDone
    }, [onDone])

    // the time counts from the question's first appearance
    useLayoutEffect(() => {
        shownAtRef.current = performance.now()
        questionRef.current?.focus({ preventScroll: true })
    }, [])

    // the one retry: the correction takes the focus
    useEffect(() => {
        if (state.phase === "retry") correctionRef.current?.focus()
    }, [state.phase])

    const dispatch = (event: ComprehensionEvent<T>) => {
        const current = stateRef.current
        const next = comprehensionReducer(current, event)
        if (next === current) return
        stateRef.current = next
        setState(next)
        if (next.phase === "retry") {
            setSelected(null)
            return
        }
        const result = comprehensionOutcome(next, performance.now() - shownAtRef.current)
        if (result) onDoneRef.current(result)
    }

    const confirm = () => {
        if (selected === null) return
        if (selected === SKIP_OPTION) dispatch({ type: "skip" })
        else dispatch({ type: "answer", value: selected as T })
    }

    const cards: Array<ChoiceCardOption<T | typeof SKIP_OPTION>> = options.map((option) => ({ value: option.value, label: option.label, disabled: done }))
    if (skipAsOption && hasSkip) cards.push({ value: SKIP_OPTION, label: skipLabel, disabled: done })

    return (
        <div className="flex w-full flex-col gap-5" data-comprehension-check="" data-comprehension-phase={state.phase} data-comprehension-outcome={state.outcome ?? undefined}>
            {retried && (
                <div
                    ref={correctionRef}
                    role="alert"
                    tabIndex={-1}
                    className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-base font-medium leading-relaxed text-amber-900 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    data-comprehension-correction=""
                >
                    {correction}
                </div>
            )}
            {retried && reshow !== undefined && reshow !== null && <div data-comprehension-reshow="">{reshow}</div>}
            <h2 ref={questionRef} id={questionId} tabIndex={-1} className="text-lg font-semibold leading-snug text-foreground outline-none">
                {question}
            </h2>
            <ChoiceCards options={cards} value={selected} onChange={setSelected} labelledBy={questionId} layout={layout} />
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button type="button" size="lg" disabled={selected === null || done} onClick={confirm} className="w-full sm:w-auto" data-comprehension-confirm="">
                    {confirmLabel}
                </Button>
                {hasSkip && !skipAsOption && (
                    <Button type="button" variant="outline" size="lg" disabled={done} onClick={() => dispatch({ type: "skip" })} className="w-full sm:w-auto" data-comprehension-skip="">
                        {skipLabel}
                    </Button>
                )}
            </div>
        </div>
    )
}
