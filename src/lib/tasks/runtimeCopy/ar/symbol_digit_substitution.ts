import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "استبدال الرموز بالأرقام",
        "Use the visible code table to decide which digit matches the current symbol.": "ابحث في جدول الرموز الظاهر عن الرقم الذي يقابل الرمز الحالي.",
        "The code table stays the same for the entire task. The mapping never changes.": "يبقى جدول الرموز كما هو طوال المهمة. لا يتغير الرقم المقابل لأي رمز.",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "أجب بأقصى سرعة ممكنة بمفاتيح الأرقام أو بأزرار الأرقام من 1 إلى 4 على الشاشة.",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "أجب بأقصى سرعة ممكنة بأزرار الأرقام من 1 إلى 4 أسفل الرمز."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "ابحث عن الرمز في الجدول، ثم أدخل الرقم المكتوب تحته."
    })
} satisfies TaskRuntimeCopyEntry
