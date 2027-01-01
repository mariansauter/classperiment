import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "فردي أم زوجي؟",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "في كل محاولة يظهر في الوسط عدد من رقم واحد. حدد بأقصى سرعة ودقة ممكنة هل العدد فردي أم زوجي.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "إحدى الإجابتين للجهة اليسرى، والأخرى للجهة اليمنى. المهمة جزءان، وبعد الجزء الأول تتبادل الإجابتان الجهتين. قبل كل جزء يظهر توزيع الإجابتين، ثم 8 محاولات تدريبية مع تغذية راجعة.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "على الحاسوب المحمول: السبابة اليسرى على المفتاح F، والسبابة اليمنى على المفتاح J. لا تستخدم الفأرة. على الهاتف: أمسكه في الوضع العمودي بكلتا يديك، واضغط على الزر الأيسر بالإبهام الأيسر وعلى الزر الأيمن بالإبهام الأيمن.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "مجموع المحاولات 160 محاولة. مدة المهمة كلها نحو 5 دقائق."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "يسار (F)",
        "right (J)": "يمين (J)",
        "Which side is even and which is odd is shown before each part.": "قبل كل جزء يظهر أي الجهتين للفردي وأيهما للزوجي.",
        // the progress line
        "Get ready …": "استعد…",
        "Practice · trial ": "تدريب · المحاولة ",
        " of 8": " من 8",
        "Part ": "الجزء ",
        " of 2 · trial ": " من 2 · المحاولة ",
        " of 80": " من 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "زوجي",
        "odd": "فردي",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "الجهة اليسرى، المفتاح F: زوجي · الجهة اليمنى، المفتاح J: فردي",
        "Left side – key F: odd · Right side – key J: even": "الجهة اليسرى، المفتاح F: فردي · الجهة اليمنى، المفتاح J: زوجي",
        "Left field – left thumb: even · Right field – right thumb: odd": "الزر الأيسر، الإبهام الأيسر: زوجي · الزر الأيمن، الإبهام الأيمن: فردي",
        "Left field – left thumb: odd · Right field – right thumb: even": "الزر الأيسر، الإبهام الأيسر: فردي · الزر الأيمن، الإبهام الأيمن: زوجي",
        // the screens, verbatim
        "Part 1 of 2": "الجزء 1 من 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "أجب بأقصى سرعة ودقة ممكنة. في البداية 8 محاولات تدريبية مع تغذية راجعة.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        "Practice is over: ": "انتهى التدريب. المحاولات الصحيحة: ",
        " of 8 correct. Part ": " من 8. يبدأ الآن الجزء ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " من 2: 80 محاولة بهذا التوزيع. من الآن فصاعدًا تظهر التغذية الراجعة بعد الأخطاء فقط.",
        "Please answer with the keys F and J, not with the mouse.": "أجب بالمفتاحين F / J، لا بالفأرة.",
        "Start part 1": "بدء الجزء 1",
        "Start part 2": "بدء الجزء 2",
        "Repeat practice": "إعادة التدريب",
        "Part 1 is done – take a short break. Now the assignment switches:": "انتهى الجزء 1. خذ استراحة قصيرة. الآن تتبادل الإجابتان الجهتين:",
        "You first practise 8 trials with feedback again.": "في البداية 8 محاولات تدريبية مع تغذية راجعة مرة أخرى.",
        "Done – thank you!": "انتهت المهمة، شكرًا لك!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "صحيح",
        "Wrong": "خطأ",
        "Too slow": "إجابة متأخرة",
        "Too early": "إجابة مبكرة",
        "Left: even · Right: odd": "يسار: زوجي · يمين: فردي",
        "Left: odd · Right: even": "يسار: فردي · يمين: زوجي",
        "Too early – wait until the digit appears.": "إجابة مبكرة. انتظر حتى يظهر العدد.",
        // the pause page, verbatim
        "The task is paused.": "توقفت المهمة مؤقتًا.",
        "The last trial does not count.": "لا تُحتسب المحاولة الأخيرة.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "تحقق من أن المساحة الرمادية الفاتحة وزري الاستجابة ظاهرة بالكامل، ثم اضغط على «استئناف».",
        "Resume": "استئناف",
        // "End task" and its dialog, verbatim
        "End task": "إنهاء المهمة",
        "End the task? Your answers so far will then not count towards the class result.": "إنهاء المهمة؟ لن تُحتسب إجاباتك السابقة في نتيجة الصف.",
        "Keep going": "متابعة",
        "End": "إنهاء",
        "The question about ending appears after this trial.": "يظهر السؤال عن إنهاء المهمة بعد هذه المحاولة."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "تأثير SNARC: الأعداد والمكان في الحكم على الفردي والزوجي",
            "You skipped the task.": "تخطيت المهمة.",
            "Your participation is counted.": "تُحتسب مشاركتك.",
            "You ended the task early. This round gives no slope.": "أنهيت المهمة مبكرًا. لا يمكن حساب الميل من هذه الجولة.",
            "It does not count towards the class result.": "لا تُحتسب هذه الجولة في نتيجة الصف.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "الميل لديك",
            "per number step": "لكل خطوة عددية",
            "Large minus small digits": "الأعداد الكبيرة − الأعداد الصغيرة",
            "Correct": "صحيح",
            "Response time (median)": "زمن الرجع (الوسيط)",
            "missing": "غير متاح",
            // the personal figure
            "right minus left (ms)": "يمين − يسار (ms)",
            "Digit": "العدد",
            "Above 0: faster on the left · below 0: faster on the right": "فوق 0: أسرع على اليسار · تحت 0: أسرع على اليمين",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "مع كل زيادة في العدد بخطوة واحدة، زادت سرعة الجهة اليمنى لديك مقارنة باليسرى بمقدار ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms في المتوسط: كانت الإجابة عن الأعداد الصغيرة أسرع نسبيًا على اليسار، وعن الأعداد الكبيرة أسرع نسبيًا على اليمين.",
            "With every number one step larger, the left side gained ": "مع كل زيادة في العدد بخطوة واحدة، زادت سرعة الجهة اليسرى لديك مقارنة باليمنى بمقدار ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms في المتوسط. هذا عكس النمط المعتاد لدى من يقرؤون من اليسار إلى اليمين.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "لم يرتبط الفرق بين اليمين واليسار لديك بكبر العدد (الميل 0.0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "القيمة الواحدة من 160 محاولة غير مؤكدة إلى حد كبير: الأرجح أن تعطي جولة ثانية قيمة مختلفة بوضوح. وحتى مع وجود أثر حقيقي، يظهر لدى كثير من الأشخاص الاتجاه المعاكس مصادفة.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "يحتاج الميل لديك إلى مزيد من الإجابات الصالحة: لكل عدد 5 إجابات صحيحة على الأقل في كل جهة، بين 200 و1,500 ms.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "كانت هذه إعادة للمهمة على هذا الجهاز: تظهر قيمك هنا، لكن الجولة الأولى وحدها تُحتسب في نتيجة الصف.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "كانت معظم إجاباتك بالفأرة أو القلم. انتقال المؤشر بين الزرين يغيّر زمن الرجع في كل جهة.",
            "That is why this round does not count towards the class result.": "لذلك لا تُحتسب هذه الجولة في نتيجة الصف."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "الفرق بين اليمين واليسار (يمين − يسار) لكل عدد مع خط الانحدار، الميل ",
            " ms per number step": " ms لكل خطوة عددية"
        }
    )
} satisfies TaskRuntimeCopyEntry
