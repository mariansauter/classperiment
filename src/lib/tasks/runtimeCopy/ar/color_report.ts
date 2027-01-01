import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "الألوان في الذاكرة",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "احفظ الألوان ومواضعها. بعد توقف قصير يُبرز أحد المواضع. اختر على عجلة الألوان اللون الذي كان في هذا الموضع بأكبر دقة ممكنة، ثم أكّد اختيارك. الدقة أهم من السرعة. لديك 8 ثوانٍ على الأكثر.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "جرّب عجلة الألوان أولًا، ثم تدرّب 6 مرات. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "أمثلة تمهيدية: 1، محاولات تدريبية: 6، محاولات أساسية: 48، كتل: 2"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "تتطلب هذه المهمة التمييز بين الألوان. يمكنك تخطي المهمة.",
        "Start": "بدء",
        "Skip task": "تخطي المهمة",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "جرّب عجلة الألوان. يبقى اللون الهدف ظاهرًا هنا. اضغط على اللون المطابق له، ثم اختر «تأكيد اللون».",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "يمكنك أيضًا السحب على الحلقة. من لوحة المفاتيح، تحرك مفاتيح الأسهم الاختيار بدءًا من أعلى العجلة بخطوات صغيرة، ومع المفتاح Shift بخطوات أكبر. للتأكيد، اضغط على المفتاح Enter أو على مفتاح المسافة.",
        "Get ready …": "استعد…",
        "Try-out": "مثال تمهيدي",
        "Practice": "تدريب",
        "Block ": "الكتلة ",
        " of 2": " من 2",
        "Colour wheel": "عجلة الألوان",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "لاختيار اللون: مفاتيح الأسهم. للتأكيد: المفتاح Enter أو مفتاح المسافة.",
        "Confirm colour": "تأكيد اللون",
        "Target": "اللون الهدف",
        "Your colour": "اختيارك",
        "Deviation: ": "الانحراف: ",
        "° on the colour wheel": "° على عجلة الألوان",
        "No confirmed colour recorded": "لم يُسجل لون مؤكد",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "اختر لونًا على العجلة وأكّده خلال 8 ثوانٍ.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "تبدأ الآن 6 محاولات تدريبية بتوقيت المهمة الفعلية. بعد كل محاولة يظهر اللون الهدف واختيارك ومقدار الانحراف.",
        "Start practice": "بدء التدريب",
        "Now 48 trials follow. You will get a summary only at the end.": "تبدأ الآن 48 محاولة. يظهر ملخص النتيجة في النهاية فقط.",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء إحدى المحاولات. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "تقرير اللون المتصل: لونان أو ستة ألوان",
        "Continuous colour report: two or four colours": "تقرير اللون المتصل: لونان أو أربعة ألوان",
        "You skipped the task. Your participation is counted.": "تخطيت المهمة. تُحتسب مشاركتك.",
        "Your additional deviation with 6 colours is": "انحرافك الإضافي عند 6 ألوان هو",
        "Your additional deviation with 4 colours is": "انحرافك الإضافي عند 4 ألوان هو",
        ": the mean deviation on the colour wheel with six colours minus that with two.": ": متوسط الانحراف على عجلة الألوان عند ستة ألوان ناقص متوسطه عند لونين.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": ": متوسط الانحراف على عجلة الألوان عند أربعة ألوان ناقص متوسطه عند لونين.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "تصف هذه القيمة هذه المشاركة وحدها. مهمة قصيرة كهذه لا تُظهر عددًا ثابتًا من الخانات في الذاكرة.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "تتطلب المقارنة 16 إجابة مؤكدة وصالحة تقنيًا على الأقل عند لونين، وكذلك 16 إجابة عند ستة ألوان.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "تتطلب المقارنة 16 إجابة مؤكدة وصالحة تقنيًا على الأقل عند لونين، وكذلك 16 إجابة عند أربعة ألوان.",
        "Additional deviation with 6 colours": "الانحراف الإضافي عند 6 ألوان",
        "Additional deviation with 4 colours": "الانحراف الإضافي عند 4 ألوان",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "تُخطيت المهمة",
        "fewer than 16 valid answers with 2 or 6 colours": "أقل من 16 إجابة صالحة لأحد عددي الألوان (2 أو 6)",
        "fewer than 16 valid answers with 2 or 4 colours": "أقل من 16 إجابة صالحة لأحد عددي الألوان (2 أو 4)",
        "6 minus 2 colours": "القيمة عند 6 ألوان ناقص القيمة عند 2",
        "4 minus 2 colours": "القيمة عند 4 ألوان ناقص القيمة عند 2",
        "2 colours": "عدد الألوان: 2",
        "6 colours": "عدد الألوان: 6",
        "4 colours": "عدد الألوان: 4",
        "mean deviation; valid": "متوسط الانحراف؛ الإجابات الصالحة:",
        "of 24": "من 24",
        "Your answers by the size of the deviation (share of your valid answers)": "إجاباتك حسب مقدار الانحراف (نسبتها من إجاباتك الصالحة)",
        "Deviation": "الانحراف",
        "Omissions:": "حالات الإغفال:",
        "(2 colours),": "(عدد الألوان: 2)،",
        "(6 colours); technically invalid:": "(عدد الألوان: 6)؛ محاولات مستبعدة لسبب تقني:",
        "(4 colours); technically invalid:": "(عدد الألوان: 4)؛ محاولات مستبعدة لسبب تقني:",
        "(6 colours).": "(عدد الألوان: 6).",
        "(4 colours).": "(عدد الألوان: 4).",
        "Degrees refer to the colour wheel, not to visual angle.": "الدرجات هنا هي درجات عجلة الألوان، وليست درجات الزاوية البصرية."
    })
} satisfies TaskRuntimeCopyEntry
