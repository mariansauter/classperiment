import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "علامت زدن وسط خط",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "وسط خط را هرچه دقیق‌تر علامت بزنید. فقط یک بار روی آن نقطه کلیک کنید یا آن را لمس کنید. برای همه خط‌ها از یک دست و یک شیوه پاسخ استفاده کنید. مهم تخمین شما است؛ لازم نیست خیلی سریع باشید.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "پیش از هر خط، دکمه «آماده» را بزنید و رها کنید؛ خط یک لحظه بعد ظاهر می‌شود و حداکثر 10 ثانیه می‌ماند. فقط اولین کلیک یا لمس شما روی خط به حساب می‌آید و نمی‌توانید آن را اصلاح کنید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "وسط خط را هرچه دقیق‌تر علامت بزنید. آن نقطه را لمس کنید یا روی آن کلیک کنید؛ یک علامت ظاهر می‌شود. می‌توانید علامت را بکشید یا با لمس دوباره جابه‌جا کنید. بعد «تأیید» را بزنید. برای همه خط‌ها از یک دست و یک شیوه پاسخ استفاده کنید. مهم تخمین شما است؛ لازم نیست خیلی سریع باشید.",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "پیش از هر خط، دکمه «آماده» را بزنید و رها کنید؛ خط یک لحظه بعد ظاهر می‌شود و تا اولین لمس یا کلیک شما حداکثر 10 ثانیه می‌ماند. بعد از آن حداکثر 20 ثانیه برای تأیید وقت دارید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "4 practice lines, then 24 lines": "4 خط تمرینی، بعد 24 خط"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "برای این تکلیف ماوس، تاچ‌پد، قلم یا صفحه لمسی لازم است.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "پیش از هر خط، دکمه «آماده» را بزنید و رها کنید؛ خط یک لحظه بعد ظاهر می‌شود. وسط آن را با یک کلیک یا لمس علامت بزنید. ابتدا 4 خط تمرینی، بعد 24 خط.",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "پیش از هر خط، دکمه «آماده» را بزنید و رها کنید؛ خط یک لحظه بعد ظاهر می‌شود. وسط آن را لمس کنید یا روی آن کلیک کنید. یک علامت ظاهر می‌شود؛ می‌توانید آن را جابه‌جا کنید و بعد «تأیید» را بزنید. ابتدا 4 خط تمرینی، بعد 24 خط.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the status line
        "Practice ": "تمرین ",
        " of 4": " از 4",
        "Line ": "خط ",
        " of 24": " از 24",
        "Marking recorded": "علامت ثبت شد",
        "No marking recorded": "علامتی ثبت نشد",
        "Click or tap directly on the line": "درست روی خط کلیک کنید یا آن را لمس کنید",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "صفحه را بالا و پایین ببرید یا نما را کوچک کنید تا همه کادر خاکستری دیده شود، بعد دوباره «آماده» را بزنید.",
        // the field and its button (also the preview on the instructions page)
        "Task field": "محدوده تکلیف",
        "Ready": "آماده",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "خط را لمس کنید، در صورت نیاز علامت را جابه‌جا کنید و بعد تأیید کنید.",
        "Confirm": "تأیید",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "حالا 24 خط می‌آید. درباره دقت بازخوردی داده نمی‌شود.",
        "Start": "شروع",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون هنگام نمایش یک خط اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این خط به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون هنگام نمایش یک خط صفحه در پس‌زمینه بود. این خط به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "نصف کردن خط: نقطه وسط و سوگیری جانبی",
        "You skipped the task. Your participation is counted.": "از این تکلیف صرف‌نظر کردید. شرکت شما شمرده می‌شود.",
        "Your mean deviation from the true middle:": "میانگین انحراف شما از وسط واقعی:",
        "% of the line length": "درصد طول خط",
        "(a leftward deviation in this round).": "(در این اجرا به طرف چپ).",
        "(a rightward deviation in this round).": "(در این اجرا به طرف راست).",
        "(no lateral deviation in this round).": "(در این اجرا بدون انحراف به چپ یا راست).",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "این مقدار فقط همین اجرا را توصیف می‌کند. نه نشانه غفلت از یک سمت فضا است و نه نشانه ویژگی عصب‌روان‌شناختی دیگری.",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "نتیجه این اجرا کامل نیست: برای هر ترکیب از طول و جای خط، دست‌کم 3 علامت معتبر از 4 علامت لازم است؛ دست‌کم یکی از آنها وقتی دکمه «آماده» در طرف چپ بود و یکی وقتی این دکمه در طرف راست بود.",
        "Signed deviation": "انحراف جهت‌دار",
        "of the line length; minus = left": "از طول خط؛ منفی: چپ",
        "Absolute inaccuracy": "انحراف مطلق",
        "of the line length, without direction": "از طول خط، بدون توجه به جهت",
        "120 px lines": "خط‌های 120 px",
        "180 px lines": "خط‌های 180 px",
        "240 px lines": "خط‌های 240 px",
        "signed deviation": "انحراف جهت‌دار",
        "Valid markings:": "علامت‌های معتبر:",
        "of 24; no marking within 10 s:": "از 24؛ بدون علامت در 10 ثانیه:",
        "; technically interrupted:": "؛ قطع‌شده به دلیل فنی:",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "درصدها نسبت به طول هر خط روی صفحه نمایش شما است؛ پیکسل صفحه نمایش سانتی‌متر نیست."
    })
} satisfies TaskRuntimeCopyEntry
