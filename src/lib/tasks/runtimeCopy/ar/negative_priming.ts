import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "التهيئة السلبية",
        "You will see two numbers on the screen at the same time: one ": "يظهر على الشاشة عددان في الوقت نفسه: العدد ",
        " (Target) and one ": " (الهدف) والعدد ",
        "GRAY": "الرمادي",
        " (Distractor).": " (المشتت).",
        "Your task is to identify whether the ": "حدد هل العدد ",
        " number is ODD or EVEN.": " فردي أم زوجي.",
        "ONLY pay attention to the BLUE number.": "انتبه إلى العدد الأزرق فقط.",
        "BLUE": "الأزرق",
        "ODD Target": "الهدف فردي",
        "EVEN Target": "الهدف زوجي"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "انتبه إلى العدد الأزرق فقط: فردي أم زوجي؟"
    }),
    summary: section({
        "Negative Priming": "التهيئة السلبية",
        "NP RT - Control RT": "تهيئة سلبية − شرط ضابط",
        "Control Trial RT": "زمن الرجع (شرط ضابط)",
        "Negative Primed RT": "زمن الرجع (تهيئة سلبية)",
        "(Slower)": "(أطول)",
        "Time taken longer to respond to a previously ignored distractor": "الزمن الإضافي للاستجابة لمشتت سبق تجاهله"
    })
} satisfies TaskRuntimeCopyEntry
