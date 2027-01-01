import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "حرکت دادن کلمه‌ها",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "کلمه‌های مثبت و منفی روی صفحه ظاهر می‌شوند. در هر قسمت بعضی کلمه‌ها را نزدیک کنید و بقیه را دور کنید. کلمه‌ای که نزدیک شود بزرگ‌تر می‌شود و کلمه‌ای که دور شود کوچک‌تر. با کلیدها یا دکمه‌های پاسخ، هرچه سریع‌تر و دقیق‌تر پاسخ دهید. معنی کلیدها و دکمه‌ها ثابت می‌ماند، ولی قاعده کلمه‌های مثبت و منفی بعد از قسمت اول عوض می‌شود. پیش از هر قسمت یک تمرین هست.",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "دو دکمه پاسخ زیر کادر است، یکی بالای دیگری: دکمه بالا کلمه را دور می‌کند و دکمه پایین آن را نزدیک می‌کند. روی صفحه‌کلید، با دست راست از کلید O (دور کردن) و کلید M (نزدیک کردن) استفاده کنید، یا با دست چپ از کلید E (دور کردن) و کلید C (نزدیک کردن). در تمام تکلیف فقط با یک شیوه پاسخ دهید: صفحه‌کلید، ماوس یا تاچ‌پد، انگشت یا قلم.",
        "2 × 8 practice words and 2 sections of 64 words": "2 بار تمرین با 8 کلمه و 2 قسمت، هر کدام با 64 کلمه",
        // the example on the instructions page
        "Bring closer": "نزدیک کردن",
        "Move away": "دور کردن"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "نزدیک کردن",
        "Move away": "دور کردن",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "کلمه‌های مثبت را نزدیک کنید و کلمه‌های منفی را دور کنید.",
        "Move positive words away; bring negative words closer.": "کلمه‌های مثبت را دور کنید و کلمه‌های منفی را نزدیک کنید.",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "دکمه بالا، کلید O یا E: دور کردن. دکمه پایین، کلید M یا C: نزدیک کردن.",
        "Upper field: move away. Lower field: bring closer.": "دکمه بالا: دور کردن. دکمه پایین: نزدیک کردن.",
        // the start screen
        "The explanation and the results follow after the joint release.": "توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "Section 1 of 2 follows this rule:": "قاعده قسمت 1 از 2 این است:",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "در تمام تکلیف فقط با یک شیوه پاسخ دهید: صفحه‌کلید، ماوس یا تاچ‌پد، انگشت یا قلم.",
        "First you practise with 8 words, then section 1 follows with 64 words.": "اول با 8 کلمه تمرین می‌کنید، بعد قسمت 1 با 64 کلمه شروع می‌شود.",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "قاعده، کادر و هر دو دکمه باید کامل دیده شوند. صفحه را بالا و پایین ببرید یا پنجره را بزرگ‌تر کنید، بعد دوباره تلاش کنید.",
        "Start practice": "شروع تمرین",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "آماده شوید…",
        "Practice": "تمرین",
        "Trial ": "کوشش ",
        " of 8": " از 8",
        "Section ": "قسمت ",
        " of 2": " از 2",
        " of 128": " از 128",
        // the specification's practice feedback
        "Correct": "درست",
        "Other movement": "حرکت دیگر",
        "Please answer faster": "سریع‌تر پاسخ دهید",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "از 8 پاسخ، کمتر از 6 پاسخ درست و در مهلت بود. قاعده را دوباره بخوانید. تمرین یک بار دیگر با ترتیبی تازه تکرار می‌شود.",
        "Repeat practice": "تکرار تمرین",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "این بار هم از 8 پاسخ، کمتر از 6 پاسخ درست و در مهلت بود. به همین دلیل تکلیف همین‌جا بدون مقایسه اصلی پایان می‌یابد.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Continue": "ادامه",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "تمرین تمام شد. حالا قسمت 1 از 2 با 64 کلمه شروع می‌شود. از اینجا به بعد بازخوردی نمایش داده نمی‌شود.",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "تمرین تمام شد. حالا قسمت 2 از 2 با 64 کلمه شروع می‌شود. از اینجا به بعد بازخوردی نمایش داده نمی‌شود.",
        "Start section 1 of 2": "شروع قسمت 1 از 2",
        "Start section 2 of 2": "شروع قسمت 2 از 2",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "قسمت 1 از 2 تمام شد. اگر می‌خواهید، کمی استراحت کنید و هر وقت آماده بودید، ادامه دهید.",
        "New rule for section 2:": "قاعده تازه برای قسمت 2:",
        "The movement fields keep their meaning; the word rule changes.": "معنی دکمه‌های پاسخ ثابت می‌ماند، ولی قاعده کلمه‌ها عوض می‌شود.",
        "First you practise the new rule with 8 words.": "اول قاعده تازه را با 8 کلمه تمرین می‌کنید.",
        "New rule read – start practice": "قاعده تازه را خواندم، شروع تمرین",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "شیوه پاسخ شما با قبل فرق داشت. از اینجا به بعد فقط با یک شیوه پاسخ دهید. هر وقت آماده بودید، ادامه دهید.",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "شیوه پاسخ شما با قبل فرق داشت. این کوشش به حساب نمی‌آید. از اینجا به بعد فقط با یک شیوه پاسخ دهید. هر وقت آماده بودید، ادامه دهید.",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "قبلی:",
        ". Now:": ". فعلی:",
        "the keys": "صفحه‌کلید",
        "the mouse or touchpad": "ماوس یا تاچ‌پد",
        "your finger": "انگشت",
        "a pen": "قلم",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "تکلیف متوقف شد، چون هنگام نمایش یک کلمه اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش تمرینی پاسخ نادرست به حساب می‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون هنگام نمایش یک کلمه اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "تکلیف متوقف شد، چون هنگام نمایش یک کلمه صفحه در پس‌زمینه یا غیرفعال بود. این کوشش تمرینی پاسخ نادرست به حساب می‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون هنگام نمایش یک کلمه صفحه در پس‌زمینه یا غیرفعال بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه یا غیرفعال بود. هر وقت آماده بودید، ادامه دهید.",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "کار شما تمام شد. نتایج در کلاس با هم بررسی می‌شود.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "گرایش و اجتناب: نسخه بزرگ‌نمایی کلمه",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "در هر دو تمرین پیش از قسمت 1، از 8 پاسخ کمتر از 6 پاسخ درست و در مهلت بود. به همین دلیل مقایسه اصلی انجام نشد.",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "در هر دو تمرین پیش از قسمت 2، از 8 پاسخ کمتر از 6 پاسخ درست و در مهلت بود. به همین دلیل مقایسه اصلی انجام نشد.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        // the specification's personal text
        "Your observed mapping difference is ": "تفاوت دو قاعده در پاسخ‌های شما: ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "این مقدار فقط همین اجرا را با این کلمه‌ها، این قاعده‌ها و شیوه پاسخ شما توصیف می‌کند و تشخیص بالینی درباره گرایش یا اجتناب شما نیست.",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "هر 128 کوشش اصلی انجام نشد. به همین دلیل برای این اجرا مقدار مقایسه محاسبه نمی‌شود.",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "دست‌کم در یکی از چهار وضعیت، کمتر از 16 پاسخ قابل استفاده هست. به همین دلیل برای این اجرا مقدار مقایسه محاسبه نمی‌شود.",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "تفاوت I − C",
        "non-matching minus matching rule": "قاعده ناسازگار − قاعده سازگار",
        "Matching rule (C)": "قاعده سازگار (C)",
        "positive closer, negative away": "مثبت نزدیک، منفی دور",
        "Non-matching rule (I)": "قاعده ناسازگار (I)",
        "positive away, negative closer": "مثبت دور، منفی نزدیک",
        "Main trials": "کوشش‌های اصلی",
        "of 128": "از 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "چهار وضعیت شما: میانه زمان‌های قابل استفاده، پاسخ‌های اول درست و تعداد کوشش‌ها برحسب دلیل",
        "Condition": "وضعیت",
        "Median": "میانه",
        "Correct": "درست",
        "Usable": "قابل استفاده",
        "Other movement": "حرکت دیگر",
        "Over 2000 ms": "بیش از 2000 ms",
        "Under 200 ms": "کمتر از 200 ms",
        "Technical": "دلیل فنی",
        "Positive · bring closer": "مثبت · نزدیک کردن",
        "Positive · move away": "مثبت · دور کردن",
        "Negative · bring closer": "منفی · نزدیک کردن",
        "Negative · move away": "منفی · دور کردن",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "قابل استفاده: پاسخ‌های اول درست با زمان 200 تا 2000 میلی‌ثانیه در کوشش‌های بدون خطای فنی. در هر وضعیت دست‌کم 16 پاسخ لازم است.",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "درست: پاسخ‌های اول درست در کوشش‌های بدون خطای فنی، با هر زمانی.",
        "Presses during the cross (ignored):": "پاسخ هنگام نمایش علامت + (به حساب نمی‌آید):",
        "Input:": "شیوه پاسخ:",
        "keys": "صفحه‌کلید",
        "touch": "لمس",
        "mouse": "ماوس",
        "pen": "قلم",
        "mixed": "ترکیبی",
        "none": "ندارد"
    })
} satisfies TaskRuntimeCopyEntry
