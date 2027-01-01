import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "كلمتان ونقطة",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "انظر إلى العلامة في الوسط. بعدها تظهر كلمتان. فور ظهور النقطة، حدد بأقصى سرعة ودقة ممكنة هل هي على اليسار أم على اليمين. لا حاجة إلى تقييم الكلمات.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "إذا كانت النقطة على اليسار، فاضغط على المفتاح F أو على الحقل الأيسر. وإذا كانت على اليمين، فاضغط على المفتاح J أو على الحقل الأيمن. لديك حتى 1.5 ثانية، وتُحتسب الضغطة الأولى.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "أولًا تدريب من 8 محاولات، يظهر فيه بعد كل إجابة هل كانت صحيحة أم لا. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "8 practice trials, then 96 trials in 2 blocks": "8 محاولات تدريبية، ثم 96 محاولة. عدد الكتل: 2",
        // the example on the instructions page
        "Two words": "كلمتان",
        "Then a dot: here on the left": "ثم نقطة: هنا على اليسار",
        "left": "يسار",
        "right": "يمين"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "كلمتان",
        "Then a dot: here on the left": "ثم نقطة: هنا على اليسار",
        // the answer areas (the specification's sides)
        "left": "يسار",
        "right": "يمين",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "انظر إلى العلامة في الوسط. بعدها تظهر كلمتان. فور ظهور النقطة، حدد بأقصى سرعة ودقة ممكنة هل هي على اليسار أم على اليمين. لا حاجة إلى تقييم الكلمات.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "إذا كانت النقطة على اليسار، فاضغط على المفتاح F أو على الحقل الأيسر. وإذا كانت على اليمين، فاضغط على المفتاح J أو على الحقل الأيمن.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "تتعلق بعض الكلمات بالخوف والخلافات والألم. يمكنك تخطي المهمة.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the status line
        "Get ready …": "استعد…",
        "Practice trial ": "المحاولة التدريبية ",
        " of 8": " من 8",
        "Trial ": "المحاولة ",
        " of 96": " من 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "صحيح",
        "The dot was on the left.": "كانت النقطة على اليسار.",
        "The dot was on the right.": "كانت النقطة على اليمين.",
        "No answer recorded": "لم تُسجل إجابة",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "انتهى التدريب. تأتي الآن 96 محاولة في كتلتين، بينهما استراحة قصيرة بعد 48 محاولة. من الآن فصاعدًا لا يظهر هل كانت الإجابة صحيحة أم لا.",
        "Start 96 trials": "بدء 96 محاولة",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "إنهاء المهمة هنا",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "إنهاء المهمة هنا؟ تُحفظ إجاباتك السابقة، لكن لا تُحسب قيمة الفرق لهذه الجولة.",
        "Continue the task": "متابعة المهمة",
        "End the task": "إنهاء المهمة",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "تحقق من أن المساحة الرمادية وحقلي الإجابة تظهر كاملةً على الشاشة، ثم تابع.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء محاولة. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "مهمة النقطة الكاشفة الانفعالية (dot probe): عرض للمنهج",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early. This round gives no difference value.": "أنهيت المهمة مبكرًا. لا تُحسب قيمة الفرق لهذه الجولة.",
        "Your difference in this round:": "الفرق لديك في هذه الجولة:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(النقطة مكان الكلمة المحايدة ناقص النقطة مكان الكلمة الانفعالية). تصف هذه القيمة هذه الجولة وحدها، ولا تقول شيئًا عن القلق لدى الشخص.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "لا يمكن حساب المقارنة: في إحدى التوليفات الأربع أقل من 16 إجابة صحيحة وصالحة.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "لحساب قيمتي الكتلتين، يلزم 8 إجابات صحيحة وصالحة على الأقل لكل توليفة في كل كتلة.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "في كل زوج كانت إحدى الكلمتين انفعالية (سلبية) والأخرى محايدة. متوافق: ظهرت النقطة مكان الكلمة الانفعالية. غير متوافق: ظهرت مكان الكلمة المحايدة. ظهر النوعان بعدد متساوٍ من المرات. الفرق الموجب يعني أن الإجابة عن النقاط التي ظهرت مكان الكلمة الانفعالية كانت أسرع في هذه الجولة. والصفر والقيم السالبة نتائج صالحة بالقدر نفسه.",
        "Difference": "الفرق",
        "incongruent minus congruent": "غير متوافق − متوافق",
        "Block 1": "الكتلة 1",
        "Block 2": "الكتلة 2",
        "Block 1 (ms)": "الكتلة 1 (ms)",
        "Block 2 (ms)": "الكتلة 2 (ms)",
        "difference in block 1": "الفرق في الكتلة 1",
        "difference in block 2": "الفرق في الكتلة 2",
        "Correct answers": "الإجابات الصحيحة",
        "of": "من",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "وسيط زمن الرجع لديك في كل توليفة (الإجابات الصحيحة من 150 إلى 1500 ms)، مع عدد الإجابات الصالحة من المحاولات المعروضة ووسيط كل كتلة. قيمة «متوافق» هي متوسط السطرين الأولين، وقيمة «غير متوافق» هي متوسط السطرين الأخيرين.",
        "Combination": "التوليفة",
        "Median": "الوسيط",
        "Valid": "صالحة",
        "Emotional left, dot left": "الانفعالية: يسار، النقطة: يسار",
        "Emotional right, dot right": "الانفعالية: يمين، النقطة: يمين",
        "Emotional left, dot right": "الانفعالية: يسار، النقطة: يمين",
        "Emotional right, dot left": "الانفعالية: يمين، النقطة: يسار",
        "congruent": "متوافق",
        "incongruent": "غير متوافق",
        "Correct answers when the dot was at the emotional word:": "الإجابات الصحيحة عندما كانت النقطة مكان الكلمة الانفعالية:",
        ", at the neutral word:": "، مكان الكلمة المحايدة:",
        ". Errors:": ". الأخطاء:",
        ", no answer within 1.5 seconds:": "، دون إجابة خلال 1.5 ثانية:",
        ", too early (under 150 ms):": "، إجابات مبكرة (أقل من 150 ms):",
        ", technically disturbed:": "، خلل تقني:"
    })
} satisfies TaskRuntimeCopyEntry
