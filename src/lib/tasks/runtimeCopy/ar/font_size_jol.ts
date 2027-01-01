import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "تعلم الكلمات وتقييمها",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "تظهر 24 كلمة، واحدة بعد الأخرى. احفظ أكبر عدد ممكن منها. بعد كل كلمة، قدّر احتمال تذكرك لها في النهاية، من 0% إلى 100%.",
        "You will then have one minute to type the words you remember in any order.": "بعد ذلك لديك دقيقة واحدة لكتابة الكلمات التي تذكرها بأي ترتيب.",
        "You will then have 45 seconds to type the words you remember in any order.": "بعد ذلك لديك 45 ثانية لكتابة الكلمات التي تذكرها بأي ترتيب.",
        "Please do not take notes.": "لا تدوّن ملاحظات.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "أولًا تدريب بكلمتين، ثم 10 ثوانٍ لكتابتهما. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "2 practice words, then 24 words and one recall": "كلمات التدريب: 2، ثم 24 كلمة وكتابة ما تذكره منها"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "أولًا تدريب قصير: كلمتان، وبعد كل منهما تقديرك، ثم 10 ثوانٍ لكتابتهما.",
        "Start practice": "بدء التدريب",
        "Practice word ": "كلمة التدريب ",
        " of 2": " من 2",
        "Word ": "الكلمة ",
        " of 24": " من 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "ما احتمال تذكرك لهذه الكلمة في النهاية؟",
        "0% – certainly not": "0%: لن أتذكرها بالتأكيد",
        "100% – certainly": "100%: سأتذكرها بالتأكيد",
        "Choose a value within 5 seconds. The bar shows the time left.": "اختر قيمة خلال 5 ثوانٍ. يبيّن الشريط الوقت المتبقي.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "اكتب كل الكلمات التي تذكرها بأي ترتيب. بعد كل كلمة، اضغط على المفتاح Enter أو على «إضافة». تبقى إدخالاتك السابقة ظاهرة.",
        "Remaining: ": "الوقت المتبقي: ",
        "Remembered word": "كلمة تذكرتها",
        "Add": "إضافة",
        "Remove": "إزالة",
        "Your entries": "إدخالاتك",
        "Time is up. Your entries have been recorded.": "انتهى الوقت. حُفظت إدخالاتك.",
        "Added: ": "أُضيف: ",
        "Please enter one word per entry.": "اكتب كلمة واحدة في كل إدخال.",
        "At most 40 characters per entry.": "الحد الأقصى للإدخال الواحد: 40 حرفًا.",
        "This word is already in your list.": "هذه الكلمة موجودة في قائمتك.",
        "Input limit reached: 40 entries.": "بلغت الحد الأقصى: 40 إدخالًا.",
        "The practice is over. Next come the 24 words, then the recall.": "انتهى التدريب. تظهر الآن 24 كلمة، ثم اكتب ما تذكره منها.",
        "Start main task": "بدء المهمة الفعلية",
        "Run interrupted": "انقطعت المهمة",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "أثناء المهمة لم تكن الصفحة ظاهرة على الشاشة، أو تغيّر حجم النافذة أو نسبة التكبير. لذلك تُحفظ المهمة على أنها منقطعة، ولا تدخل إجاباتك في نتائج الصف.",
        "Continue": "متابعة"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "ما وراء الذاكرة: حجم الخط وأحكام التعلم",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "انقطعت المهمة، ولذلك لا تُحلل إجاباتك ولا تدخل في نتائج الصف.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "There are too few ratings in one or both font sizes to compare expectations.": "عدد التقييمات في أحد حجمي الخط أو في كليهما قليل جدًا، ولذلك لا يمكن مقارنة التوقعات.",
        "You did not enter any words. The recall rate is 0 %.": "لم تُدخل أي كلمة. نسبة التذكر 0%.",
        "Expectation: large − small": "التوقع: كبير − صغير",
        "Recall: large − small": "التذكر: كبير − صغير",
        "pts": "نقطة مئوية",
        "mean rating, large minus small print": "متوسط التقييم، خط كبير − خط صغير",
        "recalled share, large minus small print": "نسبة الكلمات التي تذكرتها، خط كبير − خط صغير",
        "Small print": "خط صغير",
        "Large print": "خط كبير",
        "mean rating; recalled": "متوسط التقييم؛ تذكرت",
        "of 12": "من 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "التقييم − التذكر في الكلمات التي قيّمتها (توقع أعلى أو أقل من الواقع): خط صغير",
        ", large print": "، خط كبير",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "تصف هذه القيم مشاركتك وحدها. نتائج مهمة قصيرة من 24 كلمة كثيرة التذبذب، والمقارنة بالصف أوضح دلالة.",
        "Show the words": "إظهار الكلمات",
        "Word": "الكلمة",
        "Print": "الخط",
        "Your rating": "تقييمك",
        "Recalled": "تذكرتها",
        "large": "كبير",
        "small": "صغير",
        "none": "دون تقييم",
        "yes": "نعم",
        "with a typo": "مع خطأ إملائي",
        "no": "لا",
        "Other entries are counted but not kept.": "الإدخالات الأخرى تُعدّ ولا تُحفظ."
    })
} satisfies TaskRuntimeCopyEntry
