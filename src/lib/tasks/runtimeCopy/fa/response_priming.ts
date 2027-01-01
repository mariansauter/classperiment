import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "پیکان‌ها و الگوها",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "در هر کوشش یک پیکان بزرگ بالاتر یا پایین‌تر از وسط صفحه ظاهر می‌شود. هرچه سریع‌تر و دقیق‌تر بگویید که کدام طرف را نشان می‌دهد: برای چپ کلید F و برای راست کلید J را فشار دهید. در گوشی، دکمه چپ یا راست زیر تصویر را لمس کنید.",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "در تمام مدت به وسط صفحه نگاه کنید. هر بار کمی پیش از پیکان بزرگ، یک پیکان کوچک برای یک لحظه در وسط ظاهر می‌شود و اغلب بعد از آن الگویی از خط‌ها می‌آید. پیکان کوچک خبر نمی‌دهد که پیکان بزرگ کدام طرف را نشان می‌دهد. فقط به پیکان بزرگ پاسخ دهید.",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "اول 12 کوشش تمرینی با بازخورد انجام می‌دهید. بعد 168 کوشش در دو بلوک با یک استراحت کوتاه می‌آید و در آخر یک بخش کوتاه با 24 کوشش درباره پیکان کوچک. کل تکلیف حدود 6 دقیقه طول می‌کشد.",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 کوشش تمرینی، بعد 168 کوشش در 2 بلوک و 24 کوشش درباره پیکان کوچک",
        // the preview's captions and the fields' words
        "small arrow": "پیکان کوچک",
        "pattern": "الگو",
        "large arrow (above or below)": "پیکان بزرگ (بالا یا پایین)",
        "left": "چپ",
        "right": "راست"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "پیکان کوچک",
        "pattern": "الگو",
        "large arrow (above or below)": "پیکان بزرگ (بالا یا پایین)",
        "left": "چپ",
        "right": "راست",
        // the fields' accessible names
        "Left (F)": "چپ (F)",
        "Right (J)": "راست (J)",
        // the question line of the identification part
        "Which way did the small arrow point?": "پیکان کوچک کدام طرف را نشان می‌داد؟",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "دستگاه را روی سطح ثابتی بگذارید یا بی‌حرکت نگه دارید. روشنایی صفحه را خیلی کم نکنید و در طول تکلیف آن را تغییر ندهید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "نمایش کوتاه پیکان این بار به‌طور مطمئن انجام نشد. پنجره‌های باز دیگر را ببندید یا تکلیف را روی دستگاه دیگری امتحان کنید.",
        "Turn off power-saving mode.": "حالت صرفه‌جویی در مصرف باتری را خاموش کنید.",
        "Try again": "تلاش دوباره",
        "Skip today": "امروز انجام نمی‌دهم",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "نمایش کوتاه پیکان این بار نامنظم بود. پنجره‌های دیگر را ببندید، حالت صرفه‌جویی در مصرف باتری را خاموش کنید و این صفحه را در پیش‌زمینه نگه دارید.",
        "Continue when you are ready.": "هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the practice end (the score in its own text node)
        "Practice is over: ": "تمرین تمام شد: ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " از 12 کوشش درست بود. حالا 168 کوشش در دو بلوک با یک استراحت کوتاه می‌آید. از اینجا به بعد فقط بعد از خطا بازخورد می‌گیرید.",
        "Start the main part": "شروع بخش اصلی",
        "Repeat practice": "تکرار تمرین",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "استراحت. بلوک 1 از 2 تمام شد. باز هم فقط به پیکان بزرگ پاسخ دهید، هرچه سریع‌تر و دقیق‌تر.",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "چیزی نمانده است. در آخر 24 کوشش با تکلیفی متفاوت می‌آید. پیکان کوچک در همه کوشش‌ها بود، حتی وقتی الگو می‌آمد. حالا به پیکان کوچک در وسط توجه کنید: بعد از هر کوشش می‌پرسیم که کدام طرف را نشان می‌داد. اگر آن را ندیدید، حدس بزنید. برای هر پاسخ تا 4 ثانیه وقت دارید و اینجا لازم نیست سریع باشید. لازم نیست به پیکان بزرگ پاسخ دهید.",
        "Start the identification part": "شروع بخش تشخیص پیکان کوچک",
        "Done – thank you!": "تمام شد، متشکریم!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "آماده شوید…",
        "Practice · trial ": "تمرین · کوشش ",
        " of 12": " از 12",
        "Identification · trial ": "تشخیص · کوشش ",
        " of 24": " از 24",
        "Block ": "بلوک ",
        " of 2 · trial ": " از 2 · کوشش ",
        " of 84": " از 84",
        // the feedback line
        "Correct": "درست",
        "Wrong direction": "جهت نادرست",
        "Too early": "خیلی زود",
        "Too slow": "خیلی دیر",
        "No answer recorded": "پاسخی ثبت نشد",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "تکلیف متوقف شد.",
        "The last trial does not count.": "کوشش آخر به حساب نمی‌آید.",
        "To continue, set the zoom back to how it was when this block began.": "برای ادامه، بزرگ‌نمایی را به همان اندازه‌ای برگردانید که در شروع این بلوک بود.",
        "Resume": "ادامه",
        // "End task" and its two dialogs, verbatim
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "End the identification part? Your answers from the main part stay saved.": "بخش تشخیص پیکان کوچک پایان یابد؟ پاسخ‌های بخش اصلی محفوظ می‌ماند.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان",
        "The question about ending appears after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش ظاهر می‌شود."
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "آماده‌سازی پاسخ با پیکان: محرک‌های آماده‌ساز دیدنی و ماسک‌شده",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "صفحه نمایش کمتر از 50 فریم در ثانیه نشان می‌داد. به همین دلیل پیکان‌هایی که باید فقط یک لحظه دیده شوند به‌طور مطمئن نمایش داده نمی‌شدند.",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early. This round gives no priming effect.": "تکلیف را زودتر پایان دادید. برای همین، اثر آماده‌سازی محاسبه نشد.",
        "It does not count towards the class result.": "این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "بدون الگو",
        "Pattern with the large arrow": "الگو هم‌زمان با پیکان بزرگ",
        "Pattern before the large arrow": "الگو پیش از پیکان بزرگ",
        "opposite minus same direction": "جهت مخالف − جهت یکسان",
        "Small arrow identified – with pattern": "تشخیص پیکان کوچک (با الگو)",
        "Small arrow identified – without pattern": "تشخیص پیکان کوچک (بدون الگو)",
        "Large arrow correct": "پیکان بزرگ: پاسخ درست",
        " of ": " از ",
        // the table
        "Your response times (median, ms)": "زمان‌های واکنش شما (میانه، ms)",
        "Condition": "وضعیت",
        "same direction": "جهت یکسان",
        "opposite direction": "جهت مخالف",
        "difference": "تفاوت",
        "no pattern": "بدون الگو",
        "pattern with the large arrow": "الگو هم‌زمان با پیکان بزرگ",
        "pattern before the large arrow": "الگو پیش از پیکان بزرگ",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "برای محاسبه مقدارهای شما کوشش معتبر به اندازه کافی نبود. در هر یک از دو وضعیت دارای الگو، برای جهت یکسان و برای جهت مخالف جداگانه، دست‌کم 22 پاسخ درست از 36 در مهلت 1.5 ثانیه لازم است.",
        "When the pattern came together with the large arrow, your median answer was ": "وقتی الگو هم‌زمان با پیکان بزرگ آمد و پیکان کوچک جهت مخالف را نشان داد، میانه زمان واکنش شما ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " میلی‌ثانیه بیشتر از وقتی بود که هر دو پیکان یک جهت را نشان دادند.",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " میلی‌ثانیه کمتر از وقتی بود که هر دو پیکان یک جهت را نشان دادند.",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "وقتی الگو هم‌زمان با پیکان بزرگ آمد، میانه زمان واکنش شما یکسان بود، چه پیکان کوچک همان جهت را نشان می‌داد چه جهت مخالف را.",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "برای مقدار «بدون الگو» کوشش معتبر به اندازه کافی نبود (برای هر جهت دست‌کم 6 از 12).",
        "You identified the small arrow with the pattern correctly in ": "وقتی الگو هم می‌آمد، جهت پیکان کوچک را در ",
        " trials (": " کوشش درست تشخیص دادید (",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "درصد). با حدس زدن محض، به‌طور میانگین نصف پاسخ‌ها درست می‌شود. اگر پاسخ‌های درست کمتر باشد، نمی‌توان نتیجه گرفت که پیکان کوچک را ندیده‌اید. برای چنین نتیجه‌ای ",
        " trials are too few for that.": " کوشش خیلی کم است.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است. مقدارهای شما اینجا نشان داده می‌شود، ولی فقط اجرای اول در نتیجه کلاس به حساب می‌آید.",
        "You ended the part about the small arrow; there are no values for it.": "بخش مربوط به پیکان کوچک را پایان دادید. برای همین، این بخش مقداری ندارد."
    })
} satisfies TaskRuntimeCopyEntry
