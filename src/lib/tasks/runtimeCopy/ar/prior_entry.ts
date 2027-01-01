import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "أولًا أم في الوقت نفسه؟",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "في كل محاولة يظهر إطاران على يسار علامة + وعلى يمينها. تظهر دائرة في أحد الإطارين ومربع في الآخر، بفارق زمني قصير أو في الوقت نفسه تمامًا.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "قبل ذلك بقليل يُميَّز أحد الإطارين: يصبح محيطه سميكًا للحظة. لا يدل هذا على الشكل الذي يظهر أولًا: كل من الشكلين، في الإطار المميز وفي الإطار الآخر، يظهر أولًا بالقدر نفسه.",
        "Keep your eyes on the cross in the middle during a trial.": "ثبّت نظرك على علامة + في الوسط أثناء المحاولة.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "المهمة جزءان. في أحدهما حدد أي الشكلين ظهر أولًا: المفتاح F للدائرة، المفتاح J للمربع. وفي الآخر حدد هل ظهر الشكلان في الوقت نفسه: المفتاح F يعني «في الوقت نفسه»، المفتاح J يعني «على التتابع». على الهاتف، أجب بالزرين أسفل الإطارين.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "السرعة غير مهمة، ومهلة كل إجابة 2.5 ثانية. إذا لم تكن الإجابة واضحة لك، فاختر بحسب انطباعك.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "قبل كل جزء 4 محاولات تدريبية مع تغذية راجعة، ثم 54 محاولة في كل جزء دون تغذية راجعة. مدة المهمة كلها نحو 5 دقائق.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "تظهر دائرة ومربع، على التتابع أو في الوقت نفسه."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "دائرة",
        "Square": "مربع",
        "Same time": "في الوقت نفسه",
        "In sequence": "على التتابع",
        "A circle and a square appear – one after the other or at the same time.": "تظهر دائرة ومربع، على التتابع أو في الوقت نفسه.",
        // the question line of a part
        "Which shape came first?": "أي الشكلين ظهر أولًا؟",
        "Did both come at the same time?": "هل ظهر الشكلان في الوقت نفسه؟",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "الجزء ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " من 2: أي الشكلين ظهر أولًا؟ اضغط على المفتاح F إذا ظهرت الدائرة أولًا، وعلى المفتاح J إذا ظهر المربع أولًا، أو اضغط على الزر المناسب. إذا بدا لك أنهما ظهرا في الوقت نفسه، فاختر بحسب انطباعك.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " من 2: هل ظهر الشكلان في الوقت نفسه؟ المفتاح F يعني «في الوقت نفسه»، المفتاح J يعني «على التتابع». أو اضغط على الزر المناسب.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "ثبّت نظرك على علامة + أثناء المحاولة. تمييز أحد الإطارين للحظة لا يدل على ترتيب الظهور.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the practice end (the score in its own text node)
        "Practice is over: ": "انتهى التدريب. المحاولات الصحيحة: ",
        " of 4 correct. Now 54 trials follow without feedback.": " من 4. الآن 54 محاولة دون تغذية راجعة.",
        "Start part 1": "بدء الجزء 1",
        "Start part 2": "بدء الجزء 2",
        "Repeat practice": "إعادة التدريب",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "انتهى الجزء 1. الآن يتغير السؤال.",
        "Done – thank you!": "انتهت المهمة، شكرًا لك!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "استعد…",
        " of 2 · practice · trial ": " من 2 · تدريب · المحاولة ",
        " of 4": " من 4",
        " of 2 · trial ": " من 2 · المحاولة ",
        " of 54": " من 54",
        // the feedback line
        "Correct": "صحيح",
        "The circle came first.": "ظهرت الدائرة أولًا.",
        "The square came first.": "ظهر المربع أولًا.",
        "Both came at the same time.": "ظهر الشكلان في الوقت نفسه.",
        "They came one after the other.": "ظهر الشكلان على التتابع.",
        "No answer recorded": "لم تُسجل إجابة",
        "Too early – wait for both shapes": "إجابة مبكرة. انتظر ظهور الشكلين",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء إحدى المحاولات. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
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
        "Prior entry: temporal order vs simultaneity judgments": "الدخول المسبق (prior entry): أحكام الترتيب مقابل أحكام التزامن",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early.": "أنهيت المهمة مبكرًا.",
        "This round does not count towards the class result.": "لا تُحتسب هذه الجولة في نتيجة الصف.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "الترتيب: الانزياح نحو الشكل المميز",
        "Simultaneity: shift towards the marked shape": "التزامن: الانزياح نحو الشكل المميز",
        "At 0 ms: marked shape chosen first": "عند 0 ms: اختيار الشكل المميز أولًا",
        "Order correct at 100 and 133 ms": "الترتيب صحيح عند 100 و133 ms",
        "missing": "غير متاح",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "إجاباتك حسب الفاصل الزمني",
        "Onset difference:": "الفاصل الزمني:",
        "marked shape first (+) or later (−) (ms)": "الشكل المميز أولًا (+) أو لاحقًا (−) (ms)",
        "Marked shape first": "الشكل المميز أولًا",
        "Answer ‘same time’": "الإجابة «في الوقت نفسه»",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "عندما ظهر الشكلان في الوقت نفسه، اخترت الشكل في الإطار المميز على أنه الأول في ",
        " % of the trials.": "% من المحاولات.",
        "Across all onset differences, you chose the marked shape as if it had come ": "بحساب جميع الفواصل الزمنية معًا، اخترت الشكل المميز كما لو أن ظهوره انزاح بمقدار ",
        " ms earlier.": " ms إلى وقت أبكر.",
        " ms later.": " ms إلى وقت لاحق.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "بحساب جميع الفواصل الزمنية معًا، لم يظهر في أحكامك عن الترتيب انزياح نحو الشكل المميز ولا نحو الشكل الآخر.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "تركزت إجاباتك «في الوقت نفسه» في المتوسط قرب النقطة التي يبلغ فيها الفاصل بين الشكلين ",
        " ms later": " ms ويأتي الشكل المميز لاحقًا",
        " ms earlier": " ms ويأتي الشكل المميز أولًا",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "تركزت إجاباتك «في الوقت نفسه» في المتوسط قرب النقطة التي يظهر فيها الشكلان في الوقت نفسه تمامًا.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "تحتاج قيمة الترتيب لديك إلى مزيد من الإجابات الصالحة: 3 على الأقل عند كل فاصل زمني، و40 من 54 على الأقل في المجموع.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "تعذّر حساب قيمة الترتيب لديك: عند الفاصلين الكبيرين (100 و133 ms) كان اختيارك للشكل الذي ظهر أولًا فعلًا أقل من المطلوب (أقل من 75%). ربما اختلط عليك المفتاحان.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "تعذّر حساب قيمة الترتيب لديك: تغيّر معدل الإطارات في جهازك أثناء الجزء، ولذلك لم تعد الفواصل الزمنية قابلة للمقارنة.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "تحتاج قيمة التزامن لديك إلى مزيد من الإجابات الصالحة: 3 على الأقل عند كل فاصل زمني، و40 من 54 على الأقل في المجموع.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "تعذّر حساب قيمة التزامن لديك: اخترت «في الوقت نفسه» بالقدر نفسه تقريبًا عند الفواصل الصغيرة والكبيرة، ولا يمكن تحديد نقطة وسطى من ذلك.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "تعذّر حساب قيمة التزامن لديك: تغيّر معدل الإطارات في جهازك أثناء الجزء، ولذلك لم تعد الفواصل الزمنية قابلة للمقارنة.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "كانت هذه إعادة للمهمة على هذا الجهاز: تظهر قيمك هنا، لكن الجولة الأولى وحدها تُحتسب في نتيجة الصف."
    })
} satisfies TaskRuntimeCopyEntry
