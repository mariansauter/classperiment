import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "إلى أين يشير السهم؟",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "يظهر سهم صغير لفترة وجيزة في الوسط. حدد اتجاهه بأقصى سرعة ودقة ممكنة: المفتاح F لليسار، المفتاح J لليمين. على الهاتف أو الجهاز اللوحي، اضغط على الزر الأيسر أو الأيمن أسفل الصورة. تظهر أحيانًا أشكال على الحافة لفترة وجيزة. لا علاقة لها بالمهمة، فانتبه إلى السهم فقط. في المهمة تدريب قصير وثلاثة أجزاء بينها استراحات، وتستغرق نحو ست دقائق.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "8 practice trials, then 3 parts with 180 trials in all": "8 محاولات تدريبية، ثم 3 أجزاء مجموع محاولاتها 180",
        // the example on the instructions page
        "A cross in the middle": "علامة + في الوسط",
        "Then the arrow: here to the left (F)": "ثم السهم: هنا إلى اليسار (F)",
        "left": "يسار",
        "right": "يمين"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "علامة + في الوسط",
        "Then the arrow: here to the left (F)": "ثم السهم: هنا إلى اليسار (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "يظهر سهم صغير لفترة وجيزة في الوسط. حدد اتجاهه بأقصى سرعة ودقة ممكنة: المفتاح F لليسار، المفتاح J لليمين. على الهاتف أو الجهاز اللوحي، اضغط على الزر الأيسر أو الأيمن أسفل الصورة. تظهر أحيانًا أشكال على الحافة لفترة وجيزة. لا علاقة لها بالمهمة، فانتبه إلى السهم فقط. في المهمة تدريب قصير وثلاثة أجزاء بينها استراحات، وتستغرق نحو ست دقائق.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "في الجزء الأخير تظهر بضع مرات بقعة داكنة كبيرة لفترة وجيزة (تغيّر واحد في كل مرة، دون وميض متكرر). يمكنك تخطي المهمة.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the answer fields
        "left": "يسار",
        "right": "يمين",
        // the status line (updated between two trials only)
        "Practice": "تدريب",
        " of 8": " من 8",
        "Part 1 of 3": "الجزء 1 من 3",
        " of 96": " من 96",
        "Part 2 of 3": "الجزء 2 من 3",
        " of 36": " من 36",
        "Part 3 of 3": "الجزء 3 من 3",
        " of 48": " من 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "صحيح",
        "Wrong side": "الجهة الخطأ",
        "Too slow": "إجابة متأخرة",
        "Too early": "إجابة مبكرة",
        "No answer recorded": "لم تُسجل إجابة",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "يبدأ الآن الجزء 1 من 3 (96 محاولة، دون تغذية راجعة). انتبه إلى السهم فقط.",
        "Start part 1": "بدء الجزء 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "كانت بعض إجابات التدريب خاطئة. تذكير: السهم إلى اليسار = F (الزر الأيسر)، السهم إلى اليمين = J (الزر الأيمن).",
        "Practise again": "إعادة التدريب",
        "Continue to part 1": "الانتقال إلى الجزء 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "انتهى الجزء 1. استراحة قصيرة. الجزء 2 من 3 (36 محاولة) يسير بالطريقة نفسها: انتبه إلى السهم فقط.",
        "Start part 2": "بدء الجزء 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "انتهى الجزء 2. الجزء 3 من 3 (48 محاولة) يسير بالطريقة نفسها. من حين إلى آخر تظهر بين سهمين بقعة في الوسط لفترة وجيزة، ولا تحتاج إلى إجابة.",
        "Start part 3": "بدء الجزء 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "الصورة وأزرار الاستجابة غير ظاهرة بالكامل. مرّر الصفحة حتى تظهر كلها، أو ضع الجهاز في الوضع العمودي، أو كبّر النافذة. ثم تابع.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "انقطعت المهمة لفترة وجيزة (الصفحة في الخلفية أو تغيّر حجم النافذة). لا تُحتسب هذه المحاولة. تأتي الآن المحاولة التالية.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "انقطعت المهمة لفترة وجيزة (الصفحة في الخلفية أو تغيّر حجم النافذة). تأتي الآن المحاولة التالية.",
        "Continue": "متابعة",
        // the end dialog (the specification's)
        "End task": "إنهاء المهمة",
        "End the task? Your answers so far are saved but only partly evaluated.": "إنهاء المهمة؟ تُحفظ إجاباتك السابقة، لكن لن يُحلل سوى جزء منها.",
        "Continue the task": "متابعة المهمة",
        "The dialog opens after this trial.": "يظهر السؤال عن إنهاء المهمة بعد هذه المحاولة.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "سؤال أخير: هل سبق لك أداء هذه المهمة (أسهم مع أشكال على الحافة) قبل هذه المرة، ولو في وقت سابق من اليوم أو لمجرد التجربة؟",
        "Yes": "نعم",
        "No": "لا",
        "Not sure": "لا أعرف",
        "Done": "تم",
        "Skip question": "تخطي السؤال",
        "Thank you! Your answers are saved.": "شكرًا لك! حُفظت إجاباتك."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "التعود والتحسس: التشتيت الناتج عن شكل يتكرر",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early.": "أنهيت المهمة مبكرًا.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "سبق عرض هذه المهمة على هذا الجهاز. تُحتسب مثل هذه المشاركات على حدة ولا تدخل في نتيجة الصف.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "التباطؤ بسبب الشكل في البداية (القسم 1)",
        "Slowing at the end of part 1 (section 4)": "التباطؤ في نهاية الجزء 1 (القسم 4)",
        "Decrease in slowing (section 1 minus 4)": "انخفاض التباطؤ (القسم 1 − القسم 4)",
        "New minus familiar shape (part 2)": "الشكل الجديد − الشكل المألوف (الجزء 2)",
        "After the large minus after the small patch (part 3)": "بعد البقعة الكبيرة − بعد الصغيرة (الجزء 3)",
        "Correct answers": "الإجابات الصحيحة",
        "Typical response time without a shape (median)": "زمن الرجع المعتاد لديك دون شكل (الوسيط)",
        "not reached (task ended earlier)": "غير متاح (أُنهيت المهمة قبل ذلك)",
        "not available (too few valid answers)": "غير متاح (الإجابات الصالحة قليلة)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "التباطؤ لديك بسبب الشكل (زمن الرجع مع الشكل − دون شكل، بوحدة ms): الجزء 1 حسب الأقسام، الجزء 2 مع الشكل المألوف والشكل الجديد، الجزء 3 بعد البقعة الصغيرة وبعد البقعة الكبيرة. يمثل الخط المتقطع القيمة صفر.",
        "Your slowing by the shape per part (ms)": "التباطؤ لديك بسبب الشكل في كل جزء (ms)",
        "familiar": "مألوف",
        "new": "جديد",
        "after small": "بعد الصغيرة",
        "after large": "بعد الكبيرة",
        "Part 1": "الجزء 1",
        "Part 2": "الجزء 2",
        "Part 3": "الجزء 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "الجزء 1، القسم 1",
        "Part 1, section 2": "الجزء 1، القسم 2",
        "Part 1, section 3": "الجزء 1، القسم 3",
        "Part 1, section 4": "الجزء 1، القسم 4",
        "Part 2, familiar shape": "الجزء 2، الشكل المألوف",
        "Part 2, new shape": "الجزء 2، الشكل الجديد",
        "Part 3, after the small patch": "الجزء 3، بعد البقعة الصغيرة",
        "Part 3, after the large patch": "الجزء 3، بعد البقعة الكبيرة",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "تستند قيمك الفردية إلى محاولات قليلة، ولذلك تتذبذب كثيرًا. القيمة السالبة ليست خطأ."
    })
} satisfies TaskRuntimeCopyEntry
