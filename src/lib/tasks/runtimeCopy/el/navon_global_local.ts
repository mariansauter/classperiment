import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "Ολική και τοπική επεξεργασία (δοκιμασία Navon)",
        "You will see a large letter that is made up of smaller letters.": "Στην οθόνη εμφανίζεται ένα μεγάλο γράμμα που αποτελείται από μικρότερα γράμματα.",
        "Before each trial, an instruction will tell you to focus on either the ": "Πριν από κάθε δοκιμή μια λέξη σού δείχνει σε τι να εστιάσεις: ",
        " letter or the ": " για το μεγάλο γράμμα ή ",
        " letters.": " για τα μικρά γράμματα.",
        "Identify whether the letter you are focusing on is an ": "Απάντησε αν το γράμμα στο οποίο εστιάζεις είναι ",
        " or an ": " ή ",
        ".": ".",
        "LARGE": "ΜΕΓΑΛΟ",
        "SMALL": "ΜΙΚΡΟ"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "ΜΕΓΑΛΟ: απάντησε για το μεγάλο γράμμα. ΜΙΚΡΟ: απάντησε για τα μικρά γράμματα."
    }),
    summary: section({
        "Global Precedence": "Ολική προτεραιότητα",
        "Interference Effect": "Επίδραση παρεμβολής",
        "Congruent RT": "ΧΑ συμβ.",
        "Global RT": "ΧΑ ολικού επιπέδου",
        "Local RT": "ΧΑ τοπικού επιπέδου",
        "Local RT - Global RT": "ΧΑ τοπικού − ΧΑ ολικού",
        "Incongruent RT - Congruent RT": "ΧΑ ασύμβ. − ΧΑ συμβ.",
        "Time difference identifying Local vs Global targets": "Διαφορά χρόνου ανάμεσα στους τοπικούς και στους ολικούς στόχους",
        "Interference from the distractor level": "Παρεμβολή από το επίπεδο που πρέπει να αγνοηθεί"
    })
} satisfies TaskRuntimeCopyEntry
