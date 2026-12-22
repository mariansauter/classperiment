// The seeds of the feedback dialog (v0.29, the wishlist's "Submit a wish"):
// what the dialog's fields hold when it opens. Kept apart from the component
// so the rule can be tested without a browser (tests/feedbackSeed.test.ts).

export type FeedbackType = "bug" | "idea" | "other"

export interface FeedbackSeedState {
    type: FeedbackType
    message: string
    // the message the last seed put in, or null when no seed has been applied
    lastSeed: string | null
}

export interface FeedbackSeeds {
    initialType?: FeedbackType
    initialMessage?: string
}

// Applied each time the dialog opens. Without seeds nothing changes, so the
// callers that pass none (header menu, footer, result page, session page)
// open the dialog as before. initialType selects the type. initialMessage
// replaces the message only while it is empty or still the previous seed, so
// a draft the user typed is never overwritten; an empty seed clears an
// earlier seed the user did not touch.
export function seedOnOpen(current: FeedbackSeedState, seeds: FeedbackSeeds): FeedbackSeedState {
    const type = seeds.initialType ?? current.type
    if (seeds.initialMessage === undefined) return { ...current, type }
    if (current.message.trim() === "" || current.message === current.lastSeed) {
        return { type, message: seeds.initialMessage, lastSeed: seeds.initialMessage }
    }
    return { ...current, type }
}
