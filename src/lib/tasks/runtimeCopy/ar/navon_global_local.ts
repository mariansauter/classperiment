import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "معالجة الكل والجزء (مهمة نافون)",
        "You will see a large letter that is made up of smaller letters.": "يظهر حرف كبير مكوّن من حروف صغيرة.",
        "Before each trial, an instruction will tell you to focus on either the ": "قبل كل محاولة تظهر كلمة تحدد المطلوب: ",
        " letter or the ": " (الحرف الكبير) أو ",
        " letters.": " (الحروف الصغيرة).",
        "Identify whether the letter you are focusing on is an ": "حدد هل الحرف المطلوب هو ",
        " or an ": " أم ",
        ".": ".",
        "LARGE": "كبير",
        "SMALL": "صغير"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "كبير: حدد الحرف الكبير. صغير: حدد الحروف الصغيرة."
    }),
    summary: section({
        "Global Precedence": "أسبقية الكل",
        "Interference Effect": "تأثير التداخل",
        "Congruent RT": "زمن الرجع (متوافق)",
        "Global RT": "زمن الرجع (الكل)",
        "Local RT": "زمن الرجع (الجزء)",
        "Local RT - Global RT": "زمن الرجع: الجزء − الكل",
        "Incongruent RT - Congruent RT": "غير متوافق − متوافق",
        "Time difference identifying Local vs Global targets": "فرق الزمن بين تحديد الحروف الصغيرة وتحديد الحرف الكبير",
        "Interference from the distractor level": "التداخل الناتج عن المستوى المشتت"
    })
} satisfies TaskRuntimeCopyEntry
