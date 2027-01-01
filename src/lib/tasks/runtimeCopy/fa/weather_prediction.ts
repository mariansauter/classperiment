import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "پیش‌بینی هوا از روی نشانه‌ها",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "در هر صفحه چند کارت می‌بینید. پیش‌بینی کنید که بعد از آنها هوا آفتابی است یا بارانی. رابطه‌ها را از بازخورد یاد می‌گیرید. بعد از کارت‌های یکسان، هوا ممکن است هر بار فرق کند. پس سعی کنید پیش‌بینی‌ای را پیدا کنید که در درازمدت محتمل‌تر است. یادداشت برندارید.",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "کلید F برای پاسخ چپ و کلید J برای پاسخ راست است. می‌توانید پاسخ را با لمس هم انتخاب کنید. حتی اگر مطمئن نیستید، یکی را انتخاب کنید.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 کوشش تمرینی، بعد 112 پیش‌بینی در 4 بلوک، با استراحت بعد از هر یک از سه بلوک اول"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "آفتابی",
        "Rain": "بارانی",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "ابتدا چهار کوشش تمرینی با کارت ستاره می‌آید که به حساب نمی‌آید.",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "کلید F برای پاسخ چپ و کلید J برای پاسخ راست است. می‌توانید پاسخ را لمس کنید یا روی آن کلیک کنید.",
        "Tap the answer Sun or Rain.": "پاسخ «آفتابی» یا «بارانی» را لمس کنید.",
        // the specification's buttons
        "Start 4 practice trials": "شروع 4 کوشش تمرینی",
        "Start 112 predictions": "شروع 112 پیش‌بینی",
        "Continue": "ادامه",
        "End task": "پایان دادن به تکلیف",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "کوشش تمرینی ",
        " of 4": " از 4",
        "Prediction ": "پیش‌بینی ",
        " of 112": " از 112",
        // the specification's feedback
        "Today: Sun": "امروز: آفتابی",
        "Today: Rain": "امروز: بارانی",
        "Your prediction was right": "پیش‌بینی شما درست بود",
        "It turned out differently today": "امروز هوا طور دیگری شد",
        "No prediction made": "پیش‌بینی انجام نشد",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "تمرین تمام شد. حالا 112 پیش‌بینی با چهار کارت دیگر می‌آید.",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "بعد از هر پیش‌بینی، هوای آن روز را می‌بینید. بعد از 28، 56 و 84 پیش‌بینی استراحت هست.",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "استراحت. هر وقت آماده بودید، «ادامه» را بزنید.",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلو آمده بود. این کوشش تمرینی دوباره نمایش داده می‌شود.",
        "Run interrupted": "تکلیف ناتمام ماند",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "هنگام یک پیش‌بینی، صفحه در پس‌زمینه بود، پنجره دیگری جلو آمده بود یا اندازه پنجره یا بزرگ‌نمایی تغییر کرد. به همین دلیل تکلیف اینجا تمام می‌شود و این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        "The run will remain incomplete and will give no learning curve. End the task?": "در این صورت تکلیف ناتمام می‌ماند و منحنی یادگیری به دست نمی‌آید. تکلیف پایان یابد؟",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "یادگیری احتمالاتی دسته‌ها: پیش‌بینی هوا",
        "You ended the task early. This run gives no learning curve.": "تکلیف را زودتر پایان دادید. از این اجرا منحنی یادگیری به دست نمی‌آید.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "تکلیف ناتمام ماند: هنگام یک پیش‌بینی، صفحه در پس‌زمینه بود، پنجره دیگری جلو آمده بود یا اندازه پنجره یا بزرگ‌نمایی تغییر کرد. این اجرا در نتیجه کلاس به حساب نمی‌آید؛ مقدارهای شما فقط مربوط به همین اجرا است.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است (یادگیری تکراری). این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        // the specification's figure title
        "Choice of the more frequent category": "انتخاب دسته پرتکرارتر",
        "Your choices of the more frequent category per block": "انتخاب دسته پرتکرارتر در هر بلوک (شما)",
        "Block ": "بلوک ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        " of ": " از ",
        "no value": "بدون مقدار",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "منحنی یادگیری هنوز کامل نیست: در هر بلوک دست‌کم 18 کوشش پاسخ‌داده‌شده لازم است که در آن یکی از دو دسته پرتکرارتر باشد.",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "دوازده ترکیبی به حساب می‌آید که در آنها یک دسته پرتکرارتر است. در این شاخص، پیش‌بینی وقتی درست است که همان دسته پرتکرارتر برای آن کارت‌ها باشد؛ هوای آن روز مهم نیست.",
        "Block 4 minus block 1": "بلوک 4 − بلوک 1",
        "points": "واحد درصد",
        "choice of the more frequent category": "انتخاب دسته پرتکرارتر",
        "Hits on the actual weather": "پیش‌بینی درست هوای همان روز",
        " answered predictions": " پیش‌بینی انجام‌شده",
        "only for a complete run with at least 84 answered predictions": "فقط برای اجرای کامل با دست‌کم 84 پیش‌بینی انجام‌شده",
        "No prediction in time": "بدون پیش‌بینی در مهلت",
        "of ": "از ",
        " predictions shown": " پیش‌بینی نمایش‌داده‌شده",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "اگر کسی همیشه دسته پرتکرارتر را انتخاب کند (و در دو ترکیب 50/50 همیشه یک پاسخ ثابت بدهد)، در هر یک از توالی‌های آماده، پیش‌بینی او دقیقاً در 76 روز از 112 روز درست است، یعنی در ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "درصد روزها. پیش‌بینی خوب هم ممکن است در یک روز خاص نادرست باشد.",
        "On the two 50/50 combinations (16 predictions): Sun ": "در دو ترکیب 50/50 (16 پیش‌بینی): آفتابی ",
        ", Rain ": "، بارانی ",
        ", no prediction ": "، بدون پیش‌بینی ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "این مقدارها فقط همین اجرا را توصیف می‌کند. نه تشخیص بالینی است و نه نمره، و توانایی حافظه را هم نمی‌سنجد.",
        // the specification's button and the table
        "View the probability table": "دیدن جدول احتمال‌ها",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "هر ترکیب 8 بار آمد. جدول نشان می‌دهد که بعد از آن چند بار هوا آفتابی بود، کدام هوا پرتکرارتر بود و شما چه پیش‌بینی کردید. جای کارت‌ها همان است که روی صفحه شما بود.",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "قرار بود هر ترکیب 8 بار بیاید. جدول نشان می‌دهد که قرار بود در چند بار از این 8 بار هوا آفتابی باشد، کدام هوا پرتکرارتر بود و در پیش‌بینی‌هایی که تا پایان تکلیف نمایش داده شد شما چه پیش‌بینی کردید. جای کارت‌ها همان است که روی صفحه شما بود.",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "دایره",
        "triangle": "مثلث",
        "square": "مربع",
        "plus": "به‌علاوه",
        "Your symbols for cues 1 to 4:": "نمادهای شما برای نشانه‌های 1 تا 4:",
        "Cards": "کارت‌ها",
        "Sun of 8": "آفتابی (از 8)",
        "More frequent": "پرتکرارتر",
        "Your predictions": "پیش‌بینی‌های شما",
        "Sun": "آفتابی",
        "Rain": "بارانی",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "در این ترکیب هر دو نوع هوا به یک اندازه تکرار می‌شود.",
        "Sun ": "آفتابی ",
        " · Rain ": " · بارانی ",
        " · none ": " · بدون پیش‌بینی ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "هر نفر برای نشانه‌های 1 تا 4 نمادهای خودش را داشت (24 تخصیص متوازن) و همان نمادها را در صفحه نتیجه خود می‌بیند. هر ترکیب 8 بار آمد؛ 56 روز آفتابی و 56 روز بارانی بود.",
        "Cues present": "نشانه‌های موجود",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "نشانه ",
        "Cues ": "نشانه‌های ",
        "P(sun)": "P(آفتابی)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "نشانه‌های 1 و 2 به نفع هوای بارانی و نشانه‌های 3 و 4 به نفع هوای آفتابی است؛ این گرایش در نشانه‌های 1 و 4 از همه قوی‌تر است. وزن‌های −2، −1، +1 و +2 فقط برای ساختن جدول به کار رفت: برای محاسبه P(آفتابی)، عدد 4 با مجموع وزن‌ها جمع و حاصل بر 8 تقسیم می‌شود."
    })
} satisfies TaskRuntimeCopyEntry
