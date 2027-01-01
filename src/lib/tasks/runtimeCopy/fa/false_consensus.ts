import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "انتخاب و تخمین",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "به چهار پرسش کوتاه درباره ترجیح‌های خود پاسخ می‌دهید. هر بار گزینه‌ای را انتخاب کنید که در این لحظه بیشتر می‌پسندید. بعد تخمین بزنید که از میان کسانی که امروز در کلاس شما این تکلیف را انجام می‌دهند، چند درصد گزینه A را انتخاب می‌کنند. خودتان را هم حساب کنید.",
        "Please do not discuss your answers with others yet. You can skip a question. ": "فعلاً درباره پاسخ‌هایتان با دیگران صحبت نکنید. می‌توانید از یک پرسش صرف‌نظر کنید. ",
        "The explanation and the results are shown after the shared reveal.": "توضیح و نتایج وقتی در کلاس نمایش داده شد، اینجا هم ظاهر می‌شود.",
        "The explanation appears right after the last question.": "توضیح بلافاصله بعد از آخرین پرسش ظاهر می‌شود.",
        "How to respond": "چگونه پاسخ دهید",
        "Choose A or B, then type a percentage": "گزینه A یا B را انتخاب کنید و بعد یک عدد به درصد وارد کنید",
        "Total questions: 4": "تعداد کل پرسش‌ها: 4"
    }),
    runner: section({
        "Question 1 of 4": "پرسش 1 از 4",
        "A short question about your preferences": "پرسشی کوتاه درباره ترجیح‌های شما",
        "Option A": "گزینه A",
        "Option B": "گزینه B",
        "Then your estimate in percent": "بعد تخمین شما به درصد",
        "Your answers so far are saved. The task continues with the next open question.": "پاسخ‌های شما تا اینجا ذخیره شد. تکلیف از اولین پرسش بی‌پاسخ ادامه پیدا می‌کند.",
        "Continue to the estimate": "رفتن به تخمین",
        "Skip question": "صرف‌نظر کردن از این پرسش",
        "Your choice": "انتخاب شما",
        "0 % = nobody; 100 % = everybody": "0% یعنی هیچ‌کس؛ 100% یعنی همه",
        "Please enter a whole number from 0 to 100.": "یک عدد صحیح از 0 تا 100 وارد کنید.",
        "Save estimate": "ذخیره تخمین",
        "Your answers are saved.": "پاسخ‌های شما ذخیره شد."
    }, {
        "Question ": "پرسش ",
        " of 4": " از 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "اجماع کاذب: شباهت فرضی",
        "Your four answers": "چهار پاسخ شما",
        "Your choice": "انتخاب شما",
        "skipped": "بی‌پاسخ",
        "not answered": "ثبت نشده",
        "Your estimate for option A": "تخمین شما برای گزینه A",
        "No complete pair: this question is not in the comparison.": "جفت کامل نیست: این پرسش در مقایسه به حساب نمی‌آید.",
        "More people are needed to compare the choice groups.": "برای مقایسه گروه‌های انتخاب، افراد بیشتری لازم است.",
        "Explanation": "توضیح"
    })
} satisfies TaskRuntimeCopyEntry
