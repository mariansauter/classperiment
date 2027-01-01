import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "اكتشاف ترتيب",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "ستة أسماء خيالية لها ترتيب واحد ثابت. اختر من كل زوج الاسم الأعلى ترتيبًا. يمكنك التخمين في البداية. أثناء التعلم يظهر بعد كل إجابة أي الاسمين أعلى ترتيبًا. بعد ذلك تُعرض أزواج مألوفة وأخرى جديدة دون تغذية راجعة. يبقى الترتيب نفسه طوال المهمة. لا تكتب أي ملاحظات.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "أجب بالبطاقة اليسرى أو اليمنى، أو بالمفتاح F (يسار) والمفتاح J (يمين). يبقى كل زوج على الشاشة 4 ثوانٍ على الأكثر. لا يوجد خيار «لا أعرف»، ولا يمكن تخطي زوج واحد. يمكنك إنهاء المهمة في أي وقت بالزر «إنهاء المهمة».",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 مقارنات تدريبية، ثم من 2 إلى 4 كتل للتعلم في كل منها 20 مقارنة، ثم 48 مقارنة في مرحلة الاختبار"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "تبدأ المهمة بأربع مقارنات تدريبية باسمين آخرين. لا تُحتسب هذه المقارنات في النتيجة.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "اختر الاسم الأعلى ترتيبًا: البطاقة اليسرى أو المفتاح F، البطاقة اليمنى أو المفتاح J.",
        "Choose the name that ranks higher: tap its card.": "اختر الاسم الأعلى ترتيبًا: اضغط على بطاقته.",
        // the specification's buttons
        "Start practice": "بدء التدريب",
        "Start learning": "بدء التعلم",
        "Start test": "بدء مرحلة الاختبار",
        // the specification's counters
        "Practice comparison ": "المقارنة التدريبية ",
        " of 4": " من 4",
        "Learning block ": "كتلة التعلم ",
        " of at most 4": " من 4 على الأكثر",
        "Comparison ": "المقارنة ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · المقارنة ",
        " of 20": " من 20",
        " of 48": " من 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "صحيح: ",
        " ranks higher.": " هو الأعلى ترتيبًا.",
        "No answer. ": "لا توجد إجابة. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "استراحة قصيرة. تبدأ بعد لحظات كتلة التعلم ",
        " of at most 4 follows in a moment.": " من 4 على الأكثر.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "انتهى التدريب. تبدأ الآن مرحلة التعلم بالأسماء الستة.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "بعد كل إجابة يظهر أي الاسمين أعلى ترتيبًا. تتكون هذه المرحلة من 2 إلى 4 كتل، في كل منها 20 مقارنة.",
        // the end of learning, called neutrally
        "The learning phase is over.": "انتهت مرحلة التعلم.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "تبدأ الآن 48 مقارنة دون تغذية راجعة. بعض الأزواج مألوف من مرحلة التعلم، وبعضها الآخر جديد. اختر كما في السابق الاسم الأعلى ترتيبًا، فالترتيب لم يتغير. إذا لم تكن الإجابة واضحة لك، فاختر الأرجح في تقديرك.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. ستُعرض هذه المقارنة التدريبية مرة أخرى. تابع متى شئت.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. تأتي الآن المقارنة التدريبية التالية. تابع متى شئت.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. انتهى التدريب. تابع متى شئت.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "كانت الصفحة في الخلفية أو ظهرت نافذة أخرى أمامها. ولذلك لا تدخل هذه المشاركة في نتائج الصف، لكن نتيجتك ستظهر لك. تابع متى شئت.",
        "Continue": "متابعة",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "ستبقى المهمة غير مكتملة. إنهاء المهمة؟",
        "End task": "إنهاء المهمة",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "الاستدلال المتعدي: تعلم ترتيب خفي",
        "You ended the task early. This run gives no transfer value.": "أُنهيت المهمة مبكرًا. لا يمكن حساب قيمة انتقال التعلم من هذه المشاركة.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "انقطعت المهمة: كانت الصفحة في الخلفية، أو ظهرت نافذة أخرى أمامها، أو فُتحت رسالة إنهاء المهمة أثناء إحدى المقارنات. لا تدخل هذه المشاركة في نتائج الصف، وتصف القيم المعروضة هذه المشاركة وحدها.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز (معرفة سابقة بالمهمة). تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "تحقق معيار التعلم.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "لم يتحقق معيار التعلم في الكتل المتاحة. ولذلك تصف قيمة مرحلة الاختبار ترتيبًا ربما لم يُتقن تعلمه بعد.",
        "Learning blocks completed:": "كتل التعلم المكتملة:",
        "Block ": "الكتلة ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " من 20 صحيحة",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "المقارنات دون إجابة كثيرة جدًا:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " من 48 مقارنة في مرحلة الاختبار. تُعرض قيم هذه المرحلة عليك وحدك، للوصف فقط.",
        "Untrained inner pairs": "أزواج داخلية جديدة",
        "correct: ": "الصحيحة: ",
        " of 24": " من 24",
        "Trained neighbouring pairs": "أزواج متجاورة من التعلم",
        " of 10": " من 10",
        "Untrained pairs with an endpoint": "أزواج جديدة مع أحد الطرفين",
        " of 14": " من 14",
        "First encounter with each inner pair": "أول ظهور لكل زوج داخلي",
        "correct out of 3 – very few comparisons, very uncertain": "صحيحة من أصل 3: مقارنات قليلة جدًا، والقيمة غير مؤكدة إلى حد كبير",
        "Rank distance": "المسافة في الترتيب",
        "Distance 2: ": "المسافة 2: ",
        "Distance 3: ": "المسافة 3: ",
        "Accuracy at distance 3 minus distance 2:": "الدقة عند المسافة 3 ناقص الدقة عند المسافة 2:",
        " points": " نقطة مئوية",
        "Time of correct answers (median): distance 2 ": "زمن الإجابات الصحيحة (الوسيط): المسافة 2: ",
        " ms, distance 3 ": " ms، المسافة 3: ",
        " ms; distance 2 minus distance 3: ": " ms؛ المسافة 2 ناقص المسافة 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "لا توجد إجابات صحيحة كافية في الأزواج الداخلية الثلاثة للمقارنة بين الأزمنة.",
        "No answer within 4 s:": "لا إجابة خلال 4 ثوانٍ:",
        " of 48": " من 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "تصف هذه القيم هذه المشاركة وحدها. وليست تشخيصًا ولا علامة دراسية. ولا تكفي هذه المهمة وحدها لمعرفة كيف جرى تعلم الترتيب.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "عرض الترتيب",
        "highest rank": "أعلى مرتبة",
        "lowest rank": "أدنى مرتبة"
    })
} satisfies TaskRuntimeCopyEntry
