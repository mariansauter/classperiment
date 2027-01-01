import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "סוגי התגובה של דונדרס",
        "You will complete three short blocks:": "במטלה שלושה בלוקים קצרים:",
        "Simple RT:": "זמן תגובה פשוט:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " לחצו על J (או על מקש הרווח) מייד כשמופיע העיגול הכחול. שאר המקשים לא פעילים.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " לחצו על הכפתור הימני (Go) מייד כשמופיע העיגול הכחול. הכפתור השמאלי לא פעיל.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " לחצו על J כשמופיע העיגול הכחול. אל תלחצו על שום מקש כשמופיע העיגול הכתום.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " לחצו על הכפתור הימני (Go) כשמופיע העיגול הכחול. אל תלחצו על שום כפתור כשמופיע העיגול הכתום.",
        "Choice RT:": "זמן תגובת בחירה:",
        " press F for a left arrow (<) and J for a right arrow (>).": " לחצו על F כשהחץ מצביע שמאלה, ועל J כשהוא מצביע ימינה.",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " לחצו על הכפתור השמאלי כשהחץ מצביע שמאלה, ועל הכפתור הימני כשהוא מצביע ימינה.",
        "Each block starts with a short practice round that is not scored.": "כל בלוק מתחיל בתרגול קצר שלא נכלל בתוצאה."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "עיגול כחול: Go. עיגול כתום: אל תלחצו.",
        "< → left, > → right.": "חץ שמאלה: שמאל. חץ ימינה: ימין."
    }),
    summary: section(
        {
            "Choice: ": "בחירה: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "מחיר: "
        }
    )
} satisfies TaskRuntimeCopyEntry
