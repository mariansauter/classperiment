import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "Δοκιμασία ψυχοκινητικής επαγρύπνησης",
        "Keep watching the center of the screen.": "Κράτα το βλέμμα σου στο κέντρο της οθόνης.",
        "After an unpredictable delay, a bright target will appear. Press ": "Μετά από μια απρόβλεπτη αναμονή εμφανίζεται ένα φωτεινό ερέθισμα. Πάτησε το πλήκτρο ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "Μετά από μια απρόβλεπτη αναμονή εμφανίζεται ένα φωτεινό ερέθισμα. Πάτησε ένα από τα δύο πλαϊνά κουμπιά όσο πιο γρήγορα μπορείς.",
        " as quickly as you can.": " όσο πιο γρήγορα μπορείς.",
        "Response Key": "Πλήκτρο απάντησης",
        "[J] Respond": "[J] Απάντηση",
        "Tap either side button": "Πάτησε ένα από τα δύο πλαϊνά κουμπιά"
    }),
    runner: section({
        "Stay Ready": "Μείνε σε ετοιμότητα",
        "Respond": "Απάντηση"
    }),
    summary: section({
        "Lapses": "Κενά προσοχής",
        "RT Variability": "Μεταβλητότητα ΧΑ",
        "Slow Trials": "Αργές δοκιμές",
        "RT ≥ 500ms": "ΧΑ ≥ 500 ms",
        "Short-Wait RT": "ΧΑ, μικρή αναμονή",
        "Wait < 2.5s": "Αναμονή < 2,5 s",
        "Long-Wait RT": "ΧΑ, μεγάλη αναμονή",
        "Wait ≥ 2.5s": "Αναμονή ≥ 2,5 s",
        "Wait-Time Effect": "Επίδραση αναμονής",
        "Short − long wait": "Μικρή − μεγάλη αναμονή",
        "Vigilance Decrement": "Πτώση επαγρύπνησης",
        "RT change per minute": "Μεταβολή ΧΑ ανά λεπτό"
    })
} satisfies TaskRuntimeCopyEntry
