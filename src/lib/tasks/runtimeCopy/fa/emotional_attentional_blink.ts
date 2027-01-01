import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "دو کلمه برجسته",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "دو کلمه روشن را به ترتیب به خاطر بسپارید. بعد اول کلمه روشن اول و سپس کلمه روشن دوم را انتخاب کنید. اگر هیچ کلمه‌ای را تشخیص ندادید، «نمی‌دانم» را انتخاب کنید. به هر دو کلمه توجه کنید.",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "کلمه‌ها خیلی سریع و یکی‌یکی در وسط یک کادر خاکستری ظاهر می‌شوند. بیشتر آنها سیاه هستند و دو کلمه روشن (سفید) هستند. بعد از هر توالی، برای هر پرسش چهار کلمه ظاهر می‌شود: یکی از کلیدهای 1 تا 4 را فشار دهید یا کلمه را لمس کنید؛ کلید 5 یا دکمه زیر کلمه‌ها یعنی «نمی‌دانم». برای هر پرسش حداکثر 3 ثانیه وقت دارید و انتخاب اول به حساب می‌آید.",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "اول 8 بار تمرین می‌کنید؛ بعد از هر بار، دو کلمه روشن و انتخاب‌های شما برای یک لحظه نشان داده می‌شود. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "8 practice trials, then 48 trials in 2 blocks": "8 کوشش تمرینی، بعد 48 کوشش در 2 بلوک"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "بیشتر کلمه‌ها: سیاه",
        "The two words to remember: bright": "دو کلمه‌ای که باید به خاطر بسپارید: روشن",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "دستگاه را روی سطحی ثابت بگذارید. در طول تکلیف، روشنایی و تنظیمات صفحه نمایش را تغییر ندهید.",
        "The task contains words about fear, conflicts and pain. You can skip it.": "در این تکلیف کلمه‌هایی درباره ترس، درگیری و درد هست. می‌توانید از آن صرف‌نظر کنید.",
        "Start 8 practice trials": "شروع 8 کوشش تمرینی",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        "Get ready …": "آماده شوید…",
        "Practice trial ": "کوشش تمرینی ",
        " of 8": " از 8",
        "Trial ": "کوشش ",
        " of 48": " از 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "کلمه روشن اول کدام بود؟",
        "Which was the second bright word?": "کلمه روشن دوم کدام بود؟",
        "Don’t know": "نمی‌دانم",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "کلمه روشن اول",
        "Second bright word": "کلمه روشن دوم",
        "Your choice: ": "انتخاب شما: ",
        "no answer": "بدون پاسخ",
        "First bright word: ": "کلمه روشن اول: ",
        "Second bright word: ": "کلمه روشن دوم: ",
        ". Your choice: ": ". انتخاب شما: ",
        "No answer recorded": "پاسخی ثبت نشد",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "تمرین تمام شد. حالا 48 کوشش می‌آید، با یک استراحت کوتاه بعد از 24 کوشش و این بار بدون نمایش پاسخ درست.",
        "Start 48 trials": "شروع 48 کوشش",
        "Short break. Continue when you are ready.": "استراحت کوتاه. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "توالی سریع کلمه‌ها این بار به‌درستی نمایش داده نشد. پنجره‌های فعال دیگر را ببندید یا تکلیف را روی دستگاه دیگری انجام دهید.",
        "Turn off power-saving mode.": "حالت صرفه‌جویی در مصرف باتری را خاموش کنید.",
        "Try again": "تلاش دوباره",
        "Skip today": "امروز انجام نمی‌دهم",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "توالی سریع کلمه‌ها این بار نامنظم نمایش داده شد. پنجره‌های دیگر را ببندید، حالت صرفه‌جویی در مصرف باتری را خاموش کنید و این صفحه را در پیش‌زمینه نگه دارید.",
        "Continue when you are ready.": "هر وقت آماده بودید، ادامه دهید.",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در طول توالی کلمه‌ها اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش به حساب نمی‌آید. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون در طول توالی کلمه‌ها اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. این کوشش تمرینی دوباره نشان داده می‌شود. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "تکلیف متوقف شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد. دستگاه را ثابت نگه دارید و هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش به حساب نمی‌آید. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. این کوشش تمرینی دوباره نشان داده می‌شود. هر وقت آماده بودید، ادامه دهید.",
        "The task paused because the page was in the background. Continue when you are ready.": "تکلیف متوقف شد، چون صفحه در پس‌زمینه بود. هر وقت آماده بودید، ادامه دهید.",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "تکلیف متوقف شد، چون کادر خاکستری کامل دیده نمی‌شد. هر چیزی را که روی آن است ببندید و هر وقت آماده بودید، ادامه دهید.",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "اول بزرگ‌نمایی را به اندازه عادی صفحه برگردانید تا کل کادر خاکستری روی صفحه نمایش جا شود.",
        "To continue, set the zoom back to how it was when this block began.": "برای ادامه، بزرگ‌نمایی را به همان اندازه‌ای برگردانید که در شروع این بلوک بود.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Emotional attentional blink: second word target": "چشمک توجهی هیجانی: کلمه هدف دوم",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "تشخیص کلمه دوم وقتی کلمه اول درست تشخیص داده شده بود، منفی منهای خنثی، در Lag 3:",
        "points, at Lag 8": "واحد درصد، در Lag 8:",
        "points. The values describe this run only.": "واحد درصد. این مقدارها فقط همین اجرا را توصیف می‌کند.",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "صفحه نمایش کمتر از 50 فریم در ثانیه نشان می‌داد. به همین دلیل توالی سریع کلمه‌ها به‌درستی نمایش داده نمی‌شد و تکلیف زودتر پایان یافت.",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "هنوز مقایسه کاملی ممکن نیست. در هر یک از چهار وضعیت دست‌کم 8 کوشش لازم است که در آن کلمه اول درست تشخیص داده شده باشد.",
        "The task was ended early.": "تکلیف زودتر پایان یافت.",
        "Lag 3: negative − neutral": "منفی − خنثی (Lag 3)",
        "Lag 8: negative − neutral": "منفی − خنثی (Lag 8)",
        "Difference of the two": "تفاوت این دو",
        "points": "واحد درصد",
        "second word given a correct first word": "کلمه دوم وقتی کلمه اول درست بود",
        "Lag 3 minus Lag 8": "Lag 3 منهای Lag 8",
        "Technical failures": "خطاهای فنی",
        "of": "از",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "پاسخ‌های شما در هر وضعیت: کلمه دوم درست در کوشش‌هایی که کلمه اول درست بود (همراه با تعداد این کوشش‌ها)، کلمه اول درست، و کلمه دوم درست در همه کوشش‌های معتبر.",
        "Condition": "وضعیت",
        "2nd | 1st correct": "کلمه 2 اگر کلمه 1 درست بود",
        "1st word": "کلمه 1",
        "2nd word": "کلمه 2",
        "Negative, Lag 3": "منفی، Lag 3",
        "Negative, Lag 8": "منفی، Lag 8",
        "Neutral, Lag 3": "خنثی، Lag 3",
        "Neutral, Lag 8": "خنثی، Lag 8",
        "“Don’t know”: first word": "پاسخ «نمی‌دانم»: کلمه اول",
        ", second word": "، کلمه دوم",
        ". No answer within 3 s: first word": ". بدون پاسخ در مهلت 3 ثانیه: کلمه اول",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "با چهار گزینه، حدس زدن به‌تنهایی حدود 25% پاسخ درست می‌دهد؛ این عدد برآوردی از میزان حدس زدن خود شما نیست. کوششی که کلمه اول آن نادرست بود فقط در ستون «کلمه 2 اگر کلمه 1 درست بود» کنار گذاشته می‌شود؛ کوشش‌هایی که به دلیل فنی کنار گذاشته شده به حساب نمی‌آید."
    })
} satisfies TaskRuntimeCopyEntry
