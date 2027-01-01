import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "به خاطر سپردن یک فهرست کلمه",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "چند لحظه دیگر کلمه‌ها یکی‌یکی ظاهر می‌شوند. سعی کنید آنها را به خاطر بسپارید. بعد از یک تکلیف کوتاه، همه کلمه‌هایی را که یادتان مانده تایپ کنید. ترتیب مهم نیست.",
        "Please do not take notes.": "یادداشت برندارید.",
        "First you practise with two words and 10 seconds of typing.": "اول با دو کلمه و 10 ثانیه زمان تایپ تمرین می‌کنید.",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "تا وقتی کلمه‌ها و رقم‌ها نمایش داده می‌شوند، این صفحه را در پیش‌زمینه نگه دارید. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 کلمه تمرینی، بعد 36 کلمه، ده رقم و 90 ثانیه زمان تایپ"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "کلمه‌ای که یادتان مانده",
        "Add": "افزودن",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "بعضی کلمه‌ها به خطر یا احساس‌های ناخوشایند مربوط است. می‌توانید از این تکلیف صرف‌نظر کنید یا هر وقت بخواهید آن را پایان دهید.",
        "First a short practice: two words, then 10 seconds to type them.": "اول یک تمرین کوتاه: دو کلمه، بعد 10 ثانیه برای تایپ کردن آنها.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the digits
        "Even or odd?": "زوج یا فرد؟",
        "even": "زوج",
        "odd": "فرد",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "زمان باقی‌مانده: ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "هر بار یک کلمه وارد کنید و با کلید Enter یا دکمه «افزودن» تأیید کنید. تا پایان زمان می‌توانید کلمه‌ها را حذف یا اصلاح کنید.",
        "Remove": "حذف",
        "Your entries": "کلمه‌های واردشده",
        "Your entries have been recorded.": "کلمه‌های شما ذخیره شد.",
        "Added: ": "افزوده شد: ",
        "Please enter one word per entry.": "هر بار فقط یک کلمه وارد کنید.",
        "At most 40 characters per entry.": "هر بار حداکثر 40 نویسه.",
        "This word is already in your list.": "این کلمه در فهرست شما هست.",
        "Input limit reached: 40 entries.": "فهرست پر شد: 40 کلمه.",
        "Finish recall": "پایان یادآوری",
        "Finish the recall now? You cannot enter more words afterwards.": "یادآوری پایان یابد؟ بعد از آن نمی‌توانید کلمه دیگری وارد کنید.",
        "Keep typing": "ادامه تایپ",
        "Finish": "پایان",
        "Your recall took": "مدت یادآوری شما:",
        " seconds": " ثانیه",
        " second": " ثانیه",
        "Time is up.": "زمان تمام شد.",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "تمرین متوقف شد. دو کلمه تمرینی دوباره نمایش داده می‌شوند. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "The practice is over. The word list follows now.": "تمرین تمام شد. حالا فهرست کلمه‌ها می‌آید.",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "بعد ده رقم ظاهر می‌شوند، هر کدام به مدت 3 ثانیه. برای هر رقم مشخص کنید که زوج است یا فرد. بعد 90 ثانیه وقت دارید تا کلمه‌ها را تایپ کنید.",
        "Even: left button or F. Odd: right button or J.": "زوج: دکمه چپ یا کلید F. فرد: دکمه راست یا کلید J.",
        "Even: left button. Odd: right button.": "زوج: دکمه چپ. فرد: دکمه راست.",
        "Keep this page in front while the words and the digits are shown.": "تا وقتی کلمه‌ها و رقم‌ها نمایش داده می‌شوند، این صفحه را در پیش‌زمینه نگه دارید.",
        "Start the word list": "شروع فهرست کلمه‌ها",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "نمایش فهرست کلمه‌ها قطع شد. این یادآوری در نتیجه کلاس به حساب نمی‌آید.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "تکلیف رقم‌ها قطع شد. این یادآوری در نتیجه کلاس به حساب نمی‌آید.",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "فهرست دوباره نمایش داده نمی‌شود. حالا رقم‌ها و بعد یادآوری می‌آید. نتیجه خودتان را می‌بینید.",
        "The remaining digits and the recall follow; you will see your own result.": "حالا بقیه رقم‌ها و بعد یادآوری می‌آید. نتیجه خودتان را می‌بینید.",
        "The recall follows; you will see your own result.": "حالا یادآوری می‌آید. نتیجه خودتان را می‌بینید.",
        // "End task" (the platform's EndTaskControl)
        "End task": "پایان دادن به تکلیف",
        "End the task now? Your answers so far are then not evaluated.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا تحلیل نمی‌شود.",
        "Continue the task": "ادامه تکلیف",
        "End the task": "پایان دادن به تکلیف",
        "The task ends after the current word or digit.": "تکلیف بعد از کلمه یا رقم فعلی پایان می‌یابد."
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "منفی / تهدید",
        "Neutral / tools": "خنثی / ابزار",
        "Neutral / mixed": "خنثی / گوناگون",
        "(recalled)": "(یادآوری‌شده)",
        "Emotional word memory and semantic relatedness": "حافظه کلمه‌های هیجانی و ارتباط معنایی",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "You ended the task early. No result was computed.": "تکلیف را زودتر پایان دادید. نتیجه‌ای محاسبه نشد.",
        "The word list was interrupted; this recall is not part of the class comparison.": "نمایش فهرست کلمه‌ها قطع شد. این یادآوری در نتیجه کلاس به حساب نمی‌آید.",
        "The digit task was interrupted; this recall is not part of the class comparison.": "تکلیف رقم‌ها قطع شد. این یادآوری در نتیجه کلاس به حساب نمی‌آید.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Your difference, negative minus tool words: ": "تفاوت شما، کلمه‌های منفی − کلمه‌های ابزار: ",
        " points.": " واحد درصد.",
        "Descriptive comparisons: negative minus mixed words": "مقایسه‌های توصیفی: کلمه‌های منفی − کلمه‌های گوناگون:",
        " points, tool minus mixed words": " واحد درصد، کلمه‌های ابزار − کلمه‌های گوناگون:",
        "With twelve words per group, each value moves in steps of about 8 points.": "هر گروه دوازده کلمه دارد، بنابراین هر مقدار با گام‌های حدود 8 واحد درصد تغییر می‌کند.",
        " of 12": " از 12",
        "Your recall took": "مدت یادآوری شما:",
        " seconds": " ثانیه",
        " second": " ثانیه",
        " (finished early)": " (زودتر پایان یافته)",
        "Other entries (counted, not kept):": "کلمه‌های دیگر (شمرده شده، ذخیره نشده):",
        "; repeated entries of a word:": "؛ تکرار یک کلمه:",
        "You did not enter any words. Your recall counts as 0 %.": "هیچ کلمه‌ای وارد نکردید. یادآوری شما 0% به حساب می‌آید.",
        "The three word groups": "سه گروه کلمه",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "تفاوت بین گروه‌ها ممکن است به محتوای هیجانی، ارتباط کلمه‌ها با هم، آشنا بودن کلمه‌ها یا ویژگی‌های تک‌تک آنها مربوط باشد. گروه ابزار یک مقایسه خنثی است که کلمه‌هایش از نظر موضوع به هم مربوط است. کلمه‌های این نسخه آموزشی هنوز برای این هدف هنجاریابی نشده است.",
        "Ticked and bold: the words you recalled.": "با علامت تیک و حروف پررنگ: کلمه‌هایی که به یاد آوردید.",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "این تکلیف یک نسخه کوتاه و مستقل با یادآوری فوری است. درباره حافظه بلندمدت، تحکیم هیجانی حافظه و ویژگی‌های روان‌شناختی افراد نمی‌توان از روی آن قضاوت کرد.",
        // the projector's panel (rendered with this section)
        "German word list": "فهرست کلمه‌های آلمانی",
        "English word list": "فهرست کلمه‌های انگلیسی"
    })
} satisfies TaskRuntimeCopyEntry
