import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "انتخاب‌های دوتایی تکراری",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "ابتدا یک پرسش درباره احتمال می‌آید. بعد یکی از دو پیشنهاد، «هر دو به یک اندازه جذاب» یا «صرف‌نظر کردن از این تصمیم» را انتخاب کنید و «ذخیره تصمیم» را بزنید. محدودیت زمانی و بازخورد وجود ندارد و نمی‌توانید به تصمیم قبلی برگردید. بین چهار قسمت می‌توانید کمی استراحت کنید.",
        "One question, then 40 decisions in four sections of ten": "یک پرسش، بعد 40 تصمیم در چهار قسمت ده‌تایی",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "چند بار دو پیشنهاد فرضی را با هم مقایسه می‌کنید. هر پیشنهاد ممکن است یک بار مبلغی پول بدهد، وگرنه 0 یورو می‌دهد. پولی پرداخت نمی‌شود. در هر مقایسه از نو تصمیم بگیرید که کدام پیشنهاد را ترجیح می‌دهید، یا «هر دو به یک اندازه جذاب» را انتخاب کنید. یک پیشنهاد ممکن است دوباره ظاهر شود. نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود."
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "دو پیشنهاد در هر مقایسه",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "پیش از تصمیم‌ها: یک پرسش",
        "Save answer": "ذخیره پاسخ",
        "Skip this question": "صرف‌نظر کردن از این پرسش",
        // the specification's answers and button
        "Both equally attractive": "هر دو به یک اندازه جذاب",
        "Skip this decision": "صرف‌نظر کردن از این تصمیم",
        "Save decision": "ذخیره تصمیم",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "تصمیم ",
        " of 40": " از 40",
        "Section ": "قسمت ",
        " of 4": " از 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " از 4 تمام شد. اینجا می‌توانید کمی استراحت کنید. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "Your decisions are saved.": "تصمیم‌های شما ذخیره شد.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "متشکریم. تکلیف اینجا تمام می‌شود و تصمیمی تحلیل نمی‌شود."
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "نقض انتقال‌پذیری: انتخاب‌های دوتایی تکراری (برگرفته از Tversky, 1969)",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "The question about chances was not solved in this run, so it ended without decisions.": "در این اجرا به پرسش مربوط به احتمال پاسخ درست داده نشد؛ به همین دلیل تکلیف بدون تصمیم‌گیری تمام شد.",
        "Decisions": "تصمیم‌ها",
        "of 40 · equally attractive: ": "از 40 · به یک اندازه جذاب: ",
        " · skipped: ": " · بی‌پاسخ: ",
        " · equally attractive: ": " · به یک اندازه جذاب: ",
        "Pair directions": "جهت جفت‌ها",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "از 10 جفت، با دست‌کم 3 پاسخ از 4 پاسخ برای یک پیشنهاد واحد",
        "Checked triads": "سه‌تایی‌های بررسی‌شده",
        "of 10, all three directions determined": "از 10، هر سه جهت مشخص است",
        "Observed cycles": "چرخه‌های دیده‌شده",
        "in ": "در ",
        " checked triads": " سه‌تایی بررسی‌شده",
        " checked triad": " سه‌تایی بررسی‌شده",
        // no checked triad: no statement about cycles
        "no triad checked": "هیچ سه‌تایی بررسی نشد",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "در این اجرا هیچ سه‌تایی قابل بررسی نبود، چون در هیچ سه‌تایی جهت هر سه جفت مشخص نیست. بنابراین این اجرا درباره چرخه‌ها چیزی نشان نمی‌دهد.",
        "Directed cycles in your answers:": "چرخه‌های جهت‌دار در پاسخ‌های شما:",
        // "L1 over L2": the terms' "A vor B"
        " over ": " جلوتر از ",
        "No directed cycle in the checked triads of this run.": "در سه‌تایی‌های بررسی‌شده این اجرا چرخه جهت‌داری دیده نشد.",
        "Your answers per pair": "پاسخ‌های شما برای هر جفت",
        "Pair": "جفت",
        "Your four answers": "چهار پاسخ شما",
        "Direction": "جهت",
        "undetermined": "نامشخص",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "جهت جفت",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "یک جفت وقتی جهت دارد که دست‌کم در سه پاسخ از چهار پاسخ خود به آن، یک پیشنهاد واحد را انتخاب کرده باشید. در غیر این صورت جهت نامشخص می‌ماند؛ چهار پاسخ ترجیح پایداری را ثابت نمی‌کند.",
        "Triad": "سه‌تایی",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "سه پیشنهاد از پنج پیشنهاد، با سه جفتی که می‌سازند. یک سه‌تایی فقط وقتی بررسی می‌شود که هر سه جفت آن جهت داشته باشد.",
        "Directed cycle": "چرخه جهت‌دار",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "سه جهت یک سه‌تایی یک حلقه بسته می‌سازد: A جلوتر از B، B جلوتر از C و C جلوتر از A. نوسان تصادفی و بی‌تفاوتی هم ممکن است چنین الگویی بسازد.",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "این الگوها فقط همین اجرا را توصیف می‌کند؛ نه نمره است و نه تشخیص بالینی.",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "در تصمیم‌های تکراری ممکن است چرخه جهت‌دار پیدا شود. نوسان تصادفی، بی‌تفاوتی و تغییر در سبک‌سنگین کردن گزینه‌ها هم ممکن است چنین الگوهایی بسازد. این تکلیف کوتاه الگوهای انتخاب را توصیف می‌کند و ثابت نمی‌کند که کسی به‌طور پایدار انتقال‌پذیری را نقض می‌کند."
    })
} satisfies TaskRuntimeCopyEntry
