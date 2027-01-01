import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "اكتشاف الخطوط",
        "Decide which way the stripes were tilted.": "حدد اتجاه ميل الخطوط.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "انظر إلى النقطة في الوسط. بعدها يظهر نمط من الخطوط لفترة وجيزة جدًا. حدد هل الخطوط مائلة إلى اليسار أم إلى اليمين. إذا كان الاتجاه غير واضح لك، فاختر أحد الاتجاهين على أي حال. أجب فور ظهور زري الإجابة.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "لليسار اضغط على المفتاح F، لليمين اضغط على المفتاح J، أو اضغط على أحد الزرين أسفل المساحة الرمادية.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "تبدأ المهمة بتدريب من 8 محاولات مع تغذية راجعة. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "8 practice trials, then 60 trials in 2 blocks": "محاولات تدريبية: 8، محاولات أساسية: 60، كتل: 2"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "ضع جهازك على سطح ثابت. لا تغيّر سطوع الشاشة ولا إعدادات العرض أثناء المهمة.",
        "Start 8 practice trials": "بدء 8 محاولات تدريبية",
        "Skip task": "تخطي المهمة",
        "Get ready …": "استعد…",
        "Practice trial ": "المحاولة التدريبية ",
        " of 8": " من 8",
        "Trial ": "المحاولة ",
        " of 60": " من 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "مائلة إلى اليسار",
        "Tilted right": "مائلة إلى اليمين",
        "Correct": "صحيح",
        "Correct answer:": "الإجابة الصحيحة:",
        "No answer recorded.": "لم تُسجل إجابة.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "انتهى التدريب. تبدأ الآن 60 محاولة دون تغذية راجعة، مع استراحة قصيرة بعد 30 محاولة.",
        "Start 60 trials": "بدء 60 محاولة",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء إحدى المحاولات. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "للمتابعة، أعد نسبة التكبير إلى ما كانت عليه في بداية هذه الكتلة.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "أنماط غابور: تباين الصورة وإمكانية الكشف",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "نسبة إجاباتك الصحيحة عند كل من المستويات الستة لتباين الصورة. لكل مستوى عشر إجابات فقط، ولذلك تتذبذب القيم كثيرًا. هذه المهمة ليست فحصًا للنظر.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "يتطلب منحنى الصف 8 إجابات صالحة على الأقل عند كل مستوى من مستويات تباين الصورة.",
        "The task was ended early.": "أُنهيت المهمة مبكرًا.",
        "Correct answers, mean of the six levels": "الإجابات الصحيحة، متوسط المستويات الستة",
        "chance level: 50 %": "مستوى المصادفة: 50%",
        "Valid answers": "الإجابات الصالحة",
        "of 60": "من 60",
        "No answer in time": "لا إجابة في الوقت المحدد",
        "Technical failures": "أعطال تقنية",
        "Your answers per nominal image contrast": "إجاباتك حسب تباين الصورة الاسمي",
        "Contrast": "تباين الصورة",
        "Correct": "صحيح",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "تصف النسب المئوية ملف الصورة (تباين الصورة الاسمي)، لا ما وصل إلى عينيك: الشاشة والسطوع ومسافة المشاهدة ومدة العرض تغيّر ما يمكن رؤيته."
    })
} satisfies TaskRuntimeCopyEntry
