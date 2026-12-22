// Choosing a room (mouselab_search, v0.20.5): the four boards, the practice
// board and every text of the runner, the student's result view and the
// panel "Class search map", in both languages. The German texts are the
// specification's (with the app's lower-case "du"); the English texts are its
// English column (native check pending). Our own invented material after
// Payne (1976): rooms in a shared flat with four details (rent per month in
// euros including bills, travel time to the university in minutes, size in
// square metres, light from 1 dark to 5 very bright). The numbers are the
// same in both languages, so the class pools both versions; every run
// records its language and material version (taskMetadata.ts
// MLS_MATERIAL_VERSIONS). A changed value or wording is a new material
// version. Relative imports only (taskMetadata, the locale helpers and
// money.ts, the material registry).

import { MLS_MATERIAL_VERSIONS } from "./taskMetadata"
import { localeInfo, localiseDecimal, materialLanguage } from "../locale"
import { formatMoney } from "../locale/money"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/mouselab_search"
import { germanCopy, germanOfValue } from "./runtimeCopy/german"

export type MlsLanguage = "de" | "en"
// R rent (€), T travel (min), S size (m²), L light (1-5)
export type MlsAttr = "R" | "T" | "S" | "L"
export const MLS_ATTRS: readonly MlsAttr[] = ["R", "T", "S", "L"]
export type MlsBoardId = "S1" | "S2" | "L1" | "L2"
export const MLS_BOARD_IDS: readonly MlsBoardId[] = ["S1", "S2", "L1", "L2"]
export type MlsSize = "small" | "large"
// the practice board's two details: P price (€), T travel (min)
export type MlsPracticeAttr = "P" | "T"
export const MLS_PRACTICE_ATTRS: readonly MlsPracticeAttr[] = ["P", "T"]

export type MlsRoomValues = Readonly<Record<MlsAttr, number>>
export interface MlsBoard {
    id: MlsBoardId
    size: MlsSize
    // room ids 1..n in this order (the fixed ids of the material, not the letters)
    rooms: readonly MlsRoomValues[]
}

const room = (R: number, T: number, S: number, L: number): MlsRoomValues => ({ R, T, S, L })

// the specification's table (binding): no room dominates another of its
// board; on S1 and S2 every room is better on exactly two details with equal
// scaled sums; on L1 and L2 the two highest scaled sums lie at most 0.10
// apart and at least 0.30 above the third (tests/mouselabSearch.test.ts)
export const MLS_BOARDS: Readonly<Record<MlsBoardId, MlsBoard>> = {
    S1: { id: "S1", size: "small", rooms: [room(420, 15, 14, 3), room(470, 25, 19, 4)] },
    S2: { id: "S2", size: "small", rooms: [room(380, 30, 13, 4), room(450, 10, 17, 3)] },
    L1: { id: "L1", size: "large", rooms: [room(480, 10, 18, 4), room(390, 35, 16, 3), room(430, 20, 12, 5), room(360, 25, 14, 2), room(450, 15, 20, 3)] },
    L2: { id: "L2", size: "large", rooms: [room(420, 30, 19, 4), room(490, 5, 16, 3), room(370, 20, 12, 3), room(460, 15, 14, 5), room(350, 35, 13, 4)] }
}

// which value is the better one (only for the material check; students are never told)
export const MLS_FAVOURABLE: Readonly<Record<MlsAttr, "lower" | "higher">> = { R: "lower", T: "lower", S: "higher", L: "higher" }

// the practice board: two cafés with fixed places (café A on top or on the
// left) and fixed details (price, travel); the price in cents
export const MLS_PRACTICE_CAFES: ReadonlyArray<Readonly<Record<MlsPracticeAttr, number>>> = [
    { P: 280, T: 8 },
    { P: 340, T: 3 }
]

export const MLS_LETTERS = ["A", "B", "C", "D", "E"] as const

export function isMlsBoardId(value: unknown): value is MlsBoardId {
    return typeof value === "string" && (MLS_BOARD_IDS as readonly string[]).includes(value)
}

export function isMlsAttr(value: unknown): value is MlsAttr {
    return typeof value === "string" && (MLS_ATTRS as readonly string[]).includes(value)
}

export function mlsBoardSize(id: MlsBoardId): MlsSize {
    return MLS_BOARDS[id].size
}

export function mlsRoomCount(id: MlsBoardId): number {
    return MLS_BOARDS[id].rooms.length
}

// the value of a room (1-based id) on a board
export function mlsValue(board: MlsBoardId, roomId: number, attr: MlsAttr): number {
    return MLS_BOARDS[board].rooms[roomId - 1][attr]
}

// a scaled sum per room (each detail 0-1 between the board's worst and best
// value, better = 1, equal weights), for the material check
export function mlsScaledSums(board: MlsBoardId): number[] {
    const rooms = MLS_BOARDS[board].rooms
    return rooms.map((entry) => MLS_ATTRS.reduce((sum, attr) => {
        const values = rooms.map((other) => other[attr])
        const low = Math.min(...values)
        const high = Math.max(...values)
        if (high === low) return sum
        const scaled = (entry[attr] - low) / (high - low)
        return sum + (MLS_FAVOURABLE[attr] === "higher" ? scaled : 1 - scaled)
    }, 0))
}

// --- texts --------------------------------------------------------------------------------

export const NBSP = " "
const MINUS = "−"

export interface MlsDetailText {
    // the label's two lines (name, unit under it)
    name: string
    unit: string
    // the name inside a spoken sentence ("Miete" / "rent")
    spoken: string
}

export interface MlsMaterial {
    language: MlsLanguage
    materialVersion: string
    details: Readonly<Record<MlsAttr, MlsDetailText>>
    practiceDetails: Readonly<Record<MlsPracticeAttr, MlsDetailText>>
    // a value with its unit for screen readers and lists ("430 €" / "€430", "4 von 5")
    spokenValue: (attr: MlsAttr, value: number) => string
    // the practice values in the field ("2,80" / "2.80"; "8") and spoken ("2,80 €" / "€2.80"; "8 min")
    practiceValue: (attr: MlsPracticeAttr, value: number) => string
    practiceSpoken: (attr: MlsPracticeAttr, value: number) => string
    // a place by its letter: "Zimmer A" / "Room A", "Café A"
    roomPlace: (letter: string) => string
    cafePlace: (letter: string) => string
    // a field's accessible name: "Zimmer B, Miete: 430 €" or "Zimmer B, Miete: verdeckt"
    cellName: (place: string, detail: string, value: string | null) => string
    runner: {
        start: string
        startPractice: string
        skipTask: string
        practiceHeading: string
        practiceQuestion: string
        practiceHint: string
        practiceNote: string
        save: string
        transition: string
        transitionButton: string
        decisionHeading: (position: number) => string
        decisionQuestion: string
        // the sr-only description of a board's group
        gridDescription: (rooms: number) => string
        practiceGridDescription: string
        done: string
        end: { label: string; question: string; continueLabel: string; confirm: string }
    }
    result: {
        title: string
        skipped: string
        smallTile: string
        largeTile: string
        differenceTile: string
        siSmallTile: string
        siLargeTile: string
        // the line under a search-index tile
        randomOrder: (value: string) => string
        openingsTile: string
        percent: (value: number) => string
        points: (value: number) => string
        pointsUnit: string
        // a search index: "+0,43", "−0,28", "0,00"; null "–"
        index: (value: number | null) => string
        searchHeading: string
        chosen: (letter: string) => string
        searchNote: string
        // the sr-only list of the first openings: "1. Zimmer C, Miete: 430 €"
        searchItem: (rank: number, place: string, detail: string, value: string) => string
        noSearch: string
        aborted: string
        repeat: string
        debriefing: string
    }
    panel: {
        board: (id: MlsBoardId) => string
        room: (id: number) => string
        chosen: string
        count: (n: number) => string
        share: (value: number | null) => string
        note: string
        noData: string
    }
}

// whole numbers as written (no thousands separator); decimals with the language's mark
const decimal = (value: number, digits: number, language: MlsLanguage | string) => {
    const text = value.toFixed(digits)
    return localiseDecimal(text, language)
}

// The values with their units, the amounts in a language's notation
// (money.ts styles "mouselabRent" and "mouselabPrice"): German "430 €",
// "2,80 €", English "€430", "€2.80"; `of` is the language's word for "of" in
// the light ("4 von 5", "4 of 5"), material data of each variant
function valueTexts(language: MlsLanguage, moneyLocale: string, of: string): Pick<MlsMaterial, "spokenValue" | "practiceValue" | "practiceSpoken"> {
    return {
        spokenValue: (attr, value) => {
            if (attr === "R") return formatMoney(value, { locale: moneyLocale, style: "mouselabRent" })
            if (attr === "T") return `${value}${NBSP}min`
            if (attr === "S") return `${value}${NBSP}m²`
            return `${value} ${of} 5`
        },
        practiceValue: (attr, value) => (attr === "P" ? decimal(value / 100, 2, moneyLocale) : String(value)),
        practiceSpoken: (attr, value) => (attr === "P" ? formatMoney(value / 100, { locale: moneyLocale, style: "mouselabPrice" }) : `${value}${NBSP}min`)
    }
}

// half away from zero, so a value and its negative round alike
export function roundHalfAway(value: number, digits = 0): number {
    const factor = 10 ** digits
    return (Math.sign(value) * Math.round(Math.abs(value) * factor)) / factor
}

function signed(value: number, digits: number, language: MlsLanguage): string {
    const rounded = roundHalfAway(value, digits)
    const text = decimal(Math.abs(rounded), digits, language)
    if (rounded === 0) return text
    return `${rounded > 0 ? "+" : MINUS}${text}`
}

const EN: MlsMaterial = {
    language: "en",
    materialVersion: MLS_MATERIAL_VERSIONS.en,
    details: {
        R: { name: "Rent", unit: "€", spoken: "rent" },
        T: { name: "Travel", unit: "min", spoken: "travel" },
        S: { name: "Size", unit: "m²", spoken: "size" },
        L: { name: "Light", unit: "1–5", spoken: "light" }
    },
    practiceDetails: {
        P: { name: "Price", unit: "€", spoken: "price" },
        T: { name: "Travel", unit: "min", spoken: "travel" }
    },
    ...valueTexts("en", "en", "of"),
    roomPlace: (letter) => `Room ${letter}`,
    cafePlace: (letter) => `Café ${letter}`,
    cellName: (place, detail, value) => `${place}, ${detail}: ${value ?? "covered"}`,
    runner: {
        start: "First you practise with two cafés.",
        startPractice: "Start practice",
        skipTask: "Skip task",
        practiceHeading: "Practice",
        practiceQuestion: "Which café do you go to?",
        practiceHint: "Tap or click a grey field to see the detail.",
        practiceNote: "In practice: first open a field, then choose and save.",
        save: "Save choice",
        transition: "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.",
        transitionButton: "Start the decisions",
        decisionHeading: (position) => `Decision ${position} of 4`,
        decisionQuestion: "Which room would you take?",
        gridDescription: (rooms) => `Grid with ${rooms} rooms and four details. Arrow keys move between the fields, Enter or Space opens one.`,
        practiceGridDescription: "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.",
        done: "Done – thank you! Your choices have been saved.",
        end: {
            label: "End task",
            question: "End the task? Your choices so far will then not count towards the class result.",
            continueLabel: "Keep going",
            confirm: "End"
        }
    },
    result: {
        title: "Information search (Mouselab)",
        skipped: "You skipped the task; there are no values.",
        smallTile: "Fields opened with 2 rooms",
        largeTile: "Fields opened with 5 rooms",
        differenceTile: "Difference 5 − 2 rooms",
        siSmallTile: "Search index with 2 rooms",
        siLargeTile: "Search index with 5 rooms",
        randomOrder: (value) => `random order: ${value}`,
        openingsTile: "Openings in total",
        percent: (value) => `${roundHalfAway(value)}%`,
        points: (value) => signed(value, 0, "en"),
        pointsUnit: "points",
        index: (value) => (value === null ? "–" : signed(value, 2, "en")),
        searchHeading: "Your search in your first decision with five rooms",
        chosen: (letter) => `Chosen: room ${letter}`,
        searchNote: "The numbers show the order in which you first opened the fields. You did not open the grey fields.",
        searchItem: (rank, place, detail, value) => `${rank}. ${place}, ${detail}: ${value}`,
        noSearch: "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.",
        aborted: "You ended the task early. Your values do not count towards the class result.",
        repeat: "This was a repeat on the same device; it does not count towards the class result.",
        debriefing: "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice."
    },
    panel: {
        board: (id) => `Board ${id} (5 rooms)`,
        room: (id) => `Room ${id}`,
        chosen: "chosen",
        count: (n) => `n = ${n}`,
        share: (value) => (value === null ? "–" : `${roundHalfAway(value)}%`),
        note: "Share of persons who opened the field at least once; the positions were mixed for each person.",
        noData: "No data yet."
    }
}

// The German variant: the details, values, places, accessible field names
// and the two questions are written here; every interface text is the
// English variant's text through the German runtime copy
// (runtimeCopy/de/mouselab_search.ts), so a further language translates the
// same keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")
const deSummary = germanCopy(GERMAN_COPY, "summary")

const DE: MlsMaterial = {
    language: "de",
    materialVersion: MLS_MATERIAL_VERSIONS.de,
    details: {
        R: { name: "Miete", unit: "€", spoken: "Miete" },
        T: { name: "Weg", unit: "min", spoken: "Weg" },
        S: { name: "Größe", unit: "m²", spoken: "Größe" },
        L: { name: "Licht", unit: "1–5", spoken: "Licht" }
    },
    practiceDetails: {
        P: { name: "Preis", unit: "€", spoken: "Preis" },
        T: { name: "Weg", unit: "min", spoken: "Weg" }
    },
    ...valueTexts("de", "de", "von"),
    roomPlace: (letter) => `Zimmer ${letter}`,
    cafePlace: (letter) => `Café ${letter}`,
    cellName: (place, detail, value) => `${place}, ${detail}: ${value ?? "verdeckt"}`,
    runner: {
        start: deRunner(EN.runner.start),
        startPractice: deRunner(EN.runner.startPractice),
        skipTask: deRunner(EN.runner.skipTask),
        practiceHeading: deRunner(EN.runner.practiceHeading),
        practiceQuestion: "In welches Café gehst du?",
        practiceHint: deRunner(EN.runner.practiceHint),
        practiceNote: deRunner(EN.runner.practiceNote),
        save: deRunner(EN.runner.save),
        transition: deRunner(EN.runner.transition),
        transitionButton: deRunner(EN.runner.transitionButton),
        decisionHeading: germanOfValue(EN.runner.decisionHeading, deRunner),
        decisionQuestion: "Welches Zimmer würdest du nehmen?",
        gridDescription: germanOfValue(EN.runner.gridDescription, deRunner),
        practiceGridDescription: deRunner(EN.runner.practiceGridDescription),
        done: deRunner(EN.runner.done),
        end: germanOfValue(EN.runner.end, deRunner)
    },
    result: {
        title: deSummary(EN.result.title),
        skipped: deSummary(EN.result.skipped),
        smallTile: deSummary(EN.result.smallTile),
        largeTile: deSummary(EN.result.largeTile),
        differenceTile: deSummary(EN.result.differenceTile),
        siSmallTile: deSummary(EN.result.siSmallTile),
        siLargeTile: deSummary(EN.result.siLargeTile),
        // the German index follows the label (substring pair "random order: ")
        randomOrder: (value) => deSummary(EN.result.randomOrder("")) + value,
        openingsTile: deSummary(EN.result.openingsTile),
        percent: (value) => `${roundHalfAway(value)}${NBSP}%`,
        points: (value) => signed(value, 0, "de"),
        pointsUnit: deSummary(EN.result.pointsUnit),
        index: (value) => (value === null ? "–" : signed(value, 2, "de")),
        searchHeading: deSummary(EN.result.searchHeading),
        chosen: germanOfValue(EN.result.chosen, deSummary),
        searchNote: deSummary(EN.result.searchNote),
        searchItem: (rank, place, detail, value) => `${rank}. ${place}, ${detail}: ${value}`,
        noSearch: deSummary(EN.result.noSearch),
        aborted: deSummary(EN.result.aborted),
        repeat: deSummary(EN.result.repeat),
        debriefing: deSummary(EN.result.debriefing)
    },
    panel: {
        board: germanOfValue(EN.panel.board, deSummary),
        room: germanOfValue(EN.panel.room, deSummary),
        chosen: deSummary(EN.panel.chosen),
        count: (n) => `n = ${n}`,
        share: (value) => (value === null ? "–" : `${roundHalfAway(value)}${NBSP}%`),
        note: deSummary(EN.panel.note),
        noData: deSummary(EN.panel.noData)
    }
}

export const MLS_MATERIALS: Readonly<Record<MlsLanguage, MlsMaterial>> = { de: DE, en: EN }

// the material registry's spec (src/lib/tasks/material); the class pools both versions
// pooling "by-version" (the registry's rule for word material): a session fixes one
// material language (material/sessionLanguage.ts reads the field); a session
// in each device's own language pools the DE and EN runs in its class result
export const MLS_MATERIAL_SPEC = defineMaterialSpec<MlsMaterial>({
    taskName: "mouselab_search",
    kinds: ["words", "money"],
    variants: [
        { language: "de", version: MLS_MATERIAL_VERSIONS.de, material: DE },
        { language: "en", version: MLS_MATERIAL_VERSIONS.en, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "by-version"
})

const MLS_LANGUAGES = MLS_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the device's language at the start decides the material: German for a
// German interface, English for every other
export function mlsLanguage(locale: string | null | undefined): MlsLanguage {
    return variantOf(MLS_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, MLS_LANGUAGES)).language as MlsLanguage
}

// A further language (not en or de) gets the English material and its
// amounts in that material's notation, like the rest of its numbers and
// units, so one notation stays on every screen (the Intl styles
// of money.ts are for a material version of that language; Batch 8)
export function getMlsMaterial(locale: string | null | undefined): MlsMaterial {
    return variantOf(MLS_MATERIAL_SPEC, mlsLanguage(locale)).material
}

// The stimuli of a material (the runtime-copy stimulus guard): the details,
// the values, the places, the fields' accessible names and the two
// questions. Its interface texts (buttons, headings, hints, the result
// view and the panel) are runtime-copy keys since v0.23 and translated
// there for a further language.
export function mlsStimulusTexts(material: MlsMaterial): string[] {
    const texts: string[] = []
    for (const attr of MLS_ATTRS) texts.push(material.details[attr].name, material.details[attr].unit, material.details[attr].spoken)
    for (const attr of MLS_PRACTICE_ATTRS) texts.push(material.practiceDetails[attr].name, material.practiceDetails[attr].unit, material.practiceDetails[attr].spoken)
    for (const id of MLS_BOARD_IDS) {
        MLS_BOARDS[id].rooms.forEach((values) => {
            for (const attr of MLS_ATTRS) texts.push(String(values[attr]), material.spokenValue(attr, values[attr]))
        })
    }
    for (const cafe of MLS_PRACTICE_CAFES) for (const attr of MLS_PRACTICE_ATTRS) texts.push(material.practiceValue(attr, cafe[attr]), material.practiceSpoken(attr, cafe[attr]))
    MLS_LETTERS.forEach((letter) => texts.push(letter, material.roomPlace(letter), material.cafePlace(letter), material.cellName(material.roomPlace(letter), material.details.R.spoken, null), material.cellName(material.roomPlace(letter), material.details.L.spoken, material.spokenValue("L", 4))))
    texts.push(material.runner.practiceQuestion, material.runner.decisionQuestion)
    return [...new Set(texts)]
}

// every text a material shows (the tests' localisation and marker checks):
// labels, field values, letters, the runner, the result and the panel
export function mlsMaterialTexts(material: MlsMaterial): string[] {
    const texts: string[] = []
    for (const attr of MLS_ATTRS) texts.push(material.details[attr].name, material.details[attr].unit, material.details[attr].spoken)
    for (const attr of MLS_PRACTICE_ATTRS) texts.push(material.practiceDetails[attr].name, material.practiceDetails[attr].unit, material.practiceDetails[attr].spoken)
    for (const id of MLS_BOARD_IDS) {
        MLS_BOARDS[id].rooms.forEach((values) => {
            for (const attr of MLS_ATTRS) texts.push(String(values[attr]), material.spokenValue(attr, values[attr]))
        })
    }
    for (const cafe of MLS_PRACTICE_CAFES) for (const attr of MLS_PRACTICE_ATTRS) texts.push(material.practiceValue(attr, cafe[attr]), material.practiceSpoken(attr, cafe[attr]))
    MLS_LETTERS.forEach((letter) => texts.push(letter, material.roomPlace(letter), material.cafePlace(letter), material.cellName(material.roomPlace(letter), material.details.R.spoken, null), material.cellName(material.roomPlace(letter), material.details.L.spoken, material.spokenValue("L", 4))))
    const runner = material.runner
    texts.push(runner.start, runner.startPractice, runner.skipTask, runner.practiceHeading, runner.practiceQuestion, runner.practiceHint, runner.practiceNote, runner.save, runner.transition, runner.transitionButton,
        ...[1, 2, 3, 4].map(runner.decisionHeading), runner.decisionQuestion, runner.gridDescription(2), runner.gridDescription(5), runner.practiceGridDescription, runner.done,
        runner.end.label, runner.end.question, runner.end.continueLabel, runner.end.confirm)
    const result = material.result
    texts.push(result.title, result.skipped, result.smallTile, result.largeTile, result.differenceTile, result.siSmallTile, result.siLargeTile, result.randomOrder(result.index(0.5)), result.openingsTile,
        result.percent(93.75), result.points(-18.75), result.pointsUnit, result.index(-0.14), result.index(null), result.searchHeading, result.chosen("C"), result.searchNote,
        result.searchItem(1, material.roomPlace("C"), material.details.R.spoken, material.spokenValue("R", 430)), result.noSearch, result.aborted, result.repeat, result.debriefing)
    const panel = material.panel
    texts.push(panel.board("L1"), panel.board("L2"), ...[1, 2, 3, 4, 5].map(panel.room), panel.chosen, panel.count(12), panel.share(82), panel.share(null), panel.note, panel.noData)
    return texts
}
