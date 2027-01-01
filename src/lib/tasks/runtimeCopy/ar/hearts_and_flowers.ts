import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "القلوب والزهور",
        "Respond to the side where the stimulus appears.": "انتبه إلى الجهة التي يظهر فيها الشكل.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": اضغط على المفتاح في الجهة نفسها.",
        ": press the opposite side.": ": اضغط على المفتاح في الجهة المقابلة.",
        ": tap the button on the same side.": ": اضغط على الزر في الجهة نفسها.",
        ": tap the button on the opposite side.": ": اضغط على الزر في الجهة المقابلة.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "تبدأ كل كتلة بتدريب قصير لا يُحتسب في النتيجة."
    }),
    runner: section({
        "Heart Block": "كتلة القلوب",
        "Flower Block": "كتلة الزهور",
        "Mixed Block": "الكتلة المختلطة",
        "Heart: same side. Flower: opposite side.": "القلب: الجهة نفسها. الزهرة: الجهة المقابلة."
    }),
    summary: section({
        "Mixed Cost": "تكلفة المزج",
        "Heart Block": "كتلة القلوب",
        "Flower Block": "كتلة الزهور",
        "Mixed Block": "الكتلة المختلطة"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
