import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "تکلیف نشانه‌دهی پوزنر",
        "Keep your eyes on the center cross ": "در تمام مدت به علامت وسط صفحه نگاه کنید ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "دو کادر در صفحه ظاهر می‌شوند. پیش از هدف، درخشش کوتاهی می‌بینید (نشانه).",
        "Sometimes the left or right box will flash.": "گاهی کادر چپ یا کادر راست یک لحظه روشن می‌شود.",
        "Sometimes both boxes will flash at the same time.": "گاهی هر دو کادر هم‌زمان یک لحظه روشن می‌شوند.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "کمی بعد در یکی از کادرها مثلثی (هدف) ظاهر می‌شود که رو به بالا یا رو به پایین است. کلید مربوط به جهت آن را فشار دهید. مهم نیست که مثلث در کدام کادر است.",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "کمی بعد در یکی از کادرها مثلثی (هدف) ظاهر می‌شود که رو به بالا یا رو به پایین است. دکمه مربوط به جهت آن را لمس کنید. مهم نیست که مثلث در کدام کادر است.",
        "▲ Up": "▲ بالا",
        "▼ Down": "▼ پایین",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "در تمام مدت به وسط صفحه نگاه کنید، حتی وقتی پیکان دیده می‌شود.",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "دو کادر در صفحه ظاهر می‌شوند. پیش از هدف، علامت + در وسط صفحه به پیکانی تبدیل می‌شود که کادر چپ یا کادر راست را نشان می‌دهد.",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "در 3 کوشش از هر 4 کوشش، پیکان کادری را نشان می‌دهد که مثلث در آن ظاهر می‌شود.",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "پیکان فقط در نیمی از کوشش‌ها کادر مثلث را نشان می‌دهد. بنابراین از روی پیکان نمی‌توان کادر را پیش‌بینی کرد.",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "تقریباً در ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "درصد کوشش‌ها، پیکان کادری را نشان می‌دهد که مثلث در آن ظاهر می‌شود."
    }),
    summary: section({
        "Invalid - Valid": "نامعتبر − معتبر",
        "Valid RT": "زمان واکنش (نشانه معتبر)",
        "Invalid RT": "زمان واکنش (نشانه نامعتبر)",
        "Neutral RT": "زمان واکنش (نشانه خنثی)"
    })
} satisfies TaskRuntimeCopyEntry
