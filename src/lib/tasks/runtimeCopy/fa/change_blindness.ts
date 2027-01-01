import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "چه چیزی عوض می‌شود؟",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "تصویرهایی از صحنه‌های روزمره می‌بینید. هر تصویر و نسخه دوم آن پشت سر هم و به نوبت ظاهر می‌شوند. در نسخه دوم دقیقاً یک چیز فرق دارد: یک شیء یک لحظه هست و لحظه بعد نیست. گاهی بین دو نسخه یک صفحه خاکستری برای یک لحظه ظاهر می‌شود و تصویر سوسو می‌زند.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "دنبال تغییر بگردید. به محض اینکه آن را به‌روشنی دیدید، «پیدا کردم» را بزنید: دکمه زیر تصویر را لمس کنید یا کلید فاصله (Space) را فشار دهید. بعد کادری را که چیزی در آن عوض شده است انتخاب کنید و تأیید کنید. برای هر تصویر فقط یک بار می‌توانید پاسخ دهید. حدس نزنید: اگر چیزی پیدا نکنید، تصویر بعدی بعد از 30 ثانیه خودبه‌خود می‌آید.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "ابتدا با 2 تصویر تمرین می‌کنید. بعد 12 تصویر می‌آید. کل تکلیف حدود 3 تا 5 دقیقه طول می‌کشد.",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "پیدا کردم",
        "Space": "Space",
        "Each picture alternates with a changed version.": "هر تصویر و نسخه تغییریافته آن به نوبت ظاهر می‌شوند."
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "تصویرهایی از صحنه‌های روزمره می‌بینید. هر تصویر و نسخه دوم آن پشت سر هم و به نوبت ظاهر می‌شوند. در نسخه دوم دقیقاً یک چیز فرق دارد: یک شیء یک لحظه هست و لحظه بعد نیست. گاهی بین دو نسخه یک صفحه خاکستری برای یک لحظه ظاهر می‌شود و تصویر سوسو می‌زند.",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "دنبال تغییر بگردید. به محض اینکه آن را به‌روشنی دیدید، «پیدا کردم» را بزنید: دکمه زیر تصویر را لمس کنید یا کلید فاصله (Space) را فشار دهید. بعد کادری را که چیزی در آن عوض شده است انتخاب کنید و تأیید کنید. برای هر تصویر فقط یک بار می‌توانید پاسخ دهید. حدس نزنید: اگر چیزی پیدا نکنید، تصویر بعدی بعد از 30 ثانیه خودبه‌خود می‌آید.",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "ابتدا با 2 تصویر تمرین می‌کنید. بعد 12 تصویر می‌آید. کل تکلیف حدود 3 تا 5 دقیقه طول می‌کشد.",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "در این تکلیف، تصویر و یک صفحه خاکستری حدود دو و نیم بار در ثانیه به نوبت ظاهر می‌شوند و به همین دلیل تصویر سوسو می‌زند. اگر دیدن تصویرهایی که سوسو می‌زنند برایتان ناخوشایند است یا به نور چشمک‌زن حساس هستید، از این تکلیف صرف‌نظر کنید. هر وقت بخواهید می‌توانید «پایان دادن به تکلیف» را بزنید؛ سوسو زدن بلافاصله قطع می‌شود.",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "در دستگاه شما گزینه کاهش حرکت روشن است. تصویرهای این تکلیف سوسو می‌زنند؛ می‌توانید از آن صرف‌نظر کنید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the status row (the numbers in their own text nodes)
        "One moment …": "چند لحظه صبر کنید…",
        "Practice · picture ": "تمرین · تصویر ",
        " of 2": " از 2",
        "Picture ": "تصویر ",
        " of 12": " از 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "به محض اینکه تغییر را دیدید، «پیدا کردم» را بزنید.",
        "Where did something change? Choose the box.": "کجا چیزی عوض شد؟ کادر آن را انتخاب کنید.",
        "Correct – this is where something changed.": "درست. تغییر همین‌جا بود.",
        "Not quite – the change was here.": "نادرست. تغییر اینجا بود.",
        "Time is up – the change was here.": "زمان تمام شد. تغییر اینجا بود.",
        // the picture, the grid and the action button
        "Picture": "تصویر",
        "Box of the change": "کادر تغییر",
        "Found it": "پیدا کردم",
        "Space": "Space",
        "Confirm choice": "تأیید انتخاب",
        "Next picture": "تصویر بعدی",
        "Continue": "ادامه",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "تمرین تمام شد. حالا 12 تصویر می‌آید. در هر تصویر دنبال تغییر بگردید، «پیدا کردم» را بزنید و بعد کادر را انتخاب کنید. برای هر تصویر فقط یک بار می‌توانید پاسخ دهید و حداکثر 30 ثانیه وقت دارید. به کسی نگویید چه چیزی پیدا کردید.",
        "Start the pictures": "شروع تصویرها",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "تصویر الان در پنجره جا نمی‌شود. پنجره را بزرگ‌تر کنید یا دستگاه را بچرخانید و بعد «ادامه» را بزنید.",
        "The task is paused. The last picture does not count.": "تکلیف متوقف شد. تصویر آخر به حساب نمی‌آید.",
        "The task is paused. The picture starts again when you continue.": "تکلیف متوقف شد. وقتی ادامه دهید، همین تصویر از اول شروع می‌شود.",
        "Resume": "ادامه",
        "Done – thank you!": "تمام شد، متشکریم!",
        // "End task" and its dialog, verbatim
        "End task": "پایان دادن به تکلیف",
        "End the task? Your answers so far will then not count towards the class result.": "تکلیف پایان یابد؟ در این صورت پاسخ‌های شما تا اینجا در نتیجه کلاس به حساب نمی‌آید.",
        "Keep going": "ادامه تکلیف",
        "End": "پایان"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "سطر ",
        ", column ": "، ستون "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "کوری تغییر: الگوی سوسو با صفحه خالی و بدون آن",
        "You skipped the task.": "از این تکلیف صرف‌نظر کردید.",
        "Your participation is counted.": "شرکت شما شمرده می‌شود.",
        "You ended the task early. This round gives no comparison.": "تکلیف را زودتر پایان دادید. از این اجرا مقایسه‌ای به دست نمی‌آید.",
        "It does not count towards the class result.": "این اجرا در نتیجه کلاس به حساب نمی‌آید.",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "با صفحه خالی (میانه)",
        "Without the blank (median)": "بدون صفحه خالی (میانه)",
        "Your difference": "تفاوت شما",
        "Found with / without the blank": "پیداشده: با صفحه خالی / بدون آن",
        "With the blank: central object / marginal detail": "با صفحه خالی: شیء اصلی / جزئیات فرعی",
        "30 s (time limit)": "30 ثانیه (پایان مهلت)",
        " of 6": " از 6",
        "missing": "داده ندارد",
        "Blank = the brief grey field between the two versions.": "صفحه خالی یعنی صفحه خاکستری کوتاهی که بین دو نسخه ظاهر می‌شد.",
        // the personal figure
        "Your 12 searches": "جست‌وجوهای شما در 12 تصویر",
        "with the blank": "با صفحه خالی",
        "without the blank": "بدون صفحه خالی",
        "found": "پیدا شد",
        "wrong box (counts as 30 s)": "کادر نادرست (30 ثانیه به حساب می‌آید)",
        "not found (30 s)": "پیدا نشد (30 ثانیه)",
        "median": "میانه",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "با صفحه خالی، میانه زمان جست‌وجوی شما ",
        " s; without it, ": " ثانیه بود و بدون آن ",
        " s, that is ": " ثانیه، یعنی با صفحه خالی ",
        " s longer.": " ثانیه بیشتر.",
        " s shorter.": " ثانیه کمتر.",
        " s, the same.": " ثانیه، یعنی هر دو به یک اندازه.",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "با صفحه خالی، بیشتر تغییرها را در 30 ثانیه درست پیدا نکردید (میانه برابر با کل مهلت است). بدون آن، میانه زمان جست‌وجوی شما ",
        " s, that is at least ": " ثانیه بود، یعنی با صفحه خالی دست‌کم ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "برای مقایسه، تصویرهای معتبر کافی نیست: با صفحه خالی و بدون آن هر کدام دست‌کم 4 تصویر معتبر لازم است و بدون صفحه خالی دست‌کم 4 تغییر باید درست پیدا شده باشد.",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "این تصویرها پیش‌تر هم در یک اجرای دیگر روی همین دستگاه نمایش داده شده بودند. مقدارهای شما اینجا نشان داده می‌شود، ولی در نتیجه کلاس به حساب نمی‌آید.",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "اشیای اصلی",
        "Marginal details": "جزئیات فرعی",
        "with the blank: ": "با صفحه خالی: ",
        "without the blank: ": "بدون صفحه خالی: ",
        " s · ": " ثانیه · ",
        " % found (n = ": "درصد پیدا شد (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "صحنه‌ها با هم خیلی فرق دارند؛ مقایسه اشیای اصلی و جزئیات فرعی فقط بر پایه همین دوازده تصویر است.",
        "Play with the blank": "پخش با صفحه خالی",
        "Play without the blank": "پخش بدون صفحه خالی",
        "Stop": "توقف",
        "Show the change": "نمایش تغییر",
        "Back to all scenes": "بازگشت به همه صحنه‌ها",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "پخش با صفحه خالی حدود دو و نیم بار در ثانیه سوسو می‌زند. پیش از پخش این را اعلام کنید تا کسانی که حساس هستند نگاه نکنند.",
        // the scenes' names (the material table)
        "Kitchen": "آشپزخانه",
        "Harbour": "بندر",
        "Street": "خیابان",
        "Market": "بازار",
        "Living room": "اتاق نشیمن",
        "Farm": "مزرعه",
        "Workshop": "کارگاه",
        "Station": "ایستگاه قطار",
        "Beach": "ساحل",
        "Playground": "زمین بازی"
    })
} satisfies TaskRuntimeCopyEntry
