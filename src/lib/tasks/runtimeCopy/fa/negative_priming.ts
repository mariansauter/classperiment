import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "آماده‌سازی منفی",
        "You will see two numbers on the screen at the same time: one ": "دو عدد هم‌زمان در صفحه ظاهر می‌شوند: یکی ",
        " (Target) and one ": " (هدف) و یکی ",
        "GRAY": "خاکستری",
        " (Distractor).": " (محرک مزاحم).",
        "Your task is to identify whether the ": "مشخص کنید که عدد ",
        " number is ODD or EVEN.": " فرد است یا زوج.",
        "ONLY pay attention to the BLUE number.": "فقط به عدد آبی توجه کنید.",
        "BLUE": "آبی",
        "ODD Target": "هدف: فرد",
        "EVEN Target": "هدف: زوج"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "فقط به عدد آبی توجه کنید: فرد است یا زوج؟"
    }),
    summary: section({
        "Negative Priming": "آماده‌سازی منفی",
        "NP RT - Control RT": "آماده‌سازی منفی − کنترل",
        "Control Trial RT": "زمان واکنش (کنترل)",
        "Negative Primed RT": "زمان واکنش (آماده‌سازی منفی)",
        "(Slower)": "(کندتر)",
        "Time taken longer to respond to a previously ignored distractor": "زمان اضافی برای پاسخ به محرکی که در کوشش قبل نادیده گرفته شده بود"
    })
} satisfies TaskRuntimeCopyEntry
