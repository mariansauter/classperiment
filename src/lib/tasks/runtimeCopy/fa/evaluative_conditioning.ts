import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "نام‌ها و برداشت‌ها",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "ابتدا چند نام ساختگی را درجه‌بندی کنید. بعد نام‌ها همراه با کلمه‌ها ظاهر می‌شوند. با دقت به جفت‌ها نگاه کنید. سپس نام‌ها را دوباره بر اساس برداشت شخصی خود درجه‌بندی کنید. در این درجه‌بندی‌ها پاسخ درست یا نادرست وجود ندارد.",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "برای پاسخ، یکی از هفت دکمه از −3 (خیلی ناخوشایند) تا +3 (خیلی خوشایند) را لمس کنید یا روی آن کلیک کنید. با صفحه‌کلید از کلیدهای جهت و کلید Enter استفاده کنید. برای هر نام حداکثر 6 ثانیه وقت دارید.",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "تا وقتی نام‌ها و کلمه‌ها نمایش داده می‌شوند، این صفحه را در پیش‌زمینه نگه دارید: اگر صفحه پنهان شود یا پنجره دیگری جلو بیاید، تکلیف پایان می‌یابد. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 درجه‌بندی تمرینی، 6 نام، 48 بار نمایش جفت‌ها در دو نیمه، دوباره همان 6 نام، 12 کلمه، 6 پرسش کوتاه"
    }),
    runner: section({
        "Names and Impressions": "نام‌ها و برداشت‌ها",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "ابتدا چند نام ساختگی را درجه‌بندی کنید. بعد نام‌ها همراه با کلمه‌ها ظاهر می‌شوند. با دقت به جفت‌ها نگاه کنید. سپس نام‌ها را دوباره بر اساس برداشت شخصی خود درجه‌بندی کنید. در این درجه‌بندی‌ها پاسخ درست یا نادرست وجود ندارد.",
        // the specification's buttons
        "Start rating": "شروع درجه‌بندی",
        "Start pairings": "شروع نمایش جفت‌ها",
        "Continue": "ادامه",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Pairings: part ": "جفت‌ها: بخش ",
        " of 2": " از 2",
        "Name ": "نام ",
        " of 6": " از 6",
        "Word ": "کلمه ",
        " of 12": " از 12",
        "Question ": "پرسش ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "این نام به نظر شما چقدر خوشایند است؟",
        "very unpleasant": "خیلی ناخوشایند",
        "neutral": "خنثی",
        "very pleasant": "خیلی خوشایند",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "این کلمه به نظر شما چقدر خوشایند است؟",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "کدام کلمه‌ها بیشتر با این نام ظاهر شدند؟",
        "pleasant words": "کلمه‌های خوشایند",
        "unpleasant words": "کلمه‌های ناخوشایند",
        "neutral words": "کلمه‌های خنثی",
        "don't know": "نمی‌دانم",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "درجه‌بندی ثبت نشد",
        "No answer recorded": "پاسخی ثبت نشد",
        // the practice rating
        "Practice rating: this name does not appear again.": "درجه‌بندی تمرینی: این نام دیگر ظاهر نمی‌شود.",
        "With the keyboard: arrow keys, then Enter.": "با صفحه‌کلید: کلیدهای جهت، بعد Enter.",
        "Recorded: ": "ثبت شد: ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "در درجه‌بندی‌های بعدی هم، مثل اینجا، اولین انتخاب شما به حساب می‌آید. برای هر نام حداکثر 6 ثانیه وقت دارید.",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "تا چند لحظه دیگر نام‌ها همراه با کلمه‌ها ظاهر می‌شوند. با دقت به جفت‌ها نگاه کنید.",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "تا وقتی جفت‌ها نمایش داده می‌شوند (هر نیمه حدود یک دقیقه)، این صفحه را در پیش‌زمینه نگه دارید؛ وگرنه تکلیف پایان می‌یابد.",
        "Short break. When you are ready, press “Continue”.": "استراحت کوتاه. هر وقت آماده بودید، «ادامه» را بزنید.",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "حالا نام‌ها به نظر شما چقدر خوشایند است؟ هر نام را بر اساس برداشت فعلی خود درجه‌بندی کنید.",
        "To finish, you rate single words on the same scale.": "در پایان، چند کلمه را با همان مقیاس درجه‌بندی کنید.",
        "Last, a few short questions about the pairings.": "در آخر، چند پرسش کوتاه درباره جفت‌ها.",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلو آمده بود.",
        "This rating will be shown again.": "این درجه‌بندی دوباره نمایش داده می‌شود.",
        "This question will be shown again.": "این پرسش دوباره نمایش داده می‌شود.",
        "This rating is not counted.": "این درجه‌بندی به حساب نمی‌آید.",
        "This question is not counted.": "این پرسش به حساب نمی‌آید.",
        "Continue when you are ready.": "هر وقت آماده بودید، ادامه دهید.",
        // an interrupted pairing phase
        "Round interrupted": "تکلیف ناتمام ماند",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "در مرحله نمایش جفت‌ها، صفحه پنهان شد، پنجره دیگری جلو آمد یا نمای صفحه تغییر کرد. این اجرا به صورت ناتمام ذخیره می‌شود و در نتیجه کلاس به حساب نمی‌آید؛ جفت‌ها دوباره نمایش داده نمی‌شوند.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "شرطی‌سازی ارزیابانه: جفت شدن نام و کلمه",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "تکلیف ناتمام ماند: در مرحله نمایش جفت‌ها، صفحه پنهان شد، پنجره دیگری جلو آمد یا نمای صفحه تغییر کرد. این اجرا تحلیل نمی‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Your difference: pleasantly − unpleasantly paired names": "تفاوت شما: نام‌های همراه با کلمه‌های خوشایند − ناخوشایند",
        "scale points": "واحد مقیاس",
        "change after minus before, mean of the two names in each group": "تغییر (بعد − قبل)، میانگین دو نام هر گروه",
        "Names paired with pleasant words": "نام‌های همراه با کلمه‌های خوشایند",
        "Names paired with unpleasant words": "نام‌های همراه با کلمه‌های ناخوشایند",
        "Names paired with neutral words": "نام‌های همراه با کلمه‌های خنثی",
        "mean change": "میانگین تغییر",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "برای مقایسه قبل و بعد، درجه‌بندی همان نام‌ها کامل نیست.",
        "Your names": "نام‌های شما",
        "Name": "نام",
        "Paired with": "همراه با",
        "Before": "قبل",
        "After": "بعد",
        "Change": "تغییر",
        "pleasant words": "کلمه‌های خوشایند",
        "unpleasant words": "کلمه‌های ناخوشایند",
        "neutral words": "کلمه‌های خنثی",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "درجه‌بندی از −3 (خیلی ناخوشایند) تا +3 (خیلی خوشایند)؛ «—» یعنی درجه‌بندی معتبری ثبت نشده است.",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "درجه‌بندی شما برای نام‌ها",
        "The pairings did not run for every name, so the names are shown without word groups.": "جفت‌ها برای همه نام‌ها نمایش داده نشدند؛ به همین دلیل نام‌ها بدون گروه کلمه‌ها آمده‌اند.",
        "Rating": "درجه‌بندی",
        "Your word ratings": "درجه‌بندی شما برای کلمه‌ها",
        "Pleasant words": "کلمه‌های خوشایند",
        "Unpleasant words": "کلمه‌های ناخوشایند",
        "Neutral words": "کلمه‌های خنثی",
        "The mean of the four words of a group, with at least three of them rated.": "میانگین چهار کلمه هر گروه، به شرط آنکه دست‌کم سه کلمه درجه‌بندی شده باشد.",
        "Which words appeared most often with each name?": "کدام کلمه‌ها بیشتر با هر نام ظاهر شدند؟",
        "Your answer": "پاسخ شما",
        "pleasant": "خوشایند",
        "unpleasant": "ناخوشایند",
        "neutral": "خنثی",
        "don't know": "نمی‌دانم",
        "no answer in time": "بدون پاسخ در مهلت",
        "not counted (interruption)": "به حساب نمی‌آید (قطع شد)",
        "No rating in time: ": "بدون درجه‌بندی در مهلت: ",
        " of 12 names, ": " از 12 نام، ",
        " of 12 words; questions without an answer in time: ": " از 12 کلمه؛ پرسش‌های بدون پاسخ در مهلت: ",
        " of 6.": " از 6.",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "تفاوت مثبت یعنی درجه‌بندی شما برای نام‌های همراه با کلمه‌های خوشایند بیشتر بالا رفت تا برای نام‌های همراه با کلمه‌های ناخوشایند. چون هر گروه فقط دو نام دارد، نتیجه یک اجرا خیلی نوسان دارد؛ مقایسه با کلاس اطلاعات بیشتری می‌دهد. با این تکلیف کوتاه نمی‌توان درباره یک نفر قضاوت کرد."
    })
} satisfies TaskRuntimeCopyEntry
