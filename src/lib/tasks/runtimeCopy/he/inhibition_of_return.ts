import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "עיכוב חזרה",
        "▲ Up": "▲ למעלה",
        "▼ Down": "▼ למטה",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "על המסך יופיעו שלוש מסגרות. הסתכלו כל הזמן על המסגרת המרכזית.",
        "One of the outer boxes will briefly flash (the cue). ": "אחת המסגרות החיצוניות תהבהב לרגע (הרמז). ",
        "Ignore the flash": "התעלמו מההבזק",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "זמן קצר אחרי ההבזק מופיע במסגרת השמאלית או הימנית משולש (המטרה) שפונה למעלה או למטה.",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "הגיבו מהר ככל האפשר לכיוון של המשולש; לא משנה באיזו מסגרת הוא מופיע."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "ציינו את כיוון המשולש, והתעלמו מההבזק ומהמסגרת."
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "עיכוב חזרה (IOR)",
        "Time relative difference (Cued vs Uncued)": "הפרש בזמן התגובה (מטרה בצד הרמז מול מטרה בצד השני)",
        "Cued RT - Uncued RT": "בצד הרמז − בצד השני",
        "Uncued RT": "זמן תגובה: בצד השני",
        "Cued RT": "זמן תגובה: בצד הרמז",
        "(Slower)": "(לאט יותר)"
    })
} satisfies TaskRuntimeCopyEntry
