import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "كلمات ملونة",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "اضغط على مفتاح لون الخط أو على زره المعروض على الشاشة، بأقصى سرعة ودقة ممكنة. معنى الكلمة لا يهم في إجابتك.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "أربعة أزرار ثابتة من اليسار إلى اليمين: أزرق (F)، أخضر (G)، برتقالي (H)، بنفسجي (J). تبقى في أماكنها طوال المهمة.",
        "Blue": "أزرق",
        "Green": "أخضر",
        "Orange": "برتقالي",
        "Violet": "بنفسجي",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "في البداية 12 محاولة تدريبية بالرمز ####، ثم أربع كتل من الكلمات، مع استراحة تلقائية قصيرة بعد كل من الكتل الثلاث الأولى.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "مجموع المحاولات: 12 محاولة تدريبية، ثم 96 محاولة في 4 كتل"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "أزرق",
        "Green": "أخضر",
        "Orange": "برتقالي",
        "Violet": "بنفسجي",
        "Font colour": "لون الخط",
        // the progress lines
        "Block ": "الكتلة ",
        " of 4": " من 4",
        "Practice": "تدريب",
        "Trial ": "المحاولة ",
        " of 12": " من 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "تتضمن هذه المهمة أيضًا كلمات غير سارّة، عن الخطر والفقدان مثلًا. يمكنك إنهاء مشاركتك في أي وقت.",
        "First 12 practice trials with ####, then four blocks with words.": "في البداية 12 محاولة تدريبية بالرمز ####، ثم أربع كتل من الكلمات.",
        "Can you tell the four font colours apart here?": "هل يمكنك التمييز بين ألوان الخط الأربعة هنا؟",
        "Yes, start practice": "نعم، بدء التدريب",
        "Skip today": "تخطي المهمة اليوم",
        // the specification's practice feedback
        "Correct": "صحيح",
        "Other colour": "لون آخر",
        "Please answer faster": "أجب بسرعة أكبر",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " من 4 انتهت",
        "The next block starts in": "تبدأ الكتلة التالية بعد",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "انقطعت المهمة لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. تابع متى شئت.",
        "Continue": "متابعة",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "انتهى التدريب. تظهر الآن كلمات. حدد لون الخط فقط كما في التدريب. لا توجد تغذية راجعة في الجزء الأساسي.",
        "Start main part": "بدء الجزء الأساسي",
        "Please check the colour keys again. You can repeat the practice once.": "راجع مفاتيح الألوان مرة أخرى. يمكنك إعادة التدريب مرة واحدة.",
        "Repeat practice": "إعادة التدريب",
        "Please check the colour keys again before you start.": "راجع مفاتيح الألوان مرة أخرى قبل البدء.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك.",
        // "End task" and its question
        "End task": "إنهاء المهمة",
        "The run will remain incomplete and is not part of the comparison. End the task?": "ستبقى المهمة غير مكتملة ولن تدخل إجاباتك في المقارنة. إنهاء المهمة؟",
        "The question about ending follows after this trial.": "سيظهر سؤال الإنهاء بعد هذه المحاولة."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "مهمة ستروب الانفعالية: تحديد الألوان",
        "You skipped the task today. You can still take part in the discussion.": "تخطيت المهمة اليوم. يمكنك مع ذلك المشاركة في النقاش.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "أنهيت المهمة مبكرًا. لم تكتمل المهمة، ولذلك لا تدخل إجاباتك في المقارنة.",
        "Your observed difference is": "يبلغ الفرق الملاحظ لديك",
        ": negative minus neutral words.": ": الكلمات السلبية − الكلمات المحايدة.",
        "A single run varies a lot; it is not a test result.": "تتذبذب نتيجة الجولة الواحدة كثيرًا، وهي ليست نتيجة اختبار.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "عدد الإجابات الصحيحة ذات الزمن القابل للاستخدام لا يكفي لهذه المقارنة.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Difference": "الفرق",
        "negative minus neutral words": "الكلمات السلبية − المحايدة",
        "Negative words": "كلمات سلبية",
        "Neutral words": "كلمات محايدة",
        "Errors:": "الأخطاء:",
        "Your four blocks in the order shown": "الكتل الأربع بترتيب عرضها لك",
        "Block": "الكتلة",
        "Words": "الكلمات",
        "Median": "الوسيط",
        "Correct of 24": "الصحيحة من 24",
        "Usable times": "أزمنة قابلة للاستخدام",
        "Not shown": "لم تُعرض",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "الأزمنة القابلة للاستخدام هي أزمنة الإجابات الصحيحة من 200 إلى 1,800 ms في محاولات لم تنقطع. تُحتسب الكتلة إذا كان فيها 18 إجابة صحيحة على الأقل من 24، وما لا يقل عن 12 زمنًا قابلًا للاستخدام. ولا تُحسب قيمك إلا إذا احتُسبت الكتل الأربع كلها.",
        "Errors: another colour or no answer in time.": "الأخطاء: لون آخر أو لا إجابة في الوقت المحدد."
    })
} satisfies TaskRuntimeCopyEntry
