import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "تکلیف تشخیص تغییر",
        "You will briefly see an array of colored squares.": "آرایشی از مربع‌های رنگی برای یک لحظه ظاهر می‌شود.",
        "Then, the screen will go blank for a short moment.": "بعد صفحه برای لحظه‌ای کوتاه خالی می‌شود.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "سپس دوباره آرایشی از مربع‌ها ظاهر می‌شود. بگویید که این آرایش با آرایش اول ",
        " as the first, or if one square has a ": " است یا رنگ یکی از مربع‌ها ",
        " color.": " است.",
        "← Same": "← یکسان",
        "Different →": "متفاوت →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "اگر رنگ همه مربع‌ها همان است، «یکسان»؛ اگر رنگ یکی عوض شده است، «متفاوت»."
    }),
    summary: section({
        "Visual WM Capacity": "ظرفیت حافظه کاری دیداری",
        "Cowan's K Capacity": "ظرفیت K به روش Cowan",
        "Set Size 2": "تعداد عنصرها: 2",
        "Set Size 4": "تعداد عنصرها: 4",
        "Set Size 6": "تعداد عنصرها: 6",
        "items": "عنصر",
        // established abbreviation, kept as-is in German
        "ACC": "دقت"
    })
} satisfies TaskRuntimeCopyEntry
