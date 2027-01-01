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
        "Assigning words quickly": "دسته‌بندی سریع کلمه‌ها",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "هرچه سریع‌تر و دقیق‌تر مشخص کنید که کلمه پایین چیزی خوشایند را نشان می‌دهد یا ناخوشایند. هر بار پیش از آن یک رشته حروف بی‌معنی ظاهر می‌شود. به کلمه پایین پاسخ دهید. کلیدهای پاسخ در پایین صفحه آمده است.",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "به‌جای کلید می‌توانید یکی از دو ناحیه پایین صفحه را لمس کنید. تا وقتی کلمه‌ها نشان داده می‌شوند، این صفحه را در پیش‌زمینه نگه دارید. هر وقت بخواهید می‌توانید از این تکلیف صرف‌نظر کنید.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 کوشش تمرینی، بعد 3 بلوک 48 کوششی و 4 پرسش کوتاه"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "خوشایند",
        "Unpleasant": "ناخوشایند",
        "pleasant": "خوشایند",
        "unpleasant": "ناخوشایند",
        "left": "چپ",
        "right": "راست",
        "F or the left area: pleasant. J or the right area: unpleasant.": "کلید F یا ناحیه چپ: خوشایند. کلید J یا ناحیه راست: ناخوشایند.",
        "F or the left area: unpleasant. J or the right area: pleasant.": "کلید F یا ناحیه چپ: ناخوشایند. کلید J یا ناحیه راست: خوشایند.",
        "Left area: pleasant. Right area: unpleasant.": "ناحیه چپ: خوشایند. ناحیه راست: ناخوشایند.",
        "Left area: unpleasant. Right area: pleasant.": "ناحیه چپ: ناخوشایند. ناحیه راست: خوشایند.",
        // the start screen
        "These six words appear. Sort each one into its category:": "این شش کلمه ظاهر می‌شوند. هر کلمه را در دسته خودش قرار دهید:",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "اول 12 کوشش تمرینی با علامت XXXX، بعد 3 بلوک 48 کوششی و 4 پرسش کوتاه.",
        "Start 12 practice trials": "شروع 12 کوشش تمرینی",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "تمرین",
        "Trial ": "کوشش ",
        " of 12": " از 12",
        "Block ": "بلوک ",
        " of 3": " از 3",
        " of 48": " از 48",
        // the specification's feedback
        "Wrong category": "دسته نادرست",
        "No answer": "بدون پاسخ",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "تمرین تمام شد.",
        " of 12 correct and in time": " از 12 پاسخ درست و به‌موقع بود",
        "For these words the answer did not fit or came too late:": "برای این کلمه‌ها پاسخ نادرست بود یا دیر رسید:",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "بعضی پاسخ‌ها در کمتر از 200 میلی‌ثانیه داده شد. این پاسخ‌ها سریع‌تر از آن است که به حساب بیاید. وقتی کلمه پایین را خواندید، پاسخ دهید.",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "بعضی کوشش‌ها مشکل فنی داشت (صفحه در پس‌زمینه، پنجره دیگری جلوی صفحه، تغییر پنجره یا زمان نمایش نامنظم) و اینجا به حساب نمی‌آید.",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "اگر این کلمه‌ها یا این تکلیف برایتان سخت است، می‌توانید با «صرف‌نظر کردن از تکلیف» آن را کنار بگذارید. اشکالی ندارد.",
        "The words and their categories:": "کلمه‌ها و دسته‌های آنها:",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "در بخش اصلی، بالا به‌جای XXXX یک رشته حروف ظاهر می‌شود. همچنان به کلمه پایین پاسخ دهید. 3 بلوک 48 کوششی می‌آید، با استراحت بین بلوک‌ها.",
        "Start main task": "شروع تکلیف اصلی",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "استراحت. هر وقت آماده بودید، «ادامه» را بزنید.",
        "Next: block ": "بعدی: بلوک ",
        " of 3.": " از 3.",
        "Continue": "ادامه",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "در پایان، چهار پرسش کوتاه درباره رشته‌های حروف می‌آید، هر کدام حداکثر 6 ثانیه.",
        "Question ": "پرسش ",
        " of 4": " از 4",
        "Which kind of word followed more often?": "بعد از آن بیشتر چه نوع کلمه‌ای می‌آمد؟",
        "don't know": "نمی‌دانم",
        "Keys 1 to 3, or the arrow keys and Enter.": "کلیدهای 1 تا 3، یا کلیدهای جهت و کلید Enter.",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "تکلیف متوقف شد: صفحه در پس‌زمینه بود، پنجره دیگری جلوی آن بود، یا در طول یک کوشش اندازه پنجره یا بزرگ‌نمایی تغییر کرد. این کوشش به حساب نمی‌آید. با زدن «ادامه» کوشش بعدی شروع می‌شود.",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلوی آن بود. آخرین پاسخ شما ذخیره شد. با زدن «ادامه» کوشش بعدی شروع می‌شود.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلوی آن بود. با زدن «ادامه» کوشش بعدی شروع می‌شود.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلوی آن بود. با زدن «ادامه» پرسش بعدی می‌آید.",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلوی آن بود. با زدن «ادامه» همان پرسش دوباره نشان داده می‌شود.",
        "Resume": "ادامه",
        "Done. Thank you.": "تمام شد. متشکریم.",
        // "Skip task" and its question
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Skip the task? Your run is then not part of the class results.": "از این تکلیف صرف‌نظر می‌کنید؟ در این صورت اجرای شما در نتیجه کلاس به حساب نمی‌آید.",
        "Back to the task": "بازگشت به تکلیف",
        "The question follows after this trial.": "این پرسش بعد از این کوشش می‌آید.",
        "You can confirm skipping after this question.": "بعد از این پرسش می‌توانید صرف‌نظر کردن را تأیید کنید."
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "یادگیری وابستگی بار عاطفی: دسته‌های پیش‌بینی‌پذیر کلمه",
        "You skipped the task. This run gives no values and is not part of the class results.": "از این تکلیف صرف‌نظر کردید. این اجرا مقداری ندارد و در نتیجه کلاس به حساب نمی‌آید.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "بیش از 7 کوشش مشکل فنی داشت (صفحه در پس‌زمینه، پنجره دیگری جلوی صفحه، تغییر پنجره یا زمان نمایش نامنظم). بنابراین این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        // the specification's main value
        "Additional time for rare combinations: ": "زمان اضافه در جفت‌های کم‌تکرار: ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "برای هر رشته حروف، میانه پاسخ‌های درست شما در جفت‌های کم‌تکرار منهای میانه آنها در جفت‌های پرتکرار (بلوک‌های 2 و 3) و بعد میانگین این چهار تفاوت. علامت منفی یعنی در جفت‌های کم‌تکرار سریع‌تر بودید.",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "برای مقایسه کامل زمان واکنش، تعداد پاسخ‌های درست در هر چهار رشته حروف کافی نیست.",
        "Frequent combination": "جفت پرتکرار",
        "Rare combination": "جفت کم‌تکرار",
        "mean of four medians": "میانگین چهار میانه",
        "Errors, frequent": "خطاها (پرتکرار)",
        "Errors, rare": "خطاها (کم‌تکرار)",
        "blocks 2 and 3": "بلوک‌های 2 و 3",
        "No answer in time": "بدون پاسخ در مهلت",
        "blocks 2 and 3, of 96": "بلوک‌های 2 و 3، از 96",
        "Under 200 ms": "کمتر از 200 ms",
        "logged, not scored": "ثبت شد، به حساب نمی‌آید",
        "Rare − frequent, category named": "کم‌تکرار − پرتکرار (رشته‌هایی که دسته آنها درست گفته شد)",
        "Rare − frequent, category not named": "کم‌تکرار − پرتکرار (رشته‌هایی که دسته آنها درست گفته نشد)",
        " of 4 letter strings": " از 4 رشته حروف",
        "Block 1 (lead-in, not in the main value): ": "بلوک 1 (شروع یادگیری، جزو مقدار اصلی نیست): ",
        "Block 2: ": "بلوک 2: ",
        "Block 3: ": "بلوک 3: ",
        "frequent ": "پرتکرار ",
        " · rare ": " · کم‌تکرار ",
        "Your four letter strings": "چهار رشته حروف شما",
        "Letter string": "رشته حروف",
        "Mostly followed by": "بعد از آن بیشتر می‌آمد",
        "Your answer": "پاسخ شما",
        "Fits?": "مطابق است؟",
        "pleasant words": "کلمه‌های خوشایند",
        "unpleasant words": "کلمه‌های ناخوشایند",
        "pleasant": "خوشایند",
        "unpleasant": "ناخوشایند",
        "don't know": "نمی‌دانم",
        "no answer": "بدون پاسخ",
        "fits": "مطابق است",
        "does not fit": "مطابق نیست",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "پاسخ نادرست یا بی‌پاسخ ماندن نشان نمی‌دهد که یادگیری شما ناآگاهانه بوده است.",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "این مقدارها فقط همین یک اجرا را توصیف می‌کند. تشخیص بالینی نیست و نشان نمی‌دهد که رشته حروفی را بیشتر یا کمتر می‌پسندید."
    })
} satisfies TaskRuntimeCopyEntry
