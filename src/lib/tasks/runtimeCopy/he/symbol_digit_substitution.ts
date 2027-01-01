import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "החלפת סמלים בספרות",
        "Use the visible code table to decide which digit matches the current symbol.": "מצאו בטבלת הקוד שעל המסך איזו ספרה מתאימה לסמל הנוכחי.",
        "The code table stays the same for the entire task. The mapping never changes.": "טבלת הקוד נשארת זהה לאורך כל המטלה. ההתאמה בין הסמלים לספרות לא משתנה.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "הגיבו מהר ככל האפשר, במקשי הספרות או בלוח הספרות 1-4 שעל המסך.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "הגיבו מהר ככל האפשר: לחצו על לוח הספרות 1-4 שמתחת לסמל."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "מצאו את הסמל בטבלת הקוד וציינו את הספרה שמתחתיו."
    })
} satisfies TaskRuntimeCopyEntry
