import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "مطابقة الحروف لبوزنر",
        "Two letters appear side by side.": "يظهر حرفان متجاوران.",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "هل للحرفين الاسم نفسه؟ لا فرق بين الحرف الكبير والحرف الصغير: للحرفين A / a الاسم نفسه.",
        "Examples": "أمثلة",
        "Answer as quickly as you can while making as few errors as possible.": "أجب بأسرع ما يمكنك وبأقل عدد ممكن من الأخطاء."
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "متطابق",
        "Different": "مختلف",
        "Same name": "الاسم نفسه",
        "Same name → Same, whether upper or lower case.": "الاسم نفسه: متطابق، سواء كان الحرف كبيرًا أم صغيرًا."
    }),
    summary: section({
        "Name Cost": "تكلفة الاسم",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa − AA",
        "Physical Identity (AA)": "تطابق الشكل (AA)",
        "Name Identity (Aa)": "تطابق الاسم (Aa)",
        "Different Names (AB)": "اسمان مختلفان (AB)",
        "Accuracy:": "الدقة:",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "كانت الإجابة عن معظم الأزواج من نوع Aa هي «مختلف». السؤال هنا عن الاسم: للحرفين A / a الاسم نفسه."
    })
} satisfies TaskRuntimeCopyEntry
