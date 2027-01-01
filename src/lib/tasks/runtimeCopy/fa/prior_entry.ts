import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "اول یا هم‌زمان؟",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "در هر کوشش دو کادر در چپ و راست علامت + در وسط صفحه می‌بینید. در یک کادر دایره و در کادر دیگر مربع ظاهر می‌شود، یا با فاصله‌ای کوتاه پشت سر هم یا دقیقاً هم‌زمان.",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "کمی پیش از آن، یکی از کادرها نشان‌دار می‌شود: خط دور آن برای یک لحظه ضخیم می‌شود. این نشان خبر نمی‌دهد که کدام شکل اول می‌آید. شکل کادر نشان‌دار و شکل کادر دیگر به یک اندازه اول می‌آیند.",
        "Keep your eyes on the cross in the middle during a trial.": "در طول هر کوشش به علامت + در وسط صفحه نگاه کنید.",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "تکلیف دو بخش دارد. در یک بخش می‌گویید که کدام شکل اول آمد: کلید F برای دایره و کلید J برای مربع. در بخش دیگر می‌گویید که آیا هر دو هم‌زمان آمدند: کلید F برای «هم‌زمان» و کلید J برای «پشت سر هم». در گوشی، دو دکمه زیر کادرها را لمس کنید.",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "سرعت مهم نیست. برای هر پاسخ 2.5 ثانیه وقت دارید. اگر مطمئن نیستید، بر اساس برداشت خود پاسخ دهید.",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "پیش از هر بخش 4 کوشش تمرینی با بازخورد انجام می‌دهید. بعد در هر بخش 54 کوشش بدون بازخورد می‌آید. کل تکلیف حدود 5 دقیقه طول می‌کشد.",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "یک دایره و یک مربع ظاهر می‌شوند، پشت سر هم یا هم‌زمان."
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "دایره",
        "Square": "مربع",
        "Same time": "هم‌زمان",
        "In sequence": "پشت سر هم",
        "A circle and a square appear – one after the other or at the same time.": "یک دایره و یک مربع ظاهر می‌شوند، پشت سر هم یا هم‌زمان.",
        // the question line of a part
        "Which shape came first?": "کدام شکل اول آمد؟",
        "Did both come at the same time?": "آیا هر دو هم‌زمان آمدند؟",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "بخش ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " از 2: کدام شکل اول آمد؟ اگر دایره اول آمد کلید F و اگر مربع اول آمد کلید J را فشار دهید، یا دکمه مربوط را لمس کنید. اگر به نظرتان هم‌زمان آمدند، بر اساس برداشت خود پاسخ دهید.",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " از 2: آیا هر دو شکل هم‌زمان آمدند؟ برای «هم‌زمان» کلید F و برای «پشت سر هم» کلید J را فشار دهید، یا دکمه مربوط را لمس کنید.",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "در طول هر کوشش به علامت + در وسط صفحه نگاه کنید. نشان‌دار شدن کوتاه یک کادر چیزی درباره ترتیب شکل‌ها نمی‌گوید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the practice end (the score in its own text node)
        "Practice is over: ": "تمرین تمام شد: ",
        " of 4 correct. Now 54 trials follow without feedback.": " از 4 پاسخ درست بود. حالا 54 کوشش بدون بازخورد می‌آید.",
        "Start part 1": "شروع بخش 1",
        "Start part 2": "شروع بخش 2",
        "Repeat practice": "تکرار تمرین",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "بخش 1 تمام شد. حالا پرسش عوض می‌شود.",
        "Done – thank you!": "تمام شد، متشکریم!",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "آماده شوید…",
        " of 2 · practice · trial ": " از 2 · تمرین · کوشش ",
        " of 4": " از 4",
        " of 2 · trial ": " از 2 · کوشش ",
        " of 54": " از 54",
        // the feedback line
        "Correct": "درست",
        "The circle came first.": "دایره اول آمد.",
        "The square came first.": "مربع اول آمد.",
        "Both came at the same time.": "هر دو هم‌زمان آمدند.",
        "They came one after the other.": "پشت سر هم آمدند.",
        "No answer recorded": "پاسخی ثبت نشد",
        "Too early – wait for both shapes": "خیلی زود. صبر کنید تا هر دو شکل بیایند.",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در طول یک کوشش اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "صفحه را طوری تنظیم کنید که محدوده خاکستری و هر دو دکمه پاسخ کامل دیده شود، بعد ادامه دهید.",
        "Continue": "ادامه",
        // "End task" and its dialog, verbatim
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان",
        "The question about ending appears after this trial.": "پرسش مربوط به پایان دادن بعد از این کوشش ظاهر می‌شود."
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "ورود پیشین (prior entry): قضاوت ترتیب در برابر هم‌زمانی",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early.": "تکلیف را زودتر پایان دادید.",
        "This round does not count towards the class result.": "این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "ترتیب: جابه‌جایی به نفع شکل نشان‌دار",
        "Simultaneity: shift towards the marked shape": "هم‌زمانی: جابه‌جایی به نفع شکل نشان‌دار",
        "At 0 ms: marked shape chosen first": "شکل نشان‌دار اول (فاصله 0 ms)",
        "Order correct at 100 and 133 ms": "ترتیب درست در فاصله 100 و 133 ms",
        "missing": "داده ندارد",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "پاسخ‌های شما برحسب فاصله زمانی",
        "Onset difference:": "فاصله زمانی دو شکل:",
        "marked shape first (+) or later (−) (ms)": "مثبت: شکل نشان‌دار زودتر، منفی: دیرتر (ms)",
        "Marked shape first": "شکل نشان‌دار اول",
        "Answer ‘same time’": "پاسخ «هم‌زمان»",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "وقتی هر دو شکل هم‌زمان ظاهر شدند، شکلی را که در کادر نشان‌دار بود در ",
        " % of the trials.": "درصد کوشش‌ها به عنوان شکل اول انتخاب کردید.",
        "Across all onset differences, you chose the marked shape as if it had come ": "در مجموع همه فاصله‌های زمانی، شکل نشان‌دار را طوری انتخاب کردید که انگار ",
        " ms earlier.": " میلی‌ثانیه زودتر آمده بود.",
        " ms later.": " میلی‌ثانیه دیرتر آمده بود.",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "در مجموع همه فاصله‌های زمانی، قضاوت‌های شما درباره ترتیب نه به نفع شکل نشان‌دار جابه‌جا شده بود و نه به نفع شکل دیگر.",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "پاسخ‌های «هم‌زمان» شما به‌طور میانگین حدود نقطه‌ای بود که در آن شکل نشان‌دار ",
        " ms later": " میلی‌ثانیه دیرتر می‌آمد",
        " ms earlier": " میلی‌ثانیه زودتر می‌آمد",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "پاسخ‌های «هم‌زمان» شما به‌طور میانگین حدود نقطه‌ای بود که در آن هر دو شکل دقیقاً هم‌زمان می‌آمدند.",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "برای محاسبه مقدار ترتیب، پاسخ معتبر به اندازه کافی نبود. در هر فاصله زمانی دست‌کم 3 پاسخ و در مجموع دست‌کم 40 پاسخ از 54 لازم است.",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "مقدار ترتیب محاسبه نشد. در فاصله‌های بزرگ (100 و 133 میلی‌ثانیه) شکلی را که واقعاً اول آمده بود خیلی کم انتخاب کردید (کمتر از 75%). شاید کلیدها را جابه‌جا گرفته بودید.",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "مقدار ترتیب محاسبه نشد. نرخ فریم دستگاه شما در طول این بخش تغییر کرد و به همین دلیل فاصله‌های زمانی دیگر قابل مقایسه نیست.",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "برای محاسبه مقدار هم‌زمانی، پاسخ معتبر به اندازه کافی نبود. در هر فاصله زمانی دست‌کم 3 پاسخ و در مجموع دست‌کم 40 پاسخ از 54 لازم است.",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "مقدار هم‌زمانی محاسبه نشد. در فاصله‌های کوچک و بزرگ تقریباً به یک اندازه «هم‌زمان» را انتخاب کردید و از این پاسخ‌ها نمی‌توان نقطه مرکزی به دست آورد.",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "مقدار هم‌زمانی محاسبه نشد. نرخ فریم دستگاه شما در طول این بخش تغییر کرد و به همین دلیل فاصله‌های زمانی دیگر قابل مقایسه نیست.",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است. مقدارهای شما اینجا نشان داده می‌شود، ولی فقط اجرای اول در نتیجه کلاس به حساب می‌آید."
    })
} satisfies TaskRuntimeCopyEntry
