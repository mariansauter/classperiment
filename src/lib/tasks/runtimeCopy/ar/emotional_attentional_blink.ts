import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "كلمتان مميزتان",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "تذكّر الكلمتين البيضاوين بترتيبهما. اختر بعد ذلك الكلمة البيضاء الأولى، ثم الثانية. عند عدم التعرف على أي كلمة، اختر «لا أعرف». انتبه إلى الكلمتين معًا.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "تظهر كلمات بسرعة كبيرة واحدة بعد الأخرى في وسط حقل رمادي. معظمها أسود، وكلمتان منها باللون الأبيض. بعد كل سلسلة تظهر أربع كلمات لكل سؤال: اضغط على رقم من 1 إلى 4 أو على الكلمة نفسها. الرقم 5 أو الزر تحت الكلمات يعني «لا أعرف». لديك 3 ثوانٍ على الأكثر لكل سؤال، ويُحتسب الاختيار الأول.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "تبدأ المهمة بتدريب من 8 محاولات، وبعد كل منها تظهر لفترة وجيزة الكلمتان البيضاوان واختياراتك. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "8 practice trials, then 48 trials in 2 blocks": "8 محاولات تدريبية، ثم 48 محاولة (عدد الكتل: 2)"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "معظم الكلمات: باللون الأسود",
        "The two words to remember: bright": "الكلمتان المطلوب تذكرهما: باللون الأبيض",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "ضع جهازك على سطح ثابت. لا تغيّر السطوع ولا إعدادات العرض أثناء المهمة.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "تتضمن المهمة كلمات عن الخوف والخلافات والألم. يمكنك تخطيها.",
        "Start 8 practice trials": "بدء 8 محاولات تدريبية",
        "Skip task": "تخطي المهمة",
        "Get ready …": "استعد…",
        "Practice trial ": "المحاولة التدريبية ",
        " of 8": " من 8",
        "Trial ": "المحاولة ",
        " of 48": " من 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "ما الكلمة البيضاء الأولى؟",
        "Which was the second bright word?": "ما الكلمة البيضاء الثانية؟",
        "Don’t know": "لا أعرف",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "الكلمة البيضاء الأولى",
        "Second bright word": "الكلمة البيضاء الثانية",
        "Your choice: ": "اختيارك: ",
        "no answer": "لا توجد إجابة",
        "First bright word: ": "الكلمة البيضاء الأولى: ",
        "Second bright word: ": "الكلمة البيضاء الثانية: ",
        ". Your choice: ": ". اختيارك: ",
        "No answer recorded": "لم تُسجل إجابة",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "انتهى التدريب. تأتي الآن 48 محاولة، مع استراحة قصيرة بعد 24 محاولة، ولا تظهر الكلمتان الصحيحتان بعد الإجابة.",
        "Start 48 trials": "بدء 48 محاولة",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "تعذّر عرض سلسلة الكلمات السريعة بدقة. أغلق النوافذ النشطة الأخرى أو جرّب المهمة على جهاز آخر.",
        "Turn off power-saving mode.": "أوقف وضع توفير الطاقة.",
        "Try again": "إعادة المحاولة",
        "Skip today": "تخطي المهمة اليوم",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "لم تُعرض سلسلة الكلمات السريعة بانتظام. أغلق النوافذ الأخرى، وأوقف وضع توفير الطاقة، وأبقِ هذه الصفحة ظاهرة على الشاشة.",
        "Continue when you are ready.": "تابع متى شئت.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء عرض الكلمات. لا تُحتسب هذه المحاولة. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء عرض الكلمات. ستُعرض هذه المحاولة التدريبية مرة أخرى. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. لا تحرك الجهاز، وتابع متى شئت.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. ستُعرض هذه المحاولة التدريبية مرة أخرى. تابع متى شئت.",
        "The task paused because the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "توقفت المهمة مؤقتًا لأن الحقل الرمادي لم يكن ظاهرًا بالكامل. أغلق ما يغطيه، وتابع متى شئت.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "أعد الصفحة أولًا إلى حجمها العادي حتى يظهر الحقل الرمادي كله على الشاشة.",
        "To continue, set the zoom back to how it was when this block began.": "للمتابعة، أعد نسبة التكبير إلى ما كانت عليه في بداية هذه الكتلة.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "الومضة الانتباهية الانفعالية: الكلمة الهدف الثانية",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "التعرف على الكلمة الثانية بعد التعرف الصحيح على الأولى (سلبية − محايدة)، عند Lag 3:",
        "points, at Lag 8": "نقطة مئوية، وعند Lag 8:",
        "points. The values describe this run only.": "نقطة مئوية. تصف هذه القيم هذه المشاركة وحدها.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "عرضت الشاشة أقل من 50 إطارًا في الثانية، فتعذّر عرض سلسلة الكلمات السريعة بدقة وانتهت المهمة مبكرًا.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "المقارنة غير مكتملة بعد. تتطلب 8 محاولات على الأقل مع تعرف صحيح على الكلمة الأولى في كل من الشروط الأربعة.",
        "The task was ended early.": "أُنهيت المهمة مبكرًا.",
        "Lag 3: negative − neutral": "Lag 3: سلبية − محايدة",
        "Lag 8: negative − neutral": "Lag 8: سلبية − محايدة",
        "Difference of the two": "الفرق بين القيمتين",
        "points": "نقطة مئوية",
        "second word given a correct first word": "الكلمة الثانية عند صحة الأولى",
        "Lag 3 minus Lag 8": "Lag 3 − Lag 8",
        "Technical failures": "أعطال تقنية",
        "of": "من",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "إجاباتك حسب الشرط: صحة الكلمة الثانية في المحاولات التي صحت فيها الأولى (مع عدد هذه المحاولات)، وصحة الكلمة الأولى، وصحة الكلمة الثانية في جميع المحاولات الصالحة.",
        "Condition": "الشرط",
        "2nd | 1st correct": "الكلمة 2 (عند صحة 1)",
        "1st word": "الكلمة 1",
        "2nd word": "الكلمة 2",
        "Negative, Lag 3": "سلبية، Lag 3",
        "Negative, Lag 8": "سلبية، Lag 8",
        "Neutral, Lag 3": "محايدة، Lag 3",
        "Neutral, Lag 8": "محايدة، Lag 8",
        "“Don’t know”: first word": "«لا أعرف»: الكلمة الأولى",
        ", second word": "، الكلمة الثانية",
        ". No answer within 3 s: first word": ". لا إجابة خلال 3 ث: الكلمة الأولى",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "مع أربعة خيارات، تبلغ نسبة الإجابات الصحيحة بالتخمين وحده نحو 25%؛ هذه القيمة للمقارنة وليست تقديرًا لتخمينك أنت. المحاولة ذات الإجابة الخاطئة عن الكلمة الأولى لا تُستبعد إلا من العمود «الكلمة 2 (عند صحة 1)». ولا تُحتسب المحاولات المستبعدة لسبب تقني."
    })
} satisfies TaskRuntimeCopyEntry
