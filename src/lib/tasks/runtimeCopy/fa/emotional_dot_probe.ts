import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "دو کلمه و یک نقطه",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "به علامت وسط صفحه نگاه کنید. بعد دو کلمه ظاهر می‌شوند. همین که نقطه ظاهر شد، هرچه سریع‌تر و دقیق‌تر مشخص کنید که سمت چپ است یا سمت راست. لازم نیست درباره کلمه‌ها نظر بدهید.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "اگر نقطه سمت چپ است، کلید F را فشار دهید یا دکمه چپ را لمس کنید. اگر سمت راست است، کلید J را فشار دهید یا دکمه راست را لمس کنید. حداکثر 1.5 ثانیه وقت دارید و فقط پاسخ اول به حساب می‌آید.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "اول 8 کوشش تمرینی با بازخورد انجام می‌دهید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "8 practice trials, then 96 trials in 2 blocks": "8 کوشش تمرینی، بعد 96 کوشش در 2 بلوک",
        // the example on the instructions page
        "Two words": "دو کلمه",
        "Then a dot: here on the left": "بعد یک نقطه: اینجا سمت چپ",
        "left": "چپ",
        "right": "راست"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "دو کلمه",
        "Then a dot: here on the left": "بعد یک نقطه: اینجا سمت چپ",
        // the answer areas (the specification's sides)
        "left": "چپ",
        "right": "راست",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "به علامت وسط صفحه نگاه کنید. بعد دو کلمه ظاهر می‌شوند. همین که نقطه ظاهر شد، هرچه سریع‌تر و دقیق‌تر مشخص کنید که سمت چپ است یا سمت راست. لازم نیست درباره کلمه‌ها نظر بدهید.",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "اگر نقطه سمت چپ است، کلید F را فشار دهید یا دکمه چپ را لمس کنید. اگر سمت راست است، کلید J را فشار دهید یا دکمه راست را لمس کنید.",
        "Some words relate to fear, conflict and pain. You can skip the task.": "بعضی کلمه‌ها به ترس، درگیری و درد مربوط است. می‌توانید از این تکلیف صرف‌نظر کنید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the status line
        "Get ready …": "آماده شوید…",
        "Practice trial ": "کوشش تمرینی ",
        " of 8": " از 8",
        "Trial ": "کوشش ",
        " of 96": " از 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "درست",
        "The dot was on the left.": "نقطه سمت چپ بود.",
        "The dot was on the right.": "نقطه سمت راست بود.",
        "No answer recorded": "پاسخی ثبت نشد",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "تمرین تمام شد. حالا 96 کوشش در دو بلوک می‌آید، با یک استراحت کوتاه بعد از 48 کوشش. از اینجا به بعد بازخوردی نمایش داده نمی‌شود.",
        "Start 96 trials": "شروع 96 کوشش",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "پایان دادن به تکلیف در اینجا",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "تکلیف همین‌جا پایان یابد؟ پاسخ‌های شما تا اینجا ذخیره می‌شود، ولی برای این اجرا مقدار تفاوت محاسبه نمی‌شود.",
        "Continue the task": "ادامه تکلیف",
        "End the task": "پایان دادن به تکلیف",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "کادر خاکستری و هر دو دکمه پاسخ باید کامل دیده شوند. بعد ادامه دهید.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "کاوش نقطه هیجانی (dot probe): معرفی یک روش",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early. This round gives no difference value.": "تکلیف را زودتر پایان دادید. برای این اجرا مقدار تفاوت محاسبه نمی‌شود.",
        "Your difference in this round:": "تفاوت شما در این اجرا:",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "(نقطه در جای کلمه خنثی − نقطه در جای کلمه هیجانی). این مقدار فقط همین یک اجرا را توصیف می‌کند و درباره اضطراب شما چیزی نمی‌گوید.",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "برای مقایسه، در هر یک از چهار ترکیب دست‌کم 16 پاسخ درست و معتبر لازم است. در یکی از ترکیب‌ها این تعداد به دست نیامد.",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "برای مقدار هر دو بلوک، در هر ترکیب و هر بلوک دست‌کم 8 پاسخ درست و معتبر لازم است.",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "در هر جفت، یک کلمه هیجانی (منفی) و کلمه دیگر خنثی بود. همخوان: نقطه در جای کلمه هیجانی ظاهر شد. ناهمخوان: نقطه در جای کلمه خنثی ظاهر شد. تعداد هر دو نوع برابر بود. تفاوت مثبت یعنی در این اجرا وقتی نقطه در جای کلمه هیجانی بود، سریع‌تر پاسخ دادید. صفر و مقدارهای منفی هم به همان اندازه معتبر است.",
        "Difference": "تفاوت",
        "incongruent minus congruent": "ناهمخوان − همخوان",
        "Block 1": "بلوک 1",
        "Block 2": "بلوک 2",
        "Block 1 (ms)": "بلوک 1 (ms)",
        "Block 2 (ms)": "بلوک 2 (ms)",
        "difference in block 1": "تفاوت در بلوک 1",
        "difference in block 2": "تفاوت در بلوک 2",
        "Correct answers": "پاسخ‌های درست",
        "of": "از",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "میانه زمان واکنش شما در هر ترکیب (پاسخ‌های درست با زمان 150 تا 1500 میلی‌ثانیه)، همراه با تعداد پاسخ‌های معتبر از کل کوشش‌های نمایش‌داده‌شده و میانه هر دو بلوک. مقدار «همخوان» میانگین دو سطر اول است و مقدار «ناهمخوان» میانگین دو سطر آخر.",
        "Combination": "ترکیب",
        "Median": "میانه",
        "Valid": "معتبر",
        "Emotional left, dot left": "هیجانی چپ، نقطه چپ",
        "Emotional right, dot right": "هیجانی راست، نقطه راست",
        "Emotional left, dot right": "هیجانی چپ، نقطه راست",
        "Emotional right, dot left": "هیجانی راست، نقطه چپ",
        "congruent": "همخوان",
        "incongruent": "ناهمخوان",
        "Correct answers when the dot was at the emotional word:": "پاسخ‌های درست وقتی نقطه در جای کلمه هیجانی بود:",
        ", at the neutral word:": "، در جای کلمه خنثی:",
        ". Errors:": ". خطاها:",
        ", no answer within 1.5 seconds:": "، بدون پاسخ در 1.5 ثانیه:",
        ", too early (under 150 ms):": "، خیلی زود (کمتر از 150 میلی‌ثانیه):",
        ", technically disturbed:": "، کنارگذاشته به دلیل فنی:"
    })
} satisfies TaskRuntimeCopyEntry
