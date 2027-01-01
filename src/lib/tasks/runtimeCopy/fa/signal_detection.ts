import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "تکلیف تشخیص سیگنال",
        "You will see a square patch of visual static or noise, like an untuned television.": "مربعی پر از نویز ظاهر می‌شود، مثل برفک تلویزیون.",
        "On some trials, a very faint ": "در بعضی کوشش‌ها یک ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " خیلی کم‌رنگ در وسط نویز پنهان است. در کوشش‌های دیگر فقط نویز هست.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "مشخص کنید که سیگنال هدف هست یا نیست.",
        "Example: the target at high visibility.": "نمونه: هدف، وقتی خیلی واضح است.",
        "← Noise Only": "← فقط نویز",
        "Signal Present →": "سیگنال هست →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "اگر دایره کم‌رنگی در وسط هست، «سیگنال»؛ اگر فقط نویز هست، «نویز»."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "شاخص حساسیت (d-prime)",
            "Criterion (c)": "ملاک تصمیم (c)"
        },
        {
            "Hit Rate: ": "نرخ اصابت: ",
            "FA Rate: ": "نرخ هشدار کاذب: "
        }
    )
} satisfies TaskRuntimeCopyEntry
