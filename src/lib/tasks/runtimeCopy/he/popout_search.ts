import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "מטלת חיפוש חזותי",
        "You will see a grid containing several shapes.": "על המסך יופיע לוח עם כמה צורות.",
        "Your task is to determine whether a ": "החליטו מהר ובדיוק ככל האפשר אם יש בלוח ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " או לא, וענו ״יש״ או ״אין״.",
        "Blue Circle": "עיגול כחול",
        "← Absent": "אין ←",
        "Present →": "→ יש"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "״יש״ אם רואים עיגול כחול, ״אין״ אם אין עיגול כחול."
    }),
    summary: section(
        {
            "Feature Slope": "שיפוע התכונה",
            "Conjunction Slope": "שיפוע הצירוף",
            "ms / item": "ms לפריט",
            "Reaction time increase per additional item": "העלייה בזמן התגובה עם כל פריט נוסף"
        },
        {
            "Error Rate: ": "שיעור הטעויות: ",
            "Conjunction: ": "צירוף: ",
            "Feature: ": "תכונה: "
        }
    )
} satisfies TaskRuntimeCopyEntry
