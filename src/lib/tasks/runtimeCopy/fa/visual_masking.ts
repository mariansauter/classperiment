import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "تشخیص شکل‌های گذرا",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "به نقطه وسط صفحه نگاه کنید. حرف T برای یک لحظه ظاهر می‌شود. به خاطر بسپارید که خط عرضی آن در کدام طرف است. ممکن است بعد از آن خط‌هایی ظاهر شوند. سپس همان T را انتخاب کنید. حتی اگر مطمئن نیستید، یکی را انتخاب کنید.",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "چهار کادر پاسخ، حرف T را در چهار جهت نشان می‌دهند: 1 بالا، 2 راست، 3 پایین، 4 چپ. کلید رقم را فشار دهید یا کادر را لمس کنید. حداکثر 2 ثانیه وقت دارید و اولین انتخاب به حساب می‌آید.",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "ابتدا 8 بار با بازخورد تمرین می‌کنید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "8 practice trials, then 64 trials in 2 blocks": "8 کوشش تمرینی، بعد 64 کوشش در 2 بلوک"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "یک T (خط عرضی در بالا)",
        "Lines that may follow": "خط‌هایی که ممکن است بعد از آن بیایند",
        // the answer fields (the specification's labels)
        "up": "بالا",
        "right": "راست",
        "down": "پایین",
        "left": "چپ",
        "Answer fields": "کادرهای پاسخ",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "دستگاه را روی یک سطح ثابت بگذارید. در طول تکلیف، روشنایی و تنظیمات صفحه نمایش را تغییر ندهید.",
        "Start 8 practice trials": "شروع 8 کوشش تمرینی",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Get ready …": "آماده شوید…",
        "Practice trial ": "کوشش تمرینی ",
        " of 8": " از 8",
        "Trial ": "کوشش ",
        " of 64": " از 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "درست",
        "This T was shown": "این T نمایش داده شد",
        "This T was shown:": "این T نمایش داده شد:",
        "No answer recorded": "پاسخی ثبت نشد",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "تمرین تمام شد. حالا 64 کوشش بدون بازخورد می‌آید، با یک استراحت کوتاه بعد از کوشش 32.",
        "Start 64 trials": "شروع 64 کوشش",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "نمایش کوتاه شکل در این لحظه به‌درستی انجام نشد. پنجره‌های فعال دیگر را ببندید یا تکلیف را روی دستگاه دیگری امتحان کنید.",
        "Turn off power-saving mode.": "حالت صرفه‌جویی در مصرف باتری را خاموش کنید.",
        "Try again": "تلاش دوباره",
        "Skip today": "امروز انجام نمی‌دهم",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "نمایش کوتاه شکل در این لحظه نامنظم بود. پنجره‌های دیگر را ببندید، حالت صرفه‌جویی در مصرف باتری را خاموش کنید و این صفحه را در پیش‌زمینه نگه دارید.",
        "Continue when you are ready.": "هر وقت آماده بودید، ادامه دهید.",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در طول یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "To continue, set the zoom back to how it was when this block began.": "برای ادامه، بزرگ‌نمایی را به همان اندازه‌ای برگردانید که در شروع این بلوک بود.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Visual masking: backward pattern mask": "ماسک‌گذاری دیداری: ماسک الگویی پس‌رو",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Correct identifications without a mask:": "تشخیص درست بدون ماسک:",
        ", with the mask right after the T (ISI 0):": "، با ماسک بلافاصله بعد از T (ISI 0):",
        ". Your difference:": ". تفاوت شما:",
        "points. The values describe this run only.": "واحد درصد. این مقدارها فقط مربوط به همین اجرا است.",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "صفحه نمایش کمتر از 50 فریم در ثانیه نشان می‌داد. به همین دلیل نمایش کوتاه T به‌درستی ممکن نبود و تکلیف زودتر پایان یافت.",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "برای مقایسه، در هر وضعیت دست‌کم 12 پاسخ معتبر لازم است، برای هر جهت دست‌کم 2 پاسخ.",
        "The task was ended early.": "تکلیف زودتر پایان یافت.",
        "Difference": "تفاوت",
        "points": "واحد درصد",
        "without a mask minus ISI 0": "بدون ماسک − ISI 0",
        "Valid answers": "پاسخ‌های معتبر",
        "of": "از",
        "No answer in time": "بدون پاسخ در مهلت",
        "Technical failures": "کنارگذاشته به دلیل فنی",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "پاسخ‌های شما در هر وضعیت: درصد پاسخ‌های درست، پاسخ‌های معتبر از کوشش‌های نمایش‌داده‌شده، بدون پاسخ در 2 ثانیه، کوشش‌های کنارگذاشته به دلیل فنی (ISI: فاصله زمانی از پایان نمایش T تا ماسک).",
        "Condition": "وضعیت",
        "Correct": "درست",
        "Valid": "معتبر",
        "No answer": "بدون پاسخ",
        "Technical": "دلیل فنی",
        "No mask": "بدون ماسک",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "با چهار گزینه پاسخ، حدس زدن به‌تنهایی حدود 25% پاسخ درست می‌دهد. درصد هر وضعیت، میانگین چهار جهت آن است. پاسخ‌های بعد از 2 ثانیه و کوشش‌های کنارگذاشته به دلیل فنی به حساب نمی‌آید."
    })
} satisfies TaskRuntimeCopyEntry
