import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Δοκιμασία οπτικής αναζήτησης",
        "You will see a grid containing several shapes.": "Στην οθόνη εμφανίζεται ένα πλέγμα με διάφορα σχήματα.",
        "Your task is to determine whether a ": "Απάντησε αν ΥΠΑΡΧΕΙ ή ΔΕΝ ΥΠΑΡΧΕΙ ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " στην οθόνη, όσο πιο γρήγορα και σωστά μπορείς.",
        "Blue Circle": "μπλε κύκλος",
        "← Absent": "← Δεν υπάρχει",
        "Present →": "Υπάρχει →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "«Υπάρχει» αν βλέπεις μπλε κύκλο, «Δεν υπάρχει» αν δεν βλέπεις."
    }),
    summary: section(
        {
            "Feature Slope": "Κλίση χαρακτηριστικού",
            "Conjunction Slope": "Κλίση συνδυασμού",
            "ms / item": "ms / στοιχείο",
            "Reaction time increase per additional item": "Αύξηση του χρόνου αντίδρασης για κάθε επιπλέον στοιχείο"
        },
        {
            "Error Rate: ": "Ποσοστό λαθών: ",
            "Conjunction: ": "Συνδυασμός: ",
            "Feature: ": "Χαρακτηριστικό: "
        }
    )
} satisfies TaskRuntimeCopyEntry
