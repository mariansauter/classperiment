import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "خط زدن دایره‌ها",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "همه دایره‌هایی را که بالایشان باز است پیدا کنید و لمس یا کلیک کنید. دایره‌هایی که انتخاب کرده‌اید خط‌خورده می‌مانند. سعی کنید هیچ هدفی جا نماند. وقتی کارتان تمام شد، «تمام» را بزنید. هر برگه حداکثر بعد از یک دقیقه تمام می‌شود.",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "با هر لمس یا کلیک یک دایره علامت می‌خورد؛ اگر دوباره آن را لمس کنید، علامت پاک نمی‌شود. در دو برگه جست‌وجو بازخوردی داده نمی‌شود. در جلسه کلاسی، توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 برگه تمرین (تا 30 ثانیه)، بعد 2 برگه جست‌وجو (هر کدام تا 60 ثانیه)",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "همه دایره‌های بسته (دایره‌های بدون شکاف) را پیدا کنید و لمس یا کلیک کنید. دایره‌هایی که انتخاب کرده‌اید خط‌خورده می‌مانند. سعی کنید هیچ هدفی جا نماند. وقتی کارتان تمام شد، «تمام» را بزنید. هر برگه حداکثر بعد از یک دقیقه تمام می‌شود.",
        "The search fields are wide. If you use a phone, turn it to landscape.": "برگه‌های جست‌وجو پهن هستند. اگر با گوشی کار می‌کنید، آن را افقی بگیرید."
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "هدف: باز از بالا",
        "Target: closed": "هدف: بسته",
        "Not a target": "هدف نیست",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "برای این تکلیف به ماوس، تاچ‌پد، قلم یا صفحه لمسی نیاز دارید.",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "اول یک برگه تمرین با 12 دایره (تا 30 ثانیه)، بعد دو برگه جست‌وجو، هر کدام با 60 دایره (هر برگه تا 60 ثانیه). هر دایره‌ای که لمس یا کلیک کنید خط می‌خورد و همین‌طور می‌ماند.",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "کل برگه جست‌وجو باید دیده شود. پنجره را بزرگ‌تر کنید یا دستگاه را بچرخانید.",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "هدف‌ها دایره‌های بسته هستند، یعنی دایره‌های بدون شکاف.",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "برگه پهن به عرض بیشتری نیاز دارد. پنجره را پهن‌تر کنید یا دستگاه را افقی بگیرید.",
        "Start practice": "شروع تمرین",
        "Skip task": "صرف‌نظر کردن از تکلیف",
        // the field
        "Practice": "تمرین",
        "Field ": "برگه ",
        " of 2": " از 2",
        "Done": "تمام",
        "Search field": "برگه جست‌وجو",
        "The time for this field is up.": "وقت این برگه تمام شد.",
        // the practice resolution
        "Resolution of the practice field": "پاسخ برگه تمرین",
        " of 4 targets found": " از 4 هدف پیدا شد",
        "target found": "هدف پیداشده",
        "target left out": "هدف جاافتاده",
        "circle marked without a target": "دایره علامت‌خورده که هدف نبود",
        "Continue": "ادامه",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "حالا دو برگه جست‌وجو بدون بازخورد می‌آید. وقتی کارتان تمام شد، «تمام» را بزنید؛ هر برگه بعد از 60 ثانیه خودبه‌خود تمام می‌شود.",
        "Start": "شروع",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "استراحت کوتاه: حدود 5 ثانیه توصیه می‌شود. هر وقت آماده بودید، ادامه دهید.",
        "Recommended pause: ": "استراحت پیشنهادی: ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "برگه تمرین به دلیل فنی قطع شد (صفحه در پس‌زمینه بود، یا اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد). تکلیف بدون نمایش پاسخ ادامه پیدا می‌کند.",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "این برگه به دلیل فنی قطع شد (صفحه در پس‌زمینه بود، یا اندازه پنجره، بزرگ‌نمایی یا جهت دستگاه تغییر کرد). برگه دیگری جای آن نمی‌آید.",
        "Done. Thank you.": "تمام شد. متشکریم."
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": ": ",
        "Cancellation task: visualizing search paths": "تکلیف خط زدن: نمایش مسیرهای جست‌وجو",
        "You skipped the task. Your participation is counted.": "از این تکلیف صرف‌نظر کردید. شرکت شما شمرده می‌شود.",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه شروع شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "Your hit share over both fields:": "هدف‌هایی که در دو برگه پیدا کردید:",
        "% of the targets (both fields with equal weight).": "درصد هدف‌ها (وزن دو برگه برابر است).",
        "Only one field ended regularly. Its hit share:": "فقط یک برگه به‌طور عادی پایان یافت. هدف‌هایی که در آن پیدا کردید:",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "درصد از 20 هدف آن برگه. برای خلاصه دو برگه، هر دو باید به‌طور عادی پایان یافته باشد.",
        "No field ended regularly, so there is no result for this run.": "هیچ برگه‌ای به‌طور عادی پایان نیافت، بنابراین این اجرا نتیجه‌ای ندارد.",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "در هیچ‌کدام از دو برگه هدفی را جا نینداختید. در این تکلیف چنین نتیجه‌ای زیاد دیده می‌شود (اثر سقف)، ولی ترتیب انتخاب‌های شما همچنان گویا است.",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "دایره‌هایی که علامت زدید ولی هدف نبود:",
        "open on the left,": "باز از چپ،",
        "open on the right.": "باز از راست.",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "مسیر انتخاب ترتیب انتخاب‌های شما را نشان می‌دهد، نه حرکت چشم‌هایتان را. این برگه‌ها برای همین تکلیف ساخته شده و آزمون بالینی نیست.",
        "Show larger": "نمایش بزرگ‌تر",
        "Show smaller": "نمایش کوچک‌تر",
        // the legend of the path
        "first selection of a target": "اولین انتخاب یک هدف",
        "circle marked without a target": "دایره علامت‌خورده که هدف نبود",
        "revisit": "انتخاب دوباره",
        "target left out": "هدف جاافتاده",
        // one field
        "Field ": "برگه ",
        "This field was not reached.": "تکلیف به این برگه نرسید.",
        "This field was interrupted for technical reasons and is not evaluated.": "این برگه به دلیل فنی قطع شد و تحلیل نمی‌شود.",
        "Targets found": "هدف‌های پیداشده",
        "of 20": "از 20",
        "Targets left out": "هدف‌های جاافتاده",
        "left ": "چپ ",
        " · right ": " · راست ",
        "Side measure": "تفاوت چپ و راست",
        "left out on the left − on the right": "جاافتاده در چپ − جاافتاده در راست",
        "Marked without a target": "علامت‌های نادرست",
        "of 40": "از 40",
        "Revisits": "انتخاب‌های دوباره",
        "immediately ": "بلافاصله ",
        " · later ": " · بعدتر ",
        "Presses beside the circles": "انتخاب بیرون از دایره‌ها",
        "Time": "زمان",
        "ended with “Done”": "با «تمام» پایان یافت",
        "ended after 60 s (no time to completion)": "بعد از 60 ثانیه پایان یافت (زمان لازم برای جست‌وجوی کامل معلوم نیست)",
        "First search side": "طرف شروع جست‌وجو",
        "left": "چپ",
        "right": "راست",
        "not determinable": "قابل تعیین نیست",
        // the playback of the path
        "Step back": "گام قبلی",
        "Step forward": "گام بعدی",
        "Play": "پخش",
        "Pause": "مکث",
        "Show all": "نمایش همه",
        "Step ": "گام ",
        " of ": " از ",
        "Further presses not in the record:": "انتخاب‌های دیگری که ثبت نشده است:",
        "All steps as a list": "همه گام‌ها به صورت فهرست",
        "Row ": "سطر ",
        ", column ": "، ستون ",
        "target, first selection": "هدف، اولین انتخاب",
        "no target, marked": "هدف نبود، علامت خورد",
        "revisit (immediately)": "انتخاب دوباره (بلافاصله)",
        "revisit (later)": "انتخاب دوباره (بعدتر)",
        "beside the circles": "بیرون از دایره‌ها",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "هنوز برگه جست‌وجوی کاملی وجود ندارد.",
        "Cell map": "نقشه خانه‌ها",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "ستون ",
        "no target": "بدون هدف",
        "For this summary, two regularly ended fields per person are needed.": "برای این خلاصه، هر نفر باید دو برگه داشته باشد که به‌طور عادی پایان یافته است.",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "درصد هدف‌های پیداشده در هر خانه جدول، در دو برگه کسانی که هر دو برگه آنها به‌طور عادی پایان یافته است؛ n = تعداد هدف‌هایی که در آن خانه بود. در خانه‌های خالی هدفی نبود.",
        "Search paths (anonymous)": "مسیرهای جست‌وجو (بی‌نام)",
        "Single search paths are offered from 3 persons with a regularly ended field.": "مسیرهای تک‌تک افراد وقتی نمایش داده می‌شود که دست‌کم 3 نفر برگه‌ای داشته باشند که به‌طور عادی پایان یافته است.",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "مسیر جست‌وجو",
        "Choose": "انتخاب کنید",
        "Choose a search path to show it. Nothing is shown before.": "برای نمایش، یک مسیر جست‌وجو را انتخاب کنید. پیش از آن چیزی نشان داده نمی‌شود.",
        "This field did not end regularly.": "این برگه به‌طور عادی پایان نیافت.",
        "The selection path shows the order of the selections, not eye movements.": "مسیر انتخاب ترتیب انتخاب‌ها را نشان می‌دهد، نه حرکت چشم‌ها را.",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "خارج از فهرست (طول فهرست محدود است): "
    })
} satisfies TaskRuntimeCopyEntry
