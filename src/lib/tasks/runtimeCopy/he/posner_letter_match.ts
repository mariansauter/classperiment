import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "השוואת האותיות של פוזנר",
        "Two letters appear side by side.": "על המסך מופיעות שתי אותיות זו לצד זו.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "האם השם של שתי האותיות זהה? ההבדל בין אות גדולה לאות קטנה לא משנה: ל־A ול־a יש אותו שם.",
        "Examples": "דוגמאות",
        "Answer as quickly as you can while making as few errors as possible.": "ענו מהר ככל האפשר, עם כמה שפחות טעויות."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "זהה",
        "Different": "שונה",
        "Same name": "אותו שם",
        "Same name → Same, whether upper or lower case.": "אותו שם: ״זהה״, גם אם אות אחת גדולה והשנייה קטנה."
    }),
    summary: section({
        "Name Cost": "מחיר השם",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa פחות AA",
        "Physical Identity (AA)": "זהות פיזית (AA)",
        "Name Identity (Aa)": "זהות שם (Aa)",
        "Different Names (AB)": "שמות שונים (AB)",
        "Accuracy:": "דיוק:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "ברוב הזוגות מסוג Aa התשובה הייתה ״שונה״. המטלה שואלת על השם: ל־A ול־a יש אותו שם."
    })
} satisfies TaskRuntimeCopyEntry
