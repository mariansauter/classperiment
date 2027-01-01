import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "دیدن نوارها",
        "Decide which way the stripes were tilted.": "مشخص کنید که نوارها به کدام طرف مایل بودند.",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "به نقطه وسط نگاه کنید. بعد از آن، یک الگوی نواری برای یک لحظه ظاهر می‌شود. «مایل به چپ» یا «مایل به راست» را انتخاب کنید. اگر مطمئن نیستید، باز هم یکی از دو طرف را انتخاب کنید. به محض ظاهر شدن دو دکمه پاسخ، پاسخ دهید.",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "برای «مایل به چپ» کلید F و برای «مایل به راست» کلید J را فشار دهید، یا یکی از دو دکمه زیر کادر خاکستری را لمس یا کلیک کنید.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "اول 8 بار با بازخورد تمرین می‌کنید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "8 practice trials, then 60 trials in 2 blocks": "8 کوشش تمرینی، بعد 60 کوشش در 2 بلوک"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "دستگاه را روی سطحی ثابت بگذارید. در طول تکلیف، روشنایی و تنظیمات صفحه نمایش را تغییر ندهید.",
        "Start 8 practice trials": "شروع 8 کوشش تمرینی",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Get ready …": "آماده شوید…",
        "Practice trial ": "کوشش تمرینی ",
        " of 8": " از 8",
        "Trial ": "کوشش ",
        " of 60": " از 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "مایل به چپ",
        "Tilted right": "مایل به راست",
        "Correct": "درست",
        "Correct answer:": "پاسخ درست:",
        "No answer recorded.": "پاسخی ثبت نشد.",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "تمرین تمام شد. حالا 60 کوشش بدون بازخورد شروع می‌شود، با یک استراحت کوتاه بعد از 30 کوشش.",
        "Start 60 trials": "شروع 60 کوشش",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در میان یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "برای ادامه، بزرگ‌نمایی را به اندازه‌ای برگردانید که در شروع این بلوک بود.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "الگوهای گابور: کنتراست و آشکارپذیری",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "درصد پاسخ‌های درست شما در هر یک از شش سطح کنتراست. با ده پاسخ در هر سطح، مقدارها خیلی نوسان دارد. این یک آزمون بینایی نیست.",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "برای منحنی کلاس، در هر سطح کنتراست دست‌کم 8 پاسخ معتبر لازم است.",
        "The task was ended early.": "تکلیف زودتر پایان یافت.",
        "Correct answers, mean of the six levels": "پاسخ‌های درست، میانگین شش سطح",
        "chance level: 50 %": "سطح شانس: 50%",
        "Valid answers": "پاسخ‌های معتبر",
        "of 60": "از 60",
        "No answer in time": "بدون پاسخ در مهلت",
        "Technical failures": "خطاهای فنی",
        "Your answers per nominal image contrast": "پاسخ‌های شما برحسب کنتراست اسمی تصویر",
        "Contrast": "کنتراست",
        "Correct": "درست",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "این درصدها فایل تصویر را توصیف می‌کند (کنتراست اسمی تصویر)، نه آنچه را که به چشم شما رسید. صفحه نمایش، روشنایی، فاصله دید و مدت نمایش بر آنچه دیده می‌شود اثر می‌گذارد."
    })
} satisfies TaskRuntimeCopyEntry
