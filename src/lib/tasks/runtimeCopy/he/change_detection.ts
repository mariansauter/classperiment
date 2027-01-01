import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "מטלת גילוי שינויים",
        "You will briefly see an array of colored squares.": "לרגע קצר יופיע מערך של ריבועים צבעוניים.",
        "Then, the screen will go blank for a short moment.": "אחר כך המסך יתרוקן לרגע.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "יופיע מערך נוסף של ריבועים. החליטו אם המערך השני ",
        " as the first, or if one square has a ": " לראשון, או שיש בו ריבוע אחד בצבע ",
        " color.": " מקודם.",
        "← Same": "זהה ←",
        "Different →": "→ שונה"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "״זהה״ אם כל הריבועים נשארו בצבע שלהם, ״שונה״ אם ריבוע אחד החליף צבע."
    }),
    summary: section({
        "Visual WM Capacity": "קיבולת זיכרון העבודה החזותי",
        "Cowan's K Capacity": "קיבולת K של קאוון",
        "Set Size 2": "מספר הפריטים: 2",
        "Set Size 4": "מספר הפריטים: 4",
        "Set Size 6": "מספר הפריטים: 6",
        "items": "פריטים",
        // established abbreviation, kept as-is in German
        "ACC": "דיוק"
    })
} satisfies TaskRuntimeCopyEntry
