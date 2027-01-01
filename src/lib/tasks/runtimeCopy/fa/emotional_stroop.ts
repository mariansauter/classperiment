import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "کلمه‌های رنگی",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "به رنگ نوشته پاسخ دهید: کلید آن را فشار دهید یا دکمه آن را لمس کنید، هرچه سریع‌تر و دقیق‌تر. معنی کلمه برای پاسخ مهم نیست.",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "چهار دکمه ثابت، از چپ به راست: آبی (کلید F)، سبز (کلید G)، نارنجی (کلید H)، بنفش (کلید J). جای آنها در تمام مدت همین است.",
        "Blue": "آبی",
        "Green": "سبز",
        "Orange": "نارنجی",
        "Violet": "بنفش",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "اول 12 کوشش تمرینی با ####، بعد چهار بلوک با کلمه. بعد از هر یک از سه بلوک اول یک استراحت کوتاه هست و بلوک بعدی خودبه‌خود شروع می‌شود.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "تعداد کل کوشش‌ها: 12 کوشش تمرینی، بعد 96 کوشش در 4 بلوک"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "آبی",
        "Green": "سبز",
        "Orange": "نارنجی",
        "Violet": "بنفش",
        "Font colour": "رنگ نوشته",
        // the progress lines
        "Block ": "بلوک ",
        " of 4": " از 4",
        "Practice": "تمرین",
        "Trial ": "کوشش ",
        " of 12": " از 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "در این تکلیف کلمه‌های ناخوشایند هم هست، مثلاً درباره خطر و از دست دادن. هر وقت بخواهید می‌توانید انصراف دهید.",
        "First 12 practice trials with ####, then four blocks with words.": "اول 12 کوشش تمرینی با ####، بعد چهار بلوک با کلمه.",
        "Can you tell the four font colours apart here?": "آیا این چهار رنگ نوشته را اینجا به‌خوبی از هم تشخیص می‌دهید؟",
        "Yes, start practice": "بله، شروع تمرین",
        "Skip today": "امروز انجام نمی‌دهم",
        // the specification's practice feedback
        "Correct": "درست",
        "Other colour": "رنگ دیگر",
        "Please answer faster": "سریع‌تر پاسخ دهید",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " از 4 تمام شد",
        "The next block starts in": "زمان مانده تا شروع بلوک بعدی:",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلوی آن بود. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "تمرین تمام شد. حالا کلمه‌ها ظاهر می‌شوند. همچنان فقط به رنگ نوشته پاسخ دهید. در بخش اصلی بازخوردی داده نمی‌شود.",
        "Start main part": "شروع بخش اصلی",
        "Please check the colour keys again. You can repeat the practice once.": "کلیدهای رنگ‌ها را یک بار دیگر مرور کنید. می‌توانید تمرین را یک بار تکرار کنید.",
        "Repeat practice": "تکرار تمرین",
        "Please check the colour keys again before you start.": "پیش از شروع، کلیدهای رنگ‌ها را یک بار دیگر مرور کنید.",
        "Done. Thank you.": "تمام شد. متشکریم.",
        // "End task" and its question
        "End task": "پایان دادن به تکلیف",
        "The run will remain incomplete and is not part of the comparison. End the task?": "این اجرا ناتمام می‌ماند و در مقایسه به حساب نمی‌آید. تکلیف پایان یابد؟",
        "The question about ending follows after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش می‌آید."
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "تکلیف استروپ هیجانی: تشخیص رنگ",
        "You skipped the task today. You can still take part in the discussion.": "امروز از این تکلیف صرف‌نظر کردید. با این حال می‌توانید در بحث کلاس شرکت کنید.",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "تکلیف را زودتر پایان دادید. این اجرا ناتمام است و در مقایسه به حساب نمی‌آید.",
        "Your observed difference is": "تفاوتی که در پاسخ‌های شما دیده شد:",
        ": negative minus neutral words.": "، یعنی کلمه‌های منفی منهای کلمه‌های خنثی.",
        "A single run varies a lot; it is not a test result.": "نتیجه یک اجرا به‌تنهایی خیلی نوسان دارد و نتیجه آزمون نیست.",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "تعداد پاسخ‌های درست و به‌موقع برای این مقایسه کافی نیست.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Difference": "تفاوت",
        "negative minus neutral words": "کلمه‌های منفی منهای کلمه‌های خنثی",
        "Negative words": "کلمه‌های منفی",
        "Neutral words": "کلمه‌های خنثی",
        "Errors:": "خطاها:",
        "Your four blocks in the order shown": "چهار بلوک شما به ترتیب نمایش",
        "Block": "بلوک",
        "Words": "کلمه‌ها",
        "Median": "میانه",
        "Correct of 24": "درست، از 24",
        "Usable times": "زمان‌های قابل استفاده",
        "Not shown": "نمایش داده نشد",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "زمان قابل استفاده یعنی زمان پاسخ درست، از 200 تا 1,800 میلی‌ثانیه، در کوششی که قطع نشده باشد. هر بلوک وقتی به حساب می‌آید که از 24 پاسخ آن دست‌کم 18 پاسخ درست باشد و دست‌کم 12 زمان قابل استفاده داشته باشد؛ برای مقدارهای شما هر چهار بلوک لازم است.",
        "Errors: another colour or no answer in time.": "خطا: انتخاب رنگ دیگر یا پاسخ ندادن در مهلت."
    })
} satisfies TaskRuntimeCopyEntry
