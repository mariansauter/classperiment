import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "التعرف على أشكال خاطفة",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "انظر إلى النقطة في وسط الشاشة. يظهر الحرف T لفترة وجيزة. تذكّر الاتجاه الذي يشير إليه خطه العرضي. قد تظهر بعده خطوط. ثم اختر الحرف T المطابق. اختر إجابة حتى لو كانت ثقتك بها ضعيفة.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "في أربعة إطارات يظهر الحرف T في اتجاهاته الأربعة: 1 أعلى، 2 يمين، 3 أسفل، 4 يسار. اضغط على مفتاح الرقم أو على الإطار. مهلة الإجابة: 2 ث، ولا يُحتسب إلا الاختيار الأول.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "في البداية 8 محاولات تدريبية، يظهر بعد كل منها هل كانت إجابتك صحيحة. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "8 practice trials, then 64 trials in 2 blocks": "8 محاولات تدريبية، ثم 64 محاولة (عدد الكتل: 2)"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "الحرف T (الخط العرضي في الأعلى)",
        "Lines that may follow": "خطوط قد تظهر بعده",
        // the answer fields (the specification's labels)
        "up": "أعلى",
        "right": "يمين",
        "down": "أسفل",
        "left": "يسار",
        "Answer fields": "إطارات الإجابة",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "ضع جهازك على سطح ثابت. لا تغيّر السطوع ولا إعدادات العرض أثناء المهمة.",
        "Start 8 practice trials": "بدء 8 محاولات تدريبية",
        "Skip task": "تخطي المهمة",
        "Get ready …": "استعد…",
        "Practice trial ": "المحاولة التدريبية ",
        " of 8": " من 8",
        "Trial ": "المحاولة ",
        " of 64": " من 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "مطابق",
        "This T was shown": "ظهر هذا الحرف T",
        "This T was shown:": "ظهر هذا الحرف T:",
        "No answer recorded": "لم تُسجل إجابة",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "انتهى التدريب. الآن 64 محاولة، مع استراحة قصيرة بعد المحاولة 32، ودون إظهار صحة الإجابة.",
        "Start 64 trials": "بدء 64 محاولة",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "تعذّر عرض الحرف الخاطف بدقة. أغلق النوافذ الأخرى المفتوحة أو جرّب المهمة على جهاز آخر.",
        "Turn off power-saving mode.": "أوقف وضع توفير الطاقة.",
        "Try again": "إعادة المحاولة",
        "Skip today": "تخطي المهمة اليوم",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "لم يكن العرض الخاطف منتظمًا. أغلق النوافذ الأخرى، وأوقف وضع توفير الطاقة، وأبقِ هذه الصفحة ظاهرة على الشاشة.",
        "Continue when you are ready.": "تابع متى شئت.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء إحدى المحاولات. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "To continue, set the zoom back to how it was when this block began.": "للمتابعة، أعد نسبة التكبير إلى ما كانت عليه عند بداية هذه الكتلة.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "الحجب البصري: قناع نمطي لاحق",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Correct identifications without a mask:": "الإجابات الصحيحة دون قناع:",
        ", with the mask right after the T (ISI 0):": "، ومع ظهور القناع بعد الحرف T مباشرة (ISI 0):",
        ". Your difference:": ". الفرق لديك:",
        "points. The values describe this run only.": "نقطة مئوية. تصف القيم هذه المشاركة وحدها.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "عرضت الشاشة أقل من 50 إطارًا في الثانية، ولذلك تعذّر عرض الحرف T الخاطف بدقة وانتهت المهمة مبكرًا.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "تحتاج المقارنة إلى 12 إجابة صالحة على الأقل في كل شرط، منها 2 على الأقل لكل اتجاه.",
        "The task was ended early.": "أُنهيت المهمة مبكرًا.",
        "Difference": "الفرق",
        "points": "نقطة مئوية",
        "without a mask minus ISI 0": "دون قناع − ISI 0",
        "Valid answers": "الإجابات الصالحة",
        "of": "من",
        "No answer in time": "لا إجابة في الوقت المحدد",
        "Technical failures": "أعطال تقنية",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "إجاباتك في كل شرط: نسبة الإجابات الصحيحة، والإجابات الصالحة من المحاولات المعروضة، والمحاولات التي انتهت مهلتها (2 ث) دون إجابة، والمحاولات المستبعدة لسبب تقني (ISI: الفاصل من نهاية ظهور الحرف T إلى القناع).",
        "Condition": "الشرط",
        "Correct": "صحيحة",
        "Valid": "صالحة",
        "No answer": "دون إجابة",
        "Technical": "سبب تقني",
        "No mask": "دون قناع",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "مع أربعة خيارات للإجابة، تبلغ نسبة الإجابات الصحيحة بالتخمين وحده نحو 25%. نسبة كل شرط هي متوسط اتجاهاته الأربعة. لا تُحتسب الإجابات بعد انتهاء المهلة (2 ث) ولا المحاولات المستبعدة لسبب تقني."
    })
} satisfies TaskRuntimeCopyEntry
