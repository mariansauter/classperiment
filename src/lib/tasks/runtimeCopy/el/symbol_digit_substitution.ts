import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "Αντικατάσταση συμβόλων με ψηφία",
        "Use the visible code table to decide which digit matches the current symbol.": "Βρες στον πίνακα αντιστοίχισης ποιο ψηφίο ταιριάζει με το τρέχον σύμβολο.",
        "The code table stays the same for the entire task. The mapping never changes.": "Ο πίνακας μένει ίδιος σε όλη τη δοκιμασία. Η αντιστοίχιση δεν αλλάζει ποτέ.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "Απάντησε όσο πιο γρήγορα μπορείς με τα πλήκτρα των αριθμών ή με τα κουμπιά 1–4 στην οθόνη.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "Απάντησε όσο πιο γρήγορα μπορείς με τα κουμπιά 1–4 κάτω από το σύμβολο."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "Βρες το σύμβολο στον πίνακα αντιστοίχισης και απάντησε με το ψηφίο που είναι από κάτω του."
    })
} satisfies TaskRuntimeCopyEntry
