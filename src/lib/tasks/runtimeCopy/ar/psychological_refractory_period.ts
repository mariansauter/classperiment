import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "شكل وسهم",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "في كل محاولة يظهر رمزان بفاصل قصير: أولًا شكل على اليسار، ثم سهم على اليمين. حدد الاثنين: الشكل أولًا دائمًا، ثم اتجاه السهم.",
        "Shape with your left hand: D for a circle, F for a square.": "الشكل باليد اليسرى: المفتاح D للدائرة، المفتاح F للمربع.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "السهم باليد اليمنى: المفتاح J للسهم الذي يشير إلى اليسار، المفتاح K للسهم الذي يشير إلى اليمين.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "على الهاتف: أمسكه في الوضع العمودي، واضغط بالإبهام الأيسر للشكل وبالإبهام الأيمن للسهم. على الحاسوب المحمول: استخدم المفاتيح، لا الفأرة.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "حدد الشكل فور ظهوره ولا تنتظر السهم. ثم حدد اتجاه السهم بأقصى سرعة ودقة ممكنة.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "تبدأ المهمة بتدريب من 8 محاولات مع تغذية راجعة. بعد ذلك تأتي 80 محاولة في كتلتين بينهما استراحة قصيرة. تستغرق المهمة كلها نحو 4 دقائق."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "تدريب · المحاولة ",
        " of 8": " من 8",
        "Block ": "الكتلة ",
        " of 2 · trial ": " من 2 · المحاولة ",
        " of 40": " من 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "دائرة (D)",
        "Square (F)": "مربع (F)",
        "Arrow pointing left (J)": "سهم إلى اليسار (J)",
        "Arrow pointing right (K)": "سهم إلى اليمين (K)",
        // the feedback lines, verbatim
        "Correct": "صحيح",
        "Shape: wrong key": "الشكل: مفتاح خاطئ",
        "Arrow: wrong key": "السهم: مفتاح خاطئ",
        "Shape first, then the arrow": "الشكل أولًا، ثم السهم",
        "Too slow": "إجابة متأخرة",
        "Too early": "إجابة مبكرة",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "إجابتان في الوقت نفسه تقريبًا. حدد الشكل فورًا ولا تنتظر السهم",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "لا تُحتسب الإجابتان بمؤشر واحد. استخدم المفاتيح D، F، J، K أو إصبعين",
        // the screens, verbatim
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        "Practice is over: ": "انتهى التدريب. المحاولات الصحيحة تمامًا: ",
        " of 8 trials were fully correct.": " من 8.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "يبدأ الآن الجزء الأساسي: 80 محاولة في كتلتين. من الآن فصاعدًا لا تظهر التغذية الراجعة إلا بعد الأخطاء، أو إذا جاءت الإجابتان في الوقت نفسه تقريبًا.",
        "Start the main part": "بدء الجزء الأساسي",
        "Repeat practice": "إعادة التدريب",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "استراحة. انتهت الكتلة 1 من 2. تذكير: حدد الشكل فور ظهوره، ثم اتجاه السهم.",
        "Continue": "متابعة",
        "The task is paused. The last trial does not count.": "توقفت المهمة مؤقتًا. لا تُحتسب المحاولة الأخيرة.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "توقفت المهمة مؤقتًا.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "توقفت المهمة مؤقتًا. تحقق من أن المساحة الرمادية وأزرار الاستجابة الأربعة ظاهرة بالكامل.",
        "Resume": "استئناف",
        "Done – thank you!": "انتهت المهمة، شكرًا لك!",
        // "End task" and its dialog, verbatim
        "End task": "إنهاء المهمة",
        "End the task? Your answers so far will then not count towards the class result.": "إنهاء المهمة؟ لن تُحتسب إجاباتك السابقة في نتيجة الصف.",
        "Keep going": "متابعة",
        "End": "إنهاء",
        "The question about ending appears after this trial.": "يظهر السؤال عن إنهاء المهمة بعد هذه المحاولة."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "فترة الجموح النفسية (PRP): مهمتان متتاليتان بسرعة",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early. This round gives no PRP effect.": "أنهيت المهمة مبكرًا. لا يمكن حساب تأثير PRP من هذه الجولة.",
        "It does not count towards the class result.": "لا تُحتسب هذه الجولة في نتيجة الصف.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "السهم عند الفاصل 50 ms",
        "Arrow at a 950 ms interval": "السهم عند الفاصل 950 ms",
        "Your PRP effect": "تأثير PRP لديك",
        "Shape at 50 / 950 ms": "الشكل عند 50 / 950 ms",
        "Correct: shape / arrow": "صحيح: الشكل / السهم",
        "Answered almost at the same time": "إجابتان في الوقت نفسه تقريبًا",
        "missing": "غير متاح",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "وسيط زمن الرجع لديك عند الفواصل الأربعة، محسوبًا لكل رمز من لحظة ظهوره",
        "Shape (first)": "الشكل (أولًا)",
        "Arrow (second)": "السهم (ثانيًا)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "يحتاج حساب تأثير PRP لديك إلى مزيد من المحاولات الصالحة: 8 محاولات على الأقل عند كل فاصل، تكون فيها الإجابتان صحيحتين، والشكل أولًا، دون أن تأتي الإجابتان في الوقت نفسه، ودون أن تكون كلتاهما بالفأرة أو القلم.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "احتجت لتحديد اتجاه السهم إلى الوقت نفسه عند الفاصل 50 ms وعند الفاصل 950 ms (الوسيط، محسوبًا من ظهور السهم).",
        "At a 50 ms interval you needed ": "عند الفاصل 50 ms احتجت لتحديد اتجاه السهم إلى ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms أكثر مما احتجت إليه عند الفاصل 950 ms (الوسيط، محسوبًا من ظهور السهم).",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms أقل مما احتجت إليه عند الفاصل 950 ms (الوسيط، محسوبًا من ظهور السهم).",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "كانت هذه إعادة للمهمة على هذا الجهاز: تظهر قيمك هنا، لكن الجولة الأولى وحدها تُحتسب في نتيجة الصف.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "معظم إجاباتك كانت بالفأرة أو القلم. استخدام مؤشر واحد للمهمتين يزيد من تأخر الإجابة الثانية.",
        "That is why this round does not count towards the class result.": "لذلك لا تُحتسب هذه الجولة في نتيجة الصف."
    })
} satisfies TaskRuntimeCopyEntry
