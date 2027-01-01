import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "تحديد المنتصف",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "حدد منتصف الخط بأكبر دقة ممكنة. انقر هناك أو اضغط مرة واحدة. استخدم اليد نفسها وطريقة الإجابة نفسها مع جميع الخطوط. المهم هو تقديرك، ولا حاجة إلى السرعة.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "قبل كل خط، اضغط على «إظهار الخط» ثم اترك الزر. يظهر الخط بعد لحظة ويبقى 10 ثوانٍ على الأكثر. لا يُحتسب إلا أول نقر أو ضغط على الخط، ولا يمكن تصحيحه. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "حدد منتصف الخط بأكبر دقة ممكنة. اضغط أو انقر هناك، فتظهر علامة. يمكنك سحب العلامة أو الضغط من جديد لتحريكها. ثم اضغط على «تأكيد». استخدم اليد نفسها وطريقة الإجابة نفسها مع جميع الخطوط. المهم هو تقديرك، ولا حاجة إلى السرعة.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "قبل كل خط، اضغط على «إظهار الخط» ثم اترك الزر. يظهر الخط بعد لحظة ويبقى حتى أول ضغط أو نقر، ولمدة 10 ثوانٍ على الأكثر. بعد ذلك لديك 20 ثانية على الأكثر للتأكيد. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "4 practice lines, then 24 lines": "4 خطوط تدريبية، ثم 24 خطًا"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "تحتاج هذه المهمة إلى فأرة أو لوحة لمس أو قلم أو شاشة لمس.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "قبل كل خط، اضغط على «إظهار الخط» ثم اترك الزر. يظهر الخط بعد لحظة. حدد منتصفه بنقرة أو ضغطة واحدة. في البداية 4 خطوط تدريبية، ثم 24 خطًا.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "قبل كل خط، اضغط على «إظهار الخط» ثم اترك الزر. يظهر الخط بعد لحظة. اضغط أو انقر على منتصفه، فتظهر علامة. يمكنك تحريكها، ثم اضغط على «تأكيد». في البداية 4 خطوط تدريبية، ثم 24 خطًا.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the status line
        "Practice ": "الخط التدريبي ",
        " of 4": " من 4",
        "Line ": "الخط ",
        " of 24": " من 24",
        "Marking recorded": "سُجلت العلامة",
        "No marking recorded": "لم تُسجل علامة",
        "Click or tap directly on the line": "انقر أو اضغط على الخط نفسه",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "مرر الصفحة أو صغّر العرض حتى يظهر الحقل الرمادي كله، ثم اضغط على «إظهار الخط» مرة أخرى.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "حقل المهمة",
        "Ready": "إظهار الخط",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "اضغط على الخط، وحرك العلامة إن لزم الأمر، ثم أكّد.",
        "Confirm": "تأكيد",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "الآن 24 خطًا. لا تظهر معلومات عن دقة التحديد.",
        "Start": "بدء",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء عرض أحد الخطوط. لا يُحتسب هذا الخط. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أثناء عرض أحد الخطوط. لا يُحتسب هذا الخط. تابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "Continue": "متابعة",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "تنصيف الخط: المنتصف والانحراف الجانبي",
        "You skipped the task. Your participation is counted.": "تخطيت المهمة. تُحتسب مشاركتك.",
        "Your mean deviation from the true middle:": "متوسط انحرافك عن المنتصف الحقيقي:",
        "% of the line length": "% من طول الخط",
        "(a leftward deviation in this round).": "(انحراف إلى اليسار في هذه الجولة).",
        "(a rightward deviation in this round).": "(انحراف إلى اليمين في هذه الجولة).",
        "(no lateral deviation in this round).": "(لا انحراف جانبي في هذه الجولة).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "تصف هذه القيمة هذه المشاركة وحدها. وهي لا تدل على إهمال أحد جانبي المكان ولا على أي خاصية نفسية عصبية أخرى.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "لا توجد نتيجة مكتملة هذه المرة: يلزم لكل تركيبة من طول الخط وموضعه 3 علامات صالحة من 4 على الأقل، منها واحدة على الأقل بعد ظهور زر «إظهار الخط» على اليسار وواحدة بعد ظهوره على اليمين.",
        "Signed deviation": "الانحراف مع الاتجاه",
        "of the line length; minus = left": "من طول الخط؛ السالب = يسار",
        "Absolute inaccuracy": "الانحراف المطلق",
        "of the line length, without direction": "من طول الخط، دون الاتجاه",
        "120 px lines": "خطوط بطول 120 px",
        "180 px lines": "خطوط بطول 180 px",
        "240 px lines": "خطوط بطول 240 px",
        "signed deviation": "الانحراف مع الاتجاه",
        "Valid markings:": "العلامات الصالحة:",
        "of 24; no marking within 10 s:": "من 24؛ لم توضع علامة خلال 10 ثوانٍ:",
        "; technically interrupted:": "؛ انقطعت لسبب تقني:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "تُحسب النسب المئوية من طول كل خط على شاشتك. البكسل على الشاشة ليس سنتيمترًا."
    })
} satisfies TaskRuntimeCopyEntry
