import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "اختيارات متكررة بين بديلين",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "في البداية سؤال واحد عن احتمالات الربح. بعد ذلك اختر أحد العرضين أو «كلاهما جذاب بالقدر نفسه» أو «تخطي هذا القرار»، ثم اضغط على «حفظ القرار». لا يوجد وقت محدد ولا تعليق على إجاباتك، ولا يمكن الرجوع إلى قرار سابق. يمكنك أخذ استراحة قصيرة بين الأقسام الأربعة.",
        "One question, then 40 decisions in four sections of ten": "سؤال واحد، ثم 40 قرارًا في أربعة أقسام، في كل قسم عشرة قرارات",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "قارن بين عرضين متخيلين عدة مرات. قد يدفع كل عرض مبلغًا من المال مرة واحدة، وإلا فإنه يدفع 0 يورو. لا يُدفع أي مبلغ فعلي. قرر في كل مقارنة من جديد أي العرضين هو المفضّل لديك، أو اختر «كلاهما جذاب بالقدر نفسه». قد تتكرر العروض. تظهر النتائج بعد عرضها في المحاضرة."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "عرضان في كل مقارنة",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "قبل القرارات: سؤال واحد",
        "Save answer": "حفظ الإجابة",
        "Skip this question": "تخطي هذا السؤال",
        // the specification's answers and button
        "Both equally attractive": "كلاهما جذاب بالقدر نفسه",
        "Skip this decision": "تخطي هذا القرار",
        "Save decision": "حفظ القرار",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "القرار ",
        " of 40": " من 40",
        "Section ": "القسم ",
        " of 4": " من 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " من 4 انتهى. يمكنك أخذ استراحة قصيرة هنا. تابع متى شئت.",
        "Continue": "متابعة",
        "Your decisions are saved.": "حُفظت قراراتك.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "شكرًا لك. تنتهي المهمة هنا، ولن تُحلل أي قرارات."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "عدم التعدي: اختيارات متكررة بين بديلين (استنادًا إلى Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "The question about chances was not solved in this run, so it ended without decisions.": "لم تُسجل إجابة صحيحة عن سؤال احتمالات الربح، ولذلك انتهت المهمة دون قرارات.",
        "Decisions": "القرارات",
        "of 40 · equally attractive: ": "من 40 · جذابان بالقدر نفسه: ",
        " · skipped: ": " · تُخطيت: ",
        " · equally attractive: ": " · جذابان بالقدر نفسه: ",
        "Pair directions": "اتجاهات الأزواج",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "من 10 أزواج، مع 3 إجابات من 4 على الأقل للعرض نفسه",
        "Checked triads": "المجموعات الثلاثية المفحوصة",
        "of 10, all three directions determined": "من 10، واتجاهاتها الثلاثة كلها محددة",
        "Observed cycles": "الدورات المرصودة",
        "in ": "المجموعات الثلاثية: ",
        " checked triads": " مفحوصة",
        " checked triad": " مفحوصة",
        // no checked triad: no statement about cycles
        "no triad checked": "لم تُفحص أي مجموعة ثلاثية",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "تعذّر فحص أي مجموعة ثلاثية هذه المرة: لا توجد مجموعة حُددت اتجاهات أزواجها الثلاثة كلها. لذلك لا يمكن استنتاج شيء عن الدورات من هذه الإجابات.",
        "Directed cycles in your answers:": "الدورات الموجهة في إجاباتك:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " مفضّل على ",
        "No directed cycle in the checked triads of this run.": "لا توجد دورة موجهة في المجموعات الثلاثية المفحوصة هذه المرة.",
        "Your answers per pair": "إجاباتك عن كل زوج",
        "Pair": "الزوج",
        "Your four answers": "إجاباتك الأربع",
        "Direction": "الاتجاه",
        "undetermined": "غير محدد",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "اتجاه الزوج",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "يكون للزوج اتجاه إذا اخترت العرض نفسه في ثلاث من إجاباتك الأربع على الأقل. وإلا بقي الاتجاه غير محدد. ولا تثبت أربع إجابات وجود تفضيل ثابت.",
        "Triad": "المجموعة الثلاثية",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "ثلاثة من العروض الخمسة مع أزواجها الثلاثة. لا تُفحص المجموعة إلا إذا كان لأزواجها الثلاثة كلها اتجاه.",
        "Directed cycle": "الدورة الموجهة",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "تشكّل الاتجاهات الثلاثة للمجموعة حلقة مغلقة: العرض A مفضّل على B، والعرض B مفضّل على C، والعرض C مفضّل على A. وقد ينشأ مثل هذا النمط أيضًا عن التذبذب العشوائي أو عن تساوي العروض في نظر الشخص.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "تصف هذه الأنماط هذه المشاركة وحدها، وليست درجة ولا تشخيصًا.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "قد تنتج عن القرارات المتكررة دورات موجهة. وقد تنشأ هذه الأنماط أيضًا عن التذبذب العشوائي، أو عن تساوي العروض في نظر الشخص، أو عن تغيّر طريقة الموازنة بين المزايا. تصف هذه المهمة القصيرة أنماط الاختيار فقط، ولا تثبت عدم تعدٍّ ثابتًا لدى أي شخص."
    })
} satisfies TaskRuntimeCopyEntry
