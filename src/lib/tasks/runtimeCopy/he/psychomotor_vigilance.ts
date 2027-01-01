import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "מטלת ערנות פסיכומוטורית",
        "Keep watching the center of the screen.": "הסתכלו כל הזמן על מרכז המסך.",
        "After an unpredictable delay, a bright target will appear. Press ": "אחרי המתנה באורך משתנה תופיע מטרה בהירה. לחצו על ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "אחרי המתנה באורך משתנה תופיע מטרה בהירה. לחצו על אחד הכפתורים שבצדי המסך מהר ככל האפשר.",
        " as quickly as you can.": " מהר ככל האפשר.",
        "Response Key": "מקש התגובה",
        "[J] Respond": "[J] תגובה",
        "Tap either side button": "לחצו על אחד הכפתורים שבצדי המסך"
    }),
    runner: section({
        "Stay Ready": "הישארו מוכנים",
        "Respond": "תגובה"
    }),
    summary: section({
        "Lapses": "נפילות קשב",
        "RT Variability": "פיזור זמני התגובה",
        "Slow Trials": "צעדים איטיים",
        "RT ≥ 500ms": "לפחות 500 ms",
        "Short-Wait RT": "זמן תגובה: המתנה קצרה",
        "Wait < 2.5s": "המתנה: פחות מ־2.5 שנ׳",
        "Long-Wait RT": "זמן תגובה: המתנה ארוכה",
        "Wait ≥ 2.5s": "המתנה: לפחות 2.5 שנ׳",
        "Wait-Time Effect": "אפקט זמן ההמתנה",
        "Short − long wait": "המתנה קצרה − ארוכה",
        "Vigilance Decrement": "ירידה בערנות",
        "RT change per minute": "שינוי זמן התגובה בכל דקה"
    })
} satisfies TaskRuntimeCopyEntry
