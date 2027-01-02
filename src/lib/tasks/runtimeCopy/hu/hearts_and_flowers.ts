import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Szívek és virágok",
        "Respond to the side where the stimulus appears.": "Azt figyeld, melyik oldalon jelenik meg az inger.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": nyomd meg a billentyűt ugyanazon az oldalon.",
        ": press the opposite side.": ": nyomd meg a billentyűt az ellenkező oldalon.",
        ": tap the button on the same side.": ": koppints a gombra ugyanazon az oldalon.",
        ": tap the button on the opposite side.": ": koppints a gombra az ellenkező oldalon.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Minden blokk rövid gyakorlással kezdődik, amely nem számít bele az eredménybe."
    }),
    runner: section({
        "Heart Block": "Blokk szívekkel",
        "Flower Block": "Blokk virágokkal",
        "Mixed Block": "Vegyes blokk",
        "Heart: same side. Flower: opposite side.": "Szív: ugyanaz az oldal. Virág: az ellenkező oldal."
    }),
    summary: section({
        "Mixed Cost": "Keverési költség",
        "Heart Block": "Blokk szívekkel",
        "Flower Block": "Blokk virágokkal",
        "Mixed Block": "Vegyes blokk"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
