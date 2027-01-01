import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "ما الذي يتغير؟",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "تظهر صور لمشاهد من الحياة اليومية. تتناوب كل صورة باستمرار مع نسخة ثانية تختلف عنها في شيء واحد فقط: غرض يظهر مرة ويختفي مرة. أحيانًا تظهر بين النسختين مساحة رمادية لفترة وجيزة، فتومض الصورة.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "ابحث عن التغير. فور رؤيته بوضوح، اضغط على «وجدته» (الزر أسفل الصورة) أو على مفتاح المسافة. ثم اختر الإطار الذي تغيّر فيه شيء وأكّد اختيارك. لكل صورة فرصة واحدة. لا تخمّن: عند عدم العثور على شيء، تظهر الصورة التالية تلقائيًا بعد 30 ثانية.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "تبدأ المهمة بتدريب (عدد الصور: 2). بعد ذلك تأتي 12 صورة. تستغرق المهمة كلها من 3 إلى 5 دقائق تقريبًا.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "وجدته",
        "Space": "المسافة",
        "Each picture alternates with a changed version.": "تتناوب كل صورة مع نسخة معدلة منها."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "تظهر صور لمشاهد من الحياة اليومية. تتناوب كل صورة باستمرار مع نسخة ثانية تختلف عنها في شيء واحد فقط: غرض يظهر مرة ويختفي مرة. أحيانًا تظهر بين النسختين مساحة رمادية لفترة وجيزة، فتومض الصورة.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "ابحث عن التغير. فور رؤيته بوضوح، اضغط على «وجدته» (الزر أسفل الصورة) أو على مفتاح المسافة. ثم اختر الإطار الذي تغيّر فيه شيء وأكّد اختيارك. لكل صورة فرصة واحدة. لا تخمّن: عند عدم العثور على شيء، تظهر الصورة التالية تلقائيًا بعد 30 ثانية.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "تبدأ المهمة بتدريب (عدد الصور: 2). بعد ذلك تأتي 12 صورة. تستغرق المهمة كلها من 3 إلى 5 دقائق تقريبًا.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "في هذه المهمة تتناوب الصور مع مساحة رمادية نحو مرتين ونصف في الثانية، فتومض. إذا كانت الصور الوامضة تزعجك أو كانت لديك حساسية للضوء الوامض، فاضغط على «تخطي المهمة». يمكنك الضغط على «إنهاء المهمة» في أي وقت، ويتوقف الوميض فورًا.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "خيار «تقليل الحركة» مفعّل على جهازك. في هذه المهمة وميض، ويمكنك تخطيها.",
        "Start practice": "بدء التدريب",
        "Skip task": "تخطي المهمة",
        // the status row (the numbers in their own text nodes)
        "One moment …": "لحظة…",
        "Practice · picture ": "تدريب · الصورة ",
        " of 2": " من 2",
        "Picture ": "الصورة ",
        " of 12": " من 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "اضغط على «وجدته» فور رؤية التغير.",
        "Where did something change? Choose the box.": "أين تغيّر شيء؟ اختر الإطار.",
        "Correct – this is where something changed.": "صحيح. حدث التغير هنا.",
        "Not quite – the change was here.": "ليس هذا الإطار. حدث التغير هنا.",
        "Time is up – the change was here.": "انتهى الوقت. حدث التغير هنا.",
        // the picture, the grid and the action button
        "Picture": "الصورة",
        "Box of the change": "إطار التغير",
        "Found it": "وجدته",
        "Space": "المسافة",
        "Confirm choice": "تأكيد الاختيار",
        "Next picture": "الصورة التالية",
        "Continue": "متابعة",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "انتهى التدريب. تأتي الآن 12 صورة. ابحث في كل صورة عن التغير، واضغط على «وجدته»، ثم اختر الإطار. لكل صورة فرصة واحدة و30 ثانية على الأكثر. لا تخبر أحدًا بما وجدته.",
        "Start the pictures": "بدء عرض الصور",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "لا تتسع النافذة الآن للصورة كاملة. كبّر النافذة أو غيّر وضع الجهاز، ثم اضغط على «استئناف».",
        "The task is paused. The last picture does not count.": "توقفت المهمة مؤقتًا. لا تُحتسب الصورة الأخيرة.",
        "The task is paused. The picture starts again when you continue.": "توقفت المهمة مؤقتًا. ستبدأ الصورة من جديد عند الاستئناف.",
        "Resume": "استئناف",
        "Done – thank you!": "انتهت المهمة، شكرًا لك!",
        // "End task" and its dialog, verbatim
        "End task": "إنهاء المهمة",
        "End the task? Your answers so far will then not count towards the class result.": "إنهاء المهمة؟ لن تُحتسب إجاباتك السابقة في نتيجة الصف.",
        "Keep going": "متابعة",
        "End": "إنهاء"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "السطر ",
        ", column ": "، العمود "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "عمى التغير: نموذج الوميض مع فاصل فارغ ومن دونه",
        "You skipped the task.": "تخطيت المهمة.",
        "Your participation is counted.": "تُحتسب مشاركتك.",
        "You ended the task early. This round gives no comparison.": "أنهيت المهمة مبكرًا. لا يمكن حساب مقارنة من هذه الجولة.",
        "It does not count towards the class result.": "لا تُحتسب هذه الجولة في نتيجة الصف.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "مع الفاصل الفارغ (الوسيط)",
        "Without the blank (median)": "دون الفاصل الفارغ (الوسيط)",
        "Your difference": "الفرق لديك",
        "Found with / without the blank": "العدد المكتشف: مع الفاصل / دونه",
        "With the blank: central object / marginal detail": "مع الفاصل الفارغ: عنصر مركزي / تفصيل هامشي",
        "30 s (time limit)": "30 ث (الحد الزمني)",
        " of 6": " من 6",
        "missing": "غير متاح",
        "Blank = the brief grey field between the two versions.": "الفاصل الفارغ = المساحة الرمادية التي تظهر لفترة وجيزة بين النسختين.",
        // the personal figure
        "Your 12 searches": "نتائج بحثك في 12 صورة",
        "with the blank": "مع الفاصل الفارغ",
        "without the blank": "دون الفاصل الفارغ",
        "found": "عُثر عليه",
        "wrong box (counts as 30 s)": "إطار خاطئ (يُحتسب 30 ث)",
        "not found (30 s)": "لم يُعثر عليه (30 ث)",
        "median": "الوسيط",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "مع الفاصل الفارغ كان وسيط زمن البحث لديك ",
        " s; without it, ": " ثانية، ودون الفاصل ",
        " s, that is ": " ثانية. الفرق: ",
        " s longer.": " ثانية، والبحث مع الفاصل هو الأطول.",
        " s shorter.": " ثانية، والبحث مع الفاصل هو الأقصر.",
        " s, the same.": " ثانية، أي الزمن نفسه.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "مع الفاصل الفارغ لم يُعثر على معظم التغيرات في الإطار الصحيح خلال 30 ثانية (الوسيط عند الحد الزمني). ودون الفاصل كان الوسيط ",
        " s, that is at least ": " ثانية. الفرق على الأقل: ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "تحتاج المقارنة لديك إلى مزيد من الصور الصالحة: 4 صور صالحة على الأقل مع الفاصل الفارغ ومثلها دونه، و4 تغيرات على الأقل عُثر عليها في الإطار الصحيح دون الفاصل.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "سبق عرض هذه الصور على هذا الجهاز في جولة سابقة. تظهر قيمك هنا، لكنها لا تُحتسب في نتيجة الصف.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "العناصر المركزية",
        "Marginal details": "التفاصيل الهامشية",
        "with the blank: ": "مع الفاصل الفارغ: ",
        "without the blank: ": "دون الفاصل الفارغ: ",
        " s · ": " ث · ",
        " % found (n = ": "% وجدوا التغير (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "تختلف المشاهد كثيرًا فيما بينها. تستند المقارنة بين العناصر المركزية والتفاصيل الهامشية إلى هذه الرسوم الاثني عشر وحدها.",
        "Play with the blank": "تشغيل مع الفاصل الفارغ",
        "Play without the blank": "تشغيل دون الفاصل الفارغ",
        "Stop": "إيقاف",
        "Show the change": "إظهار التغير",
        "Back to all scenes": "الرجوع إلى جميع المشاهد",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "عند التشغيل مع الفاصل الفارغ تومض الصورة نحو مرتين ونصف في الثانية. نبّه الحاضرين قبل ذلك، حتى يصرف نظره من لديه حساسية للوميض.",
        // the scenes' names (the material table)
        "Kitchen": "المطبخ",
        "Harbour": "الميناء",
        "Street": "الشارع",
        "Market": "السوق",
        "Living room": "غرفة المعيشة",
        "Farm": "المزرعة",
        "Workshop": "الورشة",
        "Station": "محطة القطار",
        "Beach": "الشاطئ",
        "Playground": "ملعب الأطفال"
    })
} satisfies TaskRuntimeCopyEntry
