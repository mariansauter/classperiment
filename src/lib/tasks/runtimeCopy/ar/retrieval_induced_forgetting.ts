import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "فئات وأمثلة",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "تظهر أزواج من فئة ومثال عليها، مثل WEATHER – Hail (الطقس – البَرَد). احفظ الأزواج جيدًا. بعد ذلك تأتي أسئلة عن بعض الأمثلة: تظهر الفئة وبداية الكلمة، والمطلوب كتابة الكلمة كاملة. وبعد مهمة قصيرة بالأرقام تأتي أسئلة أخرى عن الأزواج. لا تدوّن أي ملاحظات، وأبقِ هذه الصفحة ظاهرة على الشاشة.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "التالي",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "فئات وأمثلة",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "تظهر أزواج من فئة ومثال عليها، مثل WEATHER – Hail (الطقس – البَرَد). احفظ الأزواج جيدًا. بعد ذلك تأتي أسئلة عن بعض الأمثلة: تظهر الفئة وبداية الكلمة، والمطلوب كتابة الكلمة كاملة. وبعد مهمة قصيرة بالأرقام تأتي أسئلة أخرى عن الأزواج. لا تدوّن أي ملاحظات، وأبقِ هذه الصفحة ظاهرة على الشاشة.",
        "Try the procedure": "جرّب سير المهمة",
        "Skip task": "تخطي المهمة",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "توقف التدريب مؤقتًا. تابع متى شئت.",
        "Continue": "متابعة",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "الآن سؤالان للتدريب. اكتب الكلمة كاملة، ثم اضغط على المفتاح Enter أو على «التالي».",
        "Start the sample questions": "بدء سؤالي التدريب",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "سيظهر الآن 24 زوجًا من فئة ومثال، كل منها لمدة 3 ثوانٍ. احفظ أكبر عدد ممكن من الأزواج. لا تدوّن أي ملاحظات.",
        "Start the pairs": "بدء عرض الأزواج",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "كانت الصفحة في الخلفية، فانقطع عرض الأزواج. لا تدخل هذه المشاركة في المقارنة بالصف، ومع ذلك يمكنك إكمال المهمة.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "الآن أسئلة عن بعض الأزواج. تظهر الفئة وأول حرفين من كلمة وردت في الأزواج. اكتب الكلمة كاملة، ثم اضغط على المفتاح Enter أو على «التالي». إذا لم تخطر ببالك كلمة، فاضغط على «التالي». لديك حتى 7 ثوانٍ لكل سؤال.",
        "Start the questions": "بدء الأسئلة",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "كانت الصفحة في الخلفية، فانقطعت الأسئلة. لا تدخل هذه المشاركة في المقارنة بالصف، ومع ذلك يمكنك إكمال المهمة.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "مهمة قصيرة بالأرقام: حدد لكل رقم هل هو زوجي أم فردي. المفتاح F أو «زوجي»، المفتاح J أو «فردي». يبقى كل رقم 3 ثوانٍ.",
        "Start the digits": "بدء عرض الأرقام",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "أخيرًا: تظهر فئة والحرف الأول من كلمة وردت في الأزواج. اكتب الكلمة كاملة. لا يظهر هل كانت الإجابة صحيحة أم لا. لديك حتى 8 ثوانٍ لكل سؤال.",
        "Start the final questions": "بدء الأسئلة الأخيرة",
        "The page was in the background. This question does not count. The next question follows.": "كانت الصفحة في الخلفية. لا يُحتسب هذا السؤال. يأتي الآن السؤال التالي.",
        "Done. Your answers are saved.": "انتهت المهمة. حُفظت إجاباتك.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "تدريب · الزوج ",
        " of 2": " من 2",
        "Pair ": "الزوج ",
        " of 24": " من 24",
        "Practice · Question ": "تدريب · السؤال ",
        "Question ": "السؤال ",
        " of 18": " من 18",
        "Digit ": "الرقم ",
        " of 10": " من 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "صحيح.",
        "The word was: ": "الكلمة المطلوبة: ",
        "word begins with": "بداية الكلمة:",
        "Please type one word only.": "اكتب كلمة واحدة فقط.",
        "At most 40 characters.": "الحد الأقصى 40 حرفًا.",
        "Nothing comes to mind? Just press “Next”.": "لا تخطر ببالك كلمة؟ اضغط على «التالي».",
        // the digits
        "Even or odd?": "زوجي أم فردي؟",
        "even": "زوجي",
        "odd": "فردي",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "إنهاء المهمة",
        "End the task now? Your answers so far will then not be analysed.": "إنهاء المهمة الآن؟ لن تُحلل إجاباتك السابقة.",
        "Continue task": "متابعة المهمة",
        "The task stops after the current pair, question or digit.": "تتوقف المهمة بعد الزوج الحالي أو السؤال الحالي أو الرقم الحالي."
    }),
    summary: section({
        "You skipped the task.": "تخطيت المهمة.",
        "You ended the task early. No result was computed.": "أنهيت المهمة مبكرًا. لم تُحسب أي نتيجة.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "كلمات سبق استرجاعها (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "كلمات المقارنة مع Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "كلمات لم يسبق استرجاعها من فئات شملها الاسترجاع (Rp−)",
        "Comparison words for Rp− (Nrp−)": "كلمات المقارنة مع Rp− (Nrp−)",
        " of ": " من ",
        "Your difference Nrp− minus Rp−: ": "الفرق لديك، Nrp− ناقص Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "مكسب الاسترجاع لديك، Rp+ ناقص Nrp+: ",
        "cannot be determined": "لا يمكن تحديده",
        " points": " نقطة مئوية",
        "In the first questions you practised words from: ": "في الأسئلة الأولى استرجعت كلمات من هذه الفئات: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "في كل مجموعة ست كلمات فقط، وكلمة واحدة تغيّر قيمتك بنحو 17 نقطة مئوية. لذلك فإن قيمتك الفردية غير مؤكدة إلى حد كبير، ومتوسط الصف وحده هو الذي يحمل دلالة.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "لا تدخل مشاركتك في المقارنة بالصف لأن هذه المهمة سبق بدؤها على هذا الجهاز.",
        "Your run is not in the class comparison because the first questions were interrupted.": "لا تدخل مشاركتك في المقارنة بالصف لأن الأسئلة الأولى انقطعت.",
        "Your run is not in the class comparison because the pairs were interrupted.": "لا تدخل مشاركتك في المقارنة بالصف لأن عرض الأزواج انقطع.",
        "Your run is not in the class comparison because the first questions have no answer.": "لا تدخل مشاركتك في المقارنة بالصف لأن الأسئلة الأولى بقيت دون إجابة.",
        "Your run is not in the class comparison because the final questions have no answer.": "لا تدخل مشاركتك في المقارنة بالصف لأن الأسئلة الأخيرة بقيت دون إجابة.",
        "Your run is not in the class comparison because too few questions were valid.": "لا تدخل مشاركتك في المقارنة بالصف لأن عدد الأسئلة الصالحة قليل جدًا.",
        "Your run is not in the class comparison because it used an earlier word list.": "لا تدخل مشاركتك في المقارنة بالصف لأنها استخدمت قائمة كلمات سابقة.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "حُددت عشوائيًا الفئات التي استرجعت كلمات منها. وزّع الخادم أربع صيغ بالتناوب، فتكرر استرجاع كل فئة وكل كلمة في الصف كله بالقدر نفسه تقريبًا. كان السؤال: كيف يؤثر استرجاع بعض الكلمات في الكلمات الأخرى من الفئة نفسها؟",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "حُددت عشوائيًا الفئات التي استرجعت كلمات منها. عند عدد كبير من الأشخاص، يتكرر استرجاع كل فئة وكل كلمة بالقدر نفسه. كان السؤال: كيف يؤثر استرجاع بعض الكلمات في الكلمات الأخرى من الفئة نفسها؟",
        // the projector's panel (rendered with this section)
        "German word material": "مجموعة الكلمات الألمانية",
        "English word material": "مجموعة الكلمات الإنجليزية",
        "Half": "النصف",
        "Category": "الفئة",
        "Set 1": "المجموعة 1",
        "Set 2": "المجموعة 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "حدد الخادم لكل شخص النصف والمجموعة اللذين شملهما الاسترجاع (الصيغ A1, A2, B1, B2)."
    })
} satisfies TaskRuntimeCopyEntry
