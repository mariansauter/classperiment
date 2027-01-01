import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "كلمة أم كلمة زائفة؟",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "تظهر لفترة وجيزة سلسلتا حروف، واحدة بعد الأخرى. حدد في السلسلة الثانية فقط هل هي كلمة حقيقية أم لا.",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "انظر إلى علامة + في الوسط. تظهر أولًا كلمة لفترة وجيزة، ثم السلسلة المطلوب الإجابة عنها. اختر «كلمة» إذا كانت هذه السلسلة الثانية كلمة حقيقية. اختر «كلمة زائفة» إذا لم تكن كلمة حقيقية. أجب بأقصى سرعة ودقة ممكنة. لا يُطلب منك حفظ أي شيء.",
        "Use the left button for Word and the right button for Nonword.": "للإجابة «كلمة» اضغط على الزر الأيسر، وللإجابة «كلمة زائفة» اضغط على الزر الأيمن.",
        "Place one finger on F for Word and one on J for Nonword.": "ضع إصبعًا على المفتاح F (كلمة) وإصبعًا على المفتاح J (كلمة زائفة).",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "أولًا 12 محاولة تدريبية، يظهر بعد كل منها هل كانت الإجابة صحيحة أم لا. ثم تأتي 96 محاولة أساسية.",
        "Total trials: 96 in 3 blocks": "مجموع المحاولات: 96 في 3 كتل",
        "Word": "كلمة", "Nonword": "كلمة زائفة", "Left": "يسار", "Right": "يمين",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "أولًا 12 محاولة تدريبية، يظهر بعد كل منها هل كانت الإجابة صحيحة أم لا. ثم تأتي 96 محاولة أساسية.",
        "Start practice": "بدء التدريب",
        "Skip today": "تخطي المهمة اليوم",
        "Practice": "تدريب",
        "Correct": "صحيح",
        "Too slow": "إجابة متأخرة",
        "Wrong – word": "خطأ: كلمة",
        "Wrong – nonword": "خطأ: كلمة زائفة",
        "The task paused while the page was in the background. Continue when you are ready.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية. تابع متى شئت.",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "انتهى التدريب. في المهمة الفعلية لا يظهر بعد كل إجابة هل كانت صحيحة أم لا. لا تتغير المفاتيح ولا الأزرار.",
        "Start test": "بدء المهمة الفعلية",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "راجع توزيع المفاتيح: المفتاح F / اليسار: كلمة. المفتاح J / اليمين: كلمة زائفة.",
        "Repeat practice once": "إعادة التدريب مرة واحدة",
        "The task does not fit safely today. You can follow the class discussion.": "نتائج التدريب اليوم لا تكفي للانتقال إلى المهمة الفعلية. يمكنك متابعة المناقشة في القاعة.",
        "Short break. Continue when you are ready.": "استراحة قصيرة. تابع متى شئت.",
        "Continue": "متابعة",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك.",
        "Word": "كلمة", "Nonword": "كلمة زائفة", "Left": "يسار", "Right": "يمين",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "الكتلة ",
        " of 3": " من 3",
        " of 96": " من 96",
        " of 12": " من 12",
        "Trial ": "المحاولة "
    }),
    summary: section({
        "Semantic priming": "التهيئة الدلالية",
        "Priming effect": "تأثير التهيئة",
        "unrelated − related": "غير مرتبطة − مرتبطة",
        "run skipped": "تُخطيت المهمة",
        "practice not passed": "لم يُجتز التدريب",
        "too few usable responses": "عدد الإجابات القابلة للاستخدام قليل جدًا",
        "accuracy below 80 %": "الدقة أقل من 80%",
        "Related": "كلمات مرتبطة",
        "Unrelated": "كلمات غير مرتبطة",
        "Accuracy": "الدقة",
        "Accuracy:": "الدقة:",
        "Nonwords": "كلمات زائفة",
        "Overall accuracy": "الدقة الكلية",
        "Timeouts: ": "حالات انتهاء الوقت: "
    })
} satisfies TaskRuntimeCopyEntry
