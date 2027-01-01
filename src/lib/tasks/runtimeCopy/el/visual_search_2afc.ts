import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Δοκιμασία οπτικής αναζήτησης",
            "You will see two boxes side-by-side filled with colored shapes.": "Στην οθόνη εμφανίζονται δύο πλαίσια, το ένα δίπλα στο άλλο, με χρωματιστά σχήματα.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Βρες τον ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Μόνο ΕΝΑ από τα δύο πλαίσια περιέχει μπλε κύκλο. Βρες τον όσο πιο γρήγορα μπορείς, χωρίς λάθη.",
            "Blue Circle": "μπλε κύκλο",
            "The task starts with a short practice block of 6 trials.": "Η δοκιμασία αρχίζει με ένα σύντομο μπλοκ εξάσκησης 6 δοκιμών."
        },
        {
            "Target is on Left": "Στόχος αριστερά",
            "Target is on Right": "Στόχος δεξιά",
            "(+6 practice)": "(+6 εξάσκησης)"
        }
    ),
    runner: section({
        "Target is on Left": "Στόχος αριστερά",
        "Target is on Right": "Στόχος δεξιά"
    }),
    summary: section({
        "Feature Slope": "Κλίση χαρακτηριστικού",
        "Conj. Slope": "Κλίση συνδ.",
        "Gap Effect": "Διαφορά κλίσεων",
        "ms/item": "ms/στοιχείο"
    })
} satisfies TaskRuntimeCopyEntry
