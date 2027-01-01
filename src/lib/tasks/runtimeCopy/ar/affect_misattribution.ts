import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "الحكم على الرموز",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "تظهر لفترة وجيزة صورة أو مربع رمادي، ثم رمز غير مألوف. احكم على الرمز وحده: هل انطباعك عنه أقرب إلى السارّ أم إلى غير السارّ؟ لا توجد إجابة صحيحة. أجب بانطباعك الأول عند ظهور النمط بالأبيض والأسود. قد تؤثر الصورة السابقة في انطباعك، فحاول أن تبني إجابتك على الرمز وحده. تبدأ المهمة بست محاولات تدريبية، ثم يأتي قسمان في كل منهما 30 محاولة. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "أجب بالمفتاحين F / J أو بزري الإجابة أسفل إطار الصورة. قبل التدريب يظهر أي الجهتين تعني «أقرب إلى السارّ».",
        "Two symbols of the kind you will judge:": "رمزان من النوع المعروض في المهمة:",
        "6 practice trials, then 60 trials in 2 sections": "محاولات تدريبية: 6، محاولات أساسية: 60، أقسام: 2"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "يسار (F): أقرب إلى السارّ. يمين (J): أقرب إلى غير السارّ.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "يسار (F): أقرب إلى غير السارّ. يمين (J): أقرب إلى السارّ.",
        "rather pleasant": "أقرب إلى السارّ",
        "rather unpleasant": "أقرب إلى غير السارّ",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "تتضمن المهمة صورًا سارّة وغير سارّة من الحياة اليومية وعالم الحيوان والطبيعة.",
        "Loading the pictures …": "جارٍ تحميل الصور…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "لم يكتمل تحميل الصور بعد. حاول من جديد.",
        "Try again": "إعادة المحاولة",
        "First six practice trials, then two sections of 30 symbols.": "تبدأ المهمة بست محاولات تدريبية، ثم يأتي قسمان في كل منهما 30 رمزًا.",
        "Start practice": "بدء التدريب",
        "Skip today": "تخطي المهمة اليوم",
        "Get ready …": "استعد…",
        "Practice": "تدريب",
        "Trial ": "المحاولة ",
        " of 6": " من 6",
        "Section ": "القسم ",
        " of 2": " من 2",
        " of 60 done": " من 60 مكتملة",
        // the practice interval (the specification's texts)
        "Answer recorded": "سُجلت الإجابة",
        "Please answer once the pattern appears": "أجب بعد ظهور النمط",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "عدد الإجابات في الوقت المحدد أقل من أربع. أجب فور ظهور النمط بالأبيض والأسود. يُعاد التدريب مرة واحدة بترتيب جديد.",
        "Repeat practice": "إعادة التدريب",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "كان عدد الإجابات في الوقت المحدد أقل من أربع في هذا التدريب أيضًا، ولذلك تنتهي المهمة هنا دون الجزء الأساسي.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "Continue": "متابعة",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "انتهى التدريب. يأتي الآن قسمان في كل منهما 30 رمزًا. من الآن فصاعدًا لا تظهر أي رسالة بعد إجاباتك.",
        "Section 1 of 2 – Start": "القسم 1 من 2: بدء",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "القسم 2 من 2: متابعة",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء إحدى المحاولات. ستُعرض هذه المحاولة التدريبية مرة أخرى. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر أثناء إحدى المحاولات. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة. ستُعرض هذه المحاولة التدريبية مرة أخرى. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة. لا تُحتسب هذه المحاولة. تابع متى شئت.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو غير نشطة. تابع متى شئت.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "هل بُنيت إجاباتك أساسًا على الرموز أم على الصور التي سبقتها؟",
        "The symbols": "الرموز",
        "The preceding pictures": "الصور السابقة",
        "Both": "الرموز والصور معًا",
        "Unsure": "لا أعرف",
        "Prefer not to say": "أفضّل عدم الإجابة",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "انتهت المهمة. ستُناقش النتائج في المحاضرة.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "إجراء العزو الخاطئ للوجدان (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "You skipped the task today.": "تخطيت المهمة اليوم.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "كان عدد الإجابات في الوقت المحدد أقل من أربع في مرتي التدريب، ولذلك لم يُعرض الجزء الأساسي.",
        "Your observed difference (positive minus negative photo): ": "الفرق المرصود لديك (صورة إيجابية ناقص صورة سلبية): ",
        " points.": " نقطة مئوية.",
        "The value describes this run only.": "تصف هذه القيمة هذه المشاركة وحدها.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "لم تكتمل جميع المحاولات، وعددها 60، ولذلك لا تُحسب قيمة للمقارنة من هذه المشاركة.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "في أحد شروط الصور على الأقل، عدد الأحكام الصالحة أقل من اثني عشر. ولذلك لا تُحسب قيمة للمقارنة من هذه المشاركة.",
        "Judged rather pleasant, of your valid judgements": "أحكام «أقرب إلى السارّ» من بين أحكامك الصالحة",
        "Before the symbol": "قبل الرمز",
        "Rather pleasant": "أقرب إلى السارّ",
        "Share": "النسبة",
        "Positive photo": "صورة إيجابية",
        "Grey square": "مربع رمادي",
        "Negative photo": "صورة سلبية",
        " of ": " من ",
        "Difference": "الفرق",
        "points": "نقطة مئوية",
        "positive minus negative photo": "صورة إيجابية ناقص صورة سلبية",
        "Valid judgements": "الأحكام الصالحة",
        "of 60": "من 60",
        "No answer in time": "لا إجابة في الوقت المحدد",
        "Answers under 100 ms": "إجابات أسرع من 100 ms",
        "Technically invalid trials (interruptions, display timing):": "محاولات مستبعدة لسبب تقني (انقطاع، توقيت العرض):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "عدد مرات الضغط قبل ظهور النمط:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "عُرض في الشرط المحايد مربع رمادي. ولذلك اختلف هذا الشرط عن الصور أيضًا في المحتوى وفي التعقيد البصري. للاستنتاج الرئيسي نقارن بين الصور الإيجابية والصور السلبية."
    })
} satisfies TaskRuntimeCopyEntry
