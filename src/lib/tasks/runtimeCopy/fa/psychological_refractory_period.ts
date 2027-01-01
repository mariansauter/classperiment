import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "شکل و پیکان",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "در هر کوشش دو علامت با فاصله کوتاه پشت سر هم ظاهر می‌شوند: اول یک شکل در سمت چپ، بعد یک پیکان در سمت راست. به هر دو پاسخ دهید، همیشه اول به شکل و بعد به پیکان.",
        "Shape with your left hand: D for a circle, F for a square.": "شکل، با دست چپ: کلید D برای دایره، کلید F برای مربع.",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "پیکان، با دست راست: کلید J برای پیکان رو به چپ، کلید K برای پیکان رو به راست.",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "گوشی را عمودی بگیرید و دکمه شکل را با شست چپ و دکمه پیکان را با شست راست لمس کنید. در لپ‌تاپ از کلیدها استفاده کنید، نه از ماوس.",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "به محض اینکه شکل ظاهر شد، به آن پاسخ دهید و منتظر پیکان نمانید. بعد به پیکان پاسخ دهید، هرچه سریع‌تر و دقیق‌تر.",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "ابتدا 8 کوشش تمرینی با بازخورد انجام می‌دهید. بعد 80 کوشش در دو بلوک با یک استراحت کوتاه می‌آید. کل تکلیف حدود 4 دقیقه طول می‌کشد."
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "تمرین · کوشش ",
        " of 8": " از 8",
        "Block ": "بلوک ",
        " of 2 · trial ": " از 2 · کوشش ",
        " of 40": " از 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "دایره (D)",
        "Square (F)": "مربع (F)",
        "Arrow pointing left (J)": "پیکان رو به چپ (J)",
        "Arrow pointing right (K)": "پیکان رو به راست (K)",
        // the feedback lines, verbatim
        "Correct": "درست",
        "Shape: wrong key": "شکل: کلید نادرست",
        "Arrow: wrong key": "پیکان: کلید نادرست",
        "Shape first, then the arrow": "اول شکل، بعد پیکان",
        "Too slow": "خیلی دیر",
        "Too early": "خیلی زود",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "تقریباً هم‌زمان بود. به شکل بلافاصله پاسخ دهید و منتظر پیکان نمانید",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "اگر هر دو پاسخ را با ماوس یا قلم بدهید، به حساب نمی‌آید. از کلیدهای D، F، J و K یا از دو انگشت استفاده کنید",
        // the screens, verbatim
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Practice is over: ": "تمرین تمام شد: ",
        " of 8 trials were fully correct.": " از 8 کوشش کاملاً درست بود.",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "بخش اصلی شروع می‌شود: 80 کوشش در دو بلوک. از اینجا به بعد فقط وقتی خطا کنید یا تقریباً هم‌زمان پاسخ دهید، بازخورد می‌گیرید.",
        "Start the main part": "شروع بخش اصلی",
        "Repeat practice": "تکرار تمرین",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "استراحت. بلوک 1 از 2 تمام شد. یادآوری: به محض اینکه شکل ظاهر شد به آن پاسخ دهید و بعد به پیکان.",
        "Continue": "ادامه",
        "The task is paused. The last trial does not count.": "تکلیف متوقف شد. کوشش آخر به حساب نمی‌آید.",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "تکلیف متوقف شد.",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "تکلیف متوقف شد. کادر خاکستری و چهار دکمه پاسخ باید کامل دیده شوند.",
        "Resume": "ادامه",
        "Done – thank you!": "تمام شد، متشکریم!",
        // "End task" and its dialog, verbatim
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان",
        "The question about ending appears after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش ظاهر می‌شود."
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "دوره بی‌پاسخی روان‌شناختی (PRP): دو تکلیف پشت سر هم",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early. This round gives no PRP effect.": "تکلیف را زودتر پایان دادید. از این اجرا اثر PRP به دست نمی‌آید.",
        "It does not count towards the class result.": "این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "پیکان با فاصله 50 ms",
        "Arrow at a 950 ms interval": "پیکان با فاصله 950 ms",
        "Your PRP effect": "اثر PRP شما",
        "Shape at 50 / 950 ms": "شکل با فاصله 50 / 950 ms",
        "Correct: shape / arrow": "پاسخ‌های درست: شکل / پیکان",
        "Answered almost at the same time": "پاسخ‌های تقریباً هم‌زمان",
        "missing": "داده ندارد",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "میانه زمان واکنش شما در چهار فاصله؛ هر زمان از لحظه ظاهر شدن همان علامت اندازه گرفته شده است",
        "Shape (first)": "شکل (اول)",
        "Arrow (second)": "پیکان (دوم)",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "برای اثر PRP شما کوشش‌های معتبر کافی نیست: در هر فاصله دست‌کم 8 کوشش لازم است که در آنها هر دو پاسخ درست باشد، اول به شکل پاسخ داده باشید، پاسخ‌ها هم‌زمان نباشد و هر دو با ماوس یا قلم داده نشده باشد.",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "وقتی فاصله 50 میلی‌ثانیه بود، پاسخ به پیکان همان‌قدر طول کشید که در فاصله 950 میلی‌ثانیه (میانه، از لحظه ظاهر شدن پیکان).",
        "At a 50 ms interval you needed ": "وقتی فاصله 50 میلی‌ثانیه بود، پاسخ شما به پیکان ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " میلی‌ثانیه بیشتر از وقتی طول کشید که فاصله 950 میلی‌ثانیه بود (میانه، از لحظه ظاهر شدن پیکان).",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " میلی‌ثانیه کمتر از وقتی طول کشید که فاصله 950 میلی‌ثانیه بود (میانه، از لحظه ظاهر شدن پیکان).",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است. مقدارهای شما اینجا نشان داده می‌شود، ولی فقط اجرای اول در نتیجه کلاس به حساب می‌آید.",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "بیشتر با ماوس یا قلم پاسخ دادید. وقتی هر دو پاسخ با یک ماوس یا قلم داده شود، پاسخ دوم باز هم دیرتر می‌شود.",
        "That is why this round does not count towards the class result.": "به همین دلیل این اجرا در نتیجه کلاس به حساب نمی‌آید."
    })
} satisfies TaskRuntimeCopyEntry
