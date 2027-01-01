import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "کشف یک ترتیب",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "شش نام ساختگی ترتیبی ثابت دارند. در هر جفت، نامی را انتخاب کنید که بالاتر است. در آغاز می‌توانید حدس بزنید. در مرحله آموزش، بعد از هر پاسخ می‌بینید که کدام نام بالاتر است. بعداً جفت‌های آشنا و جدید بدون بازخورد ظاهر می‌شوند. ترتیب همیشه همان است. یادداشت برندارید.",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "با کارت چپ یا راست یا با کلیدهای F (چپ) و J (راست) پاسخ دهید. هر جفت حداکثر 4 ثانیه روی صفحه می‌ماند. گزینه «نمی‌دانم» وجود ندارد و نمی‌توانید از جفتی صرف‌نظر کنید. هر وقت بخواهید می‌توانید با «پایان دادن به تکلیف» تکلیف را تمام کنید.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 مقایسه تمرینی، 2 تا 4 بلوک آموزش با 20 مقایسه در هر بلوک، بعد 48 مقایسه در آزمون"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "اول چهار مقایسه تمرینی با دو نام دیگر. این مقایسه‌ها به حساب نمی‌آید.",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "نامی را انتخاب کنید که بالاتر است: کارت چپ یا کلید F، کارت راست یا کلید J.",
        "Choose the name that ranks higher: tap its card.": "نامی را انتخاب کنید که بالاتر است: کارت آن را لمس کنید.",
        // the specification's buttons
        "Start practice": "شروع تمرین",
        "Start learning": "شروع مرحله آموزش",
        "Start test": "شروع آزمون",
        // the specification's counters
        "Practice comparison ": "مقایسه تمرینی ",
        " of 4": " از 4",
        "Learning block ": "بلوک آموزش ",
        " of at most 4": " از حداکثر 4",
        "Comparison ": "مقایسه ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · مقایسه ",
        " of 20": " از 20",
        " of 48": " از 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "درست: ",
        " ranks higher.": " بالاتر است.",
        "No answer. ": "بدون پاسخ. ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "استراحت کوتاه. بلوک آموزش ",
        " of at most 4 follows in a moment.": " از حداکثر 4، چند لحظه دیگر شروع می‌شود.",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "تمرین تمام شد. حالا مرحله آموزش با شش نام اصلی شروع می‌شود.",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "بعد از هر پاسخ می‌بینید که کدام نام بالاتر است. این مرحله 2 تا 4 بلوک آموزش دارد، با 20 مقایسه در هر بلوک.",
        // the end of learning, called neutrally
        "The learning phase is over.": "مرحله آموزش تمام شد.",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "حالا 48 مقایسه بدون بازخورد شروع می‌شود. بعضی جفت‌ها را در مرحله آموزش دیده‌اید و بعضی جدید است. مثل قبل، نامی را انتخاب کنید که بالاتر است. ترتیب همان است. اگر مطمئن نیستید، گزینه‌ای را انتخاب کنید که محتمل‌تر می‌دانید.",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. این مقایسه تمرینی دوباره نمایش داده می‌شود. هر وقت آماده بودید، ادامه دهید.",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. حالا نوبت مقایسه تمرینی بعدی است. هر وقت آماده بودید، ادامه دهید.",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. تمرین تمام شد. هر وقت آماده بودید، ادامه دهید.",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "صفحه در پس‌زمینه بود یا پنجره دیگری روی آن بود. برای همین، این اجرا در نتیجه کلاس به حساب نمی‌آید. نتیجه خودتان را باز هم می‌بینید. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "تکلیف پایان یابد؟ در این صورت تکلیف ناتمام می‌ماند.",
        "End task": "پایان دادن به تکلیف",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "استنتاج انتقالی: یادگیری ترتیب پنهان",
        "You ended the task early. This run gives no transfer value.": "تکلیف را زودتر پایان دادید. از این اجرا نتیجه‌ای برای جفت‌های جدید به دست نمی‌آید.",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "این اجرا قطع شد: در میان یک مقایسه، صفحه در پس‌زمینه بود، پنجره دیگری روی آن بود یا پنجره پایان دادن به تکلیف باز شد. این اجرا در نتیجه کلاس به حساب نمی‌آید و مقدارهای شما فقط مربوط به همین اجرا است.",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است (آشنایی قبلی). این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "به ملاک یادگیری رسیدید.",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "در بلوک‌های موجود به ملاک یادگیری نرسیدید. بنابراین مقدار آزمون مربوط به ترتیبی است که شاید هنوز خوب یاد گرفته نشده بود.",
        "Learning blocks completed:": "تعداد بلوک‌های آموزش انجام‌شده:",
        "Block ": "بلوک ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": ": ",
        " of 20 correct": " از 20 درست",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "تعداد پاسخ‌های داده‌نشده خیلی زیاد است:",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " از 48 مقایسه آزمون بی‌پاسخ ماند. مقدارهای آزمون فقط به شما و فقط برای آگاهی نمایش داده می‌شود.",
        "Untrained inner pairs": "جفت‌های درونی آموزش‌ندیده",
        "correct: ": "درست: ",
        " of 24": " از 24",
        "Trained neighbouring pairs": "جفت‌های همسایه آموزش‌دیده",
        " of 10": " از 10",
        "Untrained pairs with an endpoint": "آموزش‌ندیده، با نام اول یا آخر",
        " of 14": " از 14",
        "First encounter with each inner pair": "اولین برخورد با هر جفت درونی",
        "correct out of 3 – very few comparisons, very uncertain": "پاسخ درست از 3. تعداد مقایسه‌ها خیلی کم است و نتیجه بسیار نامطمئن",
        "Rank distance": "فاصله در ترتیب",
        "Distance 2: ": "فاصله 2: ",
        "Distance 3: ": "فاصله 3: ",
        "Accuracy at distance 3 minus distance 2:": "دقت در فاصله 3 منهای فاصله 2:",
        " points": " واحد درصد",
        "Time of correct answers (median): distance 2 ": "زمان پاسخ‌های درست (میانه)، فاصله 2: ",
        " ms, distance 3 ": " ms، فاصله 3: ",
        " ms; distance 2 minus distance 3: ": " ms؛ فاصله 2 منهای فاصله 3: ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "برای مقایسه زمان، تعداد پاسخ‌های درست در هر سه جفت درونی کافی نیست.",
        "No answer within 4 s:": "بدون پاسخ در مهلت 4 ثانیه:",
        " of 48": " از 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "این مقدارها فقط مربوط به همین یک اجرا است و تشخیص بالینی یا نمره نیست. تنها با این تکلیف نمی‌توان گفت که ترتیب چگونه یاد گرفته شده است.",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "نمایش ترتیب",
        "highest rank": "بالاترین جایگاه",
        "lowest rank": "پایین‌ترین جایگاه"
    })
} satisfies TaskRuntimeCopyEntry
