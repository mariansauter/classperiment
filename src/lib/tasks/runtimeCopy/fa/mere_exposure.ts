import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "نگاه کردن به شکل‌ها",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "ابتدا یک توالی کوتاه از شکل‌های انتزاعی ظاهر می‌شود. با دقت به شکل‌ها نگاه کنید؛ لازم نیست جایی کلیک کنید یا چیزی به خاطر بسپارید. بعد بعضی از شکل‌ها را بر اساس برداشت شخصی خود درجه‌بندی کنید. درجه‌بندی درست یا نادرست وجود ندارد. توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "About one minute of looking, then 12 ratings": "حدود یک دقیقه تماشا، بعد 12 درجه‌بندی"
    }),
    runner: section({
        "Abstract shape": "شکل انتزاعی",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "مرحله تماشا حدود یک دقیقه طول می‌کشد. در این مدت این صفحه را در پیش‌زمینه نگه دارید؛ لازم نیست جایی کلیک کنید.",
        "Start looking at the shapes": "شروع تماشای شکل‌ها",
        "Viewing phase": "مرحله تماشا",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "مرحله تماشا قطع شد، چون یکی از شکل‌ها به مدت تعیین‌شده نمایش داده نشد.",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "مرحله تماشا قطع شد، چون صفحه در پس‌زمینه بود یا پنجره دیگری جلو آمده بود.",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "مرحله تماشا قطع شد، چون اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "می‌توانید تکلیف را تا آخر انجام دهید، ولی این اجرا در نتیجه کلاس به حساب نمی‌آید. مرحله تماشا با شکل‌های بعدی ادامه پیدا می‌کند. هر وقت آماده بودید، ادامه دهید.",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "می‌توانید تکلیف را تا آخر انجام دهید، ولی این اجرا در نتیجه کلاس به حساب نمی‌آید. مرحله تماشا تمام شد و حالا نوبت درجه‌بندی است. هر وقت آماده بودید، ادامه دهید.",
        "Continue": "ادامه",
        "The viewing phase is over.": "مرحله تماشا تمام شد.",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "حالا شکل‌ها را بر اساس برداشت شخصی خود درجه‌بندی کنید: 1 یعنی از این شکل اصلاً خوشتان نمی‌آید، 4 یعنی متوسط و 7 یعنی خیلی خوشتان می‌آید. درجه‌بندی درست یا نادرست وجود ندارد.",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "یک مثال که جزو تکلیف نیست: اگر از این مثلث خیلی خوشتان بیاید، 7 را انتخاب می‌کنید؛ اگر اصلاً خوشتان نیاید، 1 را؛ و اگر چیزی بین این دو باشد، عددی در وسط مقیاس را.",
        "You can change a value until you save it. Saved ratings cannot be changed.": "هر عدد را تا پیش از ذخیره کردن می‌توانید تغییر دهید. درجه‌بندی ذخیره‌شده دیگر تغییر نمی‌کند.",
        "Start rating": "شروع درجه‌بندی",
        "Rating ": "درجه‌بندی ",
        " of 12": " از 12",
        "How much do you like this shape?": "از این شکل چقدر خوشتان می‌آید؟",
        "I do not like it at all": "اصلاً خوشم نمی‌آید",
        "medium": "متوسط",
        "I like it very much": "خیلی خوشم می‌آید",
        "Save rating": "ذخیره درجه‌بندی",
        "Skip this shape": "صرف‌نظر کردن از این شکل",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        "Mere exposure: repetition and liking": "مواجهه صرف: تکرار و پسندیدن",
        "Your ratings": "درجه‌بندی‌های شما",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "این تکلیف در همین جلسه پیش‌تر هم روی این دستگاه شروع شده است. چنین اجرایی جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "در این اجرا بعضی درجه‌بندی‌ها وجود ندارد یا مرحله تماشا قطع شده است. درجه‌بندی‌های شما همچنان نمایش داده می‌شود، ولی مقایسه قابل اعتمادی بین تعداد تکرارها از آن محاسبه نمی‌شود.",
        "Difference: 8 − 0 previous presentations": "تفاوت: 8 نمایش قبلی منهای 0 نمایش",
        "scale points": "واحد مقیاس",
        "mean liking, scale 1 to 7": "میانگین پسندیدن، مقیاس 1 تا 7",
        "Shown 0 times before": "قبلاً 0 بار نمایش داده شده",
        "Shown 2 times before": "قبلاً 2 بار نمایش داده شده",
        "Shown 8 times before": "قبلاً 8 بار نمایش داده شده",
        "mean of 4 ratings": "میانگین 4 درجه‌بندی",
        "Ratings given: ": "درجه‌بندی‌های انجام‌شده: ",
        " of 12": " از 12",
        " · skipped: ": " · بی‌پاسخ: ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "تفاوت مثبت یعنی از شکل‌هایی که قبلاً هشت بار دیده بودید بیشتر از شکل‌هایی خوشتان آمد که هنگام درجه‌بندی تازه بودند. چون برای هر تعداد تکرار فقط چهار شکل هست، نتیجه یک اجرا خیلی نوسان دارد؛ مقایسه با کلاس اطلاعات بیشتری می‌دهد. از این تکلیف کوتاه نمی‌توان نتیجه گرفت که یک نفر چقدر راحت تحت تأثیر قرار می‌گیرد.",
        "Show the twelve shapes with your ratings": "نمایش دوازده شکل با درجه‌بندی‌های شما",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "تعداد نمایش‌ها همان تعداد برنامه‌ریزی‌شده است؛ مرحله تماشای شما قطع شد.",
        "Not shown before (new when rated)": "قبلاً نمایش داده نشده (هنگام درجه‌بندی تازه بود)",
        "your rating: ": "درجه‌بندی شما: ",
        "skipped": "بی‌پاسخ",
        "not reached": "نوبت به آن نرسید",
        "Group ": "گروه ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "تعداد نمایش هر گروه پیش از درجه‌بندی، به تفکیک چرخش مواد آزمایش (برای هر نفر یک چرخش)",
        "Rotation": "چرخش"
    })
} satisfies TaskRuntimeCopyEntry
