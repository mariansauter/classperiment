import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "تحريك الكلمات",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "تظهر كلمات إيجابية وكلمات سلبية. المطلوب، بحسب القسم، تقريب بعض الكلمات وإبعاد بعضها الآخر. عند التقريب تكبر الكلمة، وعند الإبعاد تصغر. استخدم المفاتيح أو حقول الإجابة المعروضة بأقصى سرعة ودقة ممكنة. معنى المفاتيح والحقول ثابت، أما قاعدة الكلمات الإيجابية والسلبية فتتغير بعد القسم الأول. قبل كل قسم تدريب قصير.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "حقلا الإجابة أسفل الإطار، أحدهما فوق الآخر: الحقل العلوي يُبعد الكلمة، والحقل السفلي يقرّبها. على لوحة المفاتيح، استخدم باليد اليمنى المفتاح O (إبعاد) والمفتاح M (تقريب)، أو باليد اليسرى المفتاح E (إبعاد) والمفتاح C (تقريب). التزم طوال المهمة بطريقة إجابة واحدة: المفاتيح، أو الفأرة أو لوحة اللمس، أو الإصبع، أو القلم.",
        "2 × 8 practice words and 2 sections of 64 words": "كلمات التدريب: 2 × 8. الأقسام: 2، في كل قسم 64 كلمة",
        // the example on the instructions page
        "Bring closer": "تقريب",
        "Move away": "إبعاد"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "تقريب",
        "Move away": "إبعاد",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "قرّب الكلمات الإيجابية، وأبعِد الكلمات السلبية.",
        "Move positive words away; bring negative words closer.": "أبعِد الكلمات الإيجابية، وقرّب الكلمات السلبية.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "الحقل العلوي، المفتاح O أو E: إبعاد. الحقل السفلي، المفتاح M أو C: تقريب.",
        "Upper field: move away. Lower field: bring closer.": "الحقل العلوي: إبعاد. الحقل السفلي: تقريب.",
        // the start screen
        "The explanation and the results follow after the joint release.": "يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "Section 1 of 2 follows this rule:": "قاعدة القسم 1 من 2:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "التزم طوال المهمة بطريقة إجابة واحدة: المفاتيح، أو الفأرة أو لوحة اللمس، أو الإصبع، أو القلم.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "أولًا تدريب من 8 كلمات، ثم القسم 1 وفيه 64 كلمة.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "يجب أن تظهر القاعدة والإطار والحقلان كاملةً على الشاشة. مرّر الصفحة أو كبّر النافذة، ثم حاول من جديد.",
        "Start practice": "بدء التدريب",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "استعد…",
        "Practice": "تدريب",
        "Trial ": "المحاولة ",
        " of 8": " من 8",
        "Section ": "القسم ",
        " of 2": " من 2",
        " of 128": " من 128",
        // the specification's practice feedback
        "Correct": "صحيح",
        "Other movement": "الحركة الأخرى",
        "Please answer faster": "أجب بسرعة أكبر",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "كان عدد الإجابات الصحيحة في الوقت المحدد أقل من 6 من 8. اقرأ القاعدة مرة أخرى: يُعاد التدريب مرة واحدة بترتيب جديد.",
        "Repeat practice": "إعادة التدريب",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "كان عدد الإجابات الصحيحة في الوقت المحدد أقل من 6 من 8 مرة أخرى، ولذلك تنتهي المهمة هنا دون مقارنة أساسية صالحة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Continue": "متابعة",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "انتهى التدريب. يبدأ الآن القسم 1 من 2 وفيه 64 كلمة. من الآن فصاعدًا لا يظهر هل كانت الإجابة صحيحة أم لا.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "انتهى التدريب. يبدأ الآن القسم 2 من 2 وفيه 64 كلمة. من الآن فصاعدًا لا يظهر هل كانت الإجابة صحيحة أم لا.",
        "Start section 1 of 2": "بدء القسم 1 من 2",
        "Start section 2 of 2": "بدء القسم 2 من 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "انتهى القسم 1 من 2. يمكنك أخذ استراحة قصيرة. تابع متى شئت.",
        "New rule for section 2:": "القاعدة الجديدة للقسم 2:",
        "The movement fields keep their meaning; the word rule changes.": "معنى حقلي الحركة لا يتغير، أما قاعدة الكلمات فتتغير.",
        "First you practise the new rule with 8 words.": "أولًا تدريب من 8 كلمات على القاعدة الجديدة.",
        "New rule read – start practice": "قرأت القاعدة الجديدة: بدء التدريب",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "أجبت بطريقة مختلفة عن طريقتك السابقة. استخدم من الآن فصاعدًا طريقة إجابة واحدة. تابع متى شئت.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "أجبت بطريقة مختلفة عن طريقتك السابقة. لا تُحتسب هذه المحاولة. استخدم من الآن فصاعدًا طريقة إجابة واحدة. تابع متى شئت.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "سابقًا:",
        ". Now:": ". الآن:",
        "the keys": "المفاتيح",
        "the mouse or touchpad": "الفأرة أو لوحة اللمس",
        "your finger": "الإصبع",
        "a pen": "القلم",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء عرض كلمة. تُعد هذه المحاولة التدريبية غير صحيحة. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء عرض كلمة. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة أثناء عرض كلمة. تُعد هذه المحاولة التدريبية غير صحيحة. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة أثناء عرض كلمة. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة. تابع متى شئت.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "انتهت المهمة. ستُناقش النتائج في المحاضرة.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "الإقدام والإحجام: صيغة بتكبير الكلمات",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "في مرتي التدريب قبل القسم 1، كان عدد الإجابات الصحيحة في الوقت المحدد أقل من 6 من 8، ولذلك لم تُجرَ المقارنة الأساسية.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "في مرتي التدريب قبل القسم 2، كان عدد الإجابات الصحيحة في الوقت المحدد أقل من 6 من 8، ولذلك لم تُجرَ المقارنة الأساسية.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        // the specification's personal text
        "Your observed mapping difference is ": "الفرق الملاحظ لديك بين القاعدتين هو ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "تصف هذه القيمة أداء المهمة بهذه الكلمات والقواعد وبطريقة الإجابة التي استخدمتها. وليست تشخيصًا لميلك إلى الإقدام أو الإحجام.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "لم تكتمل المحاولات الأساسية كلها وعددها 128، ولذلك لا تُحسب لك قيمة للمقارنة.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "في شرط واحد على الأقل من الشروط الأربعة أقل من 16 إجابة قابلة للاستخدام، ولذلك لا تُحسب لك قيمة للمقارنة.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "الفرق I − C",
        "non-matching minus matching rule": "غير المتوافقة − المتوافقة",
        "Matching rule (C)": "القاعدة المتوافقة (C)",
        "positive closer, negative away": "تقريب الإيجابية، إبعاد السلبية",
        "Non-matching rule (I)": "القاعدة غير المتوافقة (I)",
        "positive away, negative closer": "إبعاد الإيجابية، تقريب السلبية",
        "Main trials": "المحاولات الأساسية",
        "of 128": "من 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "شروطك الأربعة: وسيط الأزمنة القابلة للاستخدام، والإجابات الأولى الصحيحة، وعدد المحاولات لكل سبب",
        "Condition": "الشرط",
        "Median": "الوسيط",
        "Correct": "صحيح",
        "Usable": "قابلة للاستخدام",
        "Other movement": "الحركة الأخرى",
        "Over 2000 ms": "أكثر من 2000 ms",
        "Under 200 ms": "أقل من 200 ms",
        "Technical": "سبب تقني",
        "Positive · bring closer": "إيجابية · تقريب",
        "Positive · move away": "إيجابية · إبعاد",
        "Negative · bring closer": "سلبية · تقريب",
        "Negative · move away": "سلبية · إبعاد",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "قابلة للاستخدام: الإجابات الأولى الصحيحة من 200 إلى 2000 ms في المحاولات السليمة تقنيًا. يلزم 16 منها على الأقل لكل شرط.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "صحيح: الإجابات الأولى الصحيحة في المحاولات السليمة تقنيًا، أيًا كان زمنها.",
        "Presses during the cross (ignored):": "عدد الضغطات أثناء عرض علامة + (لا تُحتسب):",
        "Input:": "طريقة الإجابة:",
        "keys": "المفاتيح",
        "touch": "اللمس",
        "mouse": "الفأرة",
        "pen": "القلم",
        "mixed": "أكثر من طريقة",
        "none": "لا توجد"
    })
} satisfies TaskRuntimeCopyEntry
