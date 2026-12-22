// The keyboard of a group of choice cards (ChoiceCards.tsx, v0.17.0), pure so
// the tests reach it. The group is one tab stop (a roving tabindex): the
// chosen card holds it, or the first card that can be chosen while nothing
// is chosen. On a card, the arrow keys move to the next or previous card
// that can be chosen (wrapping at the ends) and choose it; Home and End go to
// the first and the last; Enter and Space choose the card in focus. A key
// with Ctrl, Cmd or Alt belongs to the browser.
//
// The file is not called choiceCards.ts on purpose: on a case-insensitive
// file system (Windows) an import of "./ChoiceCards" would find that file
// before ChoiceCards.tsx.

export interface ChoiceKeyLike {
    key: string
    ctrlKey?: boolean
    metaKey?: boolean
    altKey?: boolean
}

const FORWARD_KEYS = new Set(["ArrowDown", "ArrowRight"])
const BACKWARD_KEYS = new Set(["ArrowUp", "ArrowLeft"])
const CHOOSE_KEYS = new Set(["Enter", " ", "Spacebar"])

function firstEnabled(enabled: readonly boolean[]): number {
    return enabled.indexOf(true)
}

function lastEnabled(enabled: readonly boolean[]): number {
    return enabled.lastIndexOf(true)
}

// the next card that can be chosen from `from` in the direction `step`
// (+1 or -1), wrapping at the ends; from -1 (no card in focus) forward is
// the first, backward the last; -1 when no card can be chosen
export function nextEnabledIndex(enabled: readonly boolean[], from: number, step: 1 | -1): number {
    const count = enabled.length
    if (count === 0 || firstEnabled(enabled) < 0) return -1
    if (from < 0 || from >= count) return step === 1 ? firstEnabled(enabled) : lastEnabled(enabled)
    for (let offset = 1; offset <= count; offset++) {
        const index = (((from + step * offset) % count) + count) % count
        if (enabled[index]) return index
    }
    return -1
}

// The card a key moves to and chooses, or null when the key is not the
// group's. current: the card in focus (or the chosen one), -1 for none;
// enabled: per card, whether it can be chosen.
export function choiceCardsKeyTarget(event: ChoiceKeyLike, current: number, enabled: readonly boolean[]): number | null {
    if (event.ctrlKey || event.metaKey || event.altKey) return null
    let target = -1
    if (FORWARD_KEYS.has(event.key)) {
        target = nextEnabledIndex(enabled, current, 1)
    } else if (BACKWARD_KEYS.has(event.key)) {
        target = nextEnabledIndex(enabled, current, -1)
    } else if (event.key === "Home") {
        target = firstEnabled(enabled)
    } else if (event.key === "End") {
        target = lastEnabled(enabled)
    } else if (CHOOSE_KEYS.has(event.key)) {
        target = current >= 0 && current < enabled.length && enabled[current] ? current : -1
    } else {
        return null
    }
    return target >= 0 ? target : null
}

// The card that holds the group's one tab stop: the chosen card when it can
// be chosen, else the first card that can; -1 when none can.
export function choiceCardsTabStop(enabled: readonly boolean[], selectedIndex: number): number {
    if (selectedIndex >= 0 && selectedIndex < enabled.length && enabled[selectedIndex]) return selectedIndex
    return firstEnabled(enabled)
}
