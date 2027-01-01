import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "الاختيار والتقدير",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "أجب عن أربعة أسئلة قصيرة عن تفضيلاتك. في كل مرة، اختر البديل الأقرب إليك في هذه اللحظة. بعد ذلك قدّر كم شخصًا سيختار الخيار A من بين من يؤدون هذه المهمة اليوم في صفك. احسب نفسك معهم.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "لا تناقش إجاباتك مع الآخرين الآن. يمكنك تخطي أي سؤال. ",
        "The explanation and the results are shown after the shared reveal.": "يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "The explanation appears right after the last question.": "يظهر الشرح بعد السؤال الأخير مباشرة.",
        "How to respond": "طريقة الإجابة",
        "Choose A or B, then type a percentage": "اختر A أو B، ثم اكتب نسبة مئوية",
        "Total questions: 4": "مجموع الأسئلة: 4"
    }),
    runner: section({
        "Question 1 of 4": "السؤال 1 من 4",
        "A short question about your preferences": "سؤال قصير عن تفضيلاتك",
        "Option A": "الخيار A",
        "Option B": "الخيار B",
        "Then your estimate in percent": "ثم تقديرك بالنسبة المئوية",
        "Your answers so far are saved. The task continues with the next open question.": "حُفظت إجاباتك السابقة. تستمر المهمة من أول سؤال بقي دون إجابة.",
        "Continue to the estimate": "الانتقال إلى التقدير",
        "Skip question": "تخطي السؤال",
        "Your choice": "اختيارك",
        "0 % = nobody; 100 % = everybody": "0% = لا أحد؛ 100% = الجميع",
        "Please enter a whole number from 0 to 100.": "أدخل عددًا صحيحًا من 0 إلى 100.",
        "Save estimate": "حفظ التقدير",
        "Your answers are saved.": "حُفظت إجاباتك."
    }, {
        "Question ": "السؤال ",
        " of 4": " من 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "الإجماع الزائف: التشابه المفترض",
        "Your four answers": "إجاباتك الأربع",
        "Your choice": "اختيارك",
        "skipped": "تخطيت السؤال",
        "not answered": "دون إجابة",
        "Your estimate for option A": "تقديرك للخيار A",
        "No complete pair: this question is not in the comparison.": "لا يوجد زوج مكتمل: لا يدخل هذا السؤال في المقارنة.",
        "More people are needed to compare the choice groups.": "لا تكفي الأعداد بعد للمقارنة بين من اختاروا A ومن اختاروا B.",
        "Explanation": "الشرح"
    })
} satisfies TaskRuntimeCopyEntry
