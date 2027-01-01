import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "أشكال متشابهة وتوقعات متشابهة",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "لاحظ ما يحدث بعد الدوائر. قدّر لكل دائرة احتمال ظهور نجمة بعدها. يمكنك معرفة العلاقة بين الدوائر والنجمة مما يظهر على الشاشة. لا يتوقف ظهور النجمة على إجابتك.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "اضغط أو انقر على واحدة من النسب المئوية الإحدى عشرة من 0 إلى 100%، أو انتقل إليها بمفاتيح الأسهم ثم اضغط على المفتاح Enter. يُحتسب اختيارك الأول.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "المحاولات التدريبية: 2. ثم مرحلة تعلم من 32 دائرة، ثم اختبار من 28 مقارنة"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "ما احتمال ظهور نجمة الآن؟",
        "How likely would a star be with this circle?": "ما احتمال ظهور نجمة مع هذه الدائرة؟",
        "0 % – certainly no star": "0%: بالتأكيد لن تظهر نجمة",
        "100 % – certainly a star": "100%: بالتأكيد ستظهر نجمة",
        "Star appeared": "ظهرت نجمة",
        "No star": "لم تظهر نجمة",
        "Your choice is saved.": "حُفظ اختيارك.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "أولًا محاولتان تدريبيتان بمربع. لا تُحتسبان في النتيجة.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "اضغط أو انقر على نسبة مئوية، أو انتقل إليها بمفاتيح الأسهم ثم اضغط على المفتاح Enter.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "لم تتسع الشاشة للدائرة والمقياس كاملين. تحقق من حجم النافذة ونسبة التكبير، ثم ابدأ من جديد.",
        // the specification's buttons
        "Try the procedure": "جرّب سير المهمة",
        "Start the learning phase": "بدء مرحلة التعلم",
        "Start the test": "بدء الاختبار",
        "Skip task": "تخطي المهمة",
        "Continue": "متابعة",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "المحاولة التدريبية ",
        " of 2": " من 2",
        "Trial ": "المحاولة ",
        " of 32": " من 32",
        "Comparison ": "المقارنة ",
        " of 28": " من 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "توقف التدريب مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت أمامها نافذة أخرى. ستُعرض هذه المحاولة التدريبية مرة أخرى.",
        "The practice is over. Now the learning phase with circles follows.": "انتهى التدريب. تبدأ الآن مرحلة التعلم بالدوائر.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "لاحظ ما يحدث بعد كل دائرة، وقدّر في كل مرة احتمال ظهور نجمة. أبقِ الصفحة ظاهرة على الشاشة حتى النهاية، ولا تغيّر حجم النافذة ولا نسبة التكبير.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "تظهر الآن دوائر بأحجام معروفة وأحجام جديدة. قدّر احتمال ظهور نجمة مع كل حجم. لا يظهر في هذا الجزء هل كانت النجمة ستأتي أم لا.",
        "Run interrupted": "انقطعت المهمة",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "كانت الصفحة في الخلفية، أو ظهرت أمامها نافذة أخرى، أو تغيّر حجم النافذة أو نسبة التكبير. لذلك تنتهي المهمة هنا، ولا يدخل منحناها في نتائج الصف.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "عند تخطي المهمة تبقى هذه المشاركة غير مكتملة. تخطي المهمة؟",
        "The question follows after this trial.": "يظهر السؤال بعد هذه المحاولة."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "التمييز والتعميم: الحكم على دوائر متشابهة",
        "You skipped the task.": "تخطيت المهمة.",
        "You ended the task early. This run has no complete test curve.": "أنهيت المهمة مبكرًا. لا يوجد منحنى اختبار كامل لهذه المشاركة.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "انقطعت المهمة: كانت الصفحة في الخلفية، أو ظهرت أمامها نافذة أخرى، أو تغيّر حجم النافذة أو نسبة التكبير. لا يدخل منحناها في نتائج الصف، وتصف قيمك هذه المشاركة وحدها.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز (أي أن التعلم حدث من قبل). تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "في مرحلة التعلم ظهر حجمان فقط. في مشاركتك ظهرت النجمة دائمًا بعد الدائرة الصغيرة (40 px)، أي 16 من 16 مرة، ولم تظهر قط بعد الدائرة الكبيرة (130 px)، أي 0 من 16 مرة.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "في مرحلة التعلم ظهر حجمان فقط. في مشاركتك ظهرت النجمة دائمًا بعد الدائرة الكبيرة (130 px)، أي 16 من 16 مرة، ولم تظهر قط بعد الدائرة الصغيرة (40 px)، أي 0 من 16 مرة.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "في مرحلة التعلم الكاملة يظهر حجمان فقط. كان المقرر في مشاركتك أن تظهر النجمة دائمًا بعد الدائرة الصغيرة (40 px)، أي 16 من 16 مرة، وألا تظهر قط بعد الدائرة الكبيرة (130 px)، أي 0 من 16 مرة.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "في مرحلة التعلم الكاملة يظهر حجمان فقط. كان المقرر في مشاركتك أن تظهر النجمة دائمًا بعد الدائرة الكبيرة (130 px)، أي 16 من 16 مرة، وألا تظهر قط بعد الدائرة الصغيرة (40 px)، أي 0 من 16 مرة.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "الدائرة التي تأتي بعدها النجمة تُسمى CS+، والدائرة الأخرى تُسمى CS−. التفريق بين الدائرتين هو التمييز. في الاختبار أُضيفت خمسة أحجام جديدة بينهما. ونقل التوقع إلى الأحجام المشابهة هو التعميم. لم يُحدد للأحجام الجديدة احتمال لظهور النجمة، ولذلك لا توجد لها إجابة صحيحة أو خاطئة.",
        "Learning criterion (last 8 learning trials)": "معيار التعلم (آخر 8 محاولات تعلم)",
        "Reached.": "تحقق المعيار.",
        "Not reached.": "لم يتحقق المعيار.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "لا يمكن تحديد حالة التعلم لأن بعض التقديرات ناقصة.",
        "No complete learning phase.": "لم تكتمل مرحلة التعلم.",
        "After the circle with the star: ": "بعد الدائرة التي تليها النجمة: ",
        " · after the other one: ": " · بعد الدائرة الأخرى: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "المعيار: 3 تقديرات على الأقل بعد كل من دائرتي التعلم، بمتوسط لا يقل عن 70% بعد الدائرة التي تليها النجمة، ولا يزيد على 30% بعد الدائرة الأخرى.",
        "Your expectations in the test": "توقعاتك في الاختبار",
        "Your expectation of a star per distance": "توقعك لظهور النجمة عند كل بُعد",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "البُعد من دائرتك التي تليها النجمة (0) إلى دائرة التعلم الأخرى (6)، وتحته القطر الخارجي للدائرة بوحدة px. المربعات المفرغة: حجما التعلم.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "يلزم لرسم المنحنى ثلاثة تقديرات على الأقل لكل حجم من الدوائر.",
        "No complete test.": "لم يكتمل الاختبار.",
        "Near minus far new sizes": "الأحجام الجديدة: القريبة − البعيدة",
        "points": "نقطة مئوية",
        "distances 1, 2 minus 4, 5": "البُعد 1، 2 − البُعد 4، 5",
        "Near new sizes (1, 2)": "أحجام جديدة قريبة (1، 2)",
        "Far new sizes (4, 5)": "أحجام جديدة بعيدة (4، 5)",
        "No choice in time": "لا اختيار في الوقت المحدد",
        "learning phase ": "مرحلة التعلم ",
        " · test ": " · الاختبار ",
        "These values describe this one run. They are not a diagnosis or a grade.": "تصف هذه القيم هذه المشاركة وحدها. وليست تشخيصًا ولا علامة دراسية."
    })
} satisfies TaskRuntimeCopyEntry
