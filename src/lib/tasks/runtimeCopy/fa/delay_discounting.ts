import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "تنزیل تأخیری",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "فرض کنید می‌توانید بین 500 یورو همین حالا و 1,000 یورو بعد از مدتی انتظار یکی را انتخاب کنید. در این آزمایش ذهنی هر دو پرداخت حتمی است و کارمزدی در کار نیست. این مبلغ‌ها واقعاً پرداخت نمی‌شود.",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "پنج بار پشت سر هم گزینه‌ای را که ترجیح می‌دهید انتخاب کنید. مدت انتظار با پاسخ‌های شما تغییر می‌کند. هیچ پاسخی درست یا نادرست نیست.",
        "How to respond": "چگونه پاسخ دهید",
        "Choose a card, then confirm": "یک کارت را انتخاب کنید، سپس تأیید کنید",
        "Total decisions: 5": "تعداد کل تصمیم‌ها: 5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "پیش از شروع: آیا این مبلغ‌ها واقعاً پرداخت می‌شود؟",
        "Yes": "بله",
        "No": "خیر",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "خیر. این مبلغ‌ها فرضی است و چیزی پرداخت نمی‌شود. طوری تصمیم بگیرید که انگار پرداخت‌ها واقعی است.",
        "What would you prefer?": "کدام را ترجیح می‌دهید؟",
        "€500 now": "500 یورو همین حالا",
        "€1,000 in": "1,000 یورو بعد از",
        "Confirm choice": "تأیید انتخاب",
        "Your five decisions are complete.": "پنج تصمیم شما تمام شد.",
        "€500 now or €1,000 later?": "500 یورو همین حالا یا 1,000 یورو بعداً؟",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "ساعت", "hours": "ساعت",
        "day": "روز", "days": "روز",
        "week": "هفته", "weeks": "هفته",
        "month": "ماه", "months": "ماه",
        "year": "سال", "years": "سال"
    }, {
        "Decision ": "تصمیم ",
        " of 5": " از 5"
    }),
    summary: section({
        "Equivalence delay": "تأخیر هم‌ارزی",
        "€1,000 later is worth about as much as €500 now": "ارزش 1,000 یورو با این تأخیر تقریباً برابر با 500 یورو همین حالا است",
        "Lower limit of the scale": "حد پایین مقیاس",
        "Upper limit of the scale": "حد بالای مقیاس",
        "Later chosen": "انتخاب مبلغ با تأخیر",
        "of 5": "از 5",
        "decisions for €1,000 later": "تصمیم به نفع 1,000 یورو با تأخیر",
        "Discount Rate": "نرخ تنزیل",
        "/day": "/روز",
        "k per day, hyperbolic model V = A / (1 + kD)": "مقدار k در روز، مدل هذلولی V = A / (1 + kD)",
        "hour": "ساعت", "hours": "ساعت",
        "day": "روز", "days": "روز",
        "week": "هفته", "weeks": "هفته",
        "month": "ماه", "months": "ماه",
        "year": "سال", "years": "سال"
    })
} satisfies TaskRuntimeCopyEntry
