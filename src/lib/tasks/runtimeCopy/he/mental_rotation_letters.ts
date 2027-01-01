import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "סיבוב מנטלי (אותיות)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "על המסך תופיע אות (למשל R, F, G), ולפעמים היא מסובבת בזווית כלשהי.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "סובבו בדמיון את האות עד שתעמוד ישר, והחליטו אם היא ",
        " letter or a backward ": " או ",
        " letter.": " של האות.",
        "Respond as accurately as you can, and quickly.": "הקפידו קודם כול על דיוק, והגיבו מהר.",
        "Mirror": "תמונת ראי"
    }),
    runner: section({
        "Normal": "רגילה",
        "Mirror": "תמונת ראי"
    }),
    summary: section({
        "Rotation Slope": "שיפוע הסיבוב",
        "Increase in RT per degree of rotation": "העלייה בזמן התגובה עם כל מעלה של סיבוב",
        "ms/deg": "ms לכל מעלה",
        "RT by Angle (ms)": "זמן תגובה לפי זווית (ms)",
        "Errors by Angle (%)": "טעויות לפי זווית (%)"
    })
} satisfies TaskRuntimeCopyEntry
