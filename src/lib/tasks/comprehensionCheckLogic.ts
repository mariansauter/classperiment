// The state machine of a comprehension question with exactly one retry
// (ComprehensionCheck.tsx, v0.17.0), pure so the tests reach it.
//
// "first": the question is asked. A correct answer passes; a wrong one moves
// to "retry", where the task's correction is shown and the same question is
// asked exactly once more; a skip ends the check as skipped.
// "retry": a correct answer passes (two attempts), a wrong one fails, a skip
// ends as skipped (the wrong first answer stays recorded).
// "done": every further event is ignored (the same state comes back).
// What follows the check (the run goes on, or ends without main data) is the
// task's decision.

export const COMPREHENSION_SKIPPED = "skipped"

export type ComprehensionAnswer<T extends string> = T | typeof COMPREHENSION_SKIPPED

export type ComprehensionPhase = "first" | "retry" | "done"

export type ComprehensionResult = "passed" | "failed" | "skipped"

export interface ComprehensionState<T extends string> {
    phase: ComprehensionPhase
    correct: T
    firstAnswer: ComprehensionAnswer<T> | null
    secondAnswer: ComprehensionAnswer<T> | null
    outcome: ComprehensionResult | null
}

export type ComprehensionEvent<T extends string> = { type: "answer"; value: T } | { type: "skip" }

// what the check reports to the task; ms: from the question's first
// appearance to the last answer
export type ComprehensionOutcome<T> = {
    firstAnswer: T | "skipped"
    secondAnswer: T | "skipped" | null
    attempts: 1 | 2
    outcome: "passed" | "failed" | "skipped"
    ms: number
}

export function comprehensionInitialState<T extends string>(correct: T): ComprehensionState<T> {
    return { phase: "first", correct, firstAnswer: null, secondAnswer: null, outcome: null }
}

export function comprehensionReducer<T extends string>(state: ComprehensionState<T>, event: ComprehensionEvent<T>): ComprehensionState<T> {
    if (state.phase === "done") return state
    const answer: ComprehensionAnswer<T> = event.type === "skip" ? COMPREHENSION_SKIPPED : event.value
    const right = event.type === "answer" && event.value === state.correct
    if (state.phase === "first") {
        if (event.type === "skip") return { ...state, phase: "done", firstAnswer: answer, outcome: "skipped" }
        if (right) return { ...state, phase: "done", firstAnswer: answer, outcome: "passed" }
        return { ...state, phase: "retry", firstAnswer: answer }
    }
    // the one retry
    const outcome: ComprehensionResult = event.type === "skip" ? "skipped" : right ? "passed" : "failed"
    return { ...state, phase: "done", secondAnswer: answer, outcome }
}

// whether the correction is on screen: from the wrong first answer on
export function comprehensionShowsCorrection<T extends string>(state: ComprehensionState<T>): boolean {
    return state.phase === "retry" || (state.phase === "done" && state.secondAnswer !== null)
}

// the report of a finished check; null while the check is still open
export function comprehensionOutcome<T extends string>(state: ComprehensionState<T>, ms: number): ComprehensionOutcome<T> | null {
    if (state.phase !== "done" || state.outcome === null || state.firstAnswer === null) return null
    return {
        firstAnswer: state.firstAnswer,
        secondAnswer: state.secondAnswer,
        attempts: state.secondAnswer === null ? 1 : 2,
        outcome: state.outcome,
        ms: Number.isFinite(ms) ? Math.max(0, Math.round(ms)) : 0
    }
}
