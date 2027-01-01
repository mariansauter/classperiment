import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "مربع أم معيّن؟",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "يظهر في الوسط شكل تلو الآخر: مربع أو معيّن (مربع قائم على أحد رؤوسه). حدد الشكل بأقصى سرعة ودقة ممكنة: المفتاح F للمربع، المفتاح J للمعيّن. ضع إحدى السبابتين على المفتاح F والأخرى على المفتاح J، ولا تستخدم الفأرة أو لوحة اللمس. على الهاتف أو الجهاز اللوحي، اضغط على الزر الأيسر أو الأيمن أسفل الصورة، وأبقِ إصبعًا فوق كل زر (على الهاتف: إبهامًا فوق كل زر). يبقى الشكل ظاهرًا حتى الإجابة، لمدة 1.5 ثانية على الأكثر. لا تُحتسب إلا الضغطة الأولى.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "في البداية 8 محاولات تدريبية مع تغذية راجعة. بعدها جزءان في كل منهما 84 محاولة، وبينهما استراحة قصيرة. مدة المهمة كلها نحو 4 دقائق.",
        "8 practice trials, then 2 parts of 84 trials each": "8 محاولات تدريبية، ثم 84 محاولة في كل جزء (عدد الأجزاء: 2)"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "المربع: المفتاح F أو الزر الأيسر",
        "Diamond: key J or right field": "المعيّن: المفتاح J أو الزر الأيمن",
        // the answer fields
        "Square": "مربع",
        "Diamond": "معيّن",
        // the progress line
        "Get ready …": "استعد…",
        "Practice · trial ": "تدريب · المحاولة ",
        " of 8": " من 8",
        "Part ": "الجزء ",
        " of 2 · trial ": " من 2 · المحاولة ",
        " of 84": " من 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "يظهر في الوسط شكل تلو الآخر: مربع أو معيّن (مربع قائم على أحد رؤوسه). حدد الشكل بأقصى سرعة ودقة ممكنة: المفتاح F للمربع، المفتاح J للمعيّن. ضع إحدى السبابتين على المفتاح F والأخرى على المفتاح J، ولا تستخدم الفأرة أو لوحة اللمس. على الهاتف أو الجهاز اللوحي، اضغط على الزر الأيسر أو الأيمن أسفل الصورة، وأبقِ إصبعًا فوق كل زر (على الهاتف: إبهامًا فوق كل زر). يبقى الشكل ظاهرًا حتى الإجابة، لمدة 1.5 ثانية على الأكثر. لا تُحتسب إلا الضغطة الأولى.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "في البداية 8 محاولات تدريبية مع تغذية راجعة. بعدها جزءان في كل منهما 84 محاولة، وبينهما استراحة قصيرة. مدة المهمة كلها نحو 4 دقائق.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "انتهى التدريب. المحاولات الصحيحة: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " من 8. يبدأ الآن الجزء 1، وفيه 84 محاولة. من الآن فصاعدًا تظهر التغذية الراجعة فقط عند الضغط على المفتاح الخطأ أو عند إجابة مبكرة أو متأخرة.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "لا تستخدم الفأرة أو لوحة اللمس أو القلم في الجزء الأساسي. على الحاسوب المحمول: المفتاحان F / J، سبابة على كل مفتاح. على الهاتف أو الجهاز اللوحي: إصبع فوق كل زر.",
        "Start part 1": "بدء الجزء 1",
        "Repeat practice": "إعادة التدريب",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "استراحة. انتهى الجزء 1 من 2. تابع متى شئت.",
        "Start part 2": "بدء الجزء 2",
        "Done – thank you!": "انتهت المهمة، شكرًا لك!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "صحيح",
        "Wrong key – that was the square (F)": "المفتاح الخطأ. كان الشكل مربعًا (F)",
        "Wrong key – that was the diamond (J)": "المفتاح الخطأ. كان الشكل معيّنًا (J)",
        "Wrong key": "المفتاح الخطأ",
        "Too slow": "إجابة متأخرة",
        "Too early": "إجابة مبكرة",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "توقفت المهمة مؤقتًا.",
        "The last trial does not count.": "لا تُحتسب المحاولة الأخيرة.",
        "Resume": "استئناف",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "تحقق من أن المساحة الرمادية وزري الاستجابة ظاهرة بالكامل، ثم تابع.",
        "Continue": "متابعة",
        // "End task" and its dialog, verbatim
        "End task": "إنهاء المهمة",
        "End the task? Your answers so far will then not count towards the class result.": "إنهاء المهمة؟ لن تُحتسب إجاباتك السابقة في نتيجة الصف.",
        "Keep going": "متابعة",
        "End": "إنهاء",
        "The question about ending appears after this trial.": "يظهر السؤال عن إنهاء المهمة بعد هذه المحاولة."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "مهمة المثير النادر (oddball): أشكال نادرة ومتكررة",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early. This round gives no difference value.": "أنهيت المهمة مبكرًا. لا يمكن حساب الفرق من هذه الجولة.",
        "It does not count towards the class result.": "لا تُحتسب هذه الجولة في نتيجة الصف.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "الشكل المتكرر",
        "Rare shape": "الشكل النادر",
        "Your difference": "الفرق لديك",
        "Right after a change of shape": "مباشرة بعد تغيّر الشكل",
        "varies a lot: fewer trials": "قيمة كثيرة التذبذب لقلة المحاولات",
        "Wrong key: frequent / rare": "المفتاح الخطأ: متكرر / نادر",
        "Too slow / too early": "إجابات متأخرة / مبكرة",
        "missing": "غير متاح",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "يحتاج الفرق لديك إلى مزيد من الإجابات الصالحة: في كل من الجزأين 10 إجابات صحيحة على الأقل للشكل النادر و40 للشكل المتكرر، كل منها بين 150 ms و1.5 ثانية.",
        "Averaged over both parts, you answered the same shape ": "الفرق في زمن الرجع للشكل نفسه (متوسط الجزأين): ",
        " ms more slowly when it was rare than when it was frequent.": " ms. كانت إجاباتك أبطأ عندما كان الشكل نادرًا منها عندما كان متكررًا.",
        " ms faster when it was rare than when it was frequent.": " ms. كانت إجاباتك أسرع عندما كان الشكل نادرًا منها عندما كان متكررًا.",
        "You answered the same shape just as fast whether it was rare or frequent.": "كانت إجاباتك عن الشكل نفسه بالسرعة نفسها، سواء كان نادرًا أو متكررًا.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "أكثر من عُشر إجاباتك كان بالفأرة أو لوحة اللمس أو القلم. في هذه الحالة يتطلب كل تغيّر في الشكل حركة إلى الزر الآخر، والشكل النادر يأتي دائمًا تقريبًا بعد الشكل الآخر. لذلك يتضمن الفرق لديك زمن هذه الحركة أيضًا.",
        "That is why it does not count towards the class result.": "لذلك لا يُحتسب هذا الفرق في نتيجة الصف.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "في الجزء 1 كان المربع هو الشكل النادر، وفي الجزء 2 كان المعيّن.",
        "In part 1 the diamond was rare, in part 2 the square.": "في الجزء 1 كان المعيّن هو الشكل النادر، وفي الجزء 2 كان المربع.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "كانت هذه إعادة للمهمة على هذا الجهاز: تظهر قيمك هنا، لكن الجولة الأولى وحدها تُحتسب في نتيجة الصف."
    })
} satisfies TaskRuntimeCopyEntry
