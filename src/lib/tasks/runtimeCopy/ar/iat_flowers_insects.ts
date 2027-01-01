import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "فرز الكلمات",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "افرز الكلمات إلى جهتين. تبيّن أسماء الفئات في الأعلى الجهة المناسبة لكل كلمة. أجب بأقصى سرعة ودقة ممكنة. إذا ظهرت علامة ×، فصحح إجابتك حتى تستمر المهمة. راجع التعليمات عندما تتغير الفئات. تتكون المهمة من سبعة أقسام. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "للجهة اليسرى اضغط على المفتاح F، للجهة اليمنى اضغط على المفتاح J، أو استخدم الزرين الجانبيين على شاشة اللمس.",
        "Total trials: 190 in 7 sections": "مجموع المحاولات: 190 في 7 أقسام"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "في هذه المهمة تنتمي كل كلمة إلى فئة واحدة فقط من هذه الفئات. افرز الكلمات دائمًا وفق هذا التصنيف.",
        "Start the first section": "بدء القسم الأول",
        "Back to the section": "الرجوع إلى القسم",
        "End run": "إنهاء المهمة",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "إنهاء المهمة الآن؟ ستُحفظ إجاباتك السابقة، لكن قيمة D لا تُحسب إلا بعد إكمال الأقسام السبعة.",
        "Continue the task": "متابعة المهمة",
        "Yes, end the run": "نعم، إنهاء المهمة",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "تبدّلت الآن جهتا الفئتين Blumen / Insekten. أما الفئتان Angenehm / Unangenehm فبقيت كل منهما في جهتها.",
        "The sides for زهور and حشرات are now swapped. سارّ and غير سارّ keep their sides.": "تبدّلت الآن جهتا الفئتين زهور / حشرات. أما الفئتان سارّ / غير سارّ فبقيت كل منهما في جهتها.",
        "When you are ready, start section 1 of 7.": "القسم 1 من 7. ابدأ متى شئت.",
        "When you are ready, start section 2 of 7.": "القسم 2 من 7. ابدأ متى شئت.",
        "When you are ready, start section 3 of 7.": "القسم 3 من 7. ابدأ متى شئت.",
        "When you are ready, start section 4 of 7.": "القسم 4 من 7. ابدأ متى شئت.",
        "When you are ready, start section 5 of 7.": "القسم 5 من 7. ابدأ متى شئت.",
        "When you are ready, start section 6 of 7.": "القسم 6 من 7. ابدأ متى شئت.",
        "When you are ready, start section 7 of 7.": "القسم 7 من 7. ابدأ متى شئت.",
        "Start section 1": "بدء القسم 1",
        "Start section 2": "بدء القسم 2",
        "Start section 3": "بدء القسم 3",
        "Start section 4": "بدء القسم 4",
        "Start section 5": "بدء القسم 5",
        "Start section 6": "بدء القسم 6",
        "Start section 7": "بدء القسم 7",
        "Show the category overview": "عرض قائمة الفئات",
        "Section ": "القسم ",
        " of 7": " من 7",
        " of ": " من ",
        "Please sort the word to one of the two sides.": "افرز الكلمة إلى إحدى الجهتين.",
        "Wrong side": "الجهة الخطأ",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الهاتف أصبح في الوضع العمودي. لا تُحتسب هذه الكلمة. تابع متى شئت.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الهاتف أصبح في الوضع العمودي. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة. لا تُحتسب هذه الكلمة. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة. تابع متى شئت.",
        "Continue": "متابعة",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "IAT: flowers and insects": "اختبار الارتباط الضمني (IAT): الزهور والحشرات",
        "Your observed D score is ": "قيمة D المرصودة لديك: ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". في هذه المهمة، تعني القيم الموجبة أن الإجابات أسرع مع زهور + سارّ، وتعني القيم السالبة أن الإجابات أسرع مع حشرات + سارّ. قد تختلف النتيجة من مرة إلى أخرى.",
        "No D score could be computed for your run:": "تعذّر حساب قيمة D لهذه المشاركة:",
        "The run was ended early.": "أُنهيت المهمة مبكرًا.",
        "Too few usable answers after an interruption.": "الإجابات القابلة للاستخدام قليلة جدًا بعد انقطاع المهمة.",
        "Too few usable answers because some answers took longer than 10 seconds.": "الإجابات القابلة للاستخدام قليلة جدًا، لأن بعض الإجابات استغرق أكثر من 10 ثوانٍ.",
        "Too many answers were faster than 300 ms.": "عدد كبير جدًا من الإجابات كان أسرع من 300 ms.",
        "Too few usable answers in at least one combined section.": "الإجابات القابلة للاستخدام قليلة جدًا في قسم واحد على الأقل من الأقسام المركبة.",
        "The answer times showed no measurable spread.": "لم تُظهر أزمنة الإجابة تشتتًا قابلًا للقياس.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "D score": "قيمة D",
        "positive: faster for flowers + pleasant": "القيمة الموجبة: أسرع مع زهور + سارّ",
        "Time A: flowers + pleasant": "الزمن A: زهور + سارّ",
        "Time B: insects + pleasant": "الزمن B: حشرات + سارّ",
        "mean, incl. error correction": "المتوسط، ويشمل تصحيح الأخطاء",
        "First answer wrong, A": "خطأ في الإجابة الأولى، A",
        "First answer wrong, B": "خطأ في الإجابة الأولى، B",
        "of the valid trials": "من المحاولات الصالحة",
        "Usable answers": "الإجابات القابلة للاستخدام",
        "of 120 in sections 3, 4, 6 and 7": "من 120 في الأقسام 3، 4، 6، 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "البداية لديك: حشرات + سارّ معًا في القسم 3 والقسم 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "البداية لديك: زهور + سارّ معًا في القسم 3 والقسم 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "يُقاس الزمن من ظهور الكلمة إلى الإجابة الصحيحة، ويشمل التصحيح بعد علامة ×. لا تُستخدم الإجابات التي استغرقت أكثر من 10 ثوانٍ، ولا المحاولات المستبعدة لسبب تقني."
    })
} satisfies TaskRuntimeCopyEntry
