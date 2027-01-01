import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "رنگ‌ها در حافظه",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "رنگ‌ها و جای آنها را به خاطر بسپارید. بعد از مکثی کوتاه، یکی از جاها مشخص می‌شود. رنگی را که آنجا بود هرچه دقیق‌تر روی چرخه رنگ انتخاب کنید و انتخابتان را تأیید کنید. دقت مهم‌تر از سرعت است. برای این کار تا 8 ثانیه وقت دارید.",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "اول چرخه رنگ را امتحان می‌کنید، بعد 6 بار تمرین می‌کنید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 بار آشنایی با چرخه رنگ، 6 کوشش تمرینی، بعد 48 کوشش در 2 بلوک"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "برای این تکلیف باید بتوانید رنگ‌ها را از هم تشخیص دهید. می‌توانید از این تکلیف صرف‌نظر کنید.",
        "Start": "شروع",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "چرخه رنگ را امتحان کنید. رنگ هدف اینجا روی صفحه می‌ماند. همان رنگ را روی چرخه کلیک یا لمس کنید و بعد «تأیید رنگ» را بزنید.",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "می‌توانید انگشت یا ماوس را روی حلقه هم بکشید. با کلیدهای جهت می‌توانید انتخاب را از بالای چرخه با گام‌های کوچک جابه‌جا کنید و همراه با کلید Shift با گام‌های بزرگ‌تر. کلید Enter یا کلید فاصله (Space) انتخاب را تأیید می‌کند.",
        "Get ready …": "آماده شوید…",
        "Try-out": "آشنایی با چرخه رنگ",
        "Practice": "تمرین",
        "Block ": "بلوک ",
        " of 2": " از 2",
        "Colour wheel": "چرخه رنگ",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "با کلیدهای جهت، رنگ را انتخاب کنید و با کلید Enter یا کلید فاصله (Space) آن را تأیید کنید.",
        "Confirm colour": "تأیید رنگ",
        "Target": "هدف",
        "Your colour": "رنگ شما",
        "Deviation: ": "انحراف: ",
        "° on the colour wheel": "° روی چرخه رنگ",
        "No confirmed colour recorded": "رنگی تأیید نشد",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "رنگی را روی چرخه انتخاب کنید و آن را در مدت 8 ثانیه تأیید کنید.",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "حالا 6 کوشش تمرینی با زمان‌بندی خود تکلیف انجام می‌دهید. بعد از هر کوشش، رنگ هدف، رنگ شما و انحراف را می‌بینید.",
        "Start practice": "شروع تمرین",
        "Now 48 trials follow. You will get a summary only at the end.": "حالا 48 کوشش شروع می‌شود. خلاصه نتیجه را فقط در پایان می‌بینید.",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در میان یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Continuous colour report: two or six colours": "گزارش پیوسته رنگ: دو یا شش رنگ",
        "Continuous colour report: two or four colours": "گزارش پیوسته رنگ: دو یا چهار رنگ",
        "You skipped the task. Your participation is counted.": "از این تکلیف صرف‌نظر کردید. شرکت شما شمرده می‌شود.",
        "Your additional deviation with 6 colours is": "افزایش انحراف شما با 6 رنگ:",
        "Your additional deviation with 4 colours is": "افزایش انحراف شما با 4 رنگ:",
        ": the mean deviation on the colour wheel with six colours minus that with two.": "، یعنی میانگین انحراف روی چرخه رنگ با شش رنگ منهای میانگین انحراف با دو رنگ.",
        ": the mean deviation on the colour wheel with four colours minus that with two.": "، یعنی میانگین انحراف روی چرخه رنگ با چهار رنگ منهای میانگین انحراف با دو رنگ.",
        "This describes this run; a short run does not show a fixed number of memory slots.": "این مقدار فقط مربوط به همین اجرا است. یک اجرای کوتاه نشان نمی‌دهد که حافظه تعداد ثابتی جا دارد.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "برای مقایسه، دست‌کم 16 پاسخ تأییدشده و از نظر فنی معتبر با دو رنگ و 16 پاسخ با شش رنگ لازم است.",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "برای مقایسه، دست‌کم 16 پاسخ تأییدشده و از نظر فنی معتبر با دو رنگ و 16 پاسخ با چهار رنگ لازم است.",
        "Additional deviation with 6 colours": "افزایش انحراف با 6 رنگ",
        "Additional deviation with 4 colours": "افزایش انحراف با 4 رنگ",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "تکلیف انجام نشد",
        "fewer than 16 valid answers with 2 or 6 colours": "کمتر از 16 پاسخ معتبر با 2 یا 6 رنگ",
        "fewer than 16 valid answers with 2 or 4 colours": "کمتر از 16 پاسخ معتبر با 2 یا 4 رنگ",
        "6 minus 2 colours": "6 رنگ منهای 2 رنگ",
        "4 minus 2 colours": "4 رنگ منهای 2 رنگ",
        "2 colours": "2 رنگ",
        "6 colours": "6 رنگ",
        "4 colours": "4 رنگ",
        "mean deviation; valid": "میانگین انحراف؛ معتبر:",
        "of 24": "از 24",
        "Your answers by the size of the deviation (share of your valid answers)": "پاسخ‌های شما برحسب اندازه انحراف (درصد از پاسخ‌های معتبر شما)",
        "Deviation": "انحراف",
        "Omissions:": "بی‌پاسخ:",
        "(2 colours),": "(2 رنگ)،",
        "(6 colours); technically invalid:": "(6 رنگ)؛ کنارگذاشته به دلیل فنی:",
        "(4 colours); technically invalid:": "(4 رنگ)؛ کنارگذاشته به دلیل فنی:",
        "(6 colours).": "(6 رنگ).",
        "(4 colours).": "(4 رنگ).",
        "Degrees refer to the colour wheel, not to visual angle.": "درجه‌ها مربوط به چرخه رنگ است، نه زاویه دید."
    })
} satisfies TaskRuntimeCopyEntry
