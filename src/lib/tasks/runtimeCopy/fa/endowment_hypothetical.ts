import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "یک شیء و قیمت آن"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "تصویر: یک دفترچه ایستاده به رنگ خاکستری تیره در قطع A5، با عطف تیره‌تر در سمت چپ و لبه خاکستری روشن برگ‌ها در سمت راست",
        "Amount in euros": "مبلغ به یورو",
        "Or choose an alternative answer:": "یا یکی از این پاسخ‌ها را انتخاب کنید:",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "عددی از 0 تا 1000 یورو وارد کنید یا از پاسخ‌های دیگر، پاسخ مناسب را انتخاب کنید.",
        "Please enter a number with at most two decimal places and without a thousands separator.": "عددی با حداکثر دو رقم اعشار و بدون جداکننده هزارگان وارد کنید.",
        "After you press “Continue”, the answer can no longer be changed.": "بعد از زدن «ادامه» دیگر نمی‌توانید پاسخ را تغییر دهید.",
        "Your role": "نقش شما",
        "Thank you. This run ends here; no price is recorded.": "متشکریم. تکلیف اینجا تمام می‌شود و قیمتی ثبت نمی‌شود.",
        "The object and your role": "شیء و نقش شما",
        "A question about your role": "پرسشی درباره نقش شما",
        "Your price": "قیمت از نظر شما",
        "One last question": "یک پرسش آخر",
        "Continue": "ادامه",
        "Thank you. Your answers are saved.": "متشکریم. پاسخ‌های شما ذخیره شد."
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "تصویر: یک دفترچه ایستاده به رنگ خاکستری تیره در قطع A5، با عطف تیره‌تر در سمت چپ و لبه خاکستری روشن برگ‌ها در سمت راست",
        "Endowment effect: hypothetical valuations": "اثر مالکیت: ارزش‌گذاری فرضی",
        "“My amount is above 1000 €”": "«مبلغ من بیشتر از 1000 یورو است»",
        "“I would not give it up for any amount of money”": "«در برابر هیچ مبلغی آن را نمی‌دهم»",
        "“I do not want to give an amount”": "«نمی‌خواهم مبلغی بگویم»",
        "“I would not buy it” (a highest buying price of 0 €)": "«آن را نمی‌خرم» (بیشترین قیمت خرید: 0 یورو)",
        "Your imagined role": "نقش خیالی شما",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "نقش فروشنده: کمترین قیمتی که در برابر آن دفترچه را می‌دهید (WTA، تمایل به پذیرش)",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "نقش خریدار: بیشترین قیمتی که برای دفترچه می‌پردازید (WTP، تمایل به پرداخت)",
        "Was it clear to you that the situation was only imagined?": "آیا برایتان روشن بود که موقعیت فقط خیالی است؟",
        "not asked": "پرسیده نشد",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "این تکلیف پیش‌تر هم روی این دستگاه انجام شده است. این اجرا جداگانه شمرده می‌شود و در نتیجه کلاس به حساب نمی‌آید.",
        "The object": "شیء",
        "You answered in the imagined selling role: ": "پاسخ شما در نقش خیالی فروشنده: ",
        "You answered in the imagined buying role: ": "پاسخ شما در نقش خیالی خریدار: ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": ". از این پاسخ نه اثر مالکیت در شما مشخص می‌شود و نه میزان زیان‌گریزی شما.",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "نقش خیالی شما نقش فروشنده بود. به پرسش مربوط به نقش دو بار پاسخی دادید که با این نقش مطابقت نداشت، بنابراین در این اجرا قیمتی ثبت نشده است. از آن نه اثر مالکیت در شما مشخص می‌شود و نه میزان زیان‌گریزی شما.",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "نقش خیالی شما نقش خریدار بود. به پرسش مربوط به نقش دو بار پاسخی دادید که با این نقش مطابقت نداشت، بنابراین در این اجرا قیمتی ثبت نشده است. از آن نه اثر مالکیت در شما مشخص می‌شود و نه میزان زیان‌گریزی شما."
    })
} satisfies TaskRuntimeCopyEntry
