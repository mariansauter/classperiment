import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "حرف‌ها در یک نگاه",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "به وسط صفحه نگاه کنید. بعد از چند لحظه، جدولی با سه سطر برای یک لحظه ظاهر می‌شود. تا جایی که می‌توانید، حرف‌های همه جدول را به خاطر بسپارید. فقط بعد از آن، پیکانی نشان می‌دهد که کدام سطر را باید وارد کنید. هر",
        "four letters": "چهار حرف",
        "three letters": "سه حرف",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "آن سطر را از چپ به راست وارد کنید. اگر حرفی را نمی‌دانید، «نمی‌دانم» را انتخاب کنید. بعد سطر را تأیید کنید. برای این کار تا",
        "seconds for this.": "ثانیه وقت دارید.",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "حرف‌ها را روی صفحه‌کلید حروف لمس یا کلیک کنید، یا با صفحه‌کلید دستگاه تایپ کنید: کلید ? یعنی «نمی‌دانم»، کلید Backspace پاک می‌کند و کلید Enter تأیید می‌کند. برای اصلاح هر حرف، خانه آن را لمس کنید.",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "اول سه مثال می‌آید که در آنها جدول روی صفحه می‌ماند، بعد 6 کوشش تمرینی. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 مثال، 6 کوشش تمرینی، بعد 36 کوشش در 3 بلوک"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "دستگاه را جایی بگذارید که ثابت بماند. در طول تکلیف، روشنایی و تنظیمات صفحه نمایش را تغییر ندهید.",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "اول سه مثال می‌آید که در آنها جدول روی صفحه می‌ماند، بعد 6 کوشش تمرینی و 36 کوشش در 3 بلوک.",
        "Start the examples": "شروع مثال‌ها",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the status line
        "Get ready …": "آماده شوید…",
        "Example ": "مثال ",
        " of 3": " از 3",
        "Practice ": "تمرین ",
        " of 6": " از 6",
        "Block ": "بلوک ",
        "Trial ": "کوشش ",
        " of 36": " از 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "پیکان سطر بالا را نشان می‌دهد. هر چهار حرف آن را از چپ به راست وارد کنید و بعد تأیید کنید.",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "پیکان سطر وسط را نشان می‌دهد. هر چهار حرف آن را از چپ به راست وارد کنید و بعد تأیید کنید.",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "پیکان سطر پایین را نشان می‌دهد. هر چهار حرف آن را از چپ به راست وارد کنید و بعد تأیید کنید.",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "پیکان سطر بالا را نشان می‌دهد. هر سه حرف آن را از چپ به راست وارد کنید و بعد تأیید کنید.",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "پیکان سطر وسط را نشان می‌دهد. هر سه حرف آن را از چپ به راست وارد کنید و بعد تأیید کنید.",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "پیکان سطر پایین را نشان می‌دهد. هر سه حرف آن را از چپ به راست وارد کنید و بعد تأیید کنید.",
        " of 3 letters in the right position.": " از 3 حرف در جای درست.",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "در مثال‌ها جدول روی صفحه می‌ماند و محدودیت زمانی وجود ندارد. در خود تکلیف، جدول فقط برای یک لحظه ظاهر می‌شود و پیکان بعد از آن می‌آید.",
        " of 4 letters in the right position.": " از 4 حرف در جای درست.",
        "Next": "بعدی",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "سطر بالا",
        "Middle row": "سطر وسط",
        "Bottom row": "سطر پایین",
        "Answer positions": "خانه‌های پاسخ",
        "Position ": "خانه ",
        "empty": "خالی",
        "right position": "در جای درست",
        "not right": "نادرست",
        // the letter pad
        "Letter pad": "صفحه‌کلید حروف",
        "Don’t know": "نمی‌دانم",
        "Confirm row": "تأیید سطر",
        // the practice feedback
        "Correct row": "سطر درست",
        "Your answer": "پاسخ شما",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "حالا 6 کوشش تمرینی با زمان‌بندی واقعی انجام می‌دهید: جدول فقط برای یک لحظه ظاهر می‌شود و بعد پیکان می‌آید. بعد از هر کوشش، سطر درست و پاسخ شما برای مدت کوتاهی نمایش داده می‌شود.",
        "Start practice": "شروع تمرین",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "حالا 36 کوشش شروع می‌شود. بعد از هر کوشش فقط سطر مشخص‌شده را وارد کنید. در این مرحله پاسخ‌های درست نمایش داده نمی‌شود.",
        "Start": "شروع",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "این بار نمایش کوتاه جدول با دقت کافی ممکن نشد. پنجره‌های فعال دیگر را ببندید یا تکلیف را روی دستگاه دیگری امتحان کنید.",
        "Turn off power-saving mode.": "حالت صرفه‌جویی در مصرف باتری را خاموش کنید.",
        "Try again": "تلاش دوباره",
        "Skip today": "امروز انجام نمی‌دهم",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "To continue, set the zoom back to how it was when this block began.": "برای ادامه، بزرگ‌نمایی را به اندازه‌ای برگردانید که در شروع این بلوک بود.",
        // the specification's closing line
        "Done. The results can now be looked at together.": "تمام شد. حالا می‌توانید نتایج را در کلاس با هم ببینید."
    }),
    summary: section({
        "Sperling partial report: cue delay": "گزارش جزئی اسپرلینگ: تأخیر نشانه",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Letters in the right position: with the immediate cue": "حرف‌هایی که در جای درست وارد کردید: با نشانه بدون تأخیر",
        ", with the cue after 1 second": "، با نشانه بعد از 1 ثانیه",
        ". Your difference:": ". تفاوت شما:",
        "points. The values describe this run only.": "واحد درصد. این مقدارها فقط مربوط به همین اجرا است.",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "صفحه نمایش کمتر از 50 فریم در ثانیه نشان می‌داد. برای همین، نمایش کوتاه جدول با دقت کافی ممکن نبود و تکلیف زودتر پایان یافت.",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "برای مقایسه، در هر یک از دو زمان نشانه دست‌کم 12 کوشش از نظر فنی معتبر لازم است که دست‌کم 3 کوشش آن به هر سطر مربوط باشد.",
        "The task was ended early.": "تکلیف زودتر پایان یافت.",
        "Advantage of the immediate cue": "برتری نشانه بدون تأخیر",
        "points": "واحد درصد",
        "immediately minus after 1 second": "بدون تأخیر منهای بعد از 1 ثانیه",
        "Cue immediately": "نشانه بدون تأخیر",
        "Cue after 1 second": "نشانه بعد از 1 ثانیه",
        "letters in the right position; valid trials": "حرف‌ها در جای درست؛ کوشش‌های معتبر:",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " از ",
        "of": "از",
        "Technical failures": "خطاهای فنی",
        "Letters in the right position per row (valid trials in brackets)": "حرف‌ها در جای درست برای هر سطر (تعداد کوشش‌های معتبر در پرانتز)",
        "Row": "سطر",
        "Top row": "سطر بالا",
        "Middle row": "سطر وسط",
        "Bottom row": "سطر پایین",
        "Of your valid trials – deadline passed:": "از کوشش‌های معتبر شما، پایان یافتن مهلت:",
        "; all positions empty:": "؛ همه خانه‌ها خالی:",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "تنظیمات این اجرا: نمایش حرف‌ها به مدت",
        "ms;": "میلی‌ثانیه؛",
        "letters per row;": "حرف در هر سطر؛",
        "seconds to answer.": "ثانیه برای پاسخ.",
        "; empty positions:": "؛ خانه‌های خالی:",
        "%; “Don’t know”:": "%؛ «نمی‌دانم»:",
        "A letter counts only at its original position.": "هر حرف فقط وقتی به حساب می‌آید که در جای اصلی خود باشد."
    })
} satisfies TaskRuntimeCopyEntry
