import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Serca i kwiaty",
        "Respond to the side where the stimulus appears.": "Reaguj na to, po której stronie pojawia się bodziec.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": naciśnij klawisz po tej samej stronie.",
        ": press the opposite side.": ": naciśnij klawisz po przeciwnej stronie.",
        ": tap the button on the same side.": ": naciśnij przycisk po tej samej stronie.",
        ": tap the button on the opposite side.": ": naciśnij przycisk po przeciwnej stronie.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Każdy blok zaczyna się od krótkiego treningu, który nie wlicza się do wyniku."
    }),
    runner: section({
        "Heart Block": "Blok z sercami",
        "Flower Block": "Blok z kwiatami",
        "Mixed Block": "Blok mieszany",
        "Heart: same side. Flower: opposite side.": "Serce: ta sama strona. Kwiat: przeciwna strona."
    }),
    summary: section({
        "Mixed Cost": "Koszt mieszania",
        "Heart Block": "Blok z sercami",
        "Flower Block": "Blok z kwiatami",
        "Mixed Block": "Blok mieszany"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
