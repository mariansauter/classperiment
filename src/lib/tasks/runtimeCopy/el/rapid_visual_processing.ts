import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "Ταχεία οπτική επεξεργασία",
        "You will see short rapid streams of digits.": "Στην οθόνη εμφανίζονται σύντομες, γρήγορες ροές ψηφίων.",
        "Your job is to decide whether the target sequence ": "Απάντησε αν η σειρά-στόχος ",
        " appeared in the stream.": " εμφανίστηκε στη ροή."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "«Υπάρχει» μόνο όταν τα 2, 4, 6 εμφανίστηκαν αμέσως το ένα μετά το άλλο, με αυτή ακριβώς τη σειρά."
    })
} satisfies TaskRuntimeCopyEntry
