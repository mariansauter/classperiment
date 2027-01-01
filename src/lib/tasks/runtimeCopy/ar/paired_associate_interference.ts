import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "تذكر أزواج الكلمات",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "تظهر بعد قليل أزواج من الكلمات، واحدًا بعد الآخر، ويبقى كل زوج أربع ثوانٍ. احفظ الكلمة الثانية المرتبطة بكل كلمة أولى. هناك قائمتان متتاليتان. بعد ذلك تظهر الكلمة الأولى من كل زوج، فاكتب الكلمة الثانية: للقائمة الأولى أولًا، ثم للقائمة الثانية. التخمين مسموح عند الشك. لا تكتب ملاحظات.",
        "First you practise with two word pairs.": "تبدأ المهمة بتدريب قصير على زوجين من الكلمات.",
        "Keep this page in front while the word pairs are shown.": "اترك هذه الصفحة ظاهرة على الشاشة ما دامت أزواج الكلمات تُعرض.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "التدريب (عدد الأزواج: 2)، ثم قائمتان في كل منهما 15 زوجًا من الكلمات، ثم 20 سؤالًا"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "تظهر بعد قليل أزواج من الكلمات، واحدًا بعد الآخر، ويبقى كل زوج أربع ثوانٍ. احفظ الكلمة الثانية المرتبطة بكل كلمة أولى. هناك قائمتان متتاليتان. بعد ذلك تظهر الكلمة الأولى من كل زوج، فاكتب الكلمة الثانية: للقائمة الأولى أولًا، ثم للقائمة الثانية. التخمين مسموح عند الشك. لا تكتب ملاحظات.",
        "First you practise with two word pairs.": "تبدأ المهمة بتدريب قصير على زوجين من الكلمات.",
        "Keep this page in front while the word pairs are shown.": "اترك هذه الصفحة ظاهرة على الشاشة ما دامت أزواج الكلمات تُعرض.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "أمسك الهاتف في الوضع العمودي: في الوضع الأفقي تغطي لوحة المفاتيح على الشاشة الكلمات.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the progress lines
        "Practice · Pair ": "تدريب · الزوج ",
        " of 2": " من 2",
        "List 1 · Pair ": "القائمة 1 · الزوج ",
        "List 2 · Pair ": "القائمة 2 · الزوج ",
        " of 15": " من 15",
        "Practice · Question ": "تدريب · السؤال ",
        "First list · Question ": "القائمة الأولى · السؤال ",
        "Second list · Question ": "القائمة الثانية · السؤال ",
        " of 10": " من 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "الآن سؤالان للتدريب. تظهر الكلمة الأولى من الزوج. اكتب الكلمة الثانية وأكّدها بالمفتاح Enter أو بالزر «التالي».",
        "Start practice questions": "بدء أسئلة التدريب",
        "Second word": "الكلمة الثانية",
        "Correct.": "صحيح.",
        "The word was: ": "الكلمة المطلوبة: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "انتهى التدريب. ستبدأ القائمة الأولى بعد قليل، وفيها 15 زوجًا من الكلمات.",
        "Start the first list": "بدء القائمة الأولى",
        "The practice was paused. Continue when you are ready.": "توقف التدريب مؤقتًا. تابع متى شئت.",
        "Continue": "متابعة",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "انتهت القائمة الأولى. ستبدأ القائمة الثانية بعد قليل، وفيها 15 زوجًا من الكلمات. احفظ هذه الأزواج أيضًا، فالأسئلة ستكون عن القائمتين.",
        "Start the second list": "بدء القائمة الثانية",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "انقطع عرض القائمة لأن الصفحة لم تكن ظاهرة على الشاشة. يمكنك المتابعة، لكن إجاباتك ستظهر في نتيجتك أنت فقط، ولن تدخل في المقارنة بالصف.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "الأسئلة الآن عن القائمة الأولى. تظهر الكلمة الأولى من الزوج. اكتب الكلمة الثانية التي كانت معها في القائمة الأولى، وأكّدها بالمفتاح Enter أو بالزر «التالي». إذا لم تخطر الكلمة ببالك، فاختر «لا أعرف». لديك اثنتا عشرة ثانية لكل سؤال.",
        "Questions about the first list": "أسئلة عن القائمة الأولى",
        "Word from the first list": "الكلمة من القائمة الأولى",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "الأسئلة الآن عن القائمة الثانية. اكتب في كل مرة الكلمة الثانية التي كانت مع الكلمة الأولى في القائمة الثانية.",
        "Questions about the second list": "أسئلة عن القائمة الثانية",
        "Word from the second list": "الكلمة من القائمة الثانية",
        "Next": "التالي",
        "Don’t know": "لا أعرف",
        "Type a word or choose “Don’t know”.": "اكتب كلمة أو اختر «لا أعرف».",
        "Only one word, please.": "كلمة واحدة فقط.",
        "At most 40 characters.": "الحد الأقصى: 40 حرفًا.",
        "Time is up": "انتهى الوقت",
        "This question was interrupted and is not scored.": "انقطع عرض هذا السؤال، ولذلك لا يُحتسب في النتيجة.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "سؤال أخير: هل ظهرت في القائمة الثانية كلمات سبق ظهورها في القائمة الأولى؟",
        "Yes": "نعم",
        "No": "لا",
        "Not sure": "لا أعرف",
        "Save answer": "حفظ الإجابة",
        "Continue without answering": "متابعة دون إجابة",
        "Done. Thank you!": "انتهت المهمة. شكرًا لك!",
        // "End task" (the platform's EndTaskControl)
        "End task": "إنهاء المهمة",
        "End the task now? Your answers will then not be analysed.": "إنهاء المهمة الآن؟ عندئذ لن تُحلل إجاباتك.",
        "Keep going": "متابعة",
        "End": "إنهاء",
        "The task will pause after this word pair.": "ستتوقف المهمة مؤقتًا بعد زوج الكلمات هذا.",
        "The task will pause after this question.": "ستتوقف المهمة مؤقتًا بعد هذا السؤال."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "نتيجتك",
        "You skipped the task.": "تخطيت المهمة.",
        "You ended the task early. Your answers were not analysed.": "أنهيت المهمة مبكرًا. لم تُحلل إجاباتك.",
        "A study list was interrupted; your answers are not part of the class comparison.": "انقطع عرض إحدى قائمتي التعلم، ولذلك لا تدخل إجاباتك في المقارنة بالصف.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "First list asked": "السؤال عن القائمة الأولى",
        "Second list asked": "السؤال عن القائمة الثانية",
        "Cue word only in the first list": "كلمة التلميح في القائمة الأولى فقط",
        "Cue word also in the second list": "كلمة التلميح في القائمة الثانية أيضًا",
        "Cue word only in the second list": "كلمة التلميح في القائمة الثانية فقط",
        "Cue word also in the first list": "كلمة التلميح في القائمة الأولى أيضًا",
        " of ": " من ",
        "Retroactive interference": "التداخل الرجعي",
        "Proactive interference": "التداخل الاستباقي",
        "Answers from the other list": "إجابات من القائمة الأخرى",
        "points": "نقطة مئوية",
        "not available": "غير متاح",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "هكذا بُنيت المهمة: ظهرت عشر كلمات تلميح في القائمتين، وفي كل قائمة مع كلمة ثانية مختلفة. مثال من مهمتك: أولًا «",
        "”, then “": "»، ثم «",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "». وظهرت عشر كلمات تلميح أخرى في قائمة واحدة فقط. إذا أعاقت القائمة الثانية تذكر القائمة الأولى، فهذا هو التداخل الرجعي (retroactive interference). وإذا أعاقت القائمة الأولى تذكر القائمة الثانية، فهذا هو التداخل الاستباقي (proactive interference). القيمة الموجبة تعني أنك تذكرت كلمات أقل مع كلمات التلميح التي ظهرت في القائمتين. في كل شرط خمسة أزواج، ولذلك تغيّر كل إجابة قيمتك بمقدار 20 نقطة مئوية أو أكثر، فلا تدل قيمتك على قوة ذاكرتك. ومن الطبيعي أن يكون عدد الإجابات الصحيحة قليلًا بعد رؤية 30 زوجًا مرة واحدة.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "كلمة التلميح",
        "First list": "القائمة الأولى",
        "Second list": "القائمة الثانية",
        "Asked about": "السؤال عن",
        "only in the first list": "في القائمة الأولى فقط",
        "in both lists": "في القائمتين",
        "only in the second list": "في القائمة الثانية فقط",
        "cue – word": "التلميح – الكلمة",
        "cue – word 1": "التلميح – الكلمة 1",
        "cue – word 2": "التلميح – الكلمة 2",
        "first list": "القائمة الأولى",
        "second list": "القائمة الثانية",
        "Example of a cue word in both lists: “": "مثال على كلمة تلميح في القائمتين: «",
        "” in the first list, “": "» في القائمة الأولى، «",
        "” in the second.": "» في الثانية.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "في كل سطر خمس كلمات تلميح، وورد السؤال عن كل كلمة تلميح مرة واحدة. التداخل الرجعي: السطر 1 − السطر 2. التداخل الاستباقي: السطر 3 − السطر 4."
    })
} satisfies TaskRuntimeCopyEntry
