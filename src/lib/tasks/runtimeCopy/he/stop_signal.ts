import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "מטלת אות העצירה",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "ברוב הצעדים הגיבו מהר ככל האפשר לכיוון של החץ.",
        "On some trials a ": "בחלק מהצעדים מופיע אות ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " זמן קצר אחרי החץ. אם זה קורה, נסו לא להגיב.",
        " stop trials expected)": " צעדי עצירה צפויים)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT מקורב",
            "Stop Success": "עצירות מוצלחות"
        },
        {
            "Mean SSD: ": "SSD ממוצע: "
        }
    )
} satisfies TaskRuntimeCopyEntry
