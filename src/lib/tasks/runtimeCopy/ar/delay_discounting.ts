import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "الخصم الزمني",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "تخيّل أن أمامك خيارين: 500 يورو الآن أو 1,000 يورو بعد فترة انتظار. في هذه التجربة الذهنية المبلغان مضمونان، ولا توجد أي رسوم. لن يُدفع أي مبلغ في الواقع.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "اختر الخيار الأفضل في رأيك، خمس مرات متتالية. تتغير مدة الانتظار حسب إجاباتك. لا توجد إجابات صحيحة أو خاطئة.",
        "How to respond": "طريقة الإجابة",
        "Choose a card, then confirm": "اختر بطاقة، ثم أكّد اختيارك",
        "Total decisions: 5": "مجموع القرارات: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "سؤال قبل البدء: هل ستُدفع المبالغ فعلًا؟",
        "Yes": "نعم",
        "No": "لا",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "لا. المبالغ افتراضية ولن يُدفع أي منها. اختر كما لو كان الدفع حقيقيًا.",
        "What would you prefer?": "ما الخيار الأفضل في رأيك؟",
        "€500 now": "500 يورو الآن",
        "€1,000 in": "1,000 يورو بعد",
        "Confirm choice": "تأكيد الاختيار",
        "Your five decisions are complete.": "اكتملت قراراتك الخمسة.",
        "€500 now or €1,000 later?": "500 يورو الآن أم 1,000 يورو لاحقًا؟",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "ساعة", "hours": "ساعات",
        "day": "يوم", "days": "أيام",
        "week": "أسبوع", "weeks": "أسابيع",
        "month": "شهر", "months": "أشهر",
        "year": "سنة", "years": "سنوات"
    }, {
        "Decision ": "القرار ",
        " of 5": " من 5"
    }),
    summary: section({
        "Equivalence delay": "مدة التأخير المكافئة",
        "€1,000 later is worth about as much as €500 now": "مبلغ 1,000 يورو لاحقًا يعادل تقريبًا 500 يورو الآن",
        "Lower limit of the scale": "الحد الأدنى للمقياس",
        "Upper limit of the scale": "الحد الأعلى للمقياس",
        "Later chosen": "اختيار المبلغ اللاحق",
        "of 5": "من 5",
        "decisions for €1,000 later": "قرارات لصالح 1,000 يورو لاحقًا",
        "Discount Rate": "معدل الخصم",
        "/day": "/يوم",
        "k per day, hyperbolic model V = A / (1 + kD)": "المعدل k في اليوم، نموذج القطع الزائد V = A / (1 + kD)",
        "hour": "ساعة", "hours": "ساعات",
        "day": "يوم", "days": "أيام",
        "week": "أسبوع", "weeks": "أسابيع",
        "month": "شهر", "months": "أشهر",
        "year": "سنة", "years": "سنوات"
    })
} satisfies TaskRuntimeCopyEntry
