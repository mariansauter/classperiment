import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "پردازش کلی و جزئی (تکلیف ناوون)",
        "You will see a large letter that is made up of smaller letters.": "حرف بزرگی ظاهر می‌شود که از حرف‌های کوچک‌تر ساخته شده است.",
        "Before each trial, an instruction will tell you to focus on either the ": "پیش از هر کوشش، نوشته‌ای می‌گوید به کدام توجه کنید: به حرف ",
        " letter or the ": " یا به حرف‌های ",
        " letters.": " آن.",
        "Identify whether the letter you are focusing on is an ": "مشخص کنید حرفی که به آن توجه می‌کنید کدام است: ",
        " or an ": " یا ",
        ".": ".",
        "LARGE": "بزرگ",
        "SMALL": "کوچک"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "بزرگ: به حرف بزرگ پاسخ دهید. کوچک: به حرف‌های کوچک پاسخ دهید."
    }),
    summary: section({
        "Global Precedence": "تقدم کلی",
        "Interference Effect": "اثر تداخل",
        "Congruent RT": "زمان واکنش (همخوان)",
        "Global RT": "زمان واکنش (کلی)",
        "Local RT": "زمان واکنش (جزئی)",
        "Local RT - Global RT": "زمان واکنش: جزئی − کلی",
        "Incongruent RT - Congruent RT": "زمان واکنش: ناهمخوان − همخوان",
        "Time difference identifying Local vs Global targets": "تفاوت زمان تشخیص هدف جزئی و هدف کلی",
        "Interference from the distractor level": "تداخل ناشی از سطحی که نباید به آن توجه کرد"
    })
} satisfies TaskRuntimeCopyEntry
