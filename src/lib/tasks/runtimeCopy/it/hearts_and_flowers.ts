import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Cuori e fiori",
        "Respond to the side where the stimulus appears.": "Rispondi in base al lato in cui compare lo stimolo.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": premi il tasto dalla stessa parte.",
        ": press the opposite side.": ": premi il tasto dalla parte opposta.",
        ": tap the button on the same side.": ": tocca il pulsante dalla stessa parte.",
        ": tap the button on the opposite side.": ": tocca il pulsante dalla parte opposta.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Ogni blocco comincia con una breve fase di pratica, che non conta."
    }),
    runner: section({
        "Heart Block": "Blocco cuori",
        "Flower Block": "Blocco fiori",
        "Mixed Block": "Blocco misto",
        "Heart: same side. Flower: opposite side.": "Cuore: stesso lato. Fiore: lato opposto."
    }),
    summary: section({
        "Mixed Cost": "Costo blocco misto",
        "Heart Block": "Blocco cuori",
        "Flower Block": "Blocco fiori",
        "Mixed Block": "Blocco misto"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
