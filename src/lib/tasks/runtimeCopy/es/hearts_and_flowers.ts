import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Corazones y flores",
        "Respond to the side where the stimulus appears.": "Responde según el lado en el que aparece el estímulo.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": presiona la tecla del mismo lado.",
        ": press the opposite side.": ": presiona la tecla del lado opuesto.",
        ": tap the button on the same side.": ": toca el botón del mismo lado.",
        ": tap the button on the opposite side.": ": toca el botón del lado opuesto.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Cada bloque empieza con una ronda corta de práctica que no cuenta."
    }),
    runner: section({
        "Heart Block": "Bloque de corazones",
        "Flower Block": "Bloque de flores",
        "Mixed Block": "Bloque mixto",
        "Heart: same side. Flower: opposite side.": "Corazón: mismo lado. Flor: lado opuesto."
    }),
    summary: section({
        "Mixed Cost": "Costo de mezcla",
        "Heart Block": "Bloque de corazones",
        "Flower Block": "Bloque de flores",
        "Mixed Block": "Bloque mixto"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
