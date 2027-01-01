import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "Δοκιμασία N-Back",
        "You will see one letter at a time in the center of the screen.": "Στο κέντρο της οθόνης εμφανίζεται ένα γράμμα κάθε φορά.",
        "Press ": "Πάτησε ",
        "Tap ": "Πάτησε ",
        " if the current letter matches the one shown ": " αν το γράμμα που βλέπεις είναι ίδιο με αυτό που είδες ",
        ". Otherwise press ": ". Διαφορετικά πάτησε ",
        ". Otherwise tap ": ". Διαφορετικά πάτησε ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " βήμα",
        "s": "τα",
        " back": " πίσω"
    }),
    runner: section({
        "Match": "Ταιριάζει",
        "-Back": "-Back"
    })
} satisfies TaskRuntimeCopyEntry
