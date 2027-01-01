import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "אשליית מילר־לייר",
        "You will see two horizontal lines with different arrowhead patterns.": "על המסך יופיעו שני קווים אופקיים, ובקצותיהם ראשי חץ שונים.",
        "Your task is to decide which ": "החליטו איזה משני הקווים המרכזיים ",
        "central line looks longer": "נראה ארוך יותר",
        ", even when they are physically similar.": ", גם כשהאורך האמיתי שלהם דומה."
    }),
    runner: section({
        "Left": "שמאל",
        "Right": "ימין"
    }),
    summary: section({
        "Illusion Strength": "עוצמת האשליה",
        "Chose the wings-out line as longer when both were equal": "הקו עם הכנפיים הפונות החוצה נבחר כארוך יותר כששני הקווים היו שווים",
        "Illusion vs. Reality": "אשליה מול מציאות",
        "Chose wings-out even when the wings-in line was truly longer": "הקו עם הכנפיים הפונות החוצה נבחר גם כשהקו עם הכנפיים הפונות פנימה היה באמת ארוך יותר"
    })
} satisfies TaskRuntimeCopyEntry
