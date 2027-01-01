import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "قضاوت درباره نمادها",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "اول برای یک لحظه یک عکس یا یک مربع خاکستری ظاهر می‌شود و بعد یک نماد ناآشنا. فقط درباره نماد قضاوت کنید: به نظر شما بیشتر خوشایند است یا بیشتر ناخوشایند؟ پاسخ درست یا نادرستی وجود ندارد. وقتی الگوی سیاه و سفید ظاهر شد، با اولین برداشت خود پاسخ دهید. تصویر قبلی ممکن است بر برداشت شما اثر بگذارد. سعی کنید پاسختان فقط درباره نماد باشد. اول شش کوشش تمرینی می‌آید و بعد دو قسمت با 30 کوشش در هر قسمت. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "با کلیدهای F و J یا با دو دکمه پاسخ زیر کادر تصویر پاسخ دهید. پیش از تمرین می‌بینید که کدام طرف برای «بیشتر خوشایند» است.",
        "Two symbols of the kind you will judge:": "دو نمونه از نمادهایی که درباره آنها قضاوت می‌کنید:",
        "6 practice trials, then 60 trials in 2 sections": "6 کوشش تمرینی، بعد 60 کوشش در 2 قسمت"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "کلید F یا دکمه چپ: بیشتر خوشایند. کلید J یا دکمه راست: بیشتر ناخوشایند.",
        "F / left: rather unpleasant. J / right: rather pleasant.": "کلید F یا دکمه چپ: بیشتر ناخوشایند. کلید J یا دکمه راست: بیشتر خوشایند.",
        "rather pleasant": "بیشتر خوشایند",
        "rather unpleasant": "بیشتر ناخوشایند",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "این تکلیف تصویرهای خوشایند و ناخوشایندی از زندگی روزمره، حیوانات و طبیعت دارد.",
        "Loading the pictures …": "در حال بارگذاری تصویرها…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "تصویرها هنوز کامل بارگذاری نشده است. دوباره تلاش کنید.",
        "Try again": "تلاش دوباره",
        "First six practice trials, then two sections of 30 symbols.": "اول شش کوشش تمرینی، بعد دو قسمت با 30 نماد در هر قسمت.",
        "Start practice": "شروع تمرین",
        "Skip today": "امروز انجام نمی‌دهم",
        "Get ready …": "آماده شوید…",
        "Practice": "تمرین",
        "Trial ": "کوشش ",
        " of 6": " از 6",
        "Section ": "قسمت ",
        " of 2": " از 2",
        " of 60 done": " از 60 انجام شد",
        // the practice interval (the specification's texts)
        "Answer recorded": "پاسخ ثبت شد",
        "Please answer once the pattern appears": "بعد از ظاهر شدن الگو پاسخ دهید",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "کمتر از چهار پاسخ در مهلت داده شد. به محض ظاهر شدن الگوی سیاه و سفید پاسخ دهید. تمرین یک بار دیگر با ترتیبی تازه تکرار می‌شود.",
        "Repeat practice": "تکرار تمرین",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "در تمرین، باز هم کمتر از چهار پاسخ در مهلت داده شد. برای همین، تکلیف بدون بخش اصلی همین‌جا پایان می‌یابد.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Continue": "ادامه",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "تمرین تمام شد. حالا دو قسمت با 30 نماد در هر قسمت شروع می‌شود. از اینجا به بعد، بعد از پاسخ‌هایتان پیامی ظاهر نمی‌شود.",
        "Section 1 of 2 – Start": "شروع قسمت 1 از 2",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "ادامه با قسمت 2 از 2",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "تکلیف متوقف شد، چون در میان یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش تمرینی دوباره نمایش داده می‌شود. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون در میان یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه یا غیرفعال بود. این کوشش تمرینی دوباره نمایش داده می‌شود. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه یا غیرفعال بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه یا غیرفعال بود. هر وقت آماده بودید، ادامه دهید.",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "پاسخ‌هایتان بیشتر بر اساس نمادها بود یا بر اساس تصویرهای قبل از آنها؟",
        "The symbols": "نمادها",
        "The preceding pictures": "تصویرهای قبلی",
        "Both": "هر دو",
        "Unsure": "مطمئن نیستم",
        "Prefer not to say": "ترجیح می‌دهم نگویم",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "کار شما تمام شد. نتایج در کلاس با هم بررسی می‌شود.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "روش اسناد نادرست عاطفه (AMP)",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "You skipped the task today.": "امروز از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "در هر دو دور تمرین کمتر از چهار پاسخ در مهلت داده شد. برای همین، بخش اصلی انجام نشد.",
        "Your observed difference (positive minus negative photo): ": "تفاوت مشاهده‌شده شما (عکس مثبت منهای عکس منفی): ",
        " points.": " واحد درصد.",
        "The value describes this run only.": "این مقدار فقط مربوط به همین اجرا است.",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "همه 60 کوشش انجام نشد. برای همین، مقدار مقایسه برای این اجرا محاسبه نمی‌شود.",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "دست‌کم در یکی از وضعیت‌های تصویر کمتر از دوازده قضاوت معتبر هست. برای همین، مقدار مقایسه برای این اجرا محاسبه نمی‌شود.",
        "Judged rather pleasant, of your valid judgements": "پاسخ‌های «بیشتر خوشایند» از میان قضاوت‌های معتبر شما",
        "Before the symbol": "پیش از نماد",
        "Rather pleasant": "بیشتر خوشایند",
        "Share": "درصد",
        "Positive photo": "عکس مثبت",
        "Grey square": "مربع خاکستری",
        "Negative photo": "عکس منفی",
        " of ": " از ",
        "Difference": "تفاوت",
        "points": "واحد درصد",
        "positive minus negative photo": "عکس مثبت منهای عکس منفی",
        "Valid judgements": "قضاوت‌های معتبر",
        "of 60": "از 60",
        "No answer in time": "بدون پاسخ در مهلت",
        "Answers under 100 ms": "پاسخ‌های زیر 100 ms",
        "Technically invalid trials (interruptions, display timing):": "کوشش‌های کنارگذاشته به دلیل فنی (وقفه، زمان‌بندی نمایش):",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "پاسخ پیش از الگو:",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "در وضعیت خنثی یک مربع خاکستری ظاهر می‌شد. این مربع از نظر محتوا و پیچیدگی دیداری هم با عکس‌ها فرق داشت. برای نتیجه‌گیری اصلی، عکس‌های مثبت و منفی را با هم مقایسه می‌کنیم."
    })
} satisfies TaskRuntimeCopyEntry
