import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "انواع پاسخ دوندرز",
        "You will complete three short blocks:": "این تکلیف سه بلوک کوتاه دارد:",
        "Simple RT:": "زمان واکنش ساده:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " به‌محض ظاهر شدن دایره آبی، کلید J یا کلید فاصله (Space) را فشار دهید. کلیدهای دیگر کار نمی‌کنند.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " به‌محض ظاهر شدن دایره آبی، دکمه راست (برو) را لمس کنید. دکمه چپ کار نمی‌کند.",
        "Go / No-Go:": "برو / نرو:",
        " press J for the blue circle. Do not press anything for the orange circle.": " برای دایره آبی کلید J را فشار دهید. برای دایره نارنجی هیچ کلیدی را فشار ندهید.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " برای دایره آبی دکمه راست (برو) را لمس کنید. برای دایره نارنجی هیچ دکمه‌ای را لمس نکنید.",
        "Choice RT:": "زمان واکنش انتخابی:",
        " press F for a left arrow (<) and J for a right arrow (>).": " برای پیکان چپ (<) کلید F و برای پیکان راست (>) کلید J را فشار دهید.",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " برای پیکان چپ (<) دکمه چپ و برای پیکان راست (>) دکمه راست را لمس کنید.",
        "Each block starts with a short practice round that is not scored.": "هر بلوک با یک تمرین کوتاه شروع می‌شود که به حساب نمی‌آید."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "دایره آبی: برو. دایره نارنجی: پاسخ ندهید.",
        "< → left, > → right.": "پیکان چپ (<): چپ، پیکان راست (>): راست."
    }),
    summary: section(
        {
            "Choice: ": "انتخابی: ",
            "No-Go: ": "نرو: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "هزینه: "
        }
    )
} satisfies TaskRuntimeCopyEntry
