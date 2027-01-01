import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "تذكر قائمة كلمات",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "ستظهر بعد قليل كلمات، واحدة بعد أخرى. حاول حفظها. بعد مهمة فاصلة قصيرة، اكتب كل الكلمات التي ما زلت تذكرها، بأي ترتيب.",
        "Please do not take notes.": "لا تدوّن أي ملاحظات.",
        "First you practise with two words and 10 seconds of typing.": "أولًا تدريب بكلمتين، ثم 10 ثوانٍ للكتابة.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الكلمات والأرقام. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "كلمات التدريب: 2. ثم 36 كلمة وعشرة أرقام و90 ثانية للكتابة"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "كلمة تذكرتها",
        "Add": "إضافة",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "تشير بعض الكلمات إلى الخطر أو إلى مشاعر غير سارّة. يمكنك تخطي هذه المهمة أو إنهاؤها في أي وقت.",
        "First a short practice: two words, then 10 seconds to type them.": "أولًا تدريب قصير: كلمتان، ثم 10 ثوانٍ لكتابتهما.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the digits
        "Even or odd?": "زوجي أم فردي؟",
        "even": "زوجي",
        "odd": "فردي",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "الوقت المتبقي: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "أدخل كلمة واحدة في كل مرة، ثم أكّدها بالمفتاح Enter أو بالزر «إضافة». يمكنك إزالة الكلمات أو تصحيحها حتى انتهاء الوقت.",
        "Remove": "إزالة",
        "Your entries": "الكلمات المدخلة",
        "Your entries have been recorded.": "حُفظت الكلمات التي أدخلتها.",
        "Added: ": "أُضيفت: ",
        "Please enter one word per entry.": "أدخل كلمة واحدة في كل مرة.",
        "At most 40 characters per entry.": "الحد الأقصى 40 حرفًا في كل مرة.",
        "This word is already in your list.": "هذه الكلمة موجودة في قائمتك.",
        "Input limit reached: 40 entries.": "اكتمل الحد الأقصى: 40 كلمة.",
        "Finish recall": "إنهاء الكتابة",
        "Finish the recall now? You cannot enter more words afterwards.": "إنهاء الكتابة الآن؟ لا يمكنك بعد ذلك إدخال كلمات أخرى.",
        "Keep typing": "متابعة الكتابة",
        "Finish": "إنهاء",
        "Your recall took": "استغرقت كتابة الكلمات",
        " seconds": " ثانية",
        " second": " ثانية",
        "Time is up.": "انتهى الوقت.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "توقف التدريب مؤقتًا. ستُعرض كلمتا التدريب مرة أخرى. تابع متى شئت.",
        "Continue": "متابعة",
        "The practice is over. The word list follows now.": "انتهى التدريب. تبدأ الآن قائمة الكلمات.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "بعدها تظهر عشرة أرقام، كل منها لمدة 3 ثوانٍ. حدد لكل رقم هل هو زوجي أم فردي. ثم لديك 90 ثانية لكتابة الكلمات.",
        "Even: left button or F. Odd: right button or J.": "زوجي: الزر الأيسر أو المفتاح F. فردي: الزر الأيمن أو المفتاح J.",
        "Even: left button. Odd: right button.": "زوجي: الزر الأيسر. فردي: الزر الأيمن.",
        "Keep this page in front while the words and the digits are shown.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الكلمات والأرقام.",
        "Start the word list": "بدء قائمة الكلمات",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "انقطع عرض قائمة الكلمات، ولذلك لا تدخل نتيجة التذكر هذه في المقارنة بالصف.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "انقطعت مهمة الأرقام، ولذلك لا تدخل نتيجة التذكر هذه في المقارنة بالصف.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "لا تُعرض القائمة مرة أخرى. تأتي الآن الأرقام ثم كتابة الكلمات، وتظهر لك نتيجتك في النهاية.",
        "The remaining digits and the recall follow; you will see your own result.": "تأتي الآن الأرقام المتبقية ثم كتابة الكلمات، وتظهر لك نتيجتك في النهاية.",
        "The recall follows; you will see your own result.": "تأتي الآن كتابة الكلمات، وتظهر لك نتيجتك في النهاية.",
        // "End task" (the platform's EndTaskControl)
        "End task": "إنهاء المهمة",
        "End the task now? Your answers so far are then not evaluated.": "إنهاء المهمة الآن؟ لن تُحلل إجاباتك السابقة.",
        "Continue the task": "متابعة المهمة",
        "End the task": "إنهاء المهمة",
        "The task ends after the current word or digit.": "تنتهي المهمة بعد الكلمة الحالية أو الرقم الحالي."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "سلبية / تهديد",
        "Neutral / tools": "محايدة / أدوات عمل",
        "Neutral / mixed": "محايدة / متنوعة",
        "(recalled)": "(تذكرتها)",
        "Emotional word memory and semantic relatedness": "ذاكرة الكلمات الانفعالية والترابط الدلالي",
        "You skipped the task.": "تخطيت المهمة.",
        "You ended the task early. No result was computed.": "أنهيت المهمة مبكرًا. لم تُحسب أي نتيجة.",
        "The word list was interrupted; this recall is not part of the class comparison.": "انقطع عرض قائمة الكلمات، ولذلك لا تدخل نتيجة التذكر هذه في المقارنة بالصف.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "انقطعت مهمة الأرقام، ولذلك لا تدخل نتيجة التذكر هذه في المقارنة بالصف.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Your difference, negative minus tool words: ": "الفرق لديك، الكلمات السلبية ناقص كلمات أدوات العمل: ",
        " points.": " نقطة مئوية.",
        "Descriptive comparisons: negative minus mixed words": "مقارنات وصفية: الكلمات السلبية ناقص الكلمات المتنوعة:",
        " points, tool minus mixed words": " نقطة مئوية، كلمات أدوات العمل ناقص الكلمات المتنوعة:",
        "With twelve words per group, each value moves in steps of about 8 points.": "في كل مجموعة اثنتا عشرة كلمة، ولذلك تتغير كل قيمة بخطوات من نحو 8 نقاط مئوية.",
        " of 12": " من 12",
        "Your recall took": "استغرقت كتابة الكلمات",
        " seconds": " ثانية",
        " second": " ثانية",
        " (finished early)": " (أُنهيت مبكرًا)",
        "Other entries (counted, not kept):": "كلمات أخرى أدخلتها (عُدّت ولم تُحفظ):",
        "; repeated entries of a word:": "؛ كلمات أُدخلت أكثر من مرة:",
        "You did not enter any words. Your recall counts as 0 %.": "لم تُدخل أي كلمة. تُحتسب نسبة التذكر 0%.",
        "The three word groups": "مجموعات الكلمات الثلاث",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "قد يرتبط الفرق بالمضمون الانفعالي، أو بترابط الكلمات، أو بألفتها، أو بخصائص كلمات بعينها. مجموعة أدوات العمل هي مجموعة محايدة مترابطة الموضوع تتيح المقارنة. لم تُقنَّن بعد كلمات هذه الصيغة التعليمية لهذا الغرض.",
        "Ticked and bold: the words you recalled.": "بعلامة صح وبخط عريض: الكلمات التي تذكرتها.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "هذه المهمة صيغة قصيرة خاصة بنا، وفيها يُطلب تذكر الكلمات فورًا. لا يمكن الحكم منها على الذاكرة طويلة المدى، ولا على ترسيخ الذكريات الانفعالية، ولا على السمات النفسية للفرد.",
        // the projector's panel (rendered with this section)
        "German word list": "قائمة الكلمات الألمانية",
        "English word list": "قائمة الكلمات الإنجليزية"
    })
} satisfies TaskRuntimeCopyEntry
