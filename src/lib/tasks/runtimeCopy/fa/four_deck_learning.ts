import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction and its
// addition, the pause line, the end sentence, the empty text, the type
// names, the table headers) in lower-case du; the rest drafted for
// review. The decks carry no words; numbers are formatted by the page.
export default {
    instructions: section({
        // the specification's neutral title
        "Four Decks": "چهار دسته کارت",
        // the specification's instruction, verbatim
        "You start with 2,000 points. Choose one of the four decks 100 times. Each draw brings points and can also cost points. Try to have as many points as possible at the end. On every draw you can freely decide which deck you choose.": "با 2,000 امتیاز شروع می‌کنید. 100 بار یکی از چهار دسته کارت را انتخاب کنید. هر کارت امتیاز می‌آورد و ممکن است امتیازی هم کم کند. سعی کنید در پایان هرچه بیشتر امتیاز داشته باشید. هر بار می‌توانید آزادانه هر دسته کارتی را انتخاب کنید.",
        // the specification's addition, verbatim
        "The points are hypothetical. A low score has no consequences. The four decks stay available; their rules do not change during your participation.": "این امتیازها فرضی است. امتیاز کم هیچ پیامدی ندارد. هر چهار دسته کارت تا پایان در دسترس است و قاعده آنها در طول تکلیف عوض نمی‌شود.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also tap or click a deck. After each choice you first see the gain, then the whole result with your new score.": "کلیدهای F، G، H و J به‌ترتیب از چپ به راست برای دسته کارت 1 تا 4 است. می‌توانید خود دسته کارت را هم لمس کنید یا روی آن کلیک کنید. بعد از هر انتخاب، اول سود نمایش داده می‌شود و بعد کل نتیجه با امتیاز تازه شما.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "2 practice draws, then 100 decisions; about 8–12 minutes, longer at your own pace": "2 کارت تمرینی، بعد 100 انتخاب. حدود 8 تا 12 دقیقه، و اگر آرام‌تر پیش بروید، بیشتر"
    }),
    runner: section({
        // the progress ("Entscheidung 17 von 100") and the score; also the example screen
        "Decision ": "انتخاب ",
        " of 100": " از 100",
        "Score ": "امتیاز ",
        // the start screen
        "First, two practice draws from a separate practice deck. They are not scored.": "اول دو کارت تمرینی از یک دسته کارت جداگانه. این کارت‌ها به حساب نمی‌آید.",
        "In the practice, F, G, H or J or a click on the practice deck draws a card.": "در تمرین، با کلید F، G، H یا J یا با کلیک روی دسته کارت تمرینی یک کارت بردارید.",
        "In the practice, tap the practice deck.": "در تمرین، دسته کارت تمرینی را لمس کنید.",
        "Start two practice draws": "شروع با دو کارت تمرینی",
        // after a reload
        "Your decisions so far are saved. The task continues where you left off.": "انتخاب‌های شما تا اینجا ذخیره شده است. تکلیف از همان جایی ادامه پیدا می‌کند که متوقف شد.",
        // the practice
        "Practice draw ": "کارت تمرینی ",
        " of 2": " از 2",
        "Practice score ": "امتیاز تمرین ",
        "Practice": "تمرین",
        "Practice deck": "دسته کارت تمرینی",
        // a deck's name for screen readers ("Stapel 2")
        "Deck ": "دسته کارت ",
        // the keys under the practice deck
        "F G H J": "F G H J",
        // the feedback (the specification's steps)
        "Shown again after an interruption": "نمایش دوباره بعد از قطع شدن",
        "Gain ": "سود ",
        "Gain": "سود",
        "Extra loss": "زیان اضافی",
        "Change": "تغییر",
        "New practice score": "امتیاز تازه تمرین",
        "New score": "امتیاز تازه",
        // the specification's line after 30 s without a choice
        "Do you need a break? You can continue here.": "استراحت لازم دارید؟ می‌توانید از همین‌جا ادامه دهید.",
        // the whole result for screen readers
        ", extra loss ": "، زیان اضافی ",
        ", change ": "، تغییر ",
        ", new practice score ": "، امتیاز تازه تمرین ",
        ", new score ": "، امتیاز تازه ",
        // the screen after the practice
        "Now the task begins with 2,000 points and four new decks.": "حالا تکلیف با 2,000 امتیاز و چهار دسته کارت تازه شروع می‌شود.",
        "The practice deck tells you nothing about the four new decks.": "دسته کارت تمرینی چیزی درباره چهار دسته کارت تازه نشان نمی‌دهد.",
        "F, G, H and J choose decks 1 to 4 from left to right; you can also click a deck.": "کلیدهای F، G، H و J به‌ترتیب از چپ به راست برای دسته کارت 1 تا 4 است. می‌توانید روی خود دسته کارت هم کلیک کنید.",
        "Tap a deck to choose it.": "برای انتخاب، دسته کارت را لمس کنید.",
        "Start 100 decisions": "شروع 100 انتخاب",
        // the specification's sentence after an end
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "انتخاب‌های شما تا اینجا ثبت شد. برای مقایسه کامل یادگیری 100 انتخاب لازم است.",
        "Done. Thank you.": "تمام شد. متشکریم.",
        // the specification's button and the drafted dialog
        "End task": "پایان دادن به تکلیف",
        "End the task now? Your decisions so far are kept, but the full learning comparison needs 100 decisions.": "تکلیف پایان یابد؟ انتخاب‌های شما تا اینجا نگه داشته می‌شود، ولی برای مقایسه کامل یادگیری 100 انتخاب لازم است.",
        "Continue": "ادامه",
        "The question to end the task follows after this feedback.": "بعد از این بازخورد پرسیده می‌شود که تکلیف پایان یابد یا نه."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Block 1: 8 of 20", "Deck 2: C") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        // the task's name after the reveal (no IGT on the students' side)
        "Four decks: learning from gains and losses": "چهار دسته کارت: یادگیری از سود و زیان",
        // the specification's sentence
        "Your decisions so far have been recorded. The full learning comparison needs 100 decisions.": "انتخاب‌های شما تا اینجا ثبت شد. برای مقایسه کامل یادگیری 100 انتخاب لازم است.",
        "This run follows an earlier start on this device in this session. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم در همین جلسه روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        // the own decks with their types (the specification's type names)
        "Your four decks": "چهار دسته کارت شما",
        "Each deck had one of four point schedules. Positions and schedules stayed the same for all 100 decisions.": "هر دسته کارت یکی از چهار برنامه امتیاز را داشت. جای دسته‌های کارت و برنامه‌های امتیاز در هر 100 انتخاب ثابت ماند.",
        "Deck ": "دسته کارت ",
        "A: frequent losses, unfavourable": "نوع A: زیان پرتکرار، نامطلوب",
        "B: rare large loss, unfavourable": "نوع B: زیان بزرگ و کم‌تکرار، نامطلوب",
        "C: frequent small losses, favourable": "نوع C: زیان کوچک و پرتکرار، مطلوب",
        "D: rare medium loss, favourable": "نوع D: زیان متوسط و کم‌تکرار، مطلوب",
        "Gain per draw ": "سود هر کارت ",
        " · extra losses in ten draws ": " · زیان اضافی در ده کارت ",
        " · net per ten draws ": " · خالص هر ده کارت ",
        "Your choices: ": "انتخاب‌های شما: ",
        " of ": " از ",
        // the own curve
        "Your choices from C and D per block": "انتخاب‌های شما از C و D در هر بلوک",
        "Your share of choices from C and D per block": "درصد انتخاب‌های شما از C و D در هر بلوک",
        "Block ": "بلوک ",
        " from C or D": " انتخاب از C یا D",
        " (incomplete block)": " (بلوک ناقص)",
        "Show your incomplete curve": "نمایش منحنی ناقص شما",
        "Incomplete: only blocks with all 20 decisions have a share. This curve is in no class figure.": "ناقص: فقط برای بلوک‌هایی که هر 20 انتخاب آنها انجام شده درصد محاسبه می‌شود. این منحنی در هیچ نمودار کلاسی نمی‌آید.",
        // the tiles
        "Block 5 minus block 1": "بلوک 5 − بلوک 1",
        "percentage points": "واحد درصد",
        "share of choices from C and D": "درصد انتخاب از C و D",
        "Net choice score": "شاخص خالص انتخاب",
        "choices from C and D minus A and B, from −100 to +100": "انتخاب از C و D منهای A و B، از −100 تا +100",
        "Final score": "امتیاز پایانی",
        "game points": "امتیاز بازی",
        "after ": "بعد از ",
        " decisions": " انتخاب",
        " decision": " انتخاب",
        "Extra losses": "زیان‌های اضافی",
        "in ": "در ",
        " draws": " کارت",
        " draw": " کارت",
        "Switches": "تغییر دسته کارت",
        "between consecutive decisions": "بین انتخاب‌های پیاپی",
        "These values describe this one run. Single gains and the final total can turn out favourable or unfavourable by chance; they are not a diagnosis or a grade.": "این مقدارها فقط همین یک اجرا را توصیف می‌کند. سود هر کارت و مجموع پایانی ممکن است تصادفی به نفع یا به ضرر شما باشد. این مقدارها نه تشخیص بالینی است و نه نمره.",
        // the projector's panel after the reveal (the specification's table headers)
        "Every student had the four deck types at their own positions 1 to 4 (24 balanced orders); their personal result shows their own. Within every ten draws from a deck the extra losses came in a random order.": "برای هر دانشجو، چهار نوع دسته کارت در جاهای 1 تا 4 با ترتیب خاص خودش چیده شد (24 ترتیب متوازن). نتیجه هر نفر ترتیب خودش را نشان می‌دهد. در هر ده کارت از یک دسته کارت، زیان‌های اضافی با ترتیب تصادفی آمد.",
        "Type": "نوع",
        "Gain on every draw": "سود هر کارت",
        "Extra losses in ten own draws": "زیان‌های اضافی در ده کارت از همان دسته",
        "Net / ten draws": "خالص / ده کارت",
        "Mean net / draw over a full cycle": "میانگین خالص هر کارت در یک چرخه کامل",
        "Always A or always B: ": "همیشه A یا همیشه B: ",
        " points after 100 draws; always C or always D: ": " امتیاز بعد از 100 کارت؛ همیشه C یا همیشه D: ",
        " points (start: ": " امتیاز (شروع: "
    })
} satisfies TaskRuntimeCopyEntry
