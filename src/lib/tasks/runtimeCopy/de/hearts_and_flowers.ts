import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Herzen und Blumen",
        "Respond to the side where the stimulus appears.": "Reagiere auf die Seite, auf der der Reiz erscheint.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": drücke dieselbe Seite.",
        ": press the opposite side.": ": drücke die gegenüberliegende Seite.",
        ": tap the button on the same side.": ": tippe auf die Taste auf derselben Seite.",
        ": tap the button on the opposite side.": ": tippe auf die Taste auf der gegenüberliegenden Seite.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        "Response Keys": "Antworttasten",
        "Touch Buttons": "Touch-Tasten",
        "Tap the matching button beside the task area.": "Tippe auf die passende Taste neben dem Aufgabenbereich.",
        // the sides of the keys F and J
        "Left": "Links",
        "Right": "Rechts",
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Total trials: ": "Gesamtzahl Trials: ",
        "Each block starts with a short practice round that is not scored.": "Jeder Block beginnt mit einer kurzen Übungsrunde, die nicht gewertet wird."
    }),
    runner: section({
        "Get Ready...": "Bereit machen...",
        "Next Block": "Nächster Block",
        "Heart Block": "Herz-Block",
        "Flower Block": "Blumen-Block",
        "Mixed Block": "Gemischter Block",
        "Heart: same side. Flower: opposite side.": "Herz: dieselbe Seite. Blume: gegenüberliegende Seite."
    }),
    summary: section({
        "Mixed Cost": "Mischkosten",
        "Heart Block": "Herz-Block",
        "Flower Block": "Blumen-Block",
        "Mixed Block": "Gemischter Block",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        "Acc: ": "Genau.: "
    })
} satisfies TaskRuntimeCopyEntry
