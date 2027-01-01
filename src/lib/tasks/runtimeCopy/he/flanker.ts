import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "מטלת פלנקר",
        "You will see a row of 5 arrows on the screen.": "על המסך תופיע שורה של 5 חצים.",
        "Your task is to identify the direction of the ": "ציינו מהר ובדיוק ככל האפשר לאיזה כיוון מצביע ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " בשורה, והתעלמו מהחצים הצדדיים.",
        "CENTER arrow": "החץ המרכזי",
        "← Left": "שמאל ←",
        "Right →": "→ ימין"
    }),
    runner: section({
        "← Left": "שמאל ←",
        "Right →": "→ ימין"
    })
} satisfies TaskRuntimeCopyEntry
