import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "پیکان کدام طرف را نشان می‌دهد؟",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "پیکان کوچکی برای یک لحظه در وسط صفحه ظاهر می‌شود. هرچه سریع‌تر و دقیق‌تر به جهت آن پاسخ دهید: برای چپ کلید F و برای راست کلید J را فشار دهید. در گوشی یا تبلت، دکمه چپ یا دکمه راست زیر تصویر را لمس کنید. گاهی شکل‌هایی برای یک لحظه در کناره تصویر ظاهر می‌شوند. این شکل‌ها برای تکلیف مهم نیستند؛ فقط به پیکان توجه کنید. تکلیف یک تمرین کوتاه و سه بخش با استراحت دارد و حدود شش دقیقه طول می‌کشد.",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "8 practice trials, then 3 parts with 180 trials in all": "تمرین با 8 کوشش، بعد 3 بخش با 180 کوشش در مجموع",
        // the example on the instructions page
        "A cross in the middle": "علامت + در وسط صفحه",
        "Then the arrow: here to the left (F)": "بعد پیکان: اینجا رو به چپ (F)",
        "left": "چپ",
        "right": "راست"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "علامت + در وسط صفحه",
        "Then the arrow: here to the left (F)": "بعد پیکان: اینجا رو به چپ (F)",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "پیکان کوچکی برای یک لحظه در وسط صفحه ظاهر می‌شود. هرچه سریع‌تر و دقیق‌تر به جهت آن پاسخ دهید: برای چپ کلید F و برای راست کلید J را فشار دهید. در گوشی یا تبلت، دکمه چپ یا دکمه راست زیر تصویر را لمس کنید. گاهی شکل‌هایی برای یک لحظه در کناره تصویر ظاهر می‌شوند. این شکل‌ها برای تکلیف مهم نیستند؛ فقط به پیکان توجه کنید. تکلیف یک تمرین کوتاه و سه بخش با استراحت دارد و حدود شش دقیقه طول می‌کشد.",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "در بخش آخر چند بار یک لکه تیره بزرگ برای یک لحظه ظاهر می‌شود (هر بار فقط یک تغییر، بدون سوسو زدن). می‌توانید از این تکلیف صرف‌نظر کنید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the answer fields
        "left": "چپ",
        "right": "راست",
        // the status line (updated between two trials only)
        "Practice": "تمرین",
        " of 8": " از 8",
        "Part 1 of 3": "بخش 1 از 3",
        " of 96": " از 96",
        "Part 2 of 3": "بخش 2 از 3",
        " of 36": " از 36",
        "Part 3 of 3": "بخش 3 از 3",
        " of 48": " از 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "درست",
        "Wrong side": "طرف نادرست",
        "Too slow": "خیلی دیر",
        "Too early": "خیلی زود",
        "No answer recorded": "پاسخی ثبت نشد",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "بخش 1 از 3 شروع می‌شود (96 کوشش، بدون بازخورد). فقط به پیکان توجه کنید.",
        "Start part 1": "شروع بخش 1",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "در تمرین بعضی از پاسخ‌ها نادرست بود. یادآوری: برای پیکان رو به چپ کلید F (دکمه چپ) و برای پیکان رو به راست کلید J (دکمه راست).",
        "Practise again": "تکرار تمرین",
        "Continue to part 1": "رفتن به بخش 1",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "بخش 1 تمام شد. استراحت کوتاه. بخش 2 از 3 (36 کوشش) مثل قبل ادامه پیدا می‌کند: فقط به پیکان توجه کنید.",
        "Start part 2": "شروع بخش 2",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "بخش 2 تمام شد. بخش 3 از 3 (48 کوشش) مثل قبل ادامه پیدا می‌کند. گاهی بین دو پیکان، لکه‌ای برای یک لحظه در وسط ظاهر می‌شود؛ به آن پاسخ ندهید.",
        "Start part 3": "شروع بخش 3",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "تصویر و دکمه‌های پاسخ کامل دیده نمی‌شوند. صفحه را طوری جابه‌جا کنید که هر دو کامل دیده شوند، یا دستگاه را عمودی بگیرید یا پنجره را بزرگ‌تر کنید. بعد ادامه دهید.",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "تکلیف برای مدت کوتاهی قطع شد (صفحه در پس‌زمینه بود یا پنجره تغییر کرد). این کوشش به حساب نمی‌آید. کوشش بعدی می‌آید.",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "تکلیف برای مدت کوتاهی قطع شد (صفحه در پس‌زمینه بود یا پنجره تغییر کرد). کوشش بعدی می‌آید.",
        "Continue": "ادامه",
        // the end dialog (the specification's)
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far are saved but only partly evaluated.": "تکلیف پایان یابد؟ پاسخ‌های شما تا اینجا ذخیره می‌شود، ولی فقط بخشی از آنها تحلیل می‌شود.",
        "Continue the task": "ادامه تکلیف",
        "The dialog opens after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش ظاهر می‌شود.",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "یک پرسش آخر: آیا پیش از این اجرا هم این تکلیف (پیکان‌هایی با شکل‌هایی در کناره) را انجام داده‌اید، حتی امروز یا فقط برای امتحان کردن؟",
        "Yes": "بله",
        "No": "خیر",
        "Not sure": "مطمئن نیستم",
        "Done": "تمام",
        "Skip question": "صرف‌نظر کردن از این پرسش",
        "Thank you! Your answers are saved.": "متشکریم! پاسخ‌های شما ذخیره شد."
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "خوگیری و حساس‌شدن: حواس‌پرتی با شکل تکراری",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early.": "تکلیف را زودتر پایان دادید.",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "این دستگاه پیش‌تر هم این تکلیف را نشان داده است. چنین اجراهایی جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "کندی پاسخ بر اثر شکل در آغاز (قسمت 1)",
        "Slowing at the end of part 1 (section 4)": "کندی پاسخ در پایان بخش 1 (قسمت 4)",
        "Decrease in slowing (section 1 minus 4)": "کاهش کندی پاسخ (قسمت 1 منهای قسمت 4)",
        "New minus familiar shape (part 2)": "شکل تازه منهای شکل آشنا (بخش 2)",
        "After the large minus after the small patch (part 3)": "بعد از لکه بزرگ منهای بعد از لکه کوچک (بخش 3)",
        "Correct answers": "پاسخ‌های درست",
        "Typical response time without a shape (median)": "زمان واکنش معمول بدون شکل (میانه)",
        "not reached (task ended earlier)": "انجام نشد (تکلیف زودتر پایان یافت)",
        "not available (too few valid answers)": "قابل محاسبه نیست (پاسخ‌های معتبر خیلی کم است)",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "کندی پاسخ شما بر اثر شکل (زمان واکنش با شکل منهای بدون شکل، به میلی‌ثانیه): بخش 1 به تفکیک قسمت‌ها، بخش 2 با شکل آشنا و شکل تازه، بخش 3 بعد از لکه کوچک و بعد از لکه بزرگ. خط‌چین نشان‌دهنده صفر است.",
        "Your slowing by the shape per part (ms)": "کندی پاسخ شما بر اثر شکل در هر بخش (ms)",
        "familiar": "آشنا",
        "new": "تازه",
        "after small": "بعد از کوچک",
        "after large": "بعد از بزرگ",
        "Part 1": "بخش 1",
        "Part 2": "بخش 2",
        "Part 3": "بخش 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "بخش 1، قسمت 1",
        "Part 1, section 2": "بخش 1، قسمت 2",
        "Part 1, section 3": "بخش 1، قسمت 3",
        "Part 1, section 4": "بخش 1، قسمت 4",
        "Part 2, familiar shape": "بخش 2، شکل آشنا",
        "Part 2, new shape": "بخش 2، شکل تازه",
        "Part 3, after the small patch": "بخش 3، بعد از لکه کوچک",
        "Part 3, after the large patch": "بخش 3، بعد از لکه بزرگ",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "مقدارهای شما بر پایه تعداد کمی کوشش است و خیلی نوسان دارد؛ مقدار منفی خطا نیست."
    })
} satisfies TaskRuntimeCopyEntry
