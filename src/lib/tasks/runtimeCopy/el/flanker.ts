import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Δοκιμασία Flanker",
        "You will see a row of 5 arrows on the screen.": "Στην οθόνη εμφανίζεται μια σειρά από 5 βέλη.",
        "Your task is to identify the direction of the ": "Απάντησε προς τα πού δείχνει το ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " όσο πιο γρήγορα και σωστά μπορείς. Αγνόησε τα βέλη στα πλάγια.",
        "CENTER arrow": "ΚΕΝΤΡΙΚΟ βέλος",
        "← Left": "← Αριστερά",
        "Right →": "Δεξιά →"
    }),
    runner: section({
        "← Left": "← Αριστερά",
        "Right →": "Δεξιά →"
    })
} satisfies TaskRuntimeCopyEntry
