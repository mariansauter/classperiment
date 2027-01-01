import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "به یاد آوردن و قضاوت",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "ابتدا چند موقعیت روزمره را به یاد بیاورید و بعد به دو پرسش کوتاه پاسخ دهید. برای هر موقعیت فقط یکی دو کلمه بنویسید و نام یا اطلاعات محرمانه ننویسید. یادداشت‌های شما به کلاس نشان داده نمی‌شود.",
        "Afterwards, answer according to your impression at this moment. ": "بعد بر اساس برداشت خود در همان لحظه پاسخ دهید. ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "The explanation and your result appear right after the task.": "توضیح و نتیجه شما بلافاصله بعد از تکلیف ظاهر می‌شود."
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "پیشرفت",
        "Remember": "به یاد آوردن",
        "Judge": "قضاوت",
        "Finish": "پایان",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "شروع مرحله به یاد آوردن",
        "Continue to judging": "رفتن به قضاوت",
        "I can't think of anything else right now – continue": "فعلاً چیز دیگری یادم نمی‌آید، ادامه",
        "Save answer": "ذخیره پاسخ",
        "Skip question": "صرف‌نظر کردن از این پرسش",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "ثانیه‌های باقی‌مانده",
        "seconds left": "ثانیه باقی مانده است",
        "Time is up.": "وقت تمام شد.",
        // the fields' accessible names and the disabled button's hint
        "Situation": "موقعیت",
        "Available once every field holds at least three characters, or when the time is up.": "وقتی در هر کادر دست‌کم سه نویسه باشد یا وقت تمام شود، فعال می‌شود.",
        "Choose a value first, then save it.": "ابتدا یک عدد انتخاب کنید و بعد آن را ذخیره کنید.",
        "Your answers are saved.": "پاسخ‌های شما ذخیره شد.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "یادداشت‌ها فقط برای خودتان است. برای تحلیل فقط تعداد یادداشت‌ها، زمانی که صرف کردید و پاسخ‌های شما روی دو مقیاس نگه داشته می‌شود."
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "میان‌بر دسترس‌پذیری: آسانی بازیابی",
        "Situations requested": "موقعیت‌های خواسته‌شده",
        "Keywords entered": "یادداشت‌های نوشته‌شده",
        "fields with at least 3 characters": "کادرهایی با دست‌کم 3 نویسه",
        "Your self-rating": "خودسنجی شما",
        "Ease of recall": "آسانی به یاد آوردن",
        "Skipped": "بی‌پاسخ",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "این قضاوت شما در همین اجرا است. این تکلیف آزمون شخصیت نیست.",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "مرحله به یاد آوردن در همین جلسه پیش‌تر هم روی این دستگاه شروع شده است. چنین اجرایی جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید."
    })
} satisfies TaskRuntimeCopyEntry
