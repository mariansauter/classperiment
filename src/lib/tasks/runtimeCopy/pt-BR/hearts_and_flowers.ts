import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Corações e flores",
        "Respond to the side where the stimulus appears.": "Responda conforme o lado em que o estímulo aparece.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": pressione a tecla do mesmo lado.",
        ": press the opposite side.": ": pressione a tecla do lado oposto.",
        ": tap the button on the same side.": ": toque no botão do mesmo lado.",
        ": tap the button on the opposite side.": ": toque no botão do lado oposto.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Cada bloco começa com um treino curto, que não conta para o resultado."
    }),
    runner: section({
        "Heart Block": "Bloco de corações",
        "Flower Block": "Bloco de flores",
        "Mixed Block": "Bloco misto",
        "Heart: same side. Flower: opposite side.": "Coração: mesmo lado. Flor: lado oposto."
    }),
    summary: section({
        "Mixed Cost": "Custo de mistura",
        "Heart Block": "Bloco de corações",
        "Flower Block": "Bloco de flores",
        "Mixed Block": "Bloco misto"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
