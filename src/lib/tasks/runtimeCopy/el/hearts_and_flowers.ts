import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the runner renders English copy (HEARTS_COPY in
// hearts_and_flowers.tsx) and this block translates it like every other task;
// the words herz and blume (HERZ and BLUME in the rules) are stimuli
// (HEARTS_WORDS in codeCopyWords.ts), never keys here
export default {
    instructions: section({
        "Hearts and Flowers": "Καρδιές και λουλούδια",
        "Respond to the side where the stimulus appears.": "Απάντησε ανάλογα με την πλευρά όπου εμφανίζεται το ερέθισμα.",
        // after the stimulus word in capitals: "HEART" + ": press the same side."
        ": press the same side.": ": πάτησε το πλήκτρο της ίδιας πλευράς.",
        ": press the opposite side.": ": πάτησε το πλήκτρο της αντίθετης πλευράς.",
        ": tap the button on the same side.": ": πάτησε το κουμπί στην ίδια πλευρά.",
        ": tap the button on the opposite side.": ": πάτησε το κουμπί στην αντίθετη πλευρά.",
        // the shared table says "Reaktionstasten"; this task always said "Antworttasten"
        // the sides of the keys F and J
        // the colon is part of the text; the shared table says "Trials gesamt: "
        "Each block starts with a short practice round that is not scored.": "Κάθε μπλοκ ξεκινά με μια σύντομη εξάσκηση που δεν μετρά στο αποτέλεσμα."
    }),
    runner: section({
        "Heart Block": "Μπλοκ με καρδιές",
        "Flower Block": "Μπλοκ με λουλούδια",
        "Mixed Block": "Μεικτό μπλοκ",
        "Heart: same side. Flower: opposite side.": "Καρδιά: ίδια πλευρά. Λουλούδι: αντίθετη πλευρά."
    }),
    summary: section({
        "Mixed Cost": "Κόστος ανάμειξης",
        "Heart Block": "Μπλοκ με καρδιές",
        "Flower Block": "Μπλοκ με λουλούδια",
        "Mixed Block": "Μεικτό μπλοκ"
        // label of the accuracy in %, colon inside; the shared table says "Genauigkeit: "
    })
} satisfies TaskRuntimeCopyEntry
