import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "מטלת גילוי אותות",
        "You will see a square patch of visual static or noise, like an untuned television.": "על המסך יופיע ריבוע של רעש חזותי, כמו ״שלג״ בטלוויזיה בלי קליטה.",
        "On some trials, a very faint ": "בחלק מהצעדים מוסתר במרכז הרעש ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " חיוור מאוד. בצעדים אחרים יש רק רעש.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "החליטו אם אות המטרה הופיע או לא.",
        "Example: the target at high visibility.": "דוגמה: כך נראית המטרה כשרואים אותה היטב.",
        "← Noise Only": "רק רעש ←",
        "Signal Present →": "→ יש אות"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "עיגול חיוור במרכז: ״יש אות״. בלי עיגול: ״רק רעש״."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "רגישות (d′)",
            "Criterion (c)": "קריטריון (c)"
        },
        {
            "Hit Rate: ": "שיעור הפגיעות: ",
            "FA Rate: ": "שיעור אזעקות השווא: "
        }
    )
} satisfies TaskRuntimeCopyEntry
