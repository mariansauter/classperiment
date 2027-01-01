import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "לבבות ופרחים",
        "Respond to the side where the stimulus appears.": "הגיבו לפי הצד שבו מופיע הלב או הפרח.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": לחצו על המקש שבאותו הצד.",
        ": press the opposite side.": ": לחצו על המקש שבצד הנגדי.",
        ": tap the button on the same side.": ": לחצו על הכפתור שבאותו הצד.",
        ": tap the button on the opposite side.": ": לחצו על הכפתור שבצד הנגדי.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "כל בלוק מתחיל בתרגול קצר שלא נכלל בתוצאה."
    }),
    runner: section({
        "Heart Block": "בלוק הלבבות",
        "Flower Block": "בלוק הפרחים",
        "Mixed Block": "הבלוק המעורב",
        "Heart: same side. Flower: opposite side.": "לב: אותו הצד. פרח: הצד הנגדי."
    }),
    summary: section({
        "Mixed Cost": "מחיר הערבוב",
        "Heart Block": "בלוק הלבבות",
        "Flower Block": "בלוק הפרחים",
        "Mixed Block": "הבלוק המעורב"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
