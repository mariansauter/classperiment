import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "یادگیری و درجه‌بندی کلمه‌ها",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "در این تکلیف 24 کلمه یکی‌یکی ظاهر می‌شوند. هر تعداد که می‌توانید به خاطر بسپارید. بعد از هر کلمه تخمین بزنید که با چه احتمالی آن را در پایان به یاد می‌آورید، از 0% تا 100%.",
        "You will then have one minute to type the words you remember in any order.": "بعد از آن یک دقیقه وقت دارید تا کلمه‌هایی را که به یاد دارید، به هر ترتیبی بنویسید.",
        "You will then have 45 seconds to type the words you remember in any order.": "بعد از آن 45 ثانیه وقت دارید تا کلمه‌هایی را که به یاد دارید، به هر ترتیبی بنویسید.",
        "Please do not take notes.": "یادداشت برندارید.",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "اول با دو کلمه و 10 ثانیه نوشتن تمرین می‌کنید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "2 practice words, then 24 words and one recall": "2 کلمه تمرینی، بعد 24 کلمه و یک یادآوری"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "اول یک تمرین کوتاه: دو کلمه و بعد از هر کدام تخمین شما، سپس 10 ثانیه برای نوشتن آنها.",
        "Start practice": "شروع تمرین",
        "Practice word ": "کلمه تمرینی ",
        " of 2": " از 2",
        "Word ": "کلمه ",
        " of 24": " از 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "چقدر احتمال دارد این کلمه را در پایان به یاد آورید؟",
        "0% – certainly not": "0%: قطعاً نه",
        "100% – certainly": "100%: قطعاً بله",
        "Choose a value within 5 seconds. The bar shows the time left.": "ظرف 5 ثانیه یک مقدار را انتخاب کنید. نوار، وقت باقی‌مانده را نشان می‌دهد.",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "همه کلمه‌هایی را که به یاد دارید، به هر ترتیبی بنویسید. بعد از هر کلمه کلید Enter را فشار دهید یا «افزودن» را بزنید. کلمه‌های واردشده روی صفحه می‌ماند.",
        "Remaining: ": "وقت باقی‌مانده: ",
        "Remembered word": "کلمه‌ای که به یاد دارید",
        "Add": "افزودن",
        "Remove": "حذف",
        "Your entries": "کلمه‌های واردشده",
        "Time is up. Your entries have been recorded.": "وقت تمام شد. کلمه‌های واردشده ثبت شد.",
        "Added: ": "اضافه شد: ",
        "Please enter one word per entry.": "هر بار فقط یک کلمه وارد کنید.",
        "At most 40 characters per entry.": "هر بار حداکثر 40 نویسه.",
        "This word is already in your list.": "این کلمه در فهرست شما هست.",
        "Input limit reached: 40 entries.": "بیش از 40 کلمه نمی‌توان وارد کرد.",
        "The practice is over. Next come the 24 words, then the recall.": "تمرین تمام شد. حالا 24 کلمه می‌آید و بعد یادآوری.",
        "Start main task": "شروع تکلیف اصلی",
        "Run interrupted": "تکلیف ناتمام ماند",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "در طول تکلیف صفحه پنهان شد، یا اندازه پنجره یا بزرگ‌نمایی تغییر کرد. این اجرا به صورت ناتمام ذخیره می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Continue": "ادامه"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "فراحافظه: اندازه نوشته و قضاوت یادگیری",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "تکلیف ناتمام ماند: این اجرا تحلیل نمی‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "There are too few ratings in one or both font sizes to compare expectations.": "برای مقایسه انتظارها، تعداد درجه‌بندی‌ها در یک یا هر دو اندازه نوشته کافی نیست.",
        "You did not enter any words. The recall rate is 0 %.": "کلمه‌ای وارد نکردید. درصد یادآوری 0% است.",
        "Expectation: large − small": "انتظار: بزرگ − کوچک",
        "Recall: large − small": "یادآوری: بزرگ − کوچک",
        "pts": "واحد درصد",
        "mean rating, large minus small print": "میانگین درجه‌بندی، نوشته بزرگ منهای نوشته کوچک",
        "recalled share, large minus small print": "درصد یادآوری، نوشته بزرگ منهای نوشته کوچک",
        "Small print": "نوشته کوچک",
        "Large print": "نوشته بزرگ",
        "mean rating; recalled": "میانگین درجه‌بندی؛ به یاد آمده:",
        "of 12": "از 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "درجه‌بندی منهای یادآوری در کلمه‌هایی که درجه‌بندی کردید (تخمین بیشتر یا کمتر از واقع): نوشته کوچک",
        ", large print": "، نوشته بزرگ",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "این مقدارها اجرای شما را توصیف می‌کند. یک اجرای کوتاه با 24 کلمه خیلی نوسان دارد. مقایسه با کلاس گویاتر است.",
        "Show the words": "نمایش کلمه‌ها",
        "Word": "کلمه",
        "Print": "اندازه نوشته",
        "Your rating": "درجه‌بندی شما",
        "Recalled": "به یاد آمد",
        "large": "بزرگ",
        "small": "کوچک",
        "none": "بدون پاسخ",
        "yes": "بله",
        "with a typo": "با خطای تایپی",
        "no": "خیر",
        "Other entries are counted but not kept.": "کلمه‌های دیگر شمرده می‌شود، ولی ذخیره نمی‌شود."
    })
} satisfies TaskRuntimeCopyEntry
