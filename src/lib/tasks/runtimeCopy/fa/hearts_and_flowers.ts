import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "قلب‌ها و گل‌ها",
        "Respond to the side where the stimulus appears.": "پاسخ شما به این بستگی دارد که محرک در کدام طرف ظاهر می‌شود.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": کلید همان طرف را فشار دهید.",
        ": press the opposite side.": ": کلید طرف مقابل را فشار دهید.",
        ": tap the button on the same side.": ": دکمه همان طرف را لمس کنید.",
        ": tap the button on the opposite side.": ": دکمه طرف مقابل را لمس کنید.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "هر بلوک با یک تمرین کوتاه شروع می‌شود که به حساب نمی‌آید."
    }),
    runner: section({
        "Heart Block": "بلوک قلب",
        "Flower Block": "بلوک گل",
        "Mixed Block": "بلوک آمیخته",
        "Heart: same side. Flower: opposite side.": "قلب: همان طرف. گل: طرف مقابل."
    }),
    summary: section({
        "Mixed Cost": "هزینه آمیختگی",
        "Heart Block": "بلوک قلب",
        "Flower Block": "بلوک گل",
        "Mixed Block": "بلوک آمیخته"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
