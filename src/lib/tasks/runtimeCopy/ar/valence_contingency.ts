import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "تصنيف الكلمات بسرعة",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "حدد بأقصى سرعة ودقة ممكنة هل تدل الكلمة السفلى على شيء سارّ أم غير سارّ. تظهر قبلها في كل مرة سلسلة حروف بلا معنى. صنّف الكلمة السفلى. تظهر المفاتيح المطلوبة في أسفل الشاشة.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "يمكنك أيضًا الضغط على المنطقتين في أسفل الشاشة. أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الكلمات. يمكنك تخطي المهمة في أي وقت.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 محاولة تدريبية، ثم 3 كتل في كل منها 48 محاولة، ثم 4 أسئلة قصيرة"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "سارّ",
        "Unpleasant": "غير سارّ",
        "pleasant": "سارّ",
        "unpleasant": "غير سارّ",
        "left": "يسار",
        "right": "يمين",
        "F or the left area: pleasant. J or the right area: unpleasant.": "المفتاح F أو المنطقة اليسرى: سارّ. المفتاح J أو المنطقة اليمنى: غير سارّ.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "المفتاح F أو المنطقة اليسرى: غير سارّ. المفتاح J أو المنطقة اليمنى: سارّ.",
        "Left area: pleasant. Right area: unpleasant.": "المنطقة اليسرى: سارّ. المنطقة اليمنى: غير سارّ.",
        "Left area: unpleasant. Right area: pleasant.": "المنطقة اليسرى: غير سارّ. المنطقة اليمنى: سارّ.",
        // the start screen
        "These six words appear. Sort each one into its category:": "تظهر هذه الكلمات الست. صنّف كل كلمة في فئتها:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "في البداية 12 محاولة تدريبية بالرمز XXXX، ثم 3 كتل في كل منها 48 محاولة، ثم 4 أسئلة قصيرة.",
        "Start 12 practice trials": "بدء 12 محاولة تدريبية",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "تدريب",
        "Trial ": "المحاولة ",
        " of 12": " من 12",
        "Block ": "الكتلة ",
        " of 3": " من 3",
        " of 48": " من 48",
        // the specification's feedback
        "Wrong category": "الفئة الخطأ",
        "No answer": "لا توجد إجابة",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "انتهى التدريب.",
        " of 12 correct and in time": " من 12 إجابة صحيحة وفي الوقت المحدد",
        "For these words the answer did not fit or came too late:": "كانت الإجابة عن هذه الكلمات خاطئة أو متأخرة:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "جاءت بعض الإجابات في أقل من 200 ms، وهي أسرع من أن تُحتسب. لا تُجب إلا بعد قراءة الكلمة السفلى.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "حدث خلل تقني في بعض المحاولات (الصفحة في الخلفية، أو نافذة أخرى أمامها، أو تغيّر في النافذة، أو عدم انتظام مدة العرض)؛ وهي لا تُحتسب هنا.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "إذا كانت الكلمات أو المهمة صعبة عليك، فيمكنك التخطي بالضغط على «تخطي المهمة». لا بأس في ذلك.",
        "The words and their categories:": "الكلمات وفئاتها:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "في الجزء الأساسي تظهر في الأعلى سلسلة حروف بدلًا من XXXX. صنّف الكلمة السفلى كما في التدريب. 3 كتل في كل منها 48 محاولة، مع استراحة بين الكتل.",
        "Start main task": "بدء المهمة الأساسية",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "استراحة. اضغط على «متابعة» متى شئت.",
        "Next: block ": "التالي: الكتلة ",
        " of 3.": " من 3.",
        "Continue": "متابعة",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "في الختام أربعة أسئلة قصيرة عن سلاسل الحروف، لكل منها 6 ثوانٍ على الأكثر.",
        "Question ": "السؤال ",
        " of 4": " من 4",
        "Which kind of word followed more often?": "أي نوع من الكلمات ظهر بعدها أكثر؟",
        "don't know": "لا أعرف",
        "Keys 1 to 3, or the arrow keys and Enter.": "المفاتيح من 1 إلى 3، أو مفاتيح الأسهم والمفتاح Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "توقفت المهمة مؤقتًا: كانت الصفحة في الخلفية، أو ظهرت نافذة أخرى أمامها، أو تغيّر حجم النافذة أو نسبة التكبير أثناء إحدى المحاولات. لا تُحتسب هذه المحاولة. اضغط على «استئناف» للانتقال إلى المحاولة التالية.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. حُفظت إجابتك الأخيرة. اضغط على «استئناف» للانتقال إلى المحاولة التالية.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. اضغط على «استئناف» للانتقال إلى المحاولة التالية.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. اضغط على «استئناف» للانتقال إلى السؤال التالي.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو ظهرت نافذة أخرى أمامها. اضغط على «استئناف» لعرض السؤال مرة أخرى.",
        "Resume": "استئناف",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك.",
        // "Skip task" and its question
        "Skip task": "تخطي المهمة",
        "Skip the task? Your run is then not part of the class results.": "تخطي المهمة؟ لن تدخل إجاباتك عندئذ في نتائج الصف.",
        "Back to the task": "العودة إلى المهمة",
        "The question follows after this trial.": "سيظهر السؤال بعد هذه المحاولة.",
        "You can confirm skipping after this question.": "يمكنك تأكيد التخطي بعد هذا السؤال."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "تعلم تلازم القيمة الوجدانية: فئات كلمات يمكن توقعها",
        "You skipped the task. This run gives no values and is not part of the class results.": "تخطيت المهمة. لا تعطي هذه المشاركة قيمًا ولا تدخل في نتائج الصف.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "حدث خلل تقني في أكثر من 7 محاولات (الصفحة في الخلفية، أو نافذة أخرى أمامها، أو تغيّر في النافذة، أو عدم انتظام مدة العرض). لذلك لا تدخل هذه المشاركة في المقارنة بالصف.",
        // the specification's main value
        "Additional time for rare combinations: ": "الزمن الإضافي في التركيبات النادرة: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "لكل سلسلة حروف: وسيط أزمنة إجاباتك الصحيحة في التركيبات النادرة ناقص وسيطها في التركيبات المتكررة (الكتلتان 2 و3)، ثم متوسط الفروق الأربعة. إشارة الناقص تعني أن الإجابات كانت أسرع في التركيبات النادرة.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "لا يكفي عدد الإجابات الصحيحة لسلاسل الحروف الأربع لإجراء مقارنة كاملة لأزمنة الرجع.",
        "Frequent combination": "تركيبة متكررة",
        "Rare combination": "تركيبة نادرة",
        "mean of four medians": "متوسط أربع قيم للوسيط",
        "Errors, frequent": "الأخطاء (متكررة)",
        "Errors, rare": "الأخطاء (نادرة)",
        "blocks 2 and 3": "الكتلتان 2 و3",
        "No answer in time": "لا إجابة في الوقت المحدد",
        "blocks 2 and 3, of 96": "الكتلتان 2 و3، من 96",
        "Under 200 ms": "أقل من 200 ms",
        "logged, not scored": "مسجلة، لا تُحتسب",
        "Rare − frequent, category named": "نادرة − متكررة (حُددت الفئة)",
        "Rare − frequent, category not named": "نادرة − متكررة (لم تُحدد الفئة)",
        " of 4 letter strings": " من 4 سلاسل حروف",
        "Block 1 (lead-in, not in the main value): ": "الكتلة 1 (بداية التعلم، لا تدخل في القيمة الأساسية): ",
        "Block 2: ": "الكتلة 2: ",
        "Block 3: ": "الكتلة 3: ",
        "frequent ": "متكررة: ",
        " · rare ": " · نادرة: ",
        "Your four letter strings": "سلاسل الحروف الأربع لديك",
        "Letter string": "سلسلة الحروف",
        "Mostly followed by": "تتبعها غالبًا",
        "Your answer": "إجابتك",
        "Fits?": "هل تتفق؟",
        "pleasant words": "كلمات سارّة",
        "unpleasant words": "كلمات غير سارّة",
        "pleasant": "سارّ",
        "unpleasant": "غير سارّ",
        "don't know": "لا أعرف",
        "no answer": "لا توجد إجابة",
        "fits": "تتفق",
        "does not fit": "لا تتفق",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "الإجابات الناقصة أو الخاطئة لا تثبت أن التعلم حدث دون وعي.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "تصف هذه القيم هذه المشاركة وحدها. ليست تشخيصًا، ولا تبيّن هل تعجبك سلسلة حروف أكثر أو أقل من غيرها."
    })
} satisfies TaskRuntimeCopyEntry
