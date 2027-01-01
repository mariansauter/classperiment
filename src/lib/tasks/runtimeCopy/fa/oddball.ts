import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "مربع یا لوزی؟",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "در وسط صفحه پشت سر هم شکلی ظاهر می‌شود: مربع یا لوزی (مربعی که روی یک گوشه ایستاده است). هرچه سریع‌تر و دقیق‌تر بگویید که کدام شکل را می‌بینید: برای مربع کلید F و برای لوزی کلید J را فشار دهید. یک انگشت اشاره را روی F و دیگری را روی J نگه دارید و با ماوس یا تاچ‌پد پاسخ ندهید. در گوشی یا تبلت، دکمه چپ یا راست زیر تصویر را لمس کنید و بالای هر دکمه یک انگشت آماده نگه دارید (در گوشی هر دو شست). شکل تا وقتی پاسخ دهید روی صفحه می‌ماند، حداکثر 1.5 ثانیه. اولین پاسخ به حساب می‌آید.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "اول 8 کوشش تمرینی با بازخورد انجام می‌دهید. بعد دو بخش می‌آید، هر کدام با 84 کوشش و با یک استراحت کوتاه در میان آنها. کل تکلیف حدود 4 دقیقه طول می‌کشد.",
        "8 practice trials, then 2 parts of 84 trials each": "8 کوشش تمرینی، بعد 2 بخش، هر کدام با 84 کوشش"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "مربع: کلید F یا دکمه چپ",
        "Diamond: key J or right field": "لوزی: کلید J یا دکمه راست",
        // the answer fields
        "Square": "مربع",
        "Diamond": "لوزی",
        // the progress line
        "Get ready …": "آماده شوید…",
        "Practice · trial ": "تمرین · کوشش ",
        " of 8": " از 8",
        "Part ": "بخش ",
        " of 2 · trial ": " از 2 · کوشش ",
        " of 84": " از 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "در وسط صفحه پشت سر هم شکلی ظاهر می‌شود: مربع یا لوزی (مربعی که روی یک گوشه ایستاده است). هرچه سریع‌تر و دقیق‌تر بگویید که کدام شکل را می‌بینید: برای مربع کلید F و برای لوزی کلید J را فشار دهید. یک انگشت اشاره را روی F و دیگری را روی J نگه دارید و با ماوس یا تاچ‌پد پاسخ ندهید. در گوشی یا تبلت، دکمه چپ یا راست زیر تصویر را لمس کنید و بالای هر دکمه یک انگشت آماده نگه دارید (در گوشی هر دو شست). شکل تا وقتی پاسخ دهید روی صفحه می‌ماند، حداکثر 1.5 ثانیه. اولین پاسخ به حساب می‌آید.",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "اول 8 کوشش تمرینی با بازخورد انجام می‌دهید. بعد دو بخش می‌آید، هر کدام با 84 کوشش و با یک استراحت کوتاه در میان آنها. کل تکلیف حدود 4 دقیقه طول می‌کشد.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "تمرین تمام شد: ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " از 8 کوشش درست بود. حالا بخش 1 با 84 کوشش شروع می‌شود. از اینجا به بعد فقط وقتی بازخورد می‌گیرید که کلید نادرست را بزنید یا خیلی زود یا خیلی دیر پاسخ دهید.",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "در بخش اصلی با ماوس، تاچ‌پد یا قلم پاسخ ندهید. در لپ‌تاپ از کلیدهای F و J استفاده کنید (روی هر کدام یک انگشت اشاره) و در گوشی یا تبلت بالای هر دکمه یک انگشت نگه دارید.",
        "Start part 1": "شروع بخش 1",
        "Repeat practice": "تکرار تمرین",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "استراحت. بخش 1 از 2 تمام شد. هر وقت آماده بودید، ادامه دهید.",
        "Start part 2": "شروع بخش 2",
        "Done – thank you!": "تمام شد، متشکریم!",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "درست",
        "Wrong key – that was the square (F)": "کلید نادرست. این شکل مربع بود (F).",
        "Wrong key – that was the diamond (J)": "کلید نادرست. این شکل لوزی بود (J).",
        "Wrong key": "کلید نادرست",
        "Too slow": "خیلی دیر",
        "Too early": "خیلی زود",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "تکلیف متوقف شد.",
        "The last trial does not count.": "کوشش آخر به حساب نمی‌آید.",
        "Resume": "ادامه",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "صفحه را طوری تنظیم کنید که محدوده خاکستری و هر دو دکمه پاسخ کامل دیده شود، بعد ادامه دهید.",
        "Continue": "ادامه",
        // "End task" and its dialog, verbatim
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان",
        "The question about ending appears after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش ظاهر می‌شود."
    }),
    summary: section({
        "Oddball task: rare and frequent shapes": "تکلیف آدبال (oddball): شکل‌های کم‌تکرار و پرتکرار",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early. This round gives no difference value.": "تکلیف را زودتر پایان دادید. برای همین، تفاوت شما محاسبه نشد.",
        "It does not count towards the class result.": "این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "شکل پرتکرار",
        "Rare shape": "شکل کم‌تکرار",
        "Your difference": "تفاوت شما",
        "Right after a change of shape": "بلافاصله بعد از عوض شدن شکل",
        "varies a lot: fewer trials": "نوسان زیاد: کوشش‌ها کمتر است",
        "Wrong key: frequent / rare": "کلید نادرست: پرتکرار / کم‌تکرار",
        "Too slow / too early": "خیلی دیر / خیلی زود",
        "missing": "داده ندارد",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "برای محاسبه تفاوت شما پاسخ معتبر به اندازه کافی نبود. در هر دو بخش دست‌کم 10 پاسخ درست به شکل کم‌تکرار و 40 پاسخ درست به شکل پرتکرار لازم است، هر کدام بین 150 میلی‌ثانیه و 1.5 ثانیه.",
        "Averaged over both parts, you answered the same shape ": "در میانگین دو بخش، به یک شکل واحد وقتی کم‌تکرار بود ",
        " ms more slowly when it was rare than when it was frequent.": " میلی‌ثانیه دیرتر از وقتی پاسخ دادید که پرتکرار بود.",
        " ms faster when it was rare than when it was frequent.": " میلی‌ثانیه زودتر از وقتی پاسخ دادید که پرتکرار بود.",
        "You answered the same shape just as fast whether it was rare or frequent.": "سرعت پاسخ شما به یک شکل واحد یکسان بود، چه کم‌تکرار بود چه پرتکرار.",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "بیش از یک‌دهم پاسخ‌های شما با ماوس، تاچ‌پد یا قلم بود. در این حالت با هر بار عوض شدن شکل، نشانگر یا قلم باید به طرف دکمه دیگر برود، و شکل کم‌تکرار تقریباً همیشه بعد از شکل دیگر می‌آید. به همین دلیل تفاوت شما این زمان حرکت را هم در بر دارد.",
        "That is why it does not count towards the class result.": "به همین دلیل این تفاوت در نتیجه کلاس به حساب نمی‌آید.",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "در بخش 1 مربع کم‌تکرار بود و در بخش 2 لوزی.",
        "In part 1 the diamond was rare, in part 2 the square.": "در بخش 1 لوزی کم‌تکرار بود و در بخش 2 مربع.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است. مقدارهای شما اینجا نشان داده می‌شود، ولی فقط اجرای اول در نتیجه کلاس به حساب می‌آید."
    })
} satisfies TaskRuntimeCopyEntry
