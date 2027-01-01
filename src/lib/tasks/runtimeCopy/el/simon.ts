import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Δοκιμασία Simon",
        "You will see a colored circle appear on either the left or right side of the screen.": "Στην αριστερή ή στη δεξιά πλευρά της οθόνης εμφανίζεται ένας χρωματιστός κύκλος.",
        "Your task is to respond to the ": "Απάντησε ανάλογα με το ",
        "COLOR": "ΧΡΩΜΑ",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " του κύκλου όσο πιο γρήγορα και σωστά μπορείς. Αγνόησε τη θέση του.",
        " Blue": " Μπλε",
        " Green": " Πράσινο"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Μπλε → αριστερά, πράσινο → δεξιά, όπου κι αν εμφανιστεί ο κύκλος."
    })
} satisfies TaskRuntimeCopyEntry
