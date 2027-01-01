import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "التعرف على الكلمات",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "تظهر قائمتان قصيرتان من الكلمات. حاول أن تحفظ الكلمات. بعد ذلك حدد لكل كلمة معروضة هل ظهرت في إحدى القائمتين. المقصود هو الكلمة نفسها تمامًا. إذا لم تكن الإجابة واضحة لك، فاختر الأرجح. لا تكتب أي ملاحظات.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "أجب بالزرين «ظهرت» و«لم تظهر» أو بالمفتاحين F / J. قبل التدريب يظهر أي الجهتين تعني «ظهرت».",
        "You have up to 6 seconds for each answer.": "لديك 6 ثوانٍ على الأكثر لكل إجابة.",
        "You have up to 10 seconds for each answer.": "لديك 10 ثوانٍ على الأكثر لكل إجابة.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض القائمتين: إذا اختفت الصفحة أو ظهرت نافذة أخرى أمامها، انتهت المهمة. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "كلمات تدريبية: 2، قوائم: 2، كلمات كل قائمة: 12، أسئلة: 28"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "ظهرت: الزر الأيسر. لم تظهر: الزر الأيمن.",
        "Not seen: left button. Seen: right button.": "لم تظهر: الزر الأيسر. ظهرت: الزر الأيمن.",
        "Seen: left button or F. Not seen: right button or J.": "ظهرت: الزر الأيسر أو المفتاح F. لم تظهر: الزر الأيمن أو المفتاح J.",
        "Not seen: left button or F. Seen: right button or J.": "لم تظهر: الزر الأيسر أو المفتاح F. ظهرت: الزر الأيمن أو المفتاح J.",
        "First a short practice: two words, then two practice decisions.": "تبدأ المهمة بتدريب قصير: كلمتان، ثم سؤالان تدريبيان.",
        // the specification's buttons
        "Start practice": "بدء التدريب",
        "Start main task": "بدء المهمة الفعلية",
        "Seen": "ظهرت",
        "Not seen": "لم تظهر",
        // the specification's screens
        "Next list": "القائمة التالية",
        "Decide now for each word whether it appeared in the two lists.": "حدد الآن لكل كلمة هل ظهرت في إحدى القائمتين.",
        "Question ": "السؤال ",
        " of 28": " من 28",
        "No answer recorded": "لم تُسجل إجابة",
        "Practice decision ": "السؤال التدريبي ",
        " of 2": " من 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "سُجلت إجابتا التدريب.",
        "One practice decision was not answered.": "بقي أحد سؤالي التدريب دون إجابة.",
        "Neither practice decision was answered.": "بقي سؤالا التدريب دون إجابة.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "تأتي الآن قائمتا الكلمات. أبقِ هذه الصفحة ظاهرة على الشاشة أثناء العرض، وإلا انتهت المهمة.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "كانت الصفحة في الخلفية أو ظهرت نافذة أخرى أمامها. لا يُحتسب هذا السؤال ولن يُعرض مرة أخرى. تابع متى شئت.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. ستُعرض كلمتا التدريب مرة أخرى. تابع متى شئت.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. سيُعرض هذا السؤال التدريبي مرة أخرى. تابع متى شئت.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. تابع متى شئت.",
        // the specification's neutral continue page
        "Continue": "متابعة",
        "Run interrupted": "انقطعت المهمة",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "اختفت الصفحة أو ظهرت نافذة أخرى أمامها أثناء عرض القائمتين. تُحفظ هذه المشاركة على أنها منقطعة، ولا تدخل في نتائج الصف. لن تُعرض القائمتان مرة أخرى.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: القوائم الدلالية والتعرف الخاطئ",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "انقطعت المهمة: اختفت الصفحة أو ظهرت نافذة أخرى أمامها أثناء عرض القائمتين. لا تُحلل هذه المشاركة ولا تدخل في نتائج الصف.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Your difference for the theme words (theme studied minus not studied): ": "الفرق لديك في كلمات الموضوع (موضوع حُفظت قائمته ناقص موضوع لم تُحفظ قائمته): ",
        " points.": " نقطة مئوية.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "في كل جهة من المقارنة كلمتا موضوع فقط، ولذلك تتغير هذه القيمة بخطوات من 50 نقطة مئوية، وهي غير مؤكدة إلى حد كبير.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "المقارنة بين كلمات الموضوع غير مكتملة. تُعرض الإجابات المتوفرة كل إجابة على حدة.",
        "You did not judge either of the two theme words of the studied lists as seen.": "لم تكن إجابتك «ظهرت» عن أي من كلمتي الموضوع الخاصتين بالقائمتين المحفوظتين.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "كلمات محفوظة تعرفت عليها",
        "New control words judged as seen": "كلمات ضابطة جديدة: الإجابة «ظهرت»",
        "Never-shown theme words judged as seen": "كلمات الموضوع التي لم تُعرض قط: الإجابة «ظهرت»",
        "Theme studied before": "موضوع حُفظت قائمته",
        "Theme not studied before": "موضوع لم تُحفظ قائمته",
        " of ": " من ",
        "no valid answer": "لا توجد إجابة صالحة",
        "No answer in time:": "لا إجابة في الوقت المحدد:",
        " of 28": " من 28",
        "Not counted after an interruption:": "لم تُحتسب بسبب انقطاع:",
        // the specification's resolution
        "Show the lists and test words": "عرض القائمتين وكلمات الأسئلة",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "عرض القائمتين وكلمات الموضوع",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "كلمات الموضوع الأربع (المميزة) لم تُعرض في أي قائمة: اثنتان منها تخصان القائمتين أعلاه، واثنتان تخصان قائمتين لم تُعرضا عليك.",
        "List ": "القائمة ",
        " · theme word ": " · كلمة الموضوع: ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "كلمات الموضوع الأربع (المميزة) لم تُعرض في أي قائمة. ظهرت كل منها مرة واحدة في الأسئلة: اثنتان بعد عرض قائمتيهما، واثنتان دون عرض قائمتيهما.",
        "Word": "الكلمة",
        "From": "المصدر",
        "Your answer": "إجابتك",
        "Theme word, never shown; list studied": "كلمة موضوع، لم تُعرض قط؛ حُفظت قائمتها",
        "Theme word, never shown; list not studied": "كلمة موضوع، لم تُعرض قط؛ لم تُحفظ قائمتها",
        "New (in neither list)": "جديدة (ليست في أي من القائمتين)",
        "Seen": "ظهرت",
        "Not seen": "لم تظهر",
        "No answer in time": "لا إجابة في الوقت المحدد",
        "Not counted (interruption)": "لم تُحتسب (انقطاع)"
    })
} satisfies TaskRuntimeCopyEntry
