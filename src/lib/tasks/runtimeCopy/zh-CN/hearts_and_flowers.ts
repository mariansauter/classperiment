import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "爱心与花朵",
        "Respond to the side where the stimulus appears.": "屏幕左侧或右侧会出现爱心或花朵。请根据它出现在哪一侧作出反应。",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": "：按同侧的键。",
        ": press the opposite side.": "：按对侧的键。",
        ": tap the button on the same side.": "：点击同侧的按钮。",
        ": tap the button on the opposite side.": "：点击对侧的按钮。",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "每个区组开始时有一轮简短的练习，不计入结果。"
    }),
    runner: section({
        "Heart Block": "爱心区组",
        "Flower Block": "花朵区组",
        "Mixed Block": "混合区组",
        "Heart: same side. Flower: opposite side.": "爱心：同侧。花朵：对侧。"
    }),
    summary: section({
        "Mixed Cost": "混合代价",
        "Heart Block": "爱心区组",
        "Flower Block": "花朵区组",
        "Mixed Block": "混合区组"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
