import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "مهمة الاستجابة للنقطة",
        "Keep your eyes on the cross in the center of the screen.": "ثبّت نظرك على العلامة في وسط الشاشة.",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "بعد فترة انتظار قصيرة تختلف مدتها، تومض نقطة على اليسار أو على اليمين، أو تومض نقطتان في الوقت نفسه، واحدة على كل جانب.",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "اضغط على زر جانبي بأسرع ما يمكنك بمجرد ظهور نقطة، أينما ظهرت ومهما كان عدد النقاط.",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "اضغط على المفتاح بأسرع ما يمكنك بمجرد ظهور نقطة، أينما ظهرت ومهما كان عدد النقاط.",
        "Use your dominant hand: always the same thumb on the same side button.": "استخدم يدك المسيطرة، واضغط دائمًا بالإبهام نفسه على الزر الجانبي نفسه.",
        "Use your dominant hand, always with the same finger.": "استخدم يدك المسيطرة، واضغط دائمًا بالإصبع نفسها.",
        "Sometimes no dot appears. Then do not respond.": "أحيانًا لا تظهر أي نقطة. عندئذ لا تضغط.",
        "Response Key": "مفتاح الاستجابة",
        "[J] or space bar": "[J] أو مفتاح المسافة",
        "Tap one side button": "اضغط على زر جانبي واحد"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "اضغط فقط عند ظهور نقطة أو نقطتين.",
        "Respond as soon as a dot appears": "استجب بمجرد ظهور نقطة"
    }),
    summary: section({
        "Redundancy Gain": "مكسب الهدف المزدوج",
        "One dot minus two dots": "نقطة واحدة − نقطتان",
        "One Dot": "نقطة واحدة",
        "Two Dots": "نقطتان",
        "Both sides at once": "على الجانبين في الوقت نفسه",
        "Left:": "يسار:",
        "Right:": "يمين:",
        "mean": "المتوسط",
        "Too many responses without a dot or too many missed dots for a reliable result": "لا يمكن حساب نتيجة موثوقة: ضغطات كثيرة دون نقطة أو نقاط فائتة كثيرة"
    }, {
        "Missed: ": "نسبة النقاط الفائتة: ",
        "False alarms: ": "نسبة الإنذار الكاذب: ",
        "Too early: ": "إجابات مبكرة: "
    })
} satisfies TaskRuntimeCopyEntry
