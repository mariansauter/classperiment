import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "עיבוד גלובלי ומקומי (מטלת נבון)",
        "You will see a large letter that is made up of smaller letters.": "על המסך תופיע אות גדולה שמורכבת מאותיות קטנות.",
        "Before each trial, an instruction will tell you to focus on either the ": "לפני כל צעד תופיע הנחיה: להתמקד באות ",
        " letter or the ": " או באותיות ",
        " letters.": " שמרכיבות אותה.",
        "Identify whether the letter you are focusing on is an ": "החליטו אם האות שבה אתם מתמקדים היא ",
        " or an ": " או ",
        ".": ".",
        "LARGE": "הגדולה",
        "SMALL": "הקטנות"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "״הגדולה״: ענו לפי האות הגדולה. ״הקטנות״: ענו לפי האותיות הקטנות."
    }),
    summary: section({
        "Global Precedence": "קדימות גלובלית",
        "Interference Effect": "אפקט ההפרעה",
        "Congruent RT": "זמן תגובה: תואם",
        "Global RT": "זמן תגובה: גלובלי",
        "Local RT": "זמן תגובה: מקומי",
        "Local RT - Global RT": "מקומי − גלובלי",
        "Incongruent RT - Congruent RT": "לא תואם − תואם",
        "Time difference identifying Local vs Global targets": "הפרש הזמנים בין זיהוי מטרות מקומיות לזיהוי מטרות גלובליות",
        "Interference from the distractor level": "הפרעה מהרמה שיש להתעלם ממנה"
    })
} satisfies TaskRuntimeCopyEntry
