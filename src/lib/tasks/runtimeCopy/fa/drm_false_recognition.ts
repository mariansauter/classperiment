import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "بازشناسی کلمه‌ها",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "دو فهرست کوتاه از کلمه‌ها می‌بینید. سعی کنید کلمه‌ها را به خاطر بسپارید. بعد از آن، کلمه‌ها یکی‌یکی ظاهر می‌شوند. برای هر کلمه مشخص کنید که در یکی از دو فهرست بود یا نه. دقیقاً به همان کلمه توجه کنید و اگر مطمئن نیستید، پاسخی را انتخاب کنید که محتمل‌تر به نظر می‌رسد. یادداشت برندارید.",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "با دکمه‌های «دیده‌ام» و «ندیده‌ام» یا با کلیدهای F و J پاسخ دهید. پیش از تمرین می‌بینید که کدام طرف برای «دیده‌ام» است.",
        "You have up to 6 seconds for each answer.": "برای هر پاسخ تا 6 ثانیه وقت دارید.",
        "You have up to 10 seconds for each answer.": "برای هر پاسخ تا 10 ثانیه وقت دارید.",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "تا وقتی فهرست‌ها نمایش داده می‌شود، از این صفحه خارج نشوید. اگر صفحه پنهان شود یا پنجره دیگری روی آن بیاید، تکلیف پایان می‌یابد. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 کلمه تمرینی، بعد 2 فهرست با 12 کلمه در هر فهرست و 28 پرسش"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "«دیده‌ام»: دکمه چپ. «ندیده‌ام»: دکمه راست.",
        "Not seen: left button. Seen: right button.": "«ندیده‌ام»: دکمه چپ. «دیده‌ام»: دکمه راست.",
        "Seen: left button or F. Not seen: right button or J.": "«دیده‌ام»: دکمه چپ یا کلید F. «ندیده‌ام»: دکمه راست یا کلید J.",
        "Not seen: left button or F. Seen: right button or J.": "«ندیده‌ام»: دکمه چپ یا کلید F. «دیده‌ام»: دکمه راست یا کلید J.",
        "First a short practice: two words, then two practice decisions.": "اول یک تمرین کوتاه: دو کلمه و بعد دو پرسش تمرینی.",
        // the specification's buttons
        "Start practice": "شروع تمرین",
        "Start main task": "شروع تکلیف اصلی",
        "Seen": "دیده‌ام",
        "Not seen": "ندیده‌ام",
        // the specification's screens
        "Next list": "فهرست بعدی",
        "Decide now for each word whether it appeared in the two lists.": "حالا برای هر کلمه مشخص کنید که در آن دو فهرست بود یا نه.",
        "Question ": "پرسش ",
        " of 28": " از 28",
        "No answer recorded": "پاسخی ثبت نشد",
        "Practice decision ": "پرسش تمرینی ",
        " of 2": " از 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "هر دو پاسخ تمرینی ثبت شد.",
        "One practice decision was not answered.": "یک پرسش تمرینی بی‌پاسخ ماند.",
        "Neither practice decision was answered.": "هر دو پرسش تمرینی بی‌پاسخ ماند.",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "حالا دو فهرست کلمه نمایش داده می‌شود. در این مدت از این صفحه خارج نشوید، وگرنه تکلیف پایان می‌یابد.",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. این پرسش به حساب نمی‌آید و دوباره نمایش داده نمی‌شود. هر وقت آماده بودید، ادامه دهید.",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. دو کلمه تمرینی دوباره نمایش داده می‌شود. هر وقت آماده بودید، ادامه دهید.",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. این پرسش تمرینی دوباره نمایش داده می‌شود. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. هر وقت آماده بودید، ادامه دهید.",
        // the specification's neutral continue page
        "Continue": "ادامه",
        "Run interrupted": "تکلیف ناتمام ماند",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "هنگام نمایش فهرست‌ها، صفحه پنهان شد یا پنجره دیگری روی آن آمد. این اجرا به صورت ناتمام ذخیره می‌شود و در نتیجه کلاس به حساب نمی‌آید. فهرست‌ها دوباره نمایش داده نمی‌شود.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM: فهرست‌های معنایی و بازشناسی کاذب",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "تکلیف ناتمام ماند: هنگام نمایش فهرست‌ها، صفحه پنهان شد یا پنجره دیگری روی آن آمد. این اجرا تحلیل نمی‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Your difference for the theme words (theme studied minus not studied): ": "تفاوت شما در کلمه‌های موضوع (موضوع آموخته‌شده منهای آموخته‌نشده): ",
        " points.": " واحد درصد.",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "در هر طرف مقایسه فقط دو کلمه موضوع هست. برای همین، این مقدار با گام‌های 50 واحد درصد تغییر می‌کند و بسیار نامطمئن است.",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "مقایسه کلمه‌های موضوع کامل نیست. پاسخ‌هایی که داده‌اید تک‌تک نمایش داده می‌شود.",
        "You did not judge either of the two theme words of the studied lists as seen.": "برای هیچ‌کدام از دو کلمه موضوع که به فهرست‌های آموخته‌شده مربوط بود، پاسخ «دیده‌ام» ندادید.",
        // the specification's result headings and sub-labels
        "Studied words recognised": "کلمه‌های آموخته‌شده که بازشناختید",
        "New control words judged as seen": "کلمه‌های کنترل جدید با پاسخ «دیده‌ام»",
        "Never-shown theme words judged as seen": "کلمه‌های موضوع که هرگز نمایش داده نشد، با پاسخ «دیده‌ام»",
        "Theme studied before": "موضوع آموخته‌شده",
        "Theme not studied before": "موضوع آموخته‌نشده",
        " of ": " از ",
        "no valid answer": "بدون پاسخ معتبر",
        "No answer in time:": "بدون پاسخ در مهلت:",
        " of 28": " از 28",
        "Not counted after an interruption:": "به حساب نیامده بعد از وقفه:",
        // the specification's resolution
        "Show the lists and test words": "نمایش فهرست‌ها و کلمه‌های آزمون",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "نمایش فهرست‌ها و کلمه‌های موضوع",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "چهار کلمه موضوع (علامت‌دار) در هیچ فهرستی نمایش داده نشد: دو کلمه به فهرست‌های بالا مربوط است و دو کلمه به فهرست‌هایی که نیاموختید.",
        "List ": "فهرست ",
        " · theme word ": " · کلمه موضوع: ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "چهار کلمه موضوع (علامت‌دار) در هیچ فهرستی نمایش داده نشد. درباره هر کلمه موضوع یک بار پرسیده شد: دو کلمه بعد از نمایش فهرستشان و دو کلمه بدون آن.",
        "Word": "کلمه",
        "From": "منشأ",
        "Your answer": "پاسخ شما",
        "Theme word, never shown; list studied": "کلمه موضوع، هرگز نمایش داده نشده؛ فهرست آموخته‌شده",
        "Theme word, never shown; list not studied": "کلمه موضوع، هرگز نمایش داده نشده؛ فهرست آموخته‌نشده",
        "New (in neither list)": "جدید (در هیچ‌کدام از دو فهرست)",
        "Seen": "دیده‌ام",
        "Not seen": "ندیده‌ام",
        "No answer in time": "بدون پاسخ در مهلت",
        "Not counted (interruption)": "به حساب نیامده (وقفه)"
    })
} satisfies TaskRuntimeCopyEntry
