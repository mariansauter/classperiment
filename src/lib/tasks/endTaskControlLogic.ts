// The end/skip control of a runner (v0.18.0, Batch 4 Lane C), pure so the
// tests reach it; EndTaskControl.tsx renders it and useEndTask holds it. The
// weather task's rule (weather_prediction.tsx) for every Batch 4 runner:
// outside a timed trial a request opens the confirmation at once; during a
// trial it only waits (pending) and a second press withdraws it, and the
// dialog opens where the next trial would start (trialEnded), so a trial is
// never cut. The inline variant (entry 36) opens at once while the task
// keeps running. Cancel closes everything; confirm (only while open) is
// terminal. The phase of the request is kept for the abort record
// (abortPhase). No imports: tests/endTaskControl.test.ts loads it in node.
//
// The file is not called endTaskControl.ts on purpose (the Windows import
// clash with EndTaskControl.tsx; see choiceCardsLogic.ts).

export interface EndTaskState {
    // the confirmation is shown
    open: boolean
    // requested during a trial: the confirmation opens when it ends
    pending: boolean
    // confirmed: the runner ends the run (terminal)
    confirmed: boolean
    // the runner's phase at the request (the abort record's abortPhase)
    phase: string | null
}

export type EndTaskEvent =
    | { type: "request"; inTrial: boolean; phase: string; inline?: boolean }
    | { type: "trialEnded" }
    | { type: "cancel" }
    | { type: "confirm" }

export const END_TASK_INITIAL: EndTaskState = Object.freeze({ open: false, pending: false, confirmed: false, phase: null })

// the dialog's buttons ignore every activation this soon after it opened
// (the second click of a double click, weather's arm time)
export const END_TASK_DEFAULT_ARM_MS = 400

// Pure; returns the same object when nothing changes.
export function endTaskReducer(state: EndTaskState, event: EndTaskEvent): EndTaskState {
    if (state.confirmed) return state
    switch (event.type) {
        case "request":
            if (state.open) return state
            if (event.inline === true || !event.inTrial) return { open: true, pending: false, confirmed: false, phase: event.phase }
            // a press during a trial toggles the waiting request
            if (state.pending) return { ...state, pending: false, phase: null }
            return { ...state, pending: true, phase: event.phase }
        case "trialEnded":
            return state.pending ? { ...state, pending: false, open: true } : state
        case "cancel":
            return state.open || state.pending || state.phase !== null ? { open: false, pending: false, confirmed: false, phase: null } : state
        case "confirm":
            return state.open ? { ...state, confirmed: true } : state
        default:
            return state
    }
}

export type EndTaskStateName = "idle" | "pending" | "open" | "confirmed"

// the value of the data-end-task-state hook
export function endTaskStateName(state: EndTaskState): EndTaskStateName {
    if (state.confirmed) return "confirmed"
    if (state.open) return "open"
    if (state.pending) return "pending"
    return "idle"
}
