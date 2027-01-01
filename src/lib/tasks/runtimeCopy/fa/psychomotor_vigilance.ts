import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "تکلیف گوش‌به‌زنگی روانی-حرکتی",
        "Keep watching the center of the screen.": "در تمام مدت به وسط صفحه نگاه کنید.",
        "After an unpredictable delay, a bright target will appear. Press ": "بعد از مدتی که از پیش معلوم نیست، یک هدف روشن ظاهر می‌شود. هرچه سریع‌تر کلید ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "بعد از مدتی که از پیش معلوم نیست، یک هدف روشن ظاهر می‌شود. هرچه سریع‌تر یکی از دو دکمه کناری را لمس کنید.",
        " as quickly as you can.": " را فشار دهید.",
        "Response Key": "کلید پاسخ",
        "[J] Respond": "[J] پاسخ",
        "Tap either side button": "یکی از دو دکمه کناری را لمس کنید"
    }),
    runner: section({
        "Stay Ready": "آماده بمانید",
        "Respond": "پاسخ"
    }),
    summary: section({
        "Lapses": "لغزش‌های توجه",
        "RT Variability": "تغییرپذیری زمان واکنش",
        "Slow Trials": "پاسخ‌های دیر",
        "RT ≥ 500ms": "زمان واکنش 500 ms و بالاتر",
        "Short-Wait RT": "زمان واکنش (انتظار کوتاه)",
        "Wait < 2.5s": "انتظار کمتر از 2.5 ثانیه",
        "Long-Wait RT": "زمان واکنش (انتظار طولانی)",
        "Wait ≥ 2.5s": "انتظار 2.5 ثانیه و بیشتر",
        "Wait-Time Effect": "اثر مدت انتظار",
        "Short − long wait": "انتظار کوتاه − انتظار طولانی",
        "Vigilance Decrement": "افت گوش‌به‌زنگی",
        "RT change per minute": "تغییر زمان واکنش در هر دقیقه"
    })
} satisfies TaskRuntimeCopyEntry
