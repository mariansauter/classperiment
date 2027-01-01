import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "گروه‌بندی کلمه‌ها",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "هر کلمه را در طرف چپ یا راست قرار دهید. نام دسته‌ها در بالای صفحه نشان می‌دهد که هر کلمه به کدام طرف تعلق دارد. هرچه سریع‌تر و دقیق‌تر پاسخ دهید. اگر ضربدر ظاهر شد، پاسخ را اصلاح کنید تا تکلیف ادامه یابد. هر بار که دسته‌ها تغییر می‌کنند، راهنما را دوباره بخوانید. تکلیف هفت قسمت دارد. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "برای طرف چپ کلید F و برای طرف راست کلید J را فشار دهید. در صفحه لمسی از دو دکمه کناری استفاده کنید.",
        "Total trials: 190 in 7 sections": "تعداد کل کوشش‌ها: 190 در 7 قسمت"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "در این تکلیف هر کلمه فقط به یکی از این دسته‌ها تعلق دارد. کلمه‌ها را همیشه بر همین اساس گروه‌بندی کنید.",
        "Start the first section": "شروع قسمت اول",
        "Back to the section": "بازگشت به قسمت فعلی",
        "End run": "پایان دادن به تکلیف",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "تکلیف همین حالا پایان یابد؟ پاسخ‌های شما تا اینجا ذخیره می‌شود، ولی بدون کامل شدن هر هفت قسمت نمره D به دست نمی‌آید.",
        "Continue the task": "ادامه تکلیف",
        "Yes, end the run": "بله، پایان یابد",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "طرف دو دسته Blumen و Insekten اکنون با هم عوض شده است. دو دسته Angenehm و Unangenehm در همان طرف قبلی می‌مانند.",
        "The sides for گل‌ها and حشره‌ها are now swapped. خوشایند and ناخوشایند keep their sides.": "طرف دو دسته گل‌ها و حشره‌ها اکنون با هم عوض شده است. دو دسته خوشایند و ناخوشایند در همان طرف قبلی می‌مانند.",
        "When you are ready, start section 1 of 7.": "هر وقت آماده بودید، قسمت 1 از 7 را شروع کنید.",
        "When you are ready, start section 2 of 7.": "هر وقت آماده بودید، قسمت 2 از 7 را شروع کنید.",
        "When you are ready, start section 3 of 7.": "هر وقت آماده بودید، قسمت 3 از 7 را شروع کنید.",
        "When you are ready, start section 4 of 7.": "هر وقت آماده بودید، قسمت 4 از 7 را شروع کنید.",
        "When you are ready, start section 5 of 7.": "هر وقت آماده بودید، قسمت 5 از 7 را شروع کنید.",
        "When you are ready, start section 6 of 7.": "هر وقت آماده بودید، قسمت 6 از 7 را شروع کنید.",
        "When you are ready, start section 7 of 7.": "هر وقت آماده بودید، قسمت 7 از 7 را شروع کنید.",
        "Start section 1": "شروع قسمت 1",
        "Start section 2": "شروع قسمت 2",
        "Start section 3": "شروع قسمت 3",
        "Start section 4": "شروع قسمت 4",
        "Start section 5": "شروع قسمت 5",
        "Start section 6": "شروع قسمت 6",
        "Start section 7": "شروع قسمت 7",
        "Show the category overview": "نمایش همه دسته‌ها",
        "Section ": "قسمت ",
        " of 7": " از 7",
        " of ": " از ",
        "Please sort the word to one of the two sides.": "کلمه را در یکی از دو طرف قرار دهید.",
        "Wrong side": "طرف نادرست",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون گوشی عمودی شد. این کلمه به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the phone was turned upright. Continue when you are ready.": "تکلیف متوقف شد، چون گوشی عمودی شد. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه یا غیرفعال بود. این کلمه به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه یا غیرفعال بود. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "IAT: flowers and insects": "آزمون تداعی ضمنی (IAT): گل‌ها و حشره‌ها",
        "Your observed D score is ": "نمره D مشاهده‌شده شما: ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": ". در این تکلیف، مقدار مثبت یعنی پاسخ‌های سریع‌تر برای گل‌ها + خوشایند و مقدار منفی یعنی پاسخ‌های سریع‌تر برای حشره‌ها + خوشایند. نتیجه ممکن است از یک اجرا به اجرای دیگر فرق کند.",
        "No D score could be computed for your run:": "برای این اجرا نمره D محاسبه نشد:",
        "The run was ended early.": "تکلیف زودتر پایان یافت.",
        "Too few usable answers after an interruption.": "بعد از یک وقفه، تعداد پاسخ‌های قابل استفاده خیلی کم بود.",
        "Too few usable answers because some answers took longer than 10 seconds.": "تعداد پاسخ‌های قابل استفاده خیلی کم بود، چون بعضی پاسخ‌ها بیش از 10 ثانیه طول کشید.",
        "Too many answers were faster than 300 ms.": "تعداد زیادی از پاسخ‌ها سریع‌تر از 300 میلی‌ثانیه بود.",
        "Too few usable answers in at least one combined section.": "دست‌کم در یکی از قسمت‌های ترکیبی، تعداد پاسخ‌های قابل استفاده خیلی کم بود.",
        "The answer times showed no measurable spread.": "زمان‌های پاسخ پراکندگی قابل اندازه‌گیری نداشت.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "D score": "نمره D",
        "positive: faster for flowers + pleasant": "مثبت: سریع‌تر برای گل‌ها + خوشایند",
        "Time A: flowers + pleasant": "زمان A: گل‌ها + خوشایند",
        "Time B: insects + pleasant": "زمان B: حشره‌ها + خوشایند",
        "mean, incl. error correction": "میانگین، همراه با زمان اصلاح خطا",
        "First answer wrong, A": "پاسخ اول نادرست، A",
        "First answer wrong, B": "پاسخ اول نادرست، B",
        "of the valid trials": "از کوشش‌های معتبر",
        "Usable answers": "پاسخ‌های قابل استفاده",
        "of 120 in sections 3, 4, 6 and 7": "از 120 در قسمت‌های 3، 4، 6 و 7",
        "Your start: insects + pleasant together in sections 3 and 4.": "شروع شما: حشره‌ها + خوشایند با هم در قسمت‌های 3 و 4.",
        "Your start: flowers + pleasant together in sections 3 and 4.": "شروع شما: گل‌ها + خوشایند با هم در قسمت‌های 3 و 4.",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "زمان‌ها از لحظه ظاهر شدن کلمه تا پاسخ درست اندازه‌گیری می‌شود و زمان اصلاح بعد از ضربدر را هم در بر دارد. پاسخ‌های بالای 10 ثانیه و کوشش‌های کنارگذاشته به دلیل فنی به کار نمی‌رود."
    })
} satisfies TaskRuntimeCopyEntry
