import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "تکلیف جست‌وجوی دیداری",
        "You will see a grid containing several shapes.": "شبکه‌ای با چند شکل در صفحه ظاهر می‌شود.",
        "Your task is to determine whether a ": "آیا در صفحه یک ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " هست یا نه؟ هرچه سریع‌تر و دقیق‌تر پاسخ دهید.",
        "Blue Circle": "دایره آبی",
        "← Absent": "← نیست",
        "Present →": "هست →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "اگر دایره آبی می‌بینید «هست»، وگرنه «نیست»."
    }),
    summary: section(
        {
            "Feature Slope": "شیب ویژگی",
            "Conjunction Slope": "شیب ترکیب",
            "ms / item": "ms بر عنصر",
            "Reaction time increase per additional item": "افزایش زمان واکنش به ازای هر عنصر اضافه"
        },
        {
            "Error Rate: ": "نرخ خطا: ",
            "Conjunction: ": "ترکیب: ",
            "Feature: ": "ویژگی: "
        }
    )
} satisfies TaskRuntimeCopyEntry
