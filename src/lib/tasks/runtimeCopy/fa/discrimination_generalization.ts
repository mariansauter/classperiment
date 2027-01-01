import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "شکل‌های مشابه، انتظارهای مشابه",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "ببینید بعد از دایره‌ها چه اتفاقی می‌افتد. برای هر دایره تخمین بزنید که احتمال ظاهر شدن ستاره بعد از آن چقدر است. رابطه‌ها را از روی آنچه در صفحه می‌آید یاد می‌گیرید. آمدن یا نیامدن ستاره به پاسخ شما بستگی ندارد.",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "یکی از یازده گزینه 0 تا 100% را لمس کنید یا روی آن کلیک کنید. با کلیدهای جهت و کلید Enter هم می‌توانید انتخاب کنید. فقط انتخاب اول شما به حساب می‌آید.",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 کوشش تمرینی، یک مرحله یادگیری با 32 دایره و بعد مرحله آزمون با 28 مقایسه"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "احتمال اینکه حالا ستاره ظاهر شود چقدر است؟",
        "How likely would a star be with this circle?": "با این دایره، احتمال آمدن ستاره چقدر است؟",
        "0 % – certainly no star": "0%: حتماً بدون ستاره",
        "100 % – certainly a star": "100%: حتماً با ستاره",
        "Star appeared": "ستاره ظاهر شد",
        "No star": "بدون ستاره",
        "Your choice is saved.": "انتخاب شما ذخیره شد.",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "اول دو کوشش تمرینی با یک مربع. این کوشش‌ها به حساب نمی‌آید.",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "یکی از گزینه‌های درصد را لمس کنید یا روی آن کلیک کنید. با کلیدهای جهت و کلید Enter هم می‌توانید انتخاب کنید.",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "دایره و مقیاس کامل در صفحه جا نشد. اندازه پنجره و بزرگ‌نمایی را بررسی کنید و دوباره شروع کنید.",
        // the specification's buttons
        "Try the procedure": "امتحان کردن روند کار",
        "Start the learning phase": "شروع مرحله یادگیری",
        "Start the test": "شروع مرحله آزمون",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Continue": "ادامه",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "کوشش تمرینی ",
        " of 2": " از 2",
        "Trial ": "کوشش ",
        " of 32": " از 32",
        "Comparison ": "مقایسه ",
        " of 28": " از 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "تمرین متوقف شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلوی آن بود. این کوشش تمرینی دوباره نمایش داده می‌شود.",
        "The practice is over. Now the learning phase with circles follows.": "تمرین تمام شد. حالا مرحله یادگیری با دایره‌ها شروع می‌شود.",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "ببینید بعد از هر دایره چه اتفاقی می‌افتد و هر بار تخمین بزنید که احتمال ظاهر شدن ستاره چقدر است. تا پایان، صفحه را در پیش‌زمینه نگه دارید و اندازه پنجره و بزرگ‌نمایی را تغییر ندهید.",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "حالا دایره‌هایی با اندازه‌های آشنا و تازه ظاهر می‌شوند. تخمین بزنید که با هر اندازه احتمال آمدن ستاره چقدر است. در این مرحله نشان داده نمی‌شود که ستاره می‌آید یا نه.",
        "Run interrupted": "تکلیف ناتمام ماند",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "صفحه در پس‌زمینه بود، پنجره دیگری جلوی آن بود، یا اندازه پنجره یا بزرگ‌نمایی تغییر کرد. به همین دلیل این اجرا همین‌جا پایان می‌یابد و منحنی آن در نتیجه کلاس به حساب نمی‌آید.",
        "Done. Thank you.": "تمام شد. متشکریم.",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "از تکلیف صرف‌نظر می‌کنید؟ در این صورت این اجرا ناقص می‌ماند.",
        "The question follows after this trial.": "بعد از این کوشش پرسیده می‌شود که از تکلیف صرف‌نظر می‌کنید یا نه."
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "تمییز و تعمیم: قضاوت درباره دایره‌های مشابه",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "You ended the task early. This run has no complete test curve.": "تکلیف را زودتر پایان دادید. این اجرا منحنی کاملی برای مرحله آزمون ندارد.",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "تکلیف ناتمام ماند: صفحه در پس‌زمینه بود، پنجره دیگری جلوی آن بود، یا اندازه پنجره یا بزرگ‌نمایی تغییر کرد. منحنی این اجرا در نتیجه کلاس به حساب نمی‌آید و مقدارهای شما فقط همین اجرا را توصیف می‌کند.",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است (یادگیری تکراری). این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "در مرحله یادگیری فقط دو اندازه نمایش داده شد. برای شما بعد از دایره کوچک (40 px) همیشه ستاره آمد، 16 بار از 16 بار، و بعد از دایره بزرگ (130 px) هیچ‌وقت، 0 بار از 16 بار.",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "در مرحله یادگیری فقط دو اندازه نمایش داده شد. برای شما بعد از دایره بزرگ (130 px) همیشه ستاره آمد، 16 بار از 16 بار، و بعد از دایره کوچک (40 px) هیچ‌وقت، 0 بار از 16 بار.",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "در مرحله یادگیری کامل فقط دو اندازه نمایش داده می‌شود. در اجرای شما قرار بود ستاره همیشه بعد از دایره کوچک (40 px) بیاید، 16 بار از 16 بار، و بعد از دایره بزرگ (130 px) هیچ‌وقت، 0 بار از 16 بار.",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "در مرحله یادگیری کامل فقط دو اندازه نمایش داده می‌شود. در اجرای شما قرار بود ستاره همیشه بعد از دایره بزرگ (130 px) بیاید، 16 بار از 16 بار، و بعد از دایره کوچک (40 px) هیچ‌وقت، 0 بار از 16 بار.",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "دایره‌ای که بعد از آن ستاره می‌آید CS+ نام دارد و دایره دیگر CS−. تشخیص دادن این دو از هم «تمییز» نام دارد. در مرحله آزمون پنج اندازه تازه بین این دو اضافه شد. وقتی انتظار به اندازه‌های مشابه هم منتقل شود، تعمیم رخ داده است. برای اندازه‌های تازه احتمال ستاره تعیین نشده بود، بنابراین برای آنها پاسخ درست یا نادرستی وجود ندارد.",
        "Learning criterion (last 8 learning trials)": "ملاک یادگیری (8 کوشش آخر مرحله یادگیری)",
        "Reached.": "به ملاک رسیدید.",
        "Not reached.": "به ملاک نرسیدید.",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "وضع یادگیری را نمی‌توان مشخص کرد، چون بعضی تخمین‌ها ثبت نشده است.",
        "No complete learning phase.": "مرحله یادگیری کامل نیست.",
        "After the circle with the star: ": "برای دایره همراه با ستاره: ",
        " · after the other one: ": " · برای دایره دیگر: ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "ملاک: دست‌کم 3 تخمین برای هر یک از دو دایره مرحله یادگیری، با میانگین دست‌کم 70% برای دایره همراه با ستاره و حداکثر 30% برای دایره دیگر.",
        "Your expectations in the test": "انتظارهای شما در مرحله آزمون",
        "Your expectation of a star per distance": "انتظار شما برای ستاره برحسب فاصله",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "فاصله از دایره همراه با ستاره (0) تا دایره دیگر مرحله یادگیری (6)؛ زیر آن قطر بیرونی دایره به px. مربع‌های توخالی: دو اندازه مرحله یادگیری.",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "برای رسم منحنی، دست‌کم سه تخمین برای هر اندازه دایره لازم است.",
        "No complete test.": "مرحله آزمون کامل نیست.",
        "Near minus far new sizes": "اندازه‌های تازه: نزدیک − دور",
        "points": "واحد درصد",
        "distances 1, 2 minus 4, 5": "فاصله‌های 1 و 2 منهای 4 و 5",
        "Near new sizes (1, 2)": "اندازه‌های تازه نزدیک (1، 2)",
        "Far new sizes (4, 5)": "اندازه‌های تازه دور (4، 5)",
        "No choice in time": "بدون انتخاب در مهلت",
        "learning phase ": "مرحله یادگیری ",
        " · test ": " · مرحله آزمون ",
        "These values describe this one run. They are not a diagnosis or a grade.": "این مقدارها فقط همین یک اجرا را توصیف می‌کند. نه تشخیص بالینی است و نه نمره."
    })
} satisfies TaskRuntimeCopyEntry
