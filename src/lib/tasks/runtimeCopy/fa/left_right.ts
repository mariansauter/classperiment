import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (LEFT_RIGHT_COPY in
// left_right.tsx) and this block translates it like every other task; the
// words LINKS and RECHTS are stimuli (LEFT_RIGHT_WORDS in codeCopyWords.ts), never keys
// here
export default {
    instructions: section({
        "Left-Right Task": "تکلیف چپ و راست",
        // "You will see the word " LEFT " or " RIGHT "." (the words are the material's)
        "You will see the word ": "یکی از این دو کلمه ظاهر می‌شود: ",
        " or ": " یا ",
        "Respond to the meaning of the word, not where it appears on the screen.": "به معنی کلمه پاسخ دهید. جای کلمه در صفحه مهم نیست."
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the colon is part of the text; the shared table says "Trials gesamt: "
    }),
    runner: section({
        "Answer what the word says, not where it appears.": "به معنی کلمه پاسخ دهید. جای آن مهم نیست."
    }),
    summary: section({
        "Spatial Effect": "اثر فضایی",
        "Corresponding RT": "زمان واکنش (هم‌سو)",
        "Non-Corresponding RT": "زمان واکنش (ناهم‌سو)",
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
        // "Suspect: High" / "Timeouts: OK": the label carries its colon; "Timeouts: " comes from the
        // shared table
        "OK": "عادی"
    })
} satisfies TaskRuntimeCopyEntry
