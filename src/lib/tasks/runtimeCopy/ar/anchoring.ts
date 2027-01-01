import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "أربعة أسئلة تقدير",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "أجب عن أربعة أسئلة معلومات عامة. في كل سؤال، قارن أولًا العدد المعطى بالقيمة الصحيحة في رأيك. ثم أدخل تقديرك. قرّب إلى أقرب عدد صحيح.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "قدّر دون البحث عن الإجابة، ودون آلة حاسبة، ودون التحدث مع الآخرين. لا يوجد حد زمني. يمكنك تخطي أي سؤال. سيأتي شرح الأعداد المعطاة وهدف المهمة في المحاضرة.",
        "How to respond": "طريقة الإجابة",
        "Compare, then type your estimate": "قارن، ثم اكتب تقديرك",
        "Total questions: 4": "مجموع الأسئلة: 4"
    }),
    runner: section({
        "Question 1 of 4": "السؤال 1 من 4",
        "Smaller or larger than a given number?": "أصغر أم أكبر من عدد معطى؟",
        "Then your own estimate as a whole number": "ثم تقديرك بعدد صحيح",
        "Continue to the estimate": "الانتقال إلى التقدير",
        "Skip the comparison": "تخطي المقارنة",
        "Confirm estimate": "تأكيد التقدير",
        "Skip this estimate": "تخطي هذا التقدير",
        "Your answers are saved.": "حُفظت إجاباتك.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "أعداد صحيحة فقط. يمكنك تخطي التقدير.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "أدخل عددًا صحيحًا من 1 إلى 999999999 دون فواصل بين الآلاف، أو اضغط على «تخطي هذا التقدير»."
    }, {
        "Question ": "السؤال ",
        " of 4 · Comparison": " من 4 · المقارنة",
        " of 4 · Estimate": " من 4 · التقدير"
    }),
    summary: section({
        "Anchoring": "الإرساء",
        "Your four estimates": "تقديراتك الأربعة",
        "Your estimate": "تقديرك",
        "skipped / not answered": "تُخطي السؤال / دون إجابة",
        "Number you compared with": "العدد المعطى للمقارنة",
        "Reference value": "القيمة المرجعية",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "القيم المرجعية للاطلاع فقط. دقة التقدير وتأثير الإرساء مسألتان مختلفتان."
    })
} satisfies TaskRuntimeCopyEntry
