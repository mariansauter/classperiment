import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "حروف في لمحة",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "انظر إلى الوسط. بعد لحظة تظهر لفترة وجيزة جدًا شبكة حروف من ثلاثة أسطر. احفظ أكبر قدر ممكن من الشبكة كلها. لا يُعرف السطر المطلوب إلا بعد اختفائها، إذ يشير إليه سهم. أدخل حروفه",
        "four letters": "الأربعة",
        "three letters": "الثلاثة",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "من اليسار إلى اليمين. إذا غاب عنك حرف، فاختر «لا أعرف». ثم أكّد السطر. مهلة الإجابة بالثواني:",
        "seconds for this.": "على الأكثر.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "اضغط على الحروف في لوحة الحروف، أو اكتبها بلوحة المفاتيح: المفتاح ? يعني «لا أعرف»، المفتاح Backspace للحذف، المفتاح Enter للتأكيد. لتصحيح حرف، اضغط على خانته.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "تبدأ المهمة بثلاثة أمثلة تبقى فيها الشبكة ظاهرة، ثم 6 محاولات تدريبية. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 أمثلة، ثم 6 محاولات تدريبية، ثم 36 محاولة في 3 كتل"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "ضع جهازك على سطح ثابت حتى لا يتحرك، ولا تغيّر سطوع الشاشة ولا إعدادات العرض أثناء المهمة.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "تبدأ المهمة بثلاثة أمثلة تبقى فيها الشبكة ظاهرة، ثم 6 محاولات تدريبية، ثم 36 محاولة في 3 كتل.",
        "Start the examples": "بدء الأمثلة",
        "Skip task": "تخطي المهمة",
        // the status line
        "Get ready …": "استعد…",
        "Example ": "المثال ",
        " of 3": " من 3",
        "Practice ": "المحاولة التدريبية ",
        " of 6": " من 6",
        "Block ": "الكتلة ",
        "Trial ": "المحاولة ",
        " of 36": " من 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "يشير السهم إلى السطر العلوي. أدخل حروفه الأربعة من اليسار إلى اليمين، ثم أكّد السطر.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "يشير السهم إلى السطر الأوسط. أدخل حروفه الأربعة من اليسار إلى اليمين، ثم أكّد السطر.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "يشير السهم إلى السطر السفلي. أدخل حروفه الأربعة من اليسار إلى اليمين، ثم أكّد السطر.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "يشير السهم إلى السطر العلوي. أدخل حروفه الثلاثة من اليسار إلى اليمين، ثم أكّد السطر.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "يشير السهم إلى السطر الأوسط. أدخل حروفه الثلاثة من اليسار إلى اليمين، ثم أكّد السطر.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "يشير السهم إلى السطر السفلي. أدخل حروفه الثلاثة من اليسار إلى اليمين، ثم أكّد السطر.",
        " of 3 letters in the right position.": " من 3 حروف في الموضع الصحيح.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "في الأمثلة تبقى الشبكة ظاهرة، والوقت غير محدود. بعد ذلك تظهر الشبكة لفترة وجيزة جدًا فقط، ثم يظهر السهم.",
        " of 4 letters in the right position.": " من 4 حروف في الموضع الصحيح.",
        "Next": "التالي",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "السطر العلوي",
        "Middle row": "السطر الأوسط",
        "Bottom row": "السطر السفلي",
        "Answer positions": "خانات الإجابة",
        "Position ": "الخانة ",
        "empty": "فارغة",
        "right position": "في الموضع الصحيح",
        "not right": "غير صحيح",
        // the letter pad
        "Letter pad": "لوحة الحروف",
        "Don’t know": "لا أعرف",
        "Confirm row": "تأكيد السطر",
        // the practice feedback
        "Correct row": "السطر الصحيح",
        "Your answer": "إجابتك",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "تبدأ الآن 6 محاولات تدريبية بالتوقيت الفعلي: تظهر الشبكة لفترة وجيزة جدًا فقط، ثم يظهر السهم. بعد كل محاولة يظهر السطر الصحيح وإجابتك للحظة.",
        "Start practice": "بدء التدريب",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "تبدأ الآن 36 محاولة. بعد كل محاولة أدخل السطر المحدد فقط. لا تظهر الإجابات الصحيحة في هذه المرحلة.",
        "Start": "بدء",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "تعذّر عرض الحروف الخاطف بدقة كافية. أغلق النوافذ النشطة الأخرى، أو جرّب المهمة على جهاز آخر.",
        "Turn off power-saving mode.": "أوقف وضع توفير الطاقة.",
        "Try again": "إعادة المحاولة",
        "Skip today": "تخطي المهمة اليوم",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "To continue, set the zoom back to how it was when this block began.": "للمتابعة، أعد نسبة التكبير إلى ما كانت عليه في بداية هذه الكتلة.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "انتهت المهمة. يمكن الآن الاطلاع على النتائج معًا."
    }),
    summary: section({
        "Sperling partial report: cue delay": "التقرير الجزئي لسبيرلينغ: تأخير التلميح",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Letters in the right position: with the immediate cue": "الحروف في الموضع الصحيح مع التلميح الفوري:",
        ", with the cue after 1 second": "، مع التلميح بعد ثانية واحدة:",
        ". Your difference:": ". الفرق لديك:",
        "points. The values describe this run only.": "نقطة مئوية. تصف القيم هذه المشاركة وحدها.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "عرضت الشاشة أقل من 50 إطارًا في الثانية. ولذلك تعذّر عرض الشبكة القصير بدقة، وانتهت المهمة مبكرًا.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "تتطلب المقارنة 12 محاولة صالحة تقنيًا على الأقل لكل توقيت من توقيتي التلميح، منها 3 محاولات على الأقل لكل سطر.",
        "The task was ended early.": "أُنهيت المهمة مبكرًا.",
        "Advantage of the immediate cue": "أفضلية التلميح الفوري",
        "points": "نقطة مئوية",
        "immediately minus after 1 second": "التلميح الفوري ناقص التلميح بعد ثانية واحدة",
        "Cue immediately": "تلميح فوري",
        "Cue after 1 second": "تلميح بعد ثانية واحدة",
        "letters in the right position; valid trials": "حروف في الموضع الصحيح؛ المحاولات الصالحة:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " من ",
        "of": "من",
        "Technical failures": "أعطال تقنية",
        "Letters in the right position per row (valid trials in brackets)": "الحروف في الموضع الصحيح لكل سطر (المحاولات الصالحة بين قوسين)",
        "Row": "السطر",
        "Top row": "السطر العلوي",
        "Middle row": "السطر الأوسط",
        "Bottom row": "السطر السفلي",
        "Of your valid trials – deadline passed:": "من محاولاتك الصالحة، محاولات انتهى وقتها:",
        "; all positions empty:": "؛ محاولات جميع خاناتها فارغة:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "إعدادات هذه المهمة: مدة عرض الحروف",
        "ms;": "ms؛",
        "letters per row;": "حروف في السطر؛ مهلة الإجابة بالثواني:",
        "seconds to answer.": "على الأكثر.",
        "; empty positions:": "؛ خانات فارغة:",
        "%; “Don’t know”:": "%؛ إجابات «لا أعرف»:",
        "A letter counts only at its original position.": "لا يُحتسب الحرف إلا في موضعه الأصلي."
    })
} satisfies TaskRuntimeCopyEntry
