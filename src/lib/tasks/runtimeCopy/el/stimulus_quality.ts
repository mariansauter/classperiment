import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "Ποιότητα ερεθίσματος",
        "You will see either the digit ": "Στην οθόνη εμφανίζεται είτε το ψηφίο ",
        " or ": " είτε το ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "Άλλα ψηφία φαίνονται καθαρά και άλλα είναι υποβαθμισμένα. Απάντησε ποιο ψηφίο βλέπεις, όσο πιο γρήγορα και σωστά μπορείς."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → αριστερά, 5 → δεξιά, είτε το ψηφίο φαίνεται καθαρά είτε όχι."
    })
} satisfies TaskRuntimeCopyEntry
