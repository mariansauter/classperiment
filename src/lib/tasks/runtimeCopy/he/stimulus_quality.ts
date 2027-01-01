import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "איכות הגירוי",
        "You will see either the digit ": "על המסך תופיע אחת משתי ספרות: ",
        " or ": " או ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "חלק מהספרות ברורות וחלק מטושטשות. ציינו מהר ובדיוק ככל האפשר איזו ספרה מופיעה."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "הספרה 2: שמאל. הספרה 5: ימין. לא משנה עד כמה הספרה ברורה."
    })
} satisfies TaskRuntimeCopyEntry
