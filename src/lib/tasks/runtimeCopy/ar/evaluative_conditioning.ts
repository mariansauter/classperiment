import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "أسماء وانطباعات",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "في البداية قيّم بعض الأسماء المختلقة. بعد ذلك تظهر أسماء مع كلمات. انظر إلى هذه الأزواج بانتباه. ثم قيّم الأسماء من جديد حسب انطباعك الشخصي. لا توجد في هذه التقييمات إجابة صحيحة أو خاطئة.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "للإجابة سبعة أزرار من −3 (غير سارّ إطلاقًا) إلى +3 (سارّ جدًا). اضغط أو انقر على أحدها، أو استخدم في لوحة المفاتيح مفاتيح الأسهم ثم المفتاح Enter. لديك 6 ثوانٍ على الأكثر لكل اسم.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الأسماء والكلمات. إذا اختفت الصفحة أو ظهرت نافذة أخرى فوقها، تنتهي الجولة. في جلسة الصف، يظهر الشرح والنتائج بعد عرضها في المحاضرة.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "تقييم تدريبي (1)، 6 أسماء، 48 زوجًا من الأسماء والكلمات على جزأين، ثم الأسماء نفسها (6)، ثم 12 كلمة، ثم 6 أسئلة قصيرة"
    }),
    runner: section({
        "Names and Impressions": "أسماء وانطباعات",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "في البداية قيّم بعض الأسماء المختلقة. بعد ذلك تظهر أسماء مع كلمات. انظر إلى هذه الأزواج بانتباه. ثم قيّم الأسماء من جديد حسب انطباعك الشخصي. لا توجد في هذه التقييمات إجابة صحيحة أو خاطئة.",
        // the specification's buttons
        "Start rating": "بدء التقييم",
        "Start pairings": "بدء عرض الأزواج",
        "Continue": "متابعة",
        "Skip task": "تخطي المهمة",
        "Pairings: part ": "الأزواج: الجزء ",
        " of 2": " من 2",
        "Name ": "الاسم ",
        " of 6": " من 6",
        "Word ": "الكلمة ",
        " of 12": " من 12",
        "Question ": "السؤال ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "هل يبدو لك هذا الاسم سارًّا أم غير سارّ؟",
        "very unpleasant": "غير سارّ إطلاقًا",
        "neutral": "محايد",
        "very pleasant": "سارّ جدًا",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "هل تبدو لك هذه الكلمة سارّة أم غير سارّة؟",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "ما الكلمات التي ظهرت أكثر من غيرها مع هذا الاسم؟",
        "pleasant words": "كلمات سارّة",
        "unpleasant words": "كلمات غير سارّة",
        "neutral words": "كلمات محايدة",
        "don't know": "لا أعرف",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "لم يُسجل تقييم",
        "No answer recorded": "لم تُسجل إجابة",
        // the practice rating
        "Practice rating: this name does not appear again.": "تقييم تدريبي: لا يظهر هذا الاسم مرة أخرى.",
        "With the keyboard: arrow keys, then Enter.": "بلوحة المفاتيح: مفاتيح الأسهم، ثم المفتاح Enter.",
        "Recorded: ": "سُجل: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "في التقييمات التالية أيضًا، لا يُحتسب إلا اختيارك الأول. لديك 6 ثوانٍ على الأكثر لكل اسم.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "بعد قليل تظهر أسماء مع كلمات. انظر إلى هذه الأزواج بانتباه.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "أبقِ هذه الصفحة ظاهرة على الشاشة أثناء عرض الأزواج (نحو دقيقة لكل جزء)، وإلا انتهت الجولة.",
        "Short break. When you are ready, press “Continue”.": "استراحة قصيرة. اضغط على «متابعة» متى شئت.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "هل تبدو لك الأسماء الآن سارّة أم غير سارّة؟ قيّم كل اسم حسب انطباعك الحالي.",
        "To finish, you rate single words on the same scale.": "في الختام قيّم كلمات مفردة على المقياس نفسه.",
        "Last, a few short questions about the pairings.": "أخيرًا، بعض الأسئلة القصيرة عن الأزواج.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "توقفت المهمة مؤقتًا لأن الصفحة كانت في الخلفية أو لأن نافذة أخرى ظهرت فوقها.",
        "This rating will be shown again.": "يُعرض هذا التقييم من جديد.",
        "This question will be shown again.": "يُعرض هذا السؤال من جديد.",
        "This rating is not counted.": "لا يُحتسب هذا التقييم.",
        "This question is not counted.": "لا يُحتسب هذا السؤال.",
        "Continue when you are ready.": "تابع متى شئت.",
        // an interrupted pairing phase
        "Round interrupted": "انقطعت الجولة",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "أثناء عرض الأزواج اختفت الصفحة، أو ظهرت نافذة أخرى فوقها، أو تغيّر العرض. تُحفظ هذه الجولة على أنها منقطعة ولا تدخل في نتائج الصف. لا تُعرض الأزواج من جديد.",
        "Done. Thank you.": "انتهت المهمة. شكرًا لك."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "الإشراط التقييمي: أزواج من الأسماء والكلمات",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "انقطعت الجولة: أثناء عرض الأزواج اختفت الصفحة، أو ظهرت نافذة أخرى فوقها، أو تغيّر العرض. لا تُحلل هذه الجولة ولا تدخل في نتائج الصف.",
        "You skipped the task.": "تخطيت المهمة.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "سبق بدء هذه المهمة على هذا الجهاز. تُحتسب هذه المشاركة على حدة ولا تدخل في نتائج الصف.",
        "Your difference: pleasantly − unpleasantly paired names": "الفرق لديك: الأسماء مع كلمات سارّة − مع كلمات غير سارّة",
        "scale points": "درجة على المقياس",
        "change after minus before, mean of the two names in each group": "التغير: بعد − قبل، متوسط الاسمين في كل مجموعة",
        "Names paired with pleasant words": "أسماء مع كلمات سارّة",
        "Names paired with unpleasant words": "أسماء مع كلمات غير سارّة",
        "Names paired with neutral words": "أسماء مع كلمات محايدة",
        "mean change": "متوسط التغير",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "لا تكفي التقييمات للمقارنة بين ما قبل عرض الأزواج وما بعده: تنقص تقييمات للأسماء نفسها.",
        "Your names": "الأسماء التي ظهرت لك",
        "Name": "الاسم",
        "Paired with": "ظهر مع",
        "Before": "قبل",
        "After": "بعد",
        "Change": "التغير",
        "pleasant words": "كلمات سارّة",
        "unpleasant words": "كلمات غير سارّة",
        "neutral words": "كلمات محايدة",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "التقييمات من −3 (غير سارّ إطلاقًا) إلى +3 (سارّ جدًا). العلامة — تعني أنه لا يوجد تقييم صالح.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "تقييماتك للأسماء",
        "The pairings did not run for every name, so the names are shown without word groups.": "لم تُعرض الأزواج لجميع الأسماء، ولذلك تظهر الأسماء هنا دون مجموعات الكلمات.",
        "Rating": "التقييم",
        "Your word ratings": "تقييماتك للكلمات",
        "Pleasant words": "كلمات سارّة",
        "Unpleasant words": "كلمات غير سارّة",
        "Neutral words": "كلمات محايدة",
        "The mean of the four words of a group, with at least three of them rated.": "متوسط الكلمات الأربع في المجموعة، إذا قُيّمت ثلاث منها على الأقل.",
        "Which words appeared most often with each name?": "ما الكلمات التي ظهرت أكثر من غيرها مع كل اسم؟",
        "Your answer": "إجابتك",
        "pleasant": "كلمات سارّة",
        "unpleasant": "كلمات غير سارّة",
        "neutral": "محايد",
        "don't know": "لا أعرف",
        "no answer in time": "لا إجابة في الوقت المحدد",
        "not counted (interruption)": "لا تُحتسب (انقطاع)",
        "No rating in time: ": "لا تقييم في الوقت المحدد: ",
        " of 12 names, ": " من 12 اسمًا، ",
        " of 12 words; questions without an answer in time: ": " من 12 كلمة؛ أسئلة دون إجابة في الوقت المحدد: ",
        " of 6.": " من 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "الفرق الموجب يعني أن تقييمك للأسماء التي ظهرت مع كلمات سارّة ارتفع أكثر من تقييمك للأسماء التي ظهرت مع كلمات غير سارّة. في كل مجموعة اسمان فقط، ولذلك تتذبذب نتيجة الشخص الواحد كثيرًا، وتعطي المقارنة بالصف صورة أوضح. لا يمكن الحكم على أشخاص بعينهم من هذه المهمة القصيرة."
    })
} satisfies TaskRuntimeCopyEntry
