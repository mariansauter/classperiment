import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "التنبؤ بالطقس من البطاقات",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "تظهر في كل مرة بعض البطاقات. تنبّأ هل تتبعها شمس أم مطر. يمكنك تعلم العلاقات مما يظهر بعد كل إجابة. قد يختلف الطقس من مرة إلى أخرى مع البطاقات نفسها، ولذلك حاول إيجاد التنبؤ الأكثر احتمالًا على المدى الطويل. لا تدوّن ملاحظات.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "المفتاح F للإجابة اليسرى، والمفتاح J للإجابة اليمنى. يمكنك أيضًا الضغط على الإجابة نفسها على الشاشة. اختر إجابة حتى لو كانت ثقتك بها ضعيفة.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 محاولات تدريبية، ثم 112 تنبؤًا في 4 كتل، مع استراحة بعد كل كتلة من الكتل الثلاث الأولى"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "شمس",
        "Rain": "مطر",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "في البداية أربع محاولات تدريبية ببطاقة عليها نجمة. لا تُحتسب هذه المحاولات في النتيجة.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "المفتاح F للإجابة اليسرى، والمفتاح J للإجابة اليمنى. يمكنك أيضًا الضغط أو النقر على الإجابة نفسها على الشاشة.",
        "Tap the answer Sun or Rain.": "اضغط على الإجابة «شمس» أو «مطر».",
        // the specification's buttons
        "Start 4 practice trials": "بدء 4 محاولات تدريبية",
        "Start 112 predictions": "بدء 112 تنبؤًا",
        "Continue": "متابعة",
        "End task": "إنهاء المهمة",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "المحاولة التدريبية ",
        " of 4": " من 4",
        "Prediction ": "التنبؤ ",
        " of 112": " من 112",
        // the specification's feedback
        "Today: Sun": "اليوم: شمس",
        "Today: Rain": "اليوم: مطر",
        "Your prediction was right": "كان تنبؤك صحيحًا",
        "It turned out differently today": "جاء الطقس مختلفًا اليوم",
        "No prediction made": "لم يُسجل أي تنبؤ",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "انتهى التدريب. تبدأ الآن 112 محاولة تنبؤ باستخدام أربع بطاقات أخرى.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "بعد كل تنبؤ يظهر طقس ذلك اليوم. توجد استراحة بعد 28 تنبؤًا، وبعد 56، وبعد 84.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "استراحة. اضغط على «متابعة» متى شئت.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو لأن نافذة أخرى ظهرت فوقها. تُعرض هذه المحاولة التدريبية من جديد.",
        "Run interrupted": "انقطعت المهمة",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "أثناء أحد التنبؤات كانت الصفحة في الخلفية، أو ظهرت نافذة أخرى فوقها، أو تغيّر حجم النافذة أو نسبة التكبير. لذلك تنتهي المهمة هنا، ولا تدخل إجاباتك في نتائج الصف.",
        "The run will remain incomplete and will give no learning curve. End the task?": "ستبقى المهمة غير مكتملة ولن ينتج عنها منحنى تعلم. إنهاء المهمة؟",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "التعلم الاحتمالي للفئات: التنبؤ بالطقس",
        "You ended the task early. This run gives no learning curve.": "أنهيت المهمة مبكرًا، ولذلك لا يوجد منحنى تعلم.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "انقطعت المهمة: أثناء أحد التنبؤات كانت الصفحة في الخلفية، أو ظهرت نافذة أخرى فوقها، أو تغيّر حجم النافذة أو نسبة التكبير. لا تدخل إجاباتك في نتائج الصف، وتصف قيمك هذه المشاركة وحدها.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز (تعلم متكرر). تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        // the specification's figure title
        "Choice of the more frequent category": "اختيار الفئة الأكثر تكرارًا",
        "Your choices of the more frequent category per block": "اختياراتك للفئة الأكثر تكرارًا في كل كتلة",
        "Block ": "الكتلة ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " من ",
        "no value": "لا توجد قيمة",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "لا يوجد منحنى تعلم مكتمل بعد: يلزم في كل كتلة 18 محاولة مجابًا عنها على الأقل، دون المحاولات التي يتساوى فيها الاحتمالان.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "تُحتسب التوليفات الاثنتا عشرة التي لها فئة أكثر تكرارًا: يُعد التنبؤ مناسبًا إذا طابق الفئة الأكثر تكرارًا مع هذه البطاقات، أيًا كان طقس ذلك اليوم.",
        "Block 4 minus block 1": "الكتلة 4 − الكتلة 1",
        "points": "نقطة مئوية",
        "choice of the more frequent category": "اختيار الفئة الأكثر تكرارًا",
        "Hits on the actual weather": "تنبؤات طابقت الطقس الفعلي",
        " answered predictions": " من التنبؤات المسجلة",
        "only for a complete run with at least 84 answered predictions": "فقط لمهمة مكتملة فيها 84 تنبؤًا مسجلًا على الأقل",
        "No prediction in time": "لا تنبؤ في الوقت المحدد",
        "of ": "من ",
        " predictions shown": " من التنبؤات المعروضة",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "من يختار دائمًا الفئة الأكثر تكرارًا (ويثبت على اختيار واحد في توليفتي 50/50) يصيب في 76 يومًا من 112 بالضبط، أي ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "% في كل سلسلة مُعدّة مسبقًا. ومع ذلك قد يخطئ التنبؤ الجيد في يوم بعينه.",
        "On the two 50/50 combinations (16 predictions): Sun ": "في توليفتي 50/50 (16 تنبؤًا): شمس ",
        ", Rain ": "، مطر ",
        ", no prediction ": "، دون تنبؤ ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "تصف هذه القيم هذه المشاركة وحدها. وليست تشخيصًا ولا علامة دراسية، ولا تقيس قدرة الذاكرة.",
        // the specification's button and the table
        "View the probability table": "عرض جدول الاحتمالات",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "ظهرت كل توليفة 8 مرات. يبيّن الجدول كم مرة تبعتها الشمس، وأي طقس كان أكثر تكرارًا، وماذا كانت تنبؤاتك. البطاقات في الأماكن نفسها كما ظهرت على شاشتك.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "كان من المقرر أن تظهر كل توليفة 8 مرات. يبيّن الجدول كم مرة كانت الشمس مقررة لها، وأي طقس كان أكثر تكرارًا، وماذا كانت تنبؤاتك في المحاولات التي عُرضت قبل النهاية. البطاقات في الأماكن نفسها كما ظهرت على شاشتك.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "دائرة",
        "triangle": "مثلث",
        "square": "مربع",
        "plus": "علامة +",
        "Your symbols for cues 1 to 4:": "رموزك للبطاقات من 1 إلى 4:",
        "Cards": "البطاقات",
        "Sun of 8": "شمس (من 8)",
        "More frequent": "الأكثر تكرارًا",
        "Your predictions": "تنبؤاتك",
        "Sun": "شمس",
        "Rain": "مطر",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "يتساوى تكرار الشمس والمطر في هذه التوليفة.",
        "Sun ": "شمس ",
        " · Rain ": " · مطر ",
        " · none ": " · دون تنبؤ ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "كان لكل شخص رموز خاصة به للبطاقات من 1 إلى 4 (24 توزيعًا متوازنًا للرموز)، وتظهر رموزه في نتيجته الشخصية. ظهرت كل توليفة 8 مرات. وكان عدد الأيام المشمسة 56 وعدد الأيام الممطرة 56.",
        "Cues present": "البطاقات الظاهرة",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "البطاقة ",
        "Cues ": "البطاقات ",
        "P(sun)": "احتمال الشمس",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "تشير البطاقتان 1 / 2 إلى المطر، والبطاقتان 3 / 4 إلى الشمس، وأقواها دلالة البطاقتان 1 / 4. استُخدمت الأوزان −2، −1، +1، +2 لبناء الجدول فقط: احتمال الشمس = (4 + مجموع الأوزان) / 8."
    })
} satisfies TaskRuntimeCopyEntry
