import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "النظر إلى الأشكال",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "في البداية تظهر سلسلة قصيرة من الأشكال المجردة. انظر إليها بانتباه. لا حاجة إلى الضغط على شيء أو حفظ شيء. بعد ذلك قيّم بعض الأشكال حسب انطباعك الشخصي. لا توجد تقييمات صحيحة أو خاطئة. يظهر الشرح ونتائج الصف بعد عرضها في المحاضرة.",
        "About one minute of looking, then 12 ratings": "نحو دقيقة من المشاهدة، ثم 12 تقييمًا"
    }),
    runner: section({
        "Abstract shape": "شكل مجرد",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "تستغرق مرحلة المشاهدة نحو دقيقة. أبقِ هذه الصفحة ظاهرة على الشاشة طوال هذه المدة. لا حاجة إلى الضغط على شيء.",
        "Start looking at the shapes": "بدء مشاهدة الأشكال",
        "Viewing phase": "مرحلة المشاهدة",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "انقطعت مرحلة المشاهدة لأن أحد الأشكال لم يُعرض للمدة المقررة.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "انقطعت مرحلة المشاهدة لأن الصفحة كانت في الخلفية أو لأن نافذة أخرى ظهرت فوقها.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "انقطعت مرحلة المشاهدة لأن حجم النافذة أو نسبة التكبير أو اتجاه الشاشة تغيّر.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "يمكنك إكمال المهمة، لكن إجاباتك لا تدخل في المقارنة بالصف. تستمر مرحلة المشاهدة مع الأشكال التالية. تابع متى شئت.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "يمكنك إكمال المهمة، لكن إجاباتك لا تدخل في المقارنة بالصف. انتهت مرحلة المشاهدة، وتأتي التقييمات الآن. تابع متى شئت.",
        "Continue": "متابعة",
        "The viewing phase is over.": "انتهت مرحلة المشاهدة.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "الآن قيّم الأشكال حسب انطباعك الشخصي: القيمة 1 تعني أن الشكل لا يعجبك إطلاقًا، والقيمة 4 تعني إعجابًا متوسطًا، والقيمة 7 تعني أنه يعجبك كثيرًا. لا توجد تقييمات صحيحة أو خاطئة.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "مثال ليس جزءًا من المهمة: إذا أعجبك هذا المثلث كثيرًا فاختر 7، وإذا لم يعجبك إطلاقًا فاختر 1، وإذا كان إعجابك بين هذا وذاك فاختر قيمة في الوسط.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "يمكنك تغيير القيمة قبل حفظها. لا يمكن تغيير التقييمات المحفوظة.",
        "Start rating": "بدء التقييم",
        "Rating ": "التقييم ",
        " of 12": " من 12",
        "How much do you like this shape?": "إلى أي مدى يعجبك هذا الشكل؟",
        "I do not like it at all": "لا يعجبني إطلاقًا",
        "medium": "متوسط",
        "I like it very much": "يعجبني كثيرًا",
        "Save rating": "حفظ التقييم",
        "Skip this shape": "تخطي هذا الشكل",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "التعرض المجرد: التكرار والإعجاب",
        "Your ratings": "تقييماتك",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز في هذه الجلسة. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "تنقص بعض التقييمات أو انقطعت مرحلة المشاهدة. تبقى تقييماتك ظاهرة، لكن لا تُحسب منها مقارنة موثوقة بين مستويات التكرار.",
        "Difference: 8 − 0 previous presentations": "الفرق حسب مرات العرض السابقة: 8 − 0",
        "scale points": "درجة على المقياس",
        "mean liking, scale 1 to 7": "متوسط الإعجاب، مقياس من 1 إلى 7",
        "Shown 0 times before": "مرات العرض السابقة: 0",
        "Shown 2 times before": "مرات العرض السابقة: 2",
        "Shown 8 times before": "مرات العرض السابقة: 8",
        "mean of 4 ratings": "متوسط 4 تقييمات",
        "Ratings given: ": "عدد التقييمات: ",
        " of 12": " من 12",
        " · skipped: ": " · تُخطيت: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "الفرق الموجب يعني أن الأشكال التي ظهرت لك ثماني مرات من قبل أعجبتك أكثر من الأشكال التي كانت جديدة عند التقييم. في كل مستوى أربعة أشكال فقط، ولذلك تتذبذب نتيجة الشخص الواحد كثيرًا، وتعطي المقارنة بالصف صورة أوضح. لا يمكن أن يُستنتج من هذه المهمة القصيرة مدى سهولة التأثير في شخص بعينه.",
        "Show the twelve shapes with your ratings": "إظهار الأشكال الاثني عشر مع تقييماتك",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "أعداد مرات العرض هي الأعداد المقررة، وقد انقطعت مرحلة المشاهدة لديك.",
        "Not shown before (new when rated)": "لم يُعرض من قبل (جديد عند التقييم)",
        "your rating: ": "تقييمك: ",
        "skipped": "تخطيت الشكل",
        "not reached": "لم تصل المهمة إليه",
        "Group ": "المجموعة ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "عدد مرات عرض كل مجموعة قبل التقييم، حسب صيغة المواد (لكل شخص صيغة واحدة)",
        "Rotation": "الصيغة"
    })
} satisfies TaskRuntimeCopyEntry
