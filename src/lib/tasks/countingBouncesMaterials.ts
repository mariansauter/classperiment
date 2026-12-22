// Counting Bounces (counting_bounces, v0.20.4): every text of the runner, the
// student's result view and the projector's panel "Show round 3", in both
// languages, and the four answer symbols of the shape questions. The German
// texts are the specification's (with the app's lower-case "du"); the
// English texts are its English column (native check pending). The
// interface language at the start of a run decides and stays for the run
// (cbLanguage); the material itself has no words (material version
// cb-shapes-1 for both languages), so the class pools both.
//
// Nothing a student sees before the end of the round-3 count page names the
// cross, the unexpected, attention, noticing, missing or blindness, nor
// announces a later explanation (the specification's blindness rule; the
// tests scan every such text). The shape symbols and the word "cross" first
// appear after question 1 is saved or skipped. A number and its unit are
// joined by a no-break space ("5 s", "16 Sekunden").
//
// Pure TypeScript without imports beyond taskMetadata, so the unit tests can
// load it directly.

import { CB_COLOURS, CB_MATERIAL_VERSION } from "./taskMetadata"
import { localeInfo, materialLanguage } from "../locale"
import { defineMaterialSpec, variantOf } from "./material/resolve"
import GERMAN_COPY from "./runtimeCopy/de/counting_bounces"
import { germanCopy, germanOfValue } from "./runtimeCopy/german"

export type CbLanguage = "de" | "en"
export type CbColour = (typeof CB_COLOURS)[number]
// the four answers of the shape questions (in this canonical order) and
// round 4's fifth answer
export type CbShapeAnswer = "cross" | "letterE" | "circle" | "triangle"
export const CB_SHAPE_ANSWERS: readonly CbShapeAnswer[] = ["cross", "letterE", "circle", "triangle"]
export type CbSeenAnswer = CbShapeAnswer | "nothing"
export type CbReportAnswer = "yes" | "no"
export type CbFamiliarityAnswer = "yes" | "no" | "unsure"
// the causes of an interruption the stage guard reports
export type CbInterruption = "hidden" | "width" | "zoom" | "pinch" | "orientation" | "stage"
// why a run is not in the comparison (the first that applies)
export type CbReason = "repeat" | "seenOnDevice" | "round3NotReached" | "round3Disturbed" | "endedEarly" | "round4Missed" | "countImplausible" | "noAnswer" | "familiar"
export const CB_REASONS: readonly CbReason[] = ["repeat", "seenOnDevice", "round3NotReached", "round3Disturbed", "endedEarly", "round4Missed", "countImplausible", "noAnswer", "familiar"]

export const NBSP = " "

// --- the answer symbols (32 x 32, viewBox 0 0 32 32, filled with currentColor) ---

// Every symbol covers the same area of 252 units² (the circle 252.2): the
// cross two bars (4, 13, 24 x 6) and (13, 4, 6 x 24); the E a spine (7.5, 4,
// 4 x 24) and three arms of 13 x 4; a disc of radius 8.96; a triangle
// (16, 5.5) (28, 26.5) (4, 26.5). Two are built from bars (cross, E), two are
// not, so neither the fill nor the size nor the build leads a guess to the cross.
export interface CbSymbolRect {
    x: number
    y: number
    width: number
    height: number
}
export const CB_SYMBOL_RECTS: Readonly<Record<"cross" | "letterE", readonly CbSymbolRect[]>> = {
    cross: [
        { x: 4, y: 13, width: 24, height: 6 },
        { x: 13, y: 4, width: 6, height: 24 }
    ],
    letterE: [
        { x: 7.5, y: 4, width: 4, height: 24 },
        { x: 11.5, y: 4, width: 13, height: 4 },
        { x: 11.5, y: 14, width: 13, height: 4 },
        { x: 11.5, y: 24, width: 13, height: 4 }
    ]
}
export const CB_SYMBOL_CIRCLE = { cx: 16, cy: 16, r: 8.96 } as const
export const CB_SYMBOL_TRIANGLE: ReadonlyArray<readonly [number, number]> = [[16, 5.5], [28, 26.5], [4, 26.5]]

// the area of a symbol in viewBox units² (the unit test checks 252)
export function cbSymbolArea(shape: CbShapeAnswer): number {
    if (shape === "cross") {
        const [horizontal, vertical] = CB_SYMBOL_RECTS.cross
        const overlap = vertical.width * horizontal.height
        return horizontal.width * horizontal.height + vertical.width * vertical.height - overlap
    }
    if (shape === "letterE") return CB_SYMBOL_RECTS.letterE.reduce((sum, rect) => sum + rect.width * rect.height, 0)
    if (shape === "circle") return Math.PI * CB_SYMBOL_CIRCLE.r * CB_SYMBOL_CIRCLE.r
    const [[x1, y1], [x2, y2], [x3, y3]] = CB_SYMBOL_TRIANGLE
    return Math.abs((x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2)
}

// --- texts -----------------------------------------------------------------------

export interface CbMaterial {
    language: CbLanguage
    // the start screen (no field): the colour (h2), the task, the sample
    // picture, the note for "reduce motion", the button
    start: {
        heading: (colour: CbColour) => string
        task: (colour: CbColour) => string
        countThese: string
        notThese: string
        reducedMotion: string
        next: string
    }
    // the status line (h2) of the ready screens and the rounds
    status: (round: number, colour: CbColour) => string
    startRound: (round: number) => string
    restartRound: (round: number) => string
    // the line under the field on a ready screen
    // the line in pieces around the two numbers (text nodes of their own, so
    // the runtime copy translates the pieces): "In round 2 you counted ", "18",
    // ". The correct number was ", "19", "."
    feedback: (round: number, count: number, trueCount: number) => readonly string[]
    announce: string
    interruptedRestart: (reason: CbInterruption) => string
    interruptedContinue: (reason: CbInterruption) => string
    reasons: Readonly<Record<CbInterruption, string>>
    scrollHint: string
    // the accessible name of the field (role img)
    fieldName: string
    count: {
        question: (colour: CbColour) => string
        hint: string
        next: string
    }
    report3: { heading: string; question: string; options: Readonly<Record<CbReportAnswer, string>> }
    shape3: { heading: string; question: string }
    seen4: { heading: string; question: string; nothing: string }
    familiarity: { heading: string; question: string; options: Readonly<Record<CbFamiliarityAnswer, string>> }
    shapeNames: Readonly<Record<CbShapeAnswer, string>>
    // the accusative forms of the result sentences ("einen Kreis", "a circle")
    shapeObjects: Readonly<Record<CbShapeAnswer, string>>
    save: string
    skip: string
    // the page after an interruption of round 3 once the cross was shown
    continueLabel: string
    done: string
    end: { label: string; question: string; continueLabel: string; confirm: string; pending: string }
    result: {
        title: string
        resolution: string
        group: Readonly<Record<CbColour, string>>
        yesCross: string
        yesOther: (shape: CbShapeAnswer) => string
        yesNone: string
        noCross: string
        noOther: string
        noAnswer: string
        round4Shape: (shape: CbShapeAnswer) => string
        round4Nothing: string
        tableCaption: string
        tableHeader: { round: string; own: string; correct: string }
        roundLabel: (round: number) => string
        missing: string
        reasons: Readonly<Record<CbReason, string>>
    }
    replay: {
        watch: string
        playing: string
        again: string
        mark: string
        note: string
        // the projector's panel
        panelText: string
        play: string
    }
}

const GERMAN_COLOUR: Readonly<Record<CbColour, { adjective: string; plural: string }>> = {
    white: { adjective: "weiß", plural: "weißen" },
    black: { adjective: "schwarz", plural: "schwarzen" }
}

const otherColour = (colour: CbColour): CbColour => (colour === "white" ? "black" : "white")

const DE_REASONS: Readonly<Record<CbInterruption, string>> = {
    hidden: "weil die Seite verborgen war (anderer Tab, andere App oder gesperrter Bildschirm)",
    width: "weil sich die Fensterbreite geändert hat",
    zoom: "weil der Zoom des Browsers geändert wurde",
    pinch: "weil die Ansicht mit zwei Fingern vergrößert wurde",
    orientation: "weil das Gerät gedreht wurde",
    stage: "weil sich das Feld verschoben hat"
}

const DE_OBJECTS: Readonly<Record<CbShapeAnswer, string>> = { cross: "das Kreuz", letterE: "ein E", circle: "einen Kreis", triangle: "ein Dreieck" }

const EN_REASONS: Readonly<Record<CbInterruption, string>> = {
    hidden: "because the page was hidden (another tab, another app or a locked screen)",
    width: "because the window width changed",
    zoom: "because the browser zoom changed",
    pinch: "because the view was zoomed with two fingers",
    orientation: "because the device was turned",
    stage: "because the field moved"
}

const EN_OBJECTS: Readonly<Record<CbShapeAnswer, string>> = { cross: "the cross", letterE: "an E", circle: "a circle", triangle: "a triangle" }

const EN: CbMaterial = {
    language: "en",
    start: {
        heading: (colour) => `Your colour: ${colour}`,
        task: (colour) => `Count the ${colour} shapes: how often, in total, they touch the edge of the field. Do not count the ${otherColour(colour)} shapes. Each touch of an edge counts once; a change of direction in the middle of the field does not count.`,
        countThese: "You count these",
        notThese: "Not these",
        reducedMotion: "Your device is set to reduce motion. This task consists of moving shapes; you can leave it at any time with ‘End task’.",
        next: "Next"
    },
    status: (round, colour) => (round === 4 ? "Round 4 of 4 · Just watch" : `Round ${round} of 4 · Count the ${colour} shapes`),
    startRound: (round) => `Start round ${round}`,
    restartRound: (round) => `Restart round ${round}`,
    feedback: (round, count, trueCount) => [`In round ${round} you counted `, String(count), ". The correct number was ", String(trueCount), "."],
    announce: "This time you do not need to count anything. Just watch the field.",
    interruptedRestart: (reason) => `The round was interrupted ${EN_REASONS[reason]}. It starts again from the beginning.`,
    interruptedContinue: (reason) => `The round was interrupted ${EN_REASONS[reason]}. The questions follow.`,
    reasons: EN_REASONS,
    scrollHint: "Please scroll so that the whole grey field is visible.",
    fieldName: "Field with moving shapes",
    count: {
        question: (colour) => `In this round, how often did the ${colour} shapes touch the edge in total?`,
        hint: "A number from 0 to 99.",
        next: "Next"
    },
    report3: {
        heading: "A question about the last round",
        question: "In the last round, did you notice anything that had not been there in the earlier rounds?",
        options: { yes: "Yes", no: "No" }
    },
    shape3: {
        heading: "One more question about the last round",
        question: "If another shape moved through the field in the last round, which shape was it? If you did not notice anything, please guess."
    },
    seen4: {
        heading: "A question about round 4",
        question: "What did you see in this round besides the white and black shapes?",
        nothing: "Nothing else"
    },
    familiarity: {
        heading: "One last question",
        question: "Before today, did you already know a task or a video in which you count something while something unexpected appears – for example a video with a gorilla?",
        options: { yes: "Yes", no: "No", unsure: "Not sure" }
    },
    shapeNames: { cross: "Cross", letterE: "E", circle: "Circle", triangle: "Triangle" },
    shapeObjects: EN_OBJECTS,
    save: "Save answer",
    skip: "Skip this question",
    continueLabel: "Next",
    done: "Your answers have been saved. Please do not talk to anyone about the task until the shared explanation.",
    end: {
        label: "End task",
        question: "End the task now? What you have answered so far will be sent.",
        continueLabel: "Continue the task",
        confirm: "End the task",
        pending: "The question about ending follows after this round."
    },
    result: {
        title: "Inattentional blindness",
        resolution: `What happened in the task: in round 3 and in round 4, a black cross moved horizontally through the middle of the field, for 5${NBSP}seconds each time. The task did not mention it beforehand, because only the first time is truly unexpected. Depending on the assignment, people counted either the white or the black shapes.`,
        group: {
            white: "You counted the white shapes. The cross had the colour of the shapes you were told to ignore.",
            black: "You counted the black shapes. The cross had the same colour as the shapes you counted."
        },
        yesCross: "After round 3 you said you noticed something new and chose the cross: you noticed the cross.",
        yesOther: (shape) => `After round 3 you said you noticed something new but chose ${EN_OBJECTS[shape]}. The analysis counts this as not noticed.`,
        yesNone: "After round 3 you said you noticed something new but did not choose a shape.",
        noCross: "You did not notice anything new in round 3 and chose the cross when guessing. With four shapes, a guess is right one time in four.",
        noOther: "You did not notice anything new in round 3. That happens to many people in this task.",
        noAnswer: "There is no answer for round 3.",
        round4Shape: (shape) => `In round 4, without counting, you chose ${EN_OBJECTS[shape]}.`,
        round4Nothing: "In round 4, without counting, you saw nothing else.",
        tableCaption: "Your numbers in rounds 1 to 3",
        tableHeader: { round: "Round", own: "Your number", correct: "Correct" },
        roundLabel: (round) => `Round ${round}`,
        missing: "–",
        reasons: {
            repeat: "You had already started the task in this session; this run does not count in the class comparison.",
            seenOnDevice: "This device had shown the task before (in an earlier session or on the try-it page); your run therefore does not count in the class comparison.",
            round3NotReached: "You ended the task before the end of round 3.",
            round3Disturbed: "Round 3 did not run undisturbed on this device; your run therefore does not count in the class comparison.",
            endedEarly: "You ended the task before the questions on round 3 were finished; your run therefore does not count in the class comparison.",
            // LITERATURE-CHECK-W2, 53, "Must change" 1
            round4Missed: "In round 4, without counting, you chose another answer than the cross. The comparison only includes runs in which the cross was seen there; otherwise it could not be ruled out that it was hard to see on the screen.",
            countImplausible: "Your number in round 3 was far from the correct number; the class comparison includes only people who were counting.",
            noAnswer: "Without an answer to the questions after round 3, your run does not count in the class comparison.",
            // LITERATURE-CHECK-W2, 53, "Must change" 2
            familiar: "By your own account you already knew such a task. The comparison includes only people without prior knowledge, because someone who knows such demonstrations expects something unexpected. Your run is in the line ‘Everyone, including prior knowledge’."
        }
    },
    replay: {
        watch: "Watch round 3 again",
        playing: "Playing …",
        again: "Watch again",
        mark: "Mark the cross",
        note: `The cross appears after 5${NBSP}seconds.`,
        panelText: `An example of round 3 with the same kind of motion. One half counted the white shapes, the other half the black ones; the black cross appears after 5${NBSP}seconds.`,
        play: "Play"
    }
}

// One phrase differs from the specification: the start screen says "im
// Inneren des Feldes" (anywhere inside the field, away from its edges, as the
// specification's "mitten im Feld" means) instead of "mitten im Feld",
// because the English word pool of entry 43 holds "Mitten" and its test keeps
// every pool word out of the other task files ("in der Mitte des Feldes"
// would read as the centre of the field only)
//
// The German variant: the measurement's items (the counting instruction,
// the count question, the announcement of round 4, the questions with their
// answers and the shape names) are written here; every interface text is the
// English variant's text through the German runtime copy
// (runtimeCopy/de/counting_bounces.ts), so a further language translates the
// same keys there and keeps the English material (v0.23)
const deRunner = germanCopy(GERMAN_COPY, "runner")
const deSummary = germanCopy(GERMAN_COPY, "summary")

const DE: CbMaterial = {
    language: "de",
    start: {
        heading: germanOfValue(EN.start.heading, deRunner),
        task: (colour) => `Zähle die ${GERMAN_COLOUR[colour].plural} Formen: wie oft sie insgesamt den Rand des Feldes berühren. Die ${GERMAN_COLOUR[otherColour(colour)].plural} Formen zählst du nicht. Jede Berührung eines Randes zählt einmal; ändert eine Form im Inneren des Feldes die Richtung, zählt das nicht.`,
        countThese: deRunner(EN.start.countThese),
        notThese: deRunner(EN.start.notThese),
        reducedMotion: deRunner(EN.start.reducedMotion),
        next: deRunner(EN.start.next)
    },
    status: germanOfValue(EN.status, deRunner),
    startRound: germanOfValue(EN.startRound, deRunner),
    restartRound: germanOfValue(EN.restartRound, deRunner),
    // the line in pieces around the two numbers
    feedback: (round, count, trueCount) => {
        const [before, , between, , after] = EN.feedback(round, count, trueCount)
        return [deRunner(before), String(count), deRunner(between), String(trueCount), after]
    },
    announce: "Diesmal musst du nichts zählen. Schau einfach auf das Feld.",
    interruptedRestart: germanOfValue(EN.interruptedRestart, deRunner),
    interruptedContinue: germanOfValue(EN.interruptedContinue, deRunner),
    // the causes as the two sentences above name them (not rendered alone)
    reasons: DE_REASONS,
    scrollHint: deRunner(EN.scrollHint),
    fieldName: deRunner(EN.fieldName),
    count: {
        question: (colour) => `Wie oft haben die ${GERMAN_COLOUR[colour].plural} Formen in dieser Runde insgesamt den Rand berührt?`,
        hint: deRunner(EN.count.hint),
        next: deRunner(EN.count.next)
    },
    report3: { heading: deRunner(EN.report3.heading), question: "Ist dir in der letzten Runde etwas aufgefallen, das in den Runden davor nicht da war?", options: { yes: "Ja", no: "Nein" } },
    shape3: { heading: deRunner(EN.shape3.heading), question: "Falls in der letzten Runde eine weitere Form durch das Feld gezogen ist: Welche Form war es? Wenn du nichts bemerkt hast, rate bitte." },
    seen4: { heading: deRunner(EN.seen4.heading), question: "Was hast du in dieser Runde außer den weißen und schwarzen Formen gesehen?", nothing: "Nichts weiter" },
    familiarity: { heading: deRunner(EN.familiarity.heading), question: "Kanntest du schon vor heute eine Aufgabe oder ein Video, bei dem man etwas zählt und dabei unerwartet etwas auftaucht – zum Beispiel ein Video mit einem Gorilla?", options: { yes: "Ja", no: "Nein", unsure: "Nicht sicher" } },
    shapeNames: { cross: "Kreuz", letterE: "E", circle: "Kreis", triangle: "Dreieck" },
    // the accusative forms inside the result sentences (not rendered alone)
    shapeObjects: DE_OBJECTS,
    save: deRunner(EN.save),
    skip: deRunner(EN.skip),
    continueLabel: deRunner(EN.continueLabel),
    done: deRunner(EN.done),
    end: germanOfValue(EN.end, deRunner),
    result: {
        title: deSummary(EN.result.title),
        resolution: deSummary(EN.result.resolution),
        group: germanOfValue(EN.result.group, deSummary),
        yesCross: deSummary(EN.result.yesCross),
        yesOther: germanOfValue(EN.result.yesOther, deSummary),
        yesNone: deSummary(EN.result.yesNone),
        noCross: deSummary(EN.result.noCross),
        noOther: deSummary(EN.result.noOther),
        noAnswer: deSummary(EN.result.noAnswer),
        round4Shape: germanOfValue(EN.result.round4Shape, deSummary),
        round4Nothing: deSummary(EN.result.round4Nothing),
        tableCaption: deSummary(EN.result.tableCaption),
        tableHeader: germanOfValue(EN.result.tableHeader, deSummary),
        roundLabel: germanOfValue(EN.result.roundLabel, deSummary),
        missing: EN.result.missing,
        reasons: germanOfValue(EN.result.reasons, deSummary)
    },
    replay: germanOfValue(EN.replay, deSummary)
}

export const CB_MATERIALS: Readonly<Record<CbLanguage, CbMaterial>> = { de: DE, en: EN }

// The material registry's spec (src/lib/tasks/material): word-free shapes
// (cb-shapes-1 in both languages) with the runner's texts per language; the
// class pools both
export const CB_MATERIAL_SPEC = defineMaterialSpec<CbMaterial>({
    taskName: "counting_bounces",
    kinds: ["neutral"],
    variants: [
        { language: "de", version: CB_MATERIAL_VERSION, material: DE },
        { language: "en", version: CB_MATERIAL_VERSION, material: EN }
    ],
    fallback: "en",
    whenMissing: "fallback-badge",
    pooling: "pooled"
})

const CB_LANGUAGES = CB_MATERIAL_SPEC.variants.map((variant) => variant.language)

// the texts' language: German for a German interface, English otherwise
export function cbLanguage(locale: string | null | undefined): CbLanguage {
    return variantOf(CB_MATERIAL_SPEC, materialLanguage(localeInfo(locale).code, CB_LANGUAGES)).language as CbLanguage
}

export function getCbMaterial(locale: string | null | undefined): CbMaterial {
    return variantOf(CB_MATERIAL_SPEC, cbLanguage(locale)).material
}

// Every text the runner renders before the end of the round-3 count page,
// for one counted colour (the blindness tests scan them); the questions,
// the shape names and the closing line come later
export function cbPreCriticalTexts(material: CbMaterial, colour: CbColour): string[] {
    const rounds = [1, 2, 3]
    return [
        material.start.heading(colour), material.start.task(colour), material.start.countThese, material.start.notThese, material.start.reducedMotion, material.start.next,
        ...rounds.map((round) => material.status(round, colour)), ...rounds.map(material.startRound), ...rounds.map(material.restartRound),
        material.feedback(1, 18, 19).join(""), material.feedback(2, 18, 19).join(""),
        ...(Object.keys(material.reasons) as CbInterruption[]).map((reason) => material.interruptedRestart(reason)),
        ...(Object.keys(material.reasons) as CbInterruption[]).map((reason) => material.interruptedContinue(reason)),
        material.scrollHint, material.fieldName, material.count.question(colour), material.count.hint, material.count.next,
        material.end.label, material.end.question, material.end.continueLabel, material.end.confirm, material.end.pending
    ]
}

// Every text of the module that a page renders (the runtime-copy guard:
// none of them may equal or contain a key of any runtime-copy table)
export function cbAllTexts(material: CbMaterial): string[] {
    const texts: string[] = []
    for (const colour of CB_COLOURS) texts.push(...cbPreCriticalTexts(material, colour), material.status(4, colour))
    texts.push(
        material.startRound(4), material.restartRound(4), material.announce, material.continueLabel, material.done,
        material.report3.heading, material.report3.question, ...Object.values(material.report3.options),
        material.shape3.heading, material.shape3.question, material.seen4.heading, material.seen4.question, material.seen4.nothing,
        material.familiarity.heading, material.familiarity.question, ...Object.values(material.familiarity.options),
        ...Object.values(material.shapeNames), material.save, material.skip,
        material.result.title, material.result.resolution, ...Object.values(material.result.group), material.result.yesCross,
        ...CB_SHAPE_ANSWERS.filter((shape) => shape !== "cross").map(material.result.yesOther), material.result.yesNone, material.result.noCross, material.result.noOther, material.result.noAnswer,
        ...CB_SHAPE_ANSWERS.map(material.result.round4Shape), material.result.round4Nothing, material.result.tableCaption,
        material.result.tableHeader.round, material.result.tableHeader.own, material.result.tableHeader.correct, ...[1, 2, 3].map(material.result.roundLabel),
        ...Object.values(material.result.reasons),
        material.replay.watch, material.replay.playing, material.replay.again, material.replay.mark, material.replay.note, material.replay.panelText, material.replay.play
    )
    return [...new Set(texts)]
}
