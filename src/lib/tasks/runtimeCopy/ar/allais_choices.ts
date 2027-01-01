import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "خياران",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "قارن بين عرضين متخيلين، مرتين. تخيّل أن قرعة واحدة ستُجرى لك على عرض واحد فقط من هذه العروض. لا توجد رسوم مشاركة ولا خسائر، ولا يُدفع أي مبلغ فعلي في هذه المهمة. في كل مرة، اختر العرض المفضّل لديك. يمكنك أيضًا الإجابة بأن كليهما جذاب بالقدر نفسه. يظهر الشرح ونتائج الصف بعد عرضها في المحاضرة.",
        "How to respond": "طريقة الإجابة",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "في البداية سؤال قصير عن احتمالات الربح، ثم قراران. اختر أحد العرضين أو إحدى الإجابتين الأخريين، ثم احفظ.",
        "Total decisions: 2": "مجموع القرارات: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "العرض",
        "One question, then two decisions": "سؤال واحد، ثم قراران",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "قبل القرارين: سؤال واحد",
        "Confirm answer": "تأكيد الإجابة",
        "Skip the question": "تخطي السؤال",
        "Thank you. This run ends here; no decisions will be evaluated.": "شكرًا لك. تنتهي المهمة هنا، ولن تُحلل أي قرارات.",
        "Decision 1 of 2": "القرار 1 من 2",
        "Decision 2 of 2": "القرار 2 من 2",
        "Offer A": "العرض A",
        "Offer B": "العرض B",
        "Offer C": "العرض C",
        "Offer D": "العرض D",
        "Skip this decision": "تخطي هذا القرار",
        "Save decision": "حفظ القرار",
        "Your decisions are saved.": "حُفظت قراراتك.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "جميع الأرقام تخص سحبًا واحدًا."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "العرض A",
        "Offer B": "العرض B",
        "Offer C": "العرض C",
        "Offer D": "العرض D",
        "Allais paradox: two lottery choices": "مفارقة أليه: خياران من اليانصيب",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "انتهت المهمة بعد السؤال الذي يسبق القرارين، ولم يُسجل أي قرار. يأتي شرح القرارين فيما يلي.",
        "Your two choices": "اختياراك",
        "Decision between A and B": "القرار بين العرضين A / B",
        "Decision between C and D": "القرار بين العرضين C / D",
        "Both equally attractive": "كلاهما جذاب بالقدر نفسه",
        "You skipped this decision": "تخطيت هذا القرار",
        "Your combination": "تركيبة اختياريك",
        "A and C": "العرض A والعرض C",
        "A and D": "العرض A والعرض D",
        "A and both equally attractive (C or D)": "العرض A، ثم كلاهما جذاب بالقدر نفسه (C أو D)",
        "A and skipped (C or D)": "العرض A، ثم تخطي القرار (C أو D)",
        "B and C": "العرض B والعرض C",
        "B and D": "العرض B والعرض D",
        "B and both equally attractive (C or D)": "العرض B، ثم كلاهما جذاب بالقدر نفسه (C أو D)",
        "B and skipped (C or D)": "العرض B، ثم تخطي القرار (C أو D)",
        "both equally attractive (A or B) and C": "كلاهما جذاب بالقدر نفسه (A أو B)، ثم العرض C",
        "both equally attractive (A or B) and D": "كلاهما جذاب بالقدر نفسه (A أو B)، ثم العرض D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "كلاهما جذاب بالقدر نفسه في القرارين (A أو B)، (C أو D)",
        "both equally attractive (A or B) and skipped (C or D)": "كلاهما جذاب بالقدر نفسه (A أو B)، ثم تخطي القرار (C أو D)",
        "skipped (A or B) and C": "تخطي القرار (A أو B)، ثم العرض C",
        "skipped (A or B) and D": "تخطي القرار (A أو B)، ثم العرض D",
        "skipped (A or B) and both equally attractive (C or D)": "تخطي القرار (A أو B)، ثم كلاهما جذاب بالقدر نفسه (C أو D)",
        "skipped (A or B) and skipped (C or D)": "تخطي القرارين (A أو B)، (C أو D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "لا توجد هنا إجابة صحيحة أو خاطئة، ولا تدل إجابتان على مدى عقلانية الشخص عمومًا.",
        "Resolution: the same 100 cases": "الشرح: الحالات نفسها وعددها 100",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "لكل عرض 100 حالة متساوية في الاحتمال. تخيّل أنها مرقمة من 1 إلى 100. يبيّن كل عمود ما يدفعه العرض في هذه الحالات.",
        "Choice between A and B": "الاختيار بين العرضين A / B",
        "Choice between C and D": "الاختيار بين العرضين C / D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "الحالات من 1 إلى 89: يدفع كل من العرضين A / B مبلغ 1,000,000 يورو، ويدفع كل من العرضين C / D مبلغ 0 يورو.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "الحالات من 90 إلى 99: يدفع كل من العرضين A / C مبلغ 1,000,000 يورو، ويدفع كل من العرضين B / D مبلغ 5,000,000 يورو.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "الحالة 100: يدفع كل من العرضين A / C مبلغ 1,000,000 يورو، ويدفع كل من العرضين B / D مبلغ 0 يورو.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "يتضح بذلك التغيير المشترك: ينشأ الاختيار بين العرضين C / D من الاختيار بين العرضين A / B عندما يتغير المبلغ في الحالات نفسها، من 1 إلى 89، من 1,000,000 يورو إلى 0 يورو في كلا العرضين. وفي الحالات من 90 إلى 100 يتطابق العرضان A / C، ويتطابق العرضان B / D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "عند التفضيل الصارم، ينقلب ترتيب العرضين في النمط الكلاسيكي (A / D)، وكذلك في التحول العكسي (B / C)، مع أن التغيير هو نفسه في كلا العرضين. وهذا ما تستبعده مسلّمة الاستقلال في نظرية المنفعة المتوقعة.",
        "Show the expected money values": "إظهار القيم المالية المتوقعة",
        "Hide the expected money values": "إخفاء القيم المالية المتوقعة",
        "Expected money values": "القيم المالية المتوقعة",
        "The expected money value weights every amount by its chance and adds the results.": "تُحسب القيمة المالية المتوقعة بضرب كل مبلغ في احتماله ثم جمع النواتج.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "مثال، العرض B: 0.89 × 1,000,000 يورو + 0.10 × 5,000,000 يورو + 0.01 × 0 يورو = 1,390,000 يورو.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "ارتفاع القيمة المالية المتوقعة لا يجعل العرض هو الاختيار الصحيح الذي يلزم الجميع. فنظرية المنفعة المتوقعة تضرب منفعة كل مبلغ في احتماله، لا المبلغ نفسه. ومع دالة منفعة منحنية قد يتفق معها تفضيل المبلغ المضمون 1,000,000 يورو.",
        "Cases 1–89": "الحالات 1–89",
        "Cases 90–99": "الحالات 90–99",
        "Case 100": "الحالة 100"
    })
} satisfies TaskRuntimeCopyEntry
