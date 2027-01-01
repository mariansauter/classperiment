import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "دسته‌ها و نمونه‌ها",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "جفت‌هایی از یک دسته و یک نمونه نمایش داده می‌شوند، مثل WEATHER – Hail (هوا: تگرگ). جفت‌ها را خوب به خاطر بسپارید. بعد درباره بعضی نمونه‌ها پرسیده می‌شود: دسته و ابتدای کلمه را می‌بینید و کل کلمه را تایپ می‌کنید. بعد از یک تکلیف کوتاه با رقم‌ها، باز هم پرسش‌هایی درباره جفت‌ها می‌آید. یادداشت برندارید و این صفحه را در پیش‌زمینه نگه دارید.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود."
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "بعدی",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "دسته‌ها و نمونه‌ها",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "جفت‌هایی از یک دسته و یک نمونه نمایش داده می‌شوند، مثل WEATHER – Hail (هوا: تگرگ). جفت‌ها را خوب به خاطر بسپارید. بعد درباره بعضی نمونه‌ها پرسیده می‌شود: دسته و ابتدای کلمه را می‌بینید و کل کلمه را تایپ می‌کنید. بعد از یک تکلیف کوتاه با رقم‌ها، باز هم پرسش‌هایی درباره جفت‌ها می‌آید. یادداشت برندارید و این صفحه را در پیش‌زمینه نگه دارید.",
        "Try the procedure": "امتحان کردن روند کار",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "تمرین متوقف شد. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "حالا دو پرسش نمونه. کل کلمه را تایپ کنید و کلید Enter را فشار دهید یا دکمه «بعدی» را بزنید.",
        "Start the sample questions": "شروع پرسش‌های نمونه",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "حالا 24 جفت از یک دسته و یک نمونه نمایش داده می‌شوند، هر کدام به مدت 3 ثانیه. هرچه می‌توانید جفت‌های بیشتری به خاطر بسپارید. یادداشت برندارید.",
        "Start the pairs": "شروع نمایش جفت‌ها",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "صفحه در پس‌زمینه بود و نمایش جفت‌ها قطع شد. این اجرا در نتیجه کلاس به حساب نمی‌آید، ولی می‌توانید تکلیف را تا پایان انجام دهید.",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "حالا چند پرسش درباره جفت‌ها. دسته و دو حرف اول یکی از کلمه‌های جفت‌ها را می‌بینید. کل کلمه را تایپ کنید و کلید Enter را فشار دهید یا دکمه «بعدی» را بزنید. اگر چیزی یادتان نیامد، فقط «بعدی» را بزنید. برای هر پرسش حداکثر 7 ثانیه وقت دارید.",
        "Start the questions": "شروع پرسش‌ها",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "صفحه در پس‌زمینه بود و پرسش‌ها قطع شد. این اجرا در نتیجه کلاس به حساب نمی‌آید، ولی می‌توانید تکلیف را تا پایان انجام دهید.",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "یک تکلیف کوتاه با رقم‌ها: برای هر رقم مشخص کنید که زوج است یا فرد. زوج: کلید F یا دکمه «زوج». فرد: کلید J یا دکمه «فرد». هر رقم 3 ثانیه روی صفحه می‌ماند.",
        "Start the digits": "شروع رقم‌ها",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "در پایان: یک دسته و حرف اول یکی از کلمه‌های جفت‌ها را می‌بینید. کل کلمه را تایپ کنید. بازخوردی نمایش داده نمی‌شود. برای هر پرسش حداکثر 8 ثانیه وقت دارید.",
        "Start the final questions": "شروع پرسش‌های پایانی",
        "The page was in the background. This question does not count. The next question follows.": "صفحه در پس‌زمینه بود. این پرسش به حساب نمی‌آید. پرسش بعدی می‌آید.",
        "Done. Your answers are saved.": "تمام شد. پاسخ‌های شما ذخیره شد.",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "تمرین · جفت ",
        " of 2": " از 2",
        "Pair ": "جفت ",
        " of 24": " از 24",
        "Practice · Question ": "تمرین · پرسش ",
        "Question ": "پرسش ",
        " of 18": " از 18",
        "Digit ": "رقم ",
        " of 10": " از 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "درست.",
        "The word was: ": "کلمه این بود: ",
        "word begins with": "شروع کلمه:",
        "Please type one word only.": "فقط یک کلمه تایپ کنید.",
        "At most 40 characters.": "حداکثر 40 نویسه.",
        "Nothing comes to mind? Just press “Next”.": "چیزی یادتان نمی‌آید؟ فقط «بعدی» را بزنید.",
        // the digits
        "Even or odd?": "زوج یا فرد؟",
        "even": "زوج",
        "odd": "فرد",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "پایان دادن به تکلیف",
        "End the task now? Your answers so far will then not be analysed.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا تحلیل نمی‌شود.",
        "Continue task": "ادامه تکلیف",
        "The task stops after the current pair, question or digit.": "تکلیف بعد از جفت، پرسش یا رقم فعلی متوقف می‌شود."
    }),
    summary: section({
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "You ended the task early. No result was computed.": "تکلیف را زودتر پایان دادید. نتیجه‌ای محاسبه نشد.",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "کلمه‌های تمرین‌شده (Rp+)",
        "Comparison words for Rp+ (Nrp+)": "کلمه‌های مقایسه برای Rp+ (Nrp+)",
        "Unpractised words from practised categories (Rp−)": "کلمه‌های تمرین‌نشده از دسته‌های تمرین‌شده (Rp−)",
        "Comparison words for Rp− (Nrp−)": "کلمه‌های مقایسه برای Rp− (Nrp−)",
        " of ": " از ",
        "Your difference Nrp− minus Rp−: ": "تفاوت شما، Nrp− منهای Rp−: ",
        "Your practice benefit Rp+ minus Nrp+: ": "سود تمرین شما، Rp+ منهای Nrp+: ",
        "cannot be determined": "قابل محاسبه نیست",
        " points": " واحد درصد",
        "In the first questions you practised words from: ": "در پرسش‌های اول، کلمه‌های این دسته‌ها را تمرین کردید: ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "چون هر مقدار از شش کلمه به دست می‌آید، فقط یک کلمه مقدار شما را حدود 17 واحد درصد تغییر می‌دهد. بنابراین مقدار شما به‌تنهایی خیلی نامطمئن است و فقط از میانگین کلاس می‌توان نتیجه گرفت.",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون این تکلیف پیش‌تر هم روی این دستگاه شروع شده است.",
        "Your run is not in the class comparison because the first questions were interrupted.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون پرسش‌های اول قطع شد.",
        "Your run is not in the class comparison because the pairs were interrupted.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون نمایش جفت‌ها قطع شد.",
        "Your run is not in the class comparison because the first questions have no answer.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون به پرسش‌های اول هیچ پاسخی داده نشد.",
        "Your run is not in the class comparison because the final questions have no answer.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون به پرسش‌های پایانی هیچ پاسخی داده نشد.",
        "Your run is not in the class comparison because too few questions were valid.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون تعداد پرسش‌های معتبر کافی نبود.",
        "Your run is not in the class comparison because it used an earlier word list.": "این اجرا در نتیجه کلاس به حساب نمی‌آید، چون با فهرست کلمه قدیمی‌تری انجام شد.",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "دسته‌هایی که تمرین کردید به‌طور تصادفی تعیین شد. سرور چهار گونه تکلیف را به‌نوبت بین افراد تقسیم کرد. به این ترتیب، در کل کلاس هر دسته و هر کلمه تقریباً به یک اندازه تمرین شد. پرسش این بود که تمرین بعضی کلمه‌ها چه اثری بر کلمه‌های دیگر همان دسته دارد.",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "دسته‌هایی که تمرین کردید به‌طور تصادفی تعیین شد. وقتی افراد زیادی شرکت کنند، هر دسته و هر کلمه به یک اندازه تمرین می‌شود. پرسش این بود که تمرین بعضی کلمه‌ها چه اثری بر کلمه‌های دیگر همان دسته دارد.",
        // the projector's panel (rendered with this section)
        "German word material": "کلمه‌های آلمانی",
        "English word material": "کلمه‌های انگلیسی",
        "Half": "نیمه",
        "Category": "دسته",
        "Set 1": "مجموعه 1",
        "Set 2": "مجموعه 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "سرور برای هر نفر تعیین کرد که کدام نیمه و کدام مجموعه تمرین شود (گونه‌های A1، A2، B1، B2)."
    })
} satisfies TaskRuntimeCopyEntry
