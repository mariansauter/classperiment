import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "غرض وسعره"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "رسم: دفتر ملاحظات رمادي داكن بحجم A5 في وضع عمودي، كعبه أغمق على اليسار وحافة أوراقه رمادية فاتحة على اليمين",
        "Amount in euros": "المبلغ باليورو",
        "Or choose an alternative answer:": "أو اختر إجابة بديلة:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "أدخل مبلغًا من 0 إلى 1000 يورو أو اختر الإجابة البديلة المناسبة.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "أدخل عددًا بمنزلتين عشريتين على الأكثر ودون فاصلة للآلاف.",
        "After you press “Continue”, the answer can no longer be changed.": "بعد الضغط على «متابعة» لا يمكن تغيير الإجابة.",
        "Your role": "دورك",
        "Thank you. This run ends here; no price is recorded.": "شكرًا لك. تنتهي المهمة هنا، ولا يُسجل أي سعر.",
        "The object and your role": "الغرض ودورك",
        "A question about your role": "سؤال عن دورك",
        "Your price": "تحديد السعر",
        "One last question": "سؤال أخير",
        "Continue": "متابعة",
        "Thank you. Your answers are saved.": "شكرًا لك. حُفظت إجاباتك."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "رسم: دفتر ملاحظات رمادي داكن بحجم A5 في وضع عمودي، كعبه أغمق على اليسار وحافة أوراقه رمادية فاتحة على اليمين",
        "Endowment effect: hypothetical valuations": "تأثير التملك: تقدير افتراضي للقيمة",
        "“My amount is above 1000 €”": "«المبلغ الذي أحدده أعلى من 1000 يورو»",
        "“I would not give it up for any amount of money”": "«لا أتخلى عنه مقابل أي مبلغ»",
        "“I do not want to give an amount”": "«لا أرغب في تحديد مبلغ»",
        "“I would not buy it” (a highest buying price of 0 €)": "«لن أشتريه» (أعلى سعر للشراء: 0 يورو)",
        "Your imagined role": "دورك المتخيّل",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "دور البائع: أدنى سعر مقبول لديك للتخلي عن الدفتر (WTA، الاستعداد للقبول)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "دور المشتري: أعلى سعر مقبول لديك لشراء الدفتر (WTP، الاستعداد للدفع)",
        "Was it clear to you that the situation was only imagined?": "هل كان واضحًا لك أن الموقف متخيّل فقط؟",
        "not asked": "لم يُطرح السؤال",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "The object": "الغرض",
        "You answered in the imagined selling role: ": "أجبت في دور البائع المتخيّل: ",
        "You answered in the imagined buying role: ": "أجبت في دور المشتري المتخيّل: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". لا يمكن أن يُستنتج من ذلك تأثير التملك لديك ولا مقياس لنفورك من الخسارة.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "كان دورك المتخيّل دور البائع. لم تتفق إجابتك عن سؤال الدور مع هذا الدور في المرتين، ولذلك لا تتضمن هذه المشاركة سعرًا. لا يمكن أن يُستنتج من ذلك تأثير التملك لديك ولا مقياس لنفورك من الخسارة.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "كان دورك المتخيّل دور المشتري. لم تتفق إجابتك عن سؤال الدور مع هذا الدور في المرتين، ولذلك لا تتضمن هذه المشاركة سعرًا. لا يمكن أن يُستنتج من ذلك تأثير التملك لديك ولا مقياس لنفورك من الخسارة."
    })
} satisfies TaskRuntimeCopyEntry
