import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "زوج یا فرد؟",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "در هر کوشش یک رقم در وسط صفحه ظاهر می‌شود. هرچه سریع‌تر و دقیق‌تر بگویید که زوج است یا فرد.",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "یکی از دو پاسخ مربوط به سمت چپ است و دیگری مربوط به سمت راست. تکلیف دو بخش دارد و بعد از بخش اول جای پاسخ‌ها عوض می‌شود. پیش از هر بخش می‌بینید که کدام پاسخ در کدام سمت است و 8 کوشش تمرینی با بازخورد انجام می‌دهید.",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "در لپ‌تاپ، انگشت اشاره چپ را روی F و انگشت اشاره راست را روی J بگذارید و از ماوس استفاده نکنید. گوشی را عمودی و با هر دو دست بگیرید و دکمه چپ را با شست چپ و دکمه راست را با شست راست لمس کنید.",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "تکلیف در مجموع 160 کوشش دارد. کل آن حدود 5 دقیقه طول می‌کشد."
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "چپ (F)",
        "right (J)": "راست (J)",
        "Which side is even and which is odd is shown before each part.": "پیش از هر بخش می‌بینید که کدام سمت زوج است و کدام سمت فرد.",
        // the progress line
        "Get ready …": "آماده شوید…",
        "Practice · trial ": "تمرین · کوشش ",
        " of 8": " از 8",
        "Part ": "بخش ",
        " of 2 · trial ": " از 2 · کوشش ",
        " of 80": " از 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "زوج",
        "odd": "فرد",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "سمت چپ، کلید F: زوج · سمت راست، کلید J: فرد",
        "Left side – key F: odd · Right side – key J: even": "سمت چپ، کلید F: فرد · سمت راست، کلید J: زوج",
        "Left field – left thumb: even · Right field – right thumb: odd": "دکمه چپ، شست چپ: زوج · دکمه راست، شست راست: فرد",
        "Left field – left thumb: odd · Right field – right thumb: even": "دکمه چپ، شست چپ: فرد · دکمه راست، شست راست: زوج",
        // the screens, verbatim
        "Part 1 of 2": "بخش 1 از 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "هرچه سریع‌تر و دقیق‌تر پاسخ دهید. اول 8 کوشش تمرینی با بازخورد انجام می‌دهید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Practice is over: ": "تمرین تمام شد: ",
        " of 8 correct. Part ": " از 8 پاسخ درست بود. حالا بخش ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " از 2 شروع می‌شود: 80 کوشش که در آنها جای پاسخ‌ها همین است. از اینجا به بعد فقط بعد از خطا بازخورد می‌گیرید.",
        "Please answer with the keys F and J, not with the mouse.": "با کلیدهای F و J پاسخ دهید، نه با ماوس.",
        "Start part 1": "شروع بخش 1",
        "Start part 2": "شروع بخش 2",
        "Repeat practice": "تکرار تمرین",
        "Part 1 is done – take a short break. Now the assignment switches:": "بخش 1 تمام شد. کمی استراحت کنید. حالا جای پاسخ‌ها عوض می‌شود:",
        "You first practise 8 trials with feedback again.": "اول دوباره 8 کوشش تمرینی با بازخورد انجام می‌دهید.",
        "Done – thank you!": "تمام شد، متشکریم!",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "درست",
        "Wrong": "نادرست",
        "Too slow": "خیلی دیر",
        "Too early": "خیلی زود",
        "Left: even · Right: odd": "چپ: زوج · راست: فرد",
        "Left: odd · Right: even": "چپ: فرد · راست: زوج",
        "Too early – wait until the digit appears.": "خیلی زود. صبر کنید تا رقم ظاهر شود.",
        // the pause page, verbatim
        "The task is paused.": "تکلیف متوقف شد.",
        "The last trial does not count.": "کوشش آخر به حساب نمی‌آید.",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "صفحه را طوری تنظیم کنید که محدوده خاکستری روشن رقم و هر دو دکمه پاسخ کامل دیده شود، بعد «ادامه» را بزنید.",
        "Resume": "ادامه",
        // "End task" and its dialog, verbatim
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان",
        "The question about ending appears after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش ظاهر می‌شود."
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "اثر اسنارک (SNARC): عددها و فضا در قضاوت زوج و فرد",
            "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
            "Your participation is counted.": "شرکت شما شمرده می‌شود.",
            "You ended the task early. This round gives no slope.": "تکلیف را زودتر پایان دادید. برای همین، شیبی محاسبه نشد.",
            "It does not count towards the class result.": "این اجرا در نتیجه کلاس به حساب نمی‌آید.",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "شیب شما",
            "per number step": "به ازای هر واحد عدد",
            "Large minus small digits": "رقم‌های بزرگ − کوچک",
            "Correct": "درست",
            "Response time (median)": "میانه زمان واکنش",
            "missing": "داده ندارد",
            // the personal figure
            "right minus left (ms)": "راست − چپ (ms)",
            "Digit": "رقم",
            "Above 0: faster on the left · below 0: faster on the right": "بالای 0: چپ سریع‌تر · زیر 0: راست سریع‌تر",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "با هر یک واحد بزرگ‌تر شدن عدد، پاسخ‌های سمت راست به‌طور میانگین ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " میلی‌ثانیه نسبت به سمت چپ سریع‌تر شد: به عددهای کوچک نسبتاً در سمت چپ سریع‌تر پاسخ دادید و به عددهای بزرگ نسبتاً در سمت راست.",
            "With every number one step larger, the left side gained ": "با هر یک واحد بزرگ‌تر شدن عدد، پاسخ‌های سمت چپ به‌طور میانگین ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " میلی‌ثانیه نسبت به سمت راست سریع‌تر شد. این برعکس الگویی است که معمولاً در کسانی دیده می‌شود که از چپ به راست می‌خوانند.",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "تفاوت راست و چپ در پاسخ‌های شما به بزرگی عدد بستگی نداشت (شیب 0.0).",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "یک مقدار منفرد که از 160 کوشش به دست آمده خیلی نامطمئن است: در اجرای دوم احتمالاً مقداری آشکارا متفاوت به دست می‌آید، و حتی اگر اثر واقعی باشد، بسیاری از افراد به‌طور تصادفی جهت برعکس را نشان می‌دهند.",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "برای محاسبه شیب شما پاسخ معتبر به اندازه کافی نبود. برای هر رقم، در هر سمت دست‌کم 5 پاسخ درست بین 200 و 1,500 میلی‌ثانیه لازم است.",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است. مقدارهای شما اینجا نشان داده می‌شود، ولی فقط اجرای اول در نتیجه کلاس به حساب می‌آید.",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "بیشتر با ماوس یا قلم پاسخ دادید. اگر نشانگر ماوس بین دو دکمه جابه‌جا شود، زمان واکنش هر سمت تغییر می‌کند.",
            "That is why this round does not count towards the class result.": "به همین دلیل این اجرا در نتیجه کلاس به حساب نمی‌آید."
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "تفاوت راست − چپ برای هر رقم با خط برازش، شیب ",
            " ms per number step": " میلی‌ثانیه به ازای هر واحد عدد"
        }
    )
} satisfies TaskRuntimeCopyEntry
