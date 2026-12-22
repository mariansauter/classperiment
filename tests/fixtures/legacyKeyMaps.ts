// VERBATIM copies of every response-key mapping as it was before v0.22.0
// (seed 0f862e0), the oracle of tests/keysEquivalence.test.ts. Each function
// takes the keydown the runner received and returns what the runner did with
// its key: the mapped response, or null/undefined/-1 for "no response key".
// Do not edit these copies; they are the behaviour that en/de students had.

export interface LegacyEvent {
    key: string
    code?: string
    shiftKey?: boolean
    altKey?: boolean
    ctrlKey?: boolean
    metaKey?: boolean
    repeat?: boolean
    isTrusted?: boolean
}

// ---------------------------------------------------------------------------
// group a: keydown → handleInput(e.key) → map[keyVal.toUpperCase()]
// ---------------------------------------------------------------------------

// the maps exactly as in the runners' handleInput (key → response)
export const GROUP_A_MAPS: Readonly<Record<string, Readonly<Record<string, unknown>>>> = {
    stroop: { 'R': 'RED', 'B': 'BLUE' },
    flanker: { 'F': 'left', 'J': 'right' },
    visual_search: { 'F': 'left', 'J': 'right' },
    simon: {
        'F': { side: 'left', color: 'blue' },
        'J': { side: 'right', color: 'green' }
    },
    change_detection: { 'F': 'same', 'J': 'different' },
    signal_detection: { 'F': 'noise', 'J': 'signal' },
    motion_decision: { 'F': 'left', 'J': 'right' },
    navon_global_local: { 'F': 'H', 'J': 'S' },
    mental_rotation_letters: { 'F': 'normal', 'J': 'mirror' },
    mental_rotation_objects: { 'F': 'same', 'J': 'mirror' },
    negative_priming: { 'F': 'odd', 'J': 'even' },
    popout_search: { 'F': 'absent', 'J': 'present' },
    task_switching: { 'F': 'cat1', 'J': 'cat2' },
    hearts_and_flowers: { F: "left", J: "right" },
    n_back: { F: "nonmatch", J: "match" },
    left_right: { F: "left", J: "right" },
    attentional_network: { F: "left", J: "right" },
    mueller_lyer: { F: "left", J: "right" },
    stop_signal: { F: "left", J: "right" },
    stimulus_quality: { F: "2", J: "5" },
    rapid_visual_processing: { F: "absent", J: "present" }
}

export function legacyGroupA(map: Readonly<Record<string, unknown>>) {
    // handleInput(e.key); const response = map[keyVal.toUpperCase()]
    return (e: LegacyEvent) => {
        const keyVal = e.key
        return map[keyVal.toUpperCase()]
    }
}

// serial_reaction_time: RESPONSE_KEYS.find((item) => item.key === keyValue.toUpperCase())
const SRT_RESPONSE_KEYS: Array<{ key: string; label: string; position: 0 | 1 | 2 | 3 }> = [
    { key: "F", label: "Lane 1", position: 0 },
    { key: "G", label: "Lane 2", position: 1 },
    { key: "H", label: "Lane 3", position: 2 },
    { key: "J", label: "Lane 4", position: 3 }
]
export function legacySerialReactionTime(e: LegacyEvent) {
    const keyValue = e.key
    const responseEntry = SRT_RESPONSE_KEYS.find((item) => item.key === keyValue.toUpperCase())
    return responseEntry ? responseEntry.position : null
}

// psychomotor_vigilance: ["J", " ", "ENTER"].includes(keyValue.toUpperCase())
export function legacyPsychomotorVigilance(e: LegacyEvent) {
    const keyValue = e.key
    const normalized = keyValue.toUpperCase()
    if (!["J", " ", "ENTER"].includes(normalized)) return false
    return true
}

// donders_response_types: the fixation restart, the choice keys, the go keys
export function legacyDondersFixation(e: LegacyEvent) {
    const key = e.key.toUpperCase()
    return ["F", "J", " ", "ENTER"].includes(key)
}
export function legacyDondersChoice(e: LegacyEvent) {
    const key = e.key.toUpperCase()
    let response: string | null = null
    if (key === "F") response = "left"
    if (key === "J") response = "right"
    return response
}
export function legacyDondersGo(e: LegacyEvent) {
    const key = e.key.toUpperCase()
    let response: string | null = null
    if (["J", " ", "ENTER"].includes(key)) {
        response = "go"
    }
    return response
}

// attentional_blink: parseInt(keyVal), the digits 2–9
const BLINK_RESPONSE_DIGITS = [2, 3, 4, 5, 6, 7, 8, 9]
export function legacyAttentionalBlink(e: LegacyEvent) {
    const keyVal = e.key
    const num = parseInt(keyVal)
    if (isNaN(num) || !BLINK_RESPONSE_DIGITS.includes(num)) return null
    return num
}

// symbol_digit_substitution: Number(keyValue), 1–4
export function legacySymbolDigit(e: LegacyEvent) {
    const keyValue = e.key
    const response = Number(keyValue)
    if (![1, 2, 3, 4].includes(response)) return null
    return response
}

// digit_span_legacy: handleResponseKey(event.key)
export function legacyDigitSpanLegacy(e: LegacyEvent) {
    const keyValue = e.key
    if (/^\d$/.test(keyValue)) {
        return `digit:${Number(keyValue)}`
    }
    if (keyValue === "Backspace") {
        return "backspace"
    }
    if (keyValue === "Enter") {
        return "submit"
    }
    return null
}

// ---------------------------------------------------------------------------
// group b: key-only helpers and direct checks
// ---------------------------------------------------------------------------

// affectivePrimingLogic.ts sideForKey(event.key)
export function legacyAffectivePrimingSide(key: string) {
    const upper = key.toUpperCase()
    if (upper === "F") return "F"
    if (upper === "J") return "J"
    return null
}

// iatLogic.ts sideForKey(event.key) (also the isOtherHeld matcher)
export function legacyIatSide(key: string) {
    const upper = key.toUpperCase()
    if (upper === "F") return "left"
    if (upper === "J") return "right"
    return null
}

// semanticPrimingLogic.ts responseForKey(event.key)
export function legacySemanticResponse(key: string) {
    const upper = key.toUpperCase()
    if (upper === "F") return "word"
    if (upper === "J") return "nonword"
    return null
}

// contingencyLearningLogic.ts colourForKey(event.key)
const CL_COLOURS = [
    { id: "blue", hex: "#56B4E9", key: "S", name: "Blue" },
    { id: "green", hex: "#009E73", key: "D", name: "Green" },
    { id: "orange", hex: "#E69F00", key: "J", name: "Orange" },
    { id: "violet", hex: "#CC79A7", key: "K", name: "Violet" }
]
export function legacyColourForKey(key: string) {
    const upper = key.toUpperCase()
    return CL_COLOURS.find((colour) => colour.key === upper)?.id ?? null
}

// posnerCueingLogic.ts posnerShapeForKey(keyVal) (inhibition of return: the same function)
const POSNER_KEYS: Readonly<Record<string, string>> = { F: "up", J: "down" }
export function legacyPosnerShape(key: string) {
    return POSNER_KEYS[key.toUpperCase()] ?? null
}

// posner_letter_match.tsx: RESPONSE_KEYS[event.key.toUpperCase()] (after if (event.repeat) return)
const PLM_RESPONSE_KEYS: Record<string, "same" | "different"> = { F: "different", J: "same" }
export function legacyPosnerLetterMatch(event: LegacyEvent) {
    if (event.repeat) return undefined
    const response = PLM_RESPONSE_KEYS[event.key.toUpperCase()]
    return response
}

// location_probability.tsx
export function legacyLocationProbability(event: LegacyEvent) {
    if (event.repeat) return null
    const key = typeof event.key === "string" ? event.key.toUpperCase() : ""
    const response = key === "F" ? "left" : key === "J" ? "right" : null
    return response
}

// redundant_target.tsx: RESPONSE_KEYS and the modifier check (targetOwnsKey takes the same key)
const RTE_RESPONSE_KEYS = new Set(["J", " ", "ENTER"])
export function legacyRedundantTarget(event: LegacyEvent) {
    if (typeof event.key !== "string") return null
    const key = event.key.toUpperCase()
    if (!RTE_RESPONSE_KEYS.has(key)) return null
    if (event.ctrlKey || event.metaKey || event.altKey) return null
    // targetOwnsKey: " " on a button, "ENTER" on a button or link
    return key === " " ? "space" : key === "ENTER" ? "enter" : "j"
}

// transitive_inference.tsx and weather_prediction.tsx (after the modifier check)
export function legacyFjLower(event: LegacyEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return null
    const key = event.key.toLowerCase()
    if (key !== "f" && key !== "j") return null
    return key
}
// their isOtherHeld matcher
export function legacyIsAnswerKey(key: string): boolean {
    const lower = key.toLowerCase()
    return lower === "f" || lower === "j"
}

// truth_effect.tsx filler: F = even, J = odd
export function legacyTruthFiller(event: LegacyEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return null
    const key = event.key.toLowerCase()
    if (key !== "f" && key !== "j") return null
    return key === "f" ? "even" : "odd"
}

// letterSlots.ts slotValueForKey(event.key, SPR_POOL)
export function legacySlotValueForKey(key: string, pool: readonly string[]): string | null {
    if (key === "?") return "?"
    if (key.length !== 1) return null
    const upper = key.toUpperCase()
    return pool.includes(upper) ? upper : null
}

// ---------------------------------------------------------------------------
// groups c and d: the answer fields (responseFieldsLogic.ts) and the hybrid helpers
// ---------------------------------------------------------------------------

// responseFieldsLogic.ts matchResponseKey
export function legacyMatchResponseKey(keys: ReadonlyArray<readonly string[]>, event: { key: string; code?: string }): number {
    const key = typeof event.key === "string" ? event.key.toLowerCase() : ""
    const code = typeof event.code === "string" && event.code.length > 0 ? event.code : null
    for (let index = 0; index < keys.length; index++) {
        for (const entry of keys[index]) {
            if (entry.length === 0) continue
            if (entry.toLowerCase() === key || (code !== null && entry === code)) return index
        }
    }
    return -1
}

function legacyCodeKeyName(entry: string): string | null {
    const code = /^(?:Key([A-Z])|Digit([0-9])|Numpad([0-9]))$/.exec(entry)
    return code ? code[1] ?? code[2] ?? code[3] ?? null : null
}

// responseFieldsLogic.ts ariaKeyShortcuts
export function legacyAriaKeyShortcuts(entries: readonly string[]): string {
    const names: string[] = []
    for (const entry of entries) {
        let name: string | null = legacyCodeKeyName(entry)
        if (name === null && entry.length === 1 && entry !== " ") name = entry.toUpperCase()
        else if (name === null && entry === " ") name = "Space"
        if (name !== null && !names.includes(name)) names.push(name)
    }
    return names.join(" ")
}

// responseFieldsLogic.ts isHeldFieldKey
export function legacyIsHeldFieldKey(keys: ReadonlyArray<readonly string[]>, key: string): boolean {
    if (typeof key !== "string" || key.length === 0) return false
    if (legacyMatchResponseKey(keys, { key }) >= 0) return true
    const lower = key.toLowerCase()
    return keys.some((entries) => entries.some((entry) => legacyCodeKeyName(entry)?.toLowerCase() === lower))
}

// the key lists of the field runners before v0.22.0
export const LEGACY_FIELD_LISTS: Readonly<Record<string, ReadonlyArray<readonly string[]>>> = {
    // group c (key only)
    emotional_face_search: [["f"], ["j"]],
    valence_contingency: [["f"], ["j"]],
    four_deck_learning_main: [["f"], ["g"], ["h"], ["j"]],
    four_deck_learning_practice: [["f", "g", "h", "j"]],
    emotional_stroop: [["f"], ["g"], ["h"], ["j"]],
    // group d (hybrid)
    // task version 2.0 (v0.35.0): the stacked fields answer to O or E (away)
    // and M or C (closer). The list is written in the notation of before
    // v0.22.0 (F / J then), so the oracle still compares the matching rules
    approach_avoidance_zoom: [["o", "KeyO", "e", "KeyE"], ["m", "KeyM", "c", "KeyC"]],
    emotional_dot_probe: [["f", "KeyF"], ["j", "KeyJ"]],
    habituation_sensitisation: [["f", "KeyF"], ["j", "KeyJ"]],
    oddball: [["f", "KeyF"], ["j", "KeyJ"]],
    prior_entry: [["f", "KeyF"], ["j", "KeyJ"]],
    psychological_refractory_period: [["d", "KeyD"], ["f", "KeyF"], ["j", "KeyJ"], ["k", "KeyK"]],
    response_priming: [["f", "KeyF"], ["j", "KeyJ"]],
    retrieval_induced_forgetting: [["f", "KeyF"], ["j", "KeyJ"]],
    snarc: [["f", "KeyF"], ["j", "KeyJ"]],
    // the found key of change blindness (named keys with their codes)
    change_blindness: [[" ", "Space", "Enter", "NumpadEnter"]]
}

// affectMisattributionLogic.ts and gabor_contrast.tsx sideForKey (code first)
export function legacyCodeFirstSide(event: { key: string; code?: string }) {
    if (event.code === "KeyF") return "left"
    if (event.code === "KeyJ") return "right"
    const key = event.key.toLowerCase()
    if (key === "f") return "left"
    if (key === "j") return "right"
    return null
}

// drmLogic.ts, emotionalWordMemoryLogic.ts, schemaSceneLogic.ts sideForKey
export function legacyUnionSide(event: { key: string; code?: string }) {
    if (event.code === "KeyF" || event.key === "f" || event.key === "F") return "left"
    if (event.code === "KeyJ" || event.key === "j" || event.key === "J") return "right"
    return null
}

// operant_fixed_schedules.tsx isSpaceKey
export function legacyIsSpaceKey(event: { key: string; code?: string }): boolean {
    return event.code === "Space" || event.key === " " || event.key === "Spacebar"
}

// ---------------------------------------------------------------------------
// group e: digits
// ---------------------------------------------------------------------------

// digit_span.tsx (the modifier check, then the key)
export function legacyDigitSpan(event: LegacyEvent) {
    if (typeof event.key !== "string" || event.ctrlKey || event.metaKey || event.altKey) return null
    if (/^\d$/.test(event.key)) {
        return `digit:${Number(event.key)}`
    } else if (event.key === "Backspace") {
        return "delete"
    } else if (event.key === "Enter") {
        return "submit"
    }
    return null
}

// card_sorting.tsx RESPONSE_KEYS.indexOf(event.key) (after repeat and modifiers)
const CARD_RESPONSE_KEYS = ["1", "2", "3", "4"]
export function legacyCardSorting(event: LegacyEvent) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return -1
    return CARD_RESPONSE_KEYS.indexOf(event.key)
}

// TimedRatingScale.tsx digitKeys (the window listener; the scale's own onKeyDown returns for the same keys)
export function legacyRatingDigit(event: LegacyEvent, values: readonly number[]) {
    if (event.ctrlKey || event.metaKey || event.altKey) return -1
    if (!/^[0-9]$/.test(event.key)) return -1
    return values.indexOf(Number(event.key))
}
export function legacyRatingDigitDefaultBranch(event: LegacyEvent) {
    return /^[0-9]$/.test(event.key)
}

// ---------------------------------------------------------------------------
// group f: code first
// ---------------------------------------------------------------------------

// emotional_attentional_blink.tsx choiceForKey
export function legacyEabChoice(event: { key: string; code?: string }): number | "dontKnow" | null {
    const code = event.code ?? ""
    const match = /^(?:Digit|Numpad)([1-5])$/.exec(code)
    const digit = match ? match[1] : code.length > 0 && /^(?:Digit|Numpad)\d$/.test(code) ? null : /^[1-5]$/.test(event.key) ? event.key : null
    if (digit === null) return null
    return digit === "5" ? "dontKnow" : Number(digit) - 1
}

// visualMaskingLogic.ts directionForKey
const MSK_DIRECTIONS = ["up", "right", "down", "left"]
function directionOfDigit(digit: string): string | null {
    const index = Number(digit) - 1
    return Number.isInteger(index) && index >= 0 && index < MSK_DIRECTIONS.length ? MSK_DIRECTIONS[index] : null
}
export function legacyMaskingDirection(event: { key: string; code?: string }): string | null {
    const code = event.code ?? ""
    const match = /^(?:Digit|Numpad)([1-4])$/.exec(code)
    if (match) return directionOfDigit(match[1])
    if (code.length > 0 && /^(?:Digit|Numpad)\d$/.test(code)) return null
    return /^[1-4]$/.test(event.key) ? directionOfDigit(event.key) : null
}

// ---------------------------------------------------------------------------
// keyPressGuard.ts before v0.22.0
// ---------------------------------------------------------------------------

export const LEGACY_STALE_HELD_MS = 1500

export interface LegacyTracker {
    keyDown: (event: LegacyEvent) => boolean
    keyUp: (event: LegacyEvent) => void
    reset: () => void
    isHeld: (event: LegacyEvent) => boolean
    isOtherHeld: (event: LegacyEvent, matches: (key: string) => boolean) => boolean
}

function legacyKeyId(event: LegacyEvent): string {
    return event.code && event.code.length > 0 ? event.code : event.key.toUpperCase()
}

export function legacyCreateKeyPressTracker(now: () => number): LegacyTracker {
    const held = new Map<string, { key: string; seenAt: number }>()
    return {
        keyDown: (event) => {
            const at = now()
            const id = event.isTrusted === false ? null : legacyKeyId(event)
            const own = id === null ? undefined : held.get(id)
            if (own) own.seenAt = at
            if (event.repeat === true) return false
            if (id === null) return true
            if (own) return false
            for (const [otherId, entry] of held) {
                if (at - entry.seenAt > LEGACY_STALE_HELD_MS) held.delete(otherId)
            }
            held.set(id, { key: event.key, seenAt: at })
            return true
        },
        keyUp: (event) => {
            if (event.isTrusted === false) return
            held.delete(legacyKeyId(event))
        },
        reset: () => held.clear(),
        isHeld: (event) => held.has(legacyKeyId(event)),
        isOtherHeld: (event, matches) => {
            const own = event.isTrusted === false ? null : legacyKeyId(event)
            for (const [id, entry] of held) {
                if (id !== own && matches(entry.key)) return true
            }
            return false
        }
    }
}

// responseFieldsLogic.ts routeResponseKey before v0.22.0
export function legacyRouteResponseKey(keys: ReadonlyArray<readonly string[]>, tracker: LegacyTracker, event: LegacyEvent, blockWhileOtherHeld: boolean): { fresh: boolean; field: number; route: string } {
    if (event.ctrlKey === true || event.metaKey === true || event.altKey === true) return { fresh: false, field: -1, route: "ignored" }
    const fresh = tracker.keyDown(event)
    const field = legacyMatchResponseKey(keys, event)
    if (field < 0) return { fresh, field: -1, route: "other" }
    if (!fresh) return { fresh, field, route: "held" }
    if (blockWhileOtherHeld && tracker.isOtherHeld(event, (key) => legacyIsHeldFieldKey(keys, key))) return { fresh, field, route: "blocked" }
    return { fresh, field, route: "press" }
}
