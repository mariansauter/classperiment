import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "ハートと花課題",
        "Respond to the side where the stimulus appears.": "ハートまたは花が、画面の左右どちらに現れるかを見て答えてください。",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": "：同じ側のキーを押してください。",
        ": press the opposite side.": "：反対側のキーを押してください。",
        ": tap the button on the same side.": "：同じ側のボタンをタップしてください。",
        ": tap the button on the opposite side.": "：反対側のボタンをタップしてください。",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "どのブロックも、はじめに短い練習があります。練習は結果に含まれません。"
    }),
    runner: section({
        "Heart Block": "ハートのブロック",
        "Flower Block": "花のブロック",
        "Mixed Block": "混合ブロック",
        "Heart: same side. Flower: opposite side.": "ハート：同じ側。花：反対側。"
    }),
    summary: section({
        "Mixed Cost": "混合コスト",
        "Heart Block": "ハートのブロック",
        "Flower Block": "花のブロック",
        "Mixed Block": "混合ブロック"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
