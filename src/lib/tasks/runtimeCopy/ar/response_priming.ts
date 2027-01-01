import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "أسهم وأنماط",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "في كل محاولة يظهر سهم كبير فوق وسط الشاشة أو تحته. حدد اتجاهه بأقصى سرعة ودقة ممكنة: المفتاح F لليسار، المفتاح J لليمين. على الهاتف، اضغط على الزر الأيسر أو الأيمن أسفل الصورة.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "أبقِ نظرك على الوسط. قبل السهم الكبير بقليل يومض هناك سهم صغير في كل مرة، وغالبًا ما يتبعه نمط من الخطوط. لا يدل السهم الصغير على اتجاه السهم الكبير: حدد اتجاه السهم الكبير وحده.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "في البداية 12 محاولة تدريبية مع تغذية راجعة. بعدها 168 محاولة في كتلتين بينهما استراحة قصيرة، وفي النهاية جزء قصير من 24 محاولة عن السهم الصغير. مدة المهمة كلها نحو 6 دقائق.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 محاولة تدريبية، ثم 168 محاولة (عدد الكتل: 2) و24 محاولة عن السهم الصغير",
        // the preview's captions and the fields' words
        "small arrow": "سهم صغير",
        "pattern": "نمط",
        "large arrow (above or below)": "سهم كبير (أعلى أو أسفل)",
        "left": "يسار",
        "right": "يمين"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "سهم صغير",
        "pattern": "نمط",
        "large arrow (above or below)": "سهم كبير (أعلى أو أسفل)",
        "left": "يسار",
        "right": "يمين",
        // the fields' accessible names
        "Left (F)": "يسار (F)",
        "Right (J)": "يمين (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "ما اتجاه السهم الصغير؟",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "ضع جهازك على سطح ثابت أو أمسكه دون تحريك. لا تخفض سطوع الشاشة كثيرًا، ولا تغيّره أثناء المهمة.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "تعذّر عرض السهم الخاطف بدقة. أغلق النوافذ الأخرى المفتوحة أو جرّب المهمة على جهاز آخر.",
        "Turn off power-saving mode.": "أوقف وضع توفير الطاقة.",
        "Try again": "إعادة المحاولة",
        "Skip today": "تخطي المهمة اليوم",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "لم يكن العرض الخاطف منتظمًا. أغلق النوافذ الأخرى، وأوقف وضع توفير الطاقة، وأبقِ هذه الصفحة ظاهرة على الشاشة.",
        "Continue when you are ready.": "تابع متى شئت.",
        "Continue": "متابعة",
        // the practice end (the score in its own text node)
        "Practice is over: ": "انتهى التدريب. المحاولات الصحيحة: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " من 12. الآن 168 محاولة في كتلتين بينهما استراحة قصيرة. من الآن فصاعدًا تظهر التغذية الراجعة بعد الأخطاء فقط.",
        "Start the main part": "بدء الجزء الأساسي",
        "Repeat practice": "إعادة التدريب",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "استراحة. انتهت الكتلة 1 من 2. واصل تحديد اتجاه السهم الكبير وحده، بأقصى سرعة ودقة ممكنة.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "اقتربت النهاية. بقيت 24 محاولة بمهمة مختلفة. كان السهم الصغير موجودًا في كل محاولة، حتى عند ظهور النمط. انتبه الآن إلى السهم الصغير في الوسط: بعد كل محاولة يظهر سؤال عن اتجاهه. إذا تعذّرت عليك رؤيته، فخمّن. مهلة كل إجابة 4 ثوانٍ، ولا حاجة هنا إلى السرعة. لا داعي إلى تحديد اتجاه السهم الكبير.",
        "Start the identification part": "بدء جزء السهم الصغير",
        "Done – thank you!": "انتهت المهمة، شكرًا لك!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "استعد…",
        "Practice · trial ": "تدريب · المحاولة ",
        " of 12": " من 12",
        "Identification · trial ": "السهم الصغير · المحاولة ",
        " of 24": " من 24",
        "Block ": "الكتلة ",
        " of 2 · trial ": " من 2 · المحاولة ",
        " of 84": " من 84",
        // the feedback line
        "Correct": "صحيح",
        "Wrong direction": "الاتجاه الخطأ",
        "Too early": "إجابة مبكرة",
        "Too slow": "إجابة متأخرة",
        "No answer recorded": "لم تُسجل إجابة",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "توقفت المهمة مؤقتًا.",
        "The last trial does not count.": "لا تُحتسب المحاولة الأخيرة.",
        "To continue, set the zoom back to how it was when this block began.": "للمتابعة، أعد نسبة التكبير إلى ما كانت عليه عند بداية هذه الكتلة.",
        "Resume": "استئناف",
        // "End task" and its two dialogs, verbatim
        "End task": "إنهاء المهمة",
        "End the task? Your answers so far will then not count towards the class result.": "إنهاء المهمة؟ لن تُحتسب إجاباتك السابقة في نتيجة الصف.",
        "End the identification part? Your answers from the main part stay saved.": "إنهاء جزء السهم الصغير؟ تبقى إجاباتك في الجزء الأساسي محفوظة.",
        "Keep going": "متابعة",
        "End": "إنهاء",
        "The question about ending appears after this trial.": "يظهر السؤال عن إنهاء المهمة بعد هذه المحاولة."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "تهيئة الاستجابة بالأسهم: مثيرات مهيئة ظاهرة ومحجوبة",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "عرضت الشاشة أقل من 50 إطارًا في الثانية، ولذلك تعذّر عرض الأسهم الخاطفة بدقة.",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early. This round gives no priming effect.": "أنهيت المهمة مبكرًا. لا يمكن حساب تأثير التهيئة من هذه الجولة.",
        "It does not count towards the class result.": "لا تُحتسب هذه الجولة في نتيجة الصف.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "دون نمط",
        "Pattern with the large arrow": "النمط مع السهم الكبير",
        "Pattern before the large arrow": "النمط قبل السهم الكبير",
        "opposite minus same direction": "الاتجاه المعاكس − الاتجاه نفسه",
        "Small arrow identified – with pattern": "تحديد السهم الصغير: مع النمط",
        "Small arrow identified – without pattern": "تحديد السهم الصغير: دون نمط",
        "Large arrow correct": "إجابات صحيحة: السهم الكبير",
        " of ": " من ",
        // the table
        "Your response times (median, ms)": "أزمنة الرجع لديك (الوسيط، ms)",
        "Condition": "الشرط",
        "same direction": "الاتجاه نفسه",
        "opposite direction": "الاتجاه المعاكس",
        "difference": "الفرق",
        "no pattern": "دون نمط",
        "pattern with the large arrow": "النمط مع السهم الكبير",
        "pattern before the large arrow": "النمط قبل السهم الكبير",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "تحتاج قيمك إلى مزيد من المحاولات الصالحة: في كل من الشرطين اللذين يظهر فيهما النمط 22 إجابة صحيحة على الأقل من 36 خلال 1.5 ثانية، للاتجاه نفسه وللاتجاه المعاكس كل على حدة.",
        "When the pattern came together with the large arrow, your median answer was ": "عندما ظهر النمط مع السهم الكبير، كان الفرق في وسيط زمن الرجع لديك ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms: كانت إجاباتك أبطأ عندما أشار السهم الصغير إلى الاتجاه المعاكس منها عندما أشار إلى الاتجاه نفسه.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms: كانت إجاباتك أسرع عندما أشار السهم الصغير إلى الاتجاه المعاكس منها عندما أشار إلى الاتجاه نفسه.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "عندما ظهر النمط مع السهم الكبير، لم يختلف وسيط زمن الرجع لديك، سواء أشار السهم الصغير إلى الاتجاه نفسه أو إلى الاتجاه المعاكس.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "لحساب قيمتك دون نمط يلزم مزيد من المحاولات الصالحة (6 على الأقل من 12 لكل اتجاه).",
        "You identified the small arrow with the pattern correctly in ": "إجاباتك الصحيحة عن اتجاه السهم الصغير مع النمط: ",
        " trials (": " (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%). التخمين وحده يعطي النصف في المتوسط. وإذا قلّت الإجابات الصحيحة، فهذا لا يدل على أن السهم الصغير لم يكن مرئيًا لك. عدد المحاولات هنا ",
        " trials are too few for that.": " فقط، وهذا لا يكفي لمثل هذا الاستنتاج.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "كانت هذه إعادة للمهمة على هذا الجهاز: تظهر قيمك هنا، لكن الجولة الأولى وحدها تُحتسب في نتيجة الصف.",
        "You ended the part about the small arrow; there are no values for it.": "أنهيت جزء السهم الصغير مبكرًا، ولذلك لا توجد قيم له."
    })
} satisfies TaskRuntimeCopyEntry
