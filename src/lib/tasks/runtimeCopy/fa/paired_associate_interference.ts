import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "به خاطر سپردن جفت کلمه‌ها",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "جفت کلمه‌ها یکی‌یکی ظاهر می‌شوند، هر جفت به مدت چهار ثانیه. برای هر کلمه اول، کلمه دوم آن را به خاطر بسپارید. دو فهرست پشت سر هم می‌آید. بعد، کلمه اول یک جفت را می‌بینید و کلمه دوم آن را تایپ می‌کنید: ابتدا برای فهرست اول، سپس برای فهرست دوم. اگر مطمئن نیستید، می‌توانید حدس بزنید. یادداشت برندارید.",
        "First you practise with two word pairs.": "ابتدا با دو جفت کلمه تمرین می‌کنید.",
        "Keep this page in front while the word pairs are shown.": "تا وقتی جفت کلمه‌ها نمایش داده می‌شوند، از این صفحه بیرون نروید.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "تمرین با 2 جفت کلمه، بعد دو فهرست (هر کدام 15 جفت کلمه) و 20 پرسش"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "جفت کلمه‌ها یکی‌یکی ظاهر می‌شوند، هر جفت به مدت چهار ثانیه. برای هر کلمه اول، کلمه دوم آن را به خاطر بسپارید. دو فهرست پشت سر هم می‌آید. بعد، کلمه اول یک جفت را می‌بینید و کلمه دوم آن را تایپ می‌کنید: ابتدا برای فهرست اول، سپس برای فهرست دوم. اگر مطمئن نیستید، می‌توانید حدس بزنید. یادداشت برندارید.",
        "First you practise with two word pairs.": "ابتدا با دو جفت کلمه تمرین می‌کنید.",
        "Keep this page in front while the word pairs are shown.": "تا وقتی جفت کلمه‌ها نمایش داده می‌شوند، از این صفحه بیرون نروید.",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "گوشی را عمودی بگیرید: در حالت افقی، صفحه‌کلید روی صفحه نمایش جلوی کلمه‌ها را می‌گیرد.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the progress lines
        "Practice · Pair ": "تمرین · جفت ",
        " of 2": " از 2",
        "List 1 · Pair ": "فهرست 1 · جفت ",
        "List 2 · Pair ": "فهرست 2 · جفت ",
        " of 15": " از 15",
        "Practice · Question ": "تمرین · پرسش ",
        "First list · Question ": "فهرست اول · پرسش ",
        "Second list · Question ": "فهرست دوم · پرسش ",
        " of 10": " از 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "حالا دو پرسش تمرینی. کلمه اول یک جفت را می‌بینید. کلمه دوم را تایپ کنید و کلید Enter یا دکمه «بعدی» را بزنید.",
        "Start practice questions": "شروع پرسش‌های تمرینی",
        "Second word": "کلمه دوم",
        "Correct.": "درست.",
        "The word was: ": "کلمه درست: ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "تمرین تمام شد. فهرست اول با 15 جفت کلمه تا چند لحظه دیگر شروع می‌شود.",
        "Start the first list": "شروع فهرست اول",
        "The practice was paused. Continue when you are ready.": "تمرین متوقف شد. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "فهرست اول تمام شد. فهرست دوم با 15 جفت کلمه تا چند لحظه دیگر شروع می‌شود. این جفت‌ها را هم به خاطر بسپارید؛ بعداً درباره هر دو فهرست پرسش می‌آید.",
        "Start the second list": "شروع فهرست دوم",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "نمایش فهرست قطع شد، چون صفحه در پس‌زمینه بود. می‌توانید ادامه دهید، ولی پاسخ‌هایتان فقط در نتیجه خودتان می‌آید و جزو مقایسه با کلاس نیست.",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "حالا پرسش‌های فهرست اول می‌آید. کلمه اول یک جفت را می‌بینید. کلمه دومی را که در فهرست اول با آن آمده بود تایپ کنید و کلید Enter یا دکمه «بعدی» را بزنید. اگر کلمه یادتان نمی‌آید، «نمی‌دانم» را بزنید. برای هر پرسش دوازده ثانیه وقت دارید.",
        "Questions about the first list": "پرسش‌های فهرست اول",
        "Word from the first list": "کلمه‌ای از فهرست اول",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "حالا پرسش‌های فهرست دوم می‌آید. هر بار کلمه دومی را که در فهرست دوم با آن آمده بود تایپ کنید.",
        "Questions about the second list": "پرسش‌های فهرست دوم",
        "Word from the second list": "کلمه‌ای از فهرست دوم",
        "Next": "بعدی",
        "Don’t know": "نمی‌دانم",
        "Type a word or choose “Don’t know”.": "یک کلمه تایپ کنید یا «نمی‌دانم» را بزنید.",
        "Only one word, please.": "فقط یک کلمه بنویسید.",
        "At most 40 characters.": "حداکثر 40 نویسه.",
        "Time is up": "زمان تمام شد",
        "This question was interrupted and is not scored.": "این پرسش ناتمام ماند و به حساب نمی‌آید.",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "یک پرسش آخر: آیا در فهرست دوم کلمه‌هایی بود که در فهرست اول هم آمده بود؟",
        "Yes": "بله",
        "No": "خیر",
        "Not sure": "مطمئن نیستم",
        "Save answer": "ذخیره پاسخ",
        "Continue without answering": "ادامه بدون پاسخ",
        "Done. Thank you!": "تمام شد، متشکریم!",
        // "End task" (the platform's EndTaskControl)
        "End task": "پایان دادن به تکلیف",
        "End the task now? Your answers will then not be analysed.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تحلیل نمی‌شود.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان",
        "The task will pause after this word pair.": "تکلیف بعد از این جفت کلمه متوقف می‌شود.",
        "The task will pause after this question.": "تکلیف بعد از این پرسش متوقف می‌شود."
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "نتیجه شما",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "You ended the task early. Your answers were not analysed.": "تکلیف را زودتر پایان دادید. پاسخ‌های شما تحلیل نشد.",
        "A study list was interrupted; your answers are not part of the class comparison.": "نمایش یکی از فهرست‌ها قطع شد؛ پاسخ‌های شما جزو مقایسه با کلاس نیست.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "First list asked": "پرسش‌های فهرست اول",
        "Second list asked": "پرسش‌های فهرست دوم",
        "Cue word only in the first list": "کلمه نشانه فقط در فهرست اول",
        "Cue word also in the second list": "کلمه نشانه در فهرست دوم هم بود",
        "Cue word only in the second list": "کلمه نشانه فقط در فهرست دوم",
        "Cue word also in the first list": "کلمه نشانه در فهرست اول هم بود",
        " of ": " از ",
        "Retroactive interference": "تداخل پس‌گستر",
        "Proactive interference": "تداخل پیش‌گستر",
        "Answers from the other list": "پاسخ‌هایی از فهرست دیگر",
        "points": "واحد درصد",
        "not available": "قابل محاسبه نیست",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "تکلیف این‌طور ساخته شده بود: ده کلمه نشانه در هر دو فهرست آمده بود، هر بار با کلمه دوم دیگری. یک نمونه از فهرست‌های شما: اول «",
        "”, then “": "»، بعد «",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "». ده کلمه نشانه دیگر فقط در یکی از دو فهرست بود. وقتی فهرست دوم به یاد آوردن فهرست اول را مختل کند، به آن تداخل پس‌گستر می‌گویند؛ وقتی فهرست اول به یاد آوردن فهرست دوم را مختل کند، تداخل پیش‌گستر. مقدار مثبت یعنی برای کلمه‌های نشانه‌ای که در هر دو فهرست بود، کلمه‌های کمتری را درست به یاد آوردید. در هر وضعیت فقط پنج جفت هست و هر پاسخ مقدار شما را 20 واحد درصد یا بیشتر جابه‌جا می‌کند؛ به همین دلیل این مقدار چیزی درباره حافظه شما نمی‌گوید. وقتی 30 جفت را فقط یک بار دیده‌اید، کم بودن پاسخ‌های درست طبیعی است.",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "کلمه نشانه",
        "First list": "فهرست اول",
        "Second list": "فهرست دوم",
        "Asked about": "پرسش درباره",
        "only in the first list": "فقط در فهرست اول",
        "in both lists": "در هر دو فهرست",
        "only in the second list": "فقط در فهرست دوم",
        "cue – word": "نشانه – کلمه",
        "cue – word 1": "نشانه – کلمه 1",
        "cue – word 2": "نشانه – کلمه 2",
        "first list": "فهرست اول",
        "second list": "فهرست دوم",
        "Example of a cue word in both lists: “": "نمونه‌ای از کلمه نشانه در هر دو فهرست: «",
        "” in the first list, “": "» در فهرست اول، «",
        "” in the second.": "» در فهرست دوم.",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "در هر سطر پنج کلمه نشانه هست و درباره هر کلمه نشانه یک بار پرسیده شد. تداخل پس‌گستر: سطر 1 منهای سطر 2. تداخل پیش‌گستر: سطر 3 منهای سطر 4."
    })
} satisfies TaskRuntimeCopyEntry
