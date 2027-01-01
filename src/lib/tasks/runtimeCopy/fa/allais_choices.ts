import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "دو انتخاب",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "دو بار دو پیشنهاد پولی فرضی را با هم مقایسه می‌کنید. تصور کنید که دقیقاً یکی از این پیشنهادها یک بار برای شما قرعه‌کشی می‌شود. شرکت در آن هزینه‌ای ندارد و ضرری هم در کار نیست. در این تکلیف در واقع پولی پرداخت نمی‌شود. هر بار پیشنهادی را انتخاب کنید که ترجیح می‌دهید. همچنین می‌توانید بگویید که هر دو به یک اندازه جذاب‌اند. توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "How to respond": "چگونه پاسخ دهید",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "ابتدا یک پرسش کوتاه درباره احتمال، بعد دو تصمیم. یک پیشنهاد یا یکی از دو پاسخ دیگر را انتخاب کنید و بعد ذخیره کنید.",
        "Total decisions: 2": "تعداد کل تصمیم‌ها: 2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "پیشنهاد",
        "One question, then two decisions": "یک پرسش، بعد دو تصمیم",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "پیش از تصمیم‌ها: یک پرسش",
        "Confirm answer": "تأیید پاسخ",
        "Skip the question": "صرف‌نظر کردن از این پرسش",
        "Thank you. This run ends here; no decisions will be evaluated.": "متشکریم. تکلیف اینجا تمام می‌شود و تصمیمی تحلیل نمی‌شود.",
        "Decision 1 of 2": "تصمیم 1 از 2",
        "Decision 2 of 2": "تصمیم 2 از 2",
        "Offer A": "پیشنهاد A",
        "Offer B": "پیشنهاد B",
        "Offer C": "پیشنهاد C",
        "Offer D": "پیشنهاد D",
        "Skip this decision": "صرف‌نظر کردن از این تصمیم",
        "Save decision": "ذخیره تصمیم",
        "Your decisions are saved.": "تصمیم‌های شما ذخیره شد.",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "همه عددها مربوط به یک بار قرعه‌کشی است."
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "پیشنهاد A",
        "Offer B": "پیشنهاد B",
        "Offer C": "پیشنهاد C",
        "Offer D": "پیشنهاد D",
        "Allais paradox: two lottery choices": "پارادوکس آله: دو انتخاب بخت‌آزمایی",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "این تکلیف بعد از پرسش آغازین تمام شد و تصمیمی ثبت نشد. توضیح آن دو تصمیم در ادامه آمده است.",
        "Your two choices": "دو انتخاب شما",
        "Decision between A and B": "تصمیم بین A و B",
        "Decision between C and D": "تصمیم بین C و D",
        "Both equally attractive": "هر دو به یک اندازه جذاب",
        "You skipped this decision": "از این تصمیم صرف‌نظر کردید",
        "Your combination": "ترکیب انتخاب‌های شما",
        "A and C": "A و C",
        "A and D": "A و D",
        "A and both equally attractive (C or D)": "A و هر دو به یک اندازه جذاب (C یا D)",
        "A and skipped (C or D)": "A و بی‌پاسخ (C یا D)",
        "B and C": "B و C",
        "B and D": "B و D",
        "B and both equally attractive (C or D)": "B و هر دو به یک اندازه جذاب (C یا D)",
        "B and skipped (C or D)": "B و بی‌پاسخ (C یا D)",
        "both equally attractive (A or B) and C": "هر دو به یک اندازه جذاب (A یا B) و C",
        "both equally attractive (A or B) and D": "هر دو به یک اندازه جذاب (A یا B) و D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "هر دو به یک اندازه جذاب (A یا B) و هر دو به یک اندازه جذاب (C یا D)",
        "both equally attractive (A or B) and skipped (C or D)": "هر دو به یک اندازه جذاب (A یا B) و بی‌پاسخ (C یا D)",
        "skipped (A or B) and C": "بی‌پاسخ (A یا B) و C",
        "skipped (A or B) and D": "بی‌پاسخ (A یا B) و D",
        "skipped (A or B) and both equally attractive (C or D)": "بی‌پاسخ (A یا B) و هر دو به یک اندازه جذاب (C یا D)",
        "skipped (A or B) and skipped (C or D)": "بی‌پاسخ (A یا B) و بی‌پاسخ (C یا D)",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "اینجا پاسخ درست یا نادرستی وجود ندارد. دو پاسخ به‌طور کلی نشان نمی‌دهد که یک نفر چقدر منطقی است.",
        "Resolution: the same 100 cases": "توضیح: همان 100 حالت",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "تصور کنید که 100 حالت هم‌احتمال هر پیشنهاد از 1 تا 100 شماره‌گذاری شده است. هر ستون نشان می‌دهد که یک پیشنهاد در این حالت‌ها چه مبلغی می‌دهد.",
        "Choice between A and B": "انتخاب بین A و B",
        "Choice between C and D": "انتخاب بین C و D",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "در حالت‌های 1 تا 89، پیشنهادهای A و B هر کدام 1,000,000 یورو و پیشنهادهای C و D هر کدام 0 یورو می‌دهند.",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "در حالت‌های 90 تا 99، پیشنهادهای A و C هر کدام 1,000,000 یورو و پیشنهادهای B و D هر کدام 5,000,000 یورو می‌دهند.",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "در حالت 100، پیشنهادهای A و C هر کدام 1,000,000 یورو و پیشنهادهای B و D هر کدام 0 یورو می‌دهند.",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "به این ترتیب تغییر مشترک دیده می‌شود: اگر در هر دو پیشنهاد A و B مبلغ همان حالت‌های 1 تا 89 از 1,000,000 یورو به 0 یورو تغییر کند، انتخاب بین A و B به انتخاب بین C و D تبدیل می‌شود. در حالت‌های 90 تا 100، A با C یکسان است و B با D.",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "وقتی ترجیح‌ها اکید باشد، الگوی کلاسیک A و D، مانند تغییر معکوس آن یعنی B و C، ترتیب ترجیح را با همان تغییر مشترک برعکس می‌کند. اصل استقلال در نظریه مطلوبیت مورد انتظار دقیقاً همین را ناممکن می‌داند.",
        "Show the expected money values": "نمایش ارزش پولی مورد انتظار",
        "Hide the expected money values": "پنهان کردن ارزش پولی مورد انتظار",
        "Expected money values": "ارزش پولی مورد انتظار",
        "The expected money value weights every amount by its chance and adds the results.": "برای محاسبه ارزش پولی مورد انتظار، هر مبلغ در احتمال آن ضرب می‌شود و حاصل‌ها با هم جمع می‌شود.",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "مثلاً برای B: 0.89 × 1,000,000 یورو + 0.10 × 5,000,000 یورو + 0.01 × 0 یورو = 1,390,000 یورو.",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "ارزش پولی مورد انتظار بیشتر به این معنی نیست که همه باید همان پیشنهاد را انتخاب کنند. نظریه مطلوبیت مورد انتظار به مطلوبیت مبلغ‌ها وزن می‌دهد و اگر تابع مطلوبیت خمیده باشد، ترجیح دادن 1,000,000 یوروی قطعی ممکن است با این نظریه سازگار باشد.",
        "Cases 1–89": "حالت‌های 1 تا 89",
        "Cases 90–99": "حالت‌های 90 تا 99",
        "Case 100": "حالت 100"
    })
} satisfies TaskRuntimeCopyEntry
