import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Cœurs et fleurs",
        "Respond to the side where the stimulus appears.": "Répondez selon le côté où le stimulus apparaît.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": " : appuyez du même côté.",
        ": press the opposite side.": " : appuyez du côté opposé.",
        ": tap the button on the same side.": " : appuyez sur le bouton du même côté.",
        ": tap the button on the opposite side.": " : appuyez sur le bouton du côté opposé.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Chaque bloc commence par un court entraînement, qui ne compte pas."
    }),
    runner: section({
        "Heart Block": "Bloc cœurs",
        "Flower Block": "Bloc fleurs",
        "Mixed Block": "Bloc mixte",
        "Heart: same side. Flower: opposite side.": "Cœur : même côté. Fleur : côté opposé."
    }),
    summary: section({
        "Mixed Cost": "Coût de mélange",
        "Heart Block": "Bloc cœurs",
        "Flower Block": "Bloc fleurs",
        "Mixed Block": "Bloc mixte"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
