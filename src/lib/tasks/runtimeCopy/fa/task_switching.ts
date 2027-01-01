import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "تغییر تکلیف",
        "You will see a letter and a number paired together (e.g., ": "یک حرف و یک عدد کنار هم ظاهر می‌شوند (مثلاً ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "رنگ پس‌زمینه نشان می‌دهد که کدام یک از دو تکلیف را انجام دهید:",
        "BLUE BACKGROUND:": "پس‌زمینه آبی:",
        " Ignore the number. Identify the ": " به عدد توجه نکنید. مشخص کنید که ",
        "Letter": "حرف",
        " (Vowel vs Consonant).": " صدادار است یا بی‌صدا.",
        "ORANGE BACKGROUND:": "پس‌زمینه نارنجی:",
        " Ignore the letter. Identify the ": " به حرف توجه نکنید. مشخص کنید که ",
        "Number": "عدد",
        " (Odd vs Even).": " فرد است یا زوج.",
        " or ": " یا ",
        "Vowel ": "صدادار ",
        "Consonant ": "بی‌صدا ",
        "Odd ": "فرد ",
        "Even ": "زوج ",
        "OR": "یا"
    }),
    runner: section({
        "Vowel": "صدادار",
        "Consonant": "بی‌صدا"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "زمان اضافی برای تغییر قاعده در مقایسه با تکرار قاعده",
        "Switch RT - Repeat RT": "زمان واکنش: تغییر − تکرار",
        "Repeat Task RT": "زمان واکنش (تکرار تکلیف)",
        "Switch Task RT": "زمان واکنش (تغییر تکلیف)",
        "(Slower)": "(کندتر)"
    })
} satisfies TaskRuntimeCopyEntry
