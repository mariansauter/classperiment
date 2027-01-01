import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "تکلیف واکنش به نقطه",
        "Keep your eyes on the cross in the center of the screen.": "در تمام مدت به علامت + در وسط صفحه نگاه کنید.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "بعد از انتظاری کوتاه که مدت آن هر بار فرق می‌کند، یک نقطه در چپ یا در راست برای یک لحظه روشن می‌شود، یا دو نقطه هم‌زمان، در هر طرف یکی.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "به‌محض اینکه نقطه‌ای دیدید، هرچه سریع‌تر یک دکمه کناری را لمس کنید. جا و تعداد نقطه‌ها مهم نیست.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "به‌محض اینکه نقطه‌ای دیدید، هرچه سریع‌تر کلید را فشار دهید. جا و تعداد نقطه‌ها مهم نیست.",
        "Use your dominant hand: always the same thumb on the same side button.": "از دست غالبتان استفاده کنید: همیشه همان شست روی همان دکمه کناری.",
        "Use your dominant hand, always with the same finger.": "از دست غالبتان استفاده کنید، همیشه با همان انگشت.",
        "Sometimes no dot appears. Then do not respond.": "گاهی هیچ نقطه‌ای ظاهر نمی‌شود. در این صورت پاسخ ندهید.",
        "Response Key": "کلید پاسخ",
        "[J] or space bar": "[J] یا کلید فاصله (Space)",
        "Tap one side button": "یک دکمه کناری را لمس کنید"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "فقط وقتی دکمه را بزنید که یک یا دو نقطه ظاهر شود.",
        "Respond as soon as a dot appears": "به‌محض ظاهر شدن نقطه پاسخ دهید"
    }),
    summary: section({
        "Redundancy Gain": "سود دو هدف",
        "One dot minus two dots": "یک نقطه منهای دو نقطه",
        "One Dot": "یک نقطه",
        "Two Dots": "دو نقطه",
        "Both sides at once": "هر دو طرف هم‌زمان",
        "Left:": "چپ:",
        "Right:": "راست:",
        "mean": "میانگین",
        "Too many responses without a dot or too many missed dots for a reliable result": "تعداد پاسخ‌ها در نبود نقطه یا تعداد نقطه‌های جاافتاده بیش از آن است که نتیجه قابل اعتماد باشد"
    }, {
        "Missed: ": "جاافتاده: ",
        "False alarms: ": "هشدار کاذب: ",
        "Too early: ": "خیلی زود: "
    })
} satisfies TaskRuntimeCopyEntry
