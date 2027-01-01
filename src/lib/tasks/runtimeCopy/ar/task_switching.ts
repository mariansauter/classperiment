import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "التبديل بين المهام",
        "You will see a letter and a number paired together (e.g., ": "يظهر حرف وعدد معًا (مثل ",
        ").": ").",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "لون الخلفية يحدد المهمة المطلوبة:",
        "BLUE BACKGROUND:": "خلفية زرقاء:",
        " Ignore the number. Identify the ": " تجاهل العدد. حدد نوع ",
        "Letter": "الحرف",
        " (Vowel vs Consonant).": " (حرف علة أم حرف ساكن).",
        "ORANGE BACKGROUND:": "خلفية برتقالية:",
        " Ignore the letter. Identify the ": " تجاهل الحرف. حدد نوع ",
        "Number": "العدد",
        " (Odd vs Even).": " (فردي أم زوجي).",
        " or ": " أو ",
        "Vowel ": "حرف علة ",
        "Consonant ": "حرف ساكن ",
        "Odd ": "فردي ",
        "Even ": "زوجي ",
        "OR": "أو"
    }),
    runner: section({
        "Vowel": "حرف علة",
        "Consonant": "حرف ساكن"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "الزمن الإضافي عند تغيير القاعدة مقارنة بتكرارها",
        "Switch RT - Repeat RT": "زمن الرجع: تبديل − تكرار",
        "Repeat Task RT": "زمن الرجع (تكرار)",
        "Switch Task RT": "زمن الرجع (تبديل)",
        "(Slower)": "(أطول)"
    })
} satisfies TaskRuntimeCopyEntry
