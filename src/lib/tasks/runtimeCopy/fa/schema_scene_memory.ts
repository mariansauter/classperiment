import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "یک اتاق و وسایل آن",
        "Look at the room carefully. A few short tasks follow.": "با دقت به اتاق نگاه کنید. بعد چند تکلیف کوتاه می‌آید.",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "ابتدا یک بررسی کوتاه نشان می‌دهد که اتاق در چه اندازه‌ای ظاهر می‌شود؛ با دکمه‌های روی صفحه به آن پاسخ دهید.",
        "Later you answer with two buttons on the screen or with the keys F and J.": "بعد با دو دکمه روی صفحه یا با کلیدهای F و J پاسخ می‌دهید.",
        "Later you answer with two buttons on the screen.": "بعد با دو دکمه روی صفحه پاسخ می‌دهید.",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "تا وقتی اتاق نمایش داده می‌شود، این صفحه را در پیش‌زمینه نگه دارید: اگر صفحه پنهان شود، پنجره دیگری جلو بیاید یا نمای صفحه تغییر کند، تکلیف پایان می‌یابد. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "A size check, a room for 30 seconds, then a few short tasks": "بررسی اندازه، نمایش یک اتاق به مدت 30 ثانیه، بعد چند تکلیف کوتاه"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "دیدم: دکمه چپ. ندیدم: دکمه راست.",
        "Not seen: left button. Seen: right button.": "ندیدم: دکمه چپ. دیدم: دکمه راست.",
        "Seen: left button or F. Not seen: right button or J.": "دیدم: دکمه چپ یا کلید F. ندیدم: دکمه راست یا کلید J.",
        "Not seen: left button or F. Seen: right button or J.": "ندیدم: دکمه چپ یا کلید F. دیدم: دکمه راست یا کلید J.",
        // the size check
        "Before the start: a short size check.": "پیش از شروع: بررسی کوتاه اندازه.",
        "The room will be shown at this size. Can you clearly make out both objects?": "اتاق در همین اندازه نمایش داده می‌شود. آیا هر دو وسیله را واضح می‌بینید؟",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "نما را بزرگ‌تر کنید یا دستگاه را بچرخانید.",
        "Please zoom the page back to its normal size before you start.": "پیش از شروع، بزرگ‌نمایی صفحه را به اندازه عادی برگردانید.",
        "I can clearly make out both": "هر دو را واضح می‌بینم",
        "Not clearly": "واضح نیست",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "حالا اتاق به مدت 30 ثانیه نمایش داده می‌شود. با دقت به آن نگاه کنید.",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "بعد ده رقم می‌آید، هر 3 ثانیه یکی. برای هر رقم مشخص کنید که زوج است یا فرد.",
        "Even: left button or F. Odd: right button or J.": "زوج: دکمه چپ یا کلید F. فرد: دکمه راست یا کلید J.",
        "Even: left button. Odd: right button.": "زوج: دکمه چپ. فرد: دکمه راست.",
        "Keep this page in front while the room is shown; otherwise the run ends.": "تا وقتی اتاق نمایش داده می‌شود، این صفحه را در پیش‌زمینه نگه دارید؛ وگرنه تکلیف پایان می‌یابد.",
        "Show the room": "نمایش اتاق",
        // the picture's neutral accessible name
        "Picture of a room": "تصویر یک اتاق",
        // the digits
        "Even or odd?": "زوج یا فرد؟",
        "even": "زوج",
        "odd": "فرد",
        // the test
        "Object ": "وسیله ",
        " of 16": " از 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "آیا این وسیله در تصویر بود؟",
        "Seen": "دیدم",
        "Not seen": "ندیدم",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "برای هر وسیله مشخص کنید که در تصویر بود یا نه. از حافظه پاسخ دهید. حالا دیگر نمی‌توانید دوباره به تصویر نگاه کنید.",
        "You have up to 6 seconds for each object.": "برای هر وسیله حداکثر 6 ثانیه وقت دارید.",
        "Start": "شروع",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "صفحه در پس‌زمینه بود یا پنجره دیگری جلو آمده بود. این وسیله به حساب نمی‌آید و دوباره نمایش داده نمی‌شود. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "Run interrupted": "تکلیف ناتمام ماند",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "هنگام نمایش اتاق، صفحه پنهان شد، پنجره دیگری جلو آمد یا نمای صفحه تغییر کرد. این اجرا به صورت ناتمام ذخیره می‌شود و در نتیجه کلاس به حساب نمی‌آید؛ اتاق دوباره نمایش داده نمی‌شود.",
        "OK": "متوجه شدم",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "حافظه صحنه بر پایه طرح‌واره: در دفتر کار چه بود؟",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "تکلیف ناتمام ماند: هنگام نمایش اتاق، صفحه پنهان شد، پنجره دیگری جلو آمد یا نمای صفحه تغییر کرد. این اجرا تحلیل نمی‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "تفاوت شما در بازشناسی کاذب (وسایلی که در تصویر نبودند: معمول دفتر کار − غیرمعمول): ",
        " points.": " واحد درصد.",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "چون از هر نوع فقط چهار وسیله هست، این مقدار با گام‌های بزرگ تغییر می‌کند و خیلی نامطمئن است.",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "برای مقایسه، پاسخ چند وسیله موجود نیست.",
        // the four cells
        "In the picture: judged as seen": "در تصویر بود، پاسخ: «دیدم»",
        "Not in the picture: judged as seen": "در تصویر نبود، پاسخ: «دیدم»",
        "Office-typical objects": "وسایل معمول دفتر کار",
        "Unusual objects": "وسایل غیرمعمول",
        " of ": " از ",
        "no valid answer": "بدون پاسخ معتبر",
        "No answer in time:": "بدون پاسخ در مهلت:",
        " of 16": " از 16",
        "Not counted after an interruption:": "به دلیل قطع شدن تکلیف به حساب نیامده:",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "در دو تصویر وسایل متفاوتی بود. به این ترتیب می‌توان برای هر وسیله مقایسه کرد که وقتی واقعاً در تصویر بود و وقتی نبود، چند بار به یاد آورده شد.",
        "Picture A": "تصویر A",
        "Picture B": "تصویر B",
        "your picture": "تصویر شما",
        "Office-typical: ": "معمول دفتر کار: ",
        "Unusual: ": "غیرمعمول: ",
        "Object": "وسیله",
        "In picture": "در تصویر",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "سطرهای رنگی: وسایلی که در تصویر شما بودند. پاسخ‌های پررنگ: پاسخ «دیدم»، با اینکه وسیله در تصویر شما نبود.",
        "Your answer": "پاسخ شما",
        "office-typical": "معمول دفتر کار",
        "unusual": "غیرمعمول",
        "Seen": "دیدم",
        "Not seen": "ندیدم",
        "No answer in time": "بدون پاسخ در مهلت",
        "Not counted (interruption)": "به حساب نمی‌آید (قطع شد)",
        "not asked": "پرسیده نشد"
    })
} satisfies TaskRuntimeCopyEntry
