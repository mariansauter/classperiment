import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "مهمة البحث البصري",
        "You will see a grid containing several shapes.": "تظهر شبكة فيها عدة أشكال.",
        "Your task is to determine whether a ": "حدد هل توجد ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " أم لا، بأقصى سرعة ودقة ممكنة.",
        "Blue Circle": "دائرة زرقاء",
        "← Absent": "← غير موجودة",
        "Present →": "موجودة →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "«موجودة» إذا ظهرت دائرة زرقاء، و«غير موجودة» إذا لم تظهر."
    }),
    summary: section(
        {
            "Feature Slope": "ميل البحث بالسمة",
            "Conjunction Slope": "ميل البحث بالاقتران",
            "ms / item": "ms / عنصر",
            "Reaction time increase per additional item": "الزيادة في زمن الرجع لكل عنصر إضافي"
        },
        {
            "Error Rate: ": "نسبة الخطأ: ",
            "Conjunction: ": "الاقتران: ",
            "Feature: ": "السمة: "
        }
    )
} satisfies TaskRuntimeCopyEntry
