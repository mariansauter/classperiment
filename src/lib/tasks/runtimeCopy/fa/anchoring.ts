import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "چهار پرسش تخمینی",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "به چهار پرسش اطلاعات عمومی پاسخ می‌دهید. در هر پرسش اول عدد داده‌شده را با مقداری که حدس می‌زنید مقایسه می‌کنید. بعد تخمین خودتان را وارد می‌کنید. آن را به عدد صحیح گرد کنید.",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "بدون جست‌وجو، بدون ماشین‌حساب و بدون صحبت با دیگران تخمین بزنید. محدودیت زمانی وجود ندارد. می‌توانید از هر پرسشی صرف‌نظر کنید. عددهای داده‌شده و هدف این تکلیف بعداً در کلاس توضیح داده می‌شود.",
        "How to respond": "چگونه پاسخ دهید",
        "Compare, then type your estimate": "اول مقایسه کنید، بعد تخمین خود را وارد کنید",
        "Total questions: 4": "تعداد کل پرسش‌ها: 4"
    }),
    runner: section({
        "Question 1 of 4": "پرسش 1 از 4",
        "Smaller or larger than a given number?": "کوچک‌تر یا بزرگ‌تر از عدد داده‌شده؟",
        "Then your own estimate as a whole number": "بعد تخمین خودتان به صورت عدد صحیح",
        "Continue to the estimate": "رفتن به تخمین",
        "Skip the comparison": "صرف‌نظر کردن از مقایسه",
        "Confirm estimate": "تأیید تخمین",
        "Skip this estimate": "صرف‌نظر کردن از این تخمین",
        "Your answers are saved.": "پاسخ‌های شما ذخیره شد.",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "فقط عدد صحیح. می‌توانید از این تخمین صرف‌نظر کنید.",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "عددی صحیح از 1 تا 999999999 بدون جداکننده هزارگان وارد کنید، یا از این تخمین صرف‌نظر کنید."
    }, {
        "Question ": "پرسش ",
        " of 4 · Comparison": " از 4 · مقایسه",
        " of 4 · Estimate": " از 4 · تخمین"
    }),
    summary: section({
        "Anchoring": "لنگراندازی",
        "Your four estimates": "چهار تخمین شما",
        "Your estimate": "تخمین شما",
        "skipped / not answered": "بی‌پاسخ",
        "Number you compared with": "عدد مقایسه",
        "Reference value": "مقدار مرجع",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "مقدارهای مرجع فقط برای آگاهی شما است. دقت تخمین و اثر لنگراندازی دو پرسش جداگانه است."
    })
} satisfies TaskRuntimeCopyEntry
