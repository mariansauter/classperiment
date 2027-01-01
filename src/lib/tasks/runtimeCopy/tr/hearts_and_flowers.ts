import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Kalpler ve çiçekler",
        "Respond to the side where the stimulus appears.": "Uyaranın göründüğü tarafa göre yanıt verin.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": Aynı taraftaki tuşa basın.",
        ": press the opposite side.": ": Karşı taraftaki tuşa basın.",
        ": tap the button on the same side.": ": Aynı taraftaki düğmeye dokunun.",
        ": tap the button on the opposite side.": ": Karşı taraftaki düğmeye dokunun.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Her blok, sonuca dâhil edilmeyen kısa bir alıştırmayla başlar."
    }),
    runner: section({
        "Heart Block": "Kalp bloğu",
        "Flower Block": "Çiçek bloğu",
        "Mixed Block": "Karışık blok",
        "Heart: same side. Flower: opposite side.": "Kalp: aynı taraf. Çiçek: karşı taraf."
    }),
    summary: section({
        "Mixed Cost": "Karışık blok maliyeti",
        "Heart Block": "Kalp bloğu",
        "Flower Block": "Çiçek bloğu",
        "Mixed Block": "Karışık blok"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
