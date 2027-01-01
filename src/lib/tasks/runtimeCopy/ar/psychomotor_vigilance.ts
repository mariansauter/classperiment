import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "مهمة اليقظة النفسية الحركية",
        "Keep watching the center of the screen.": "ثبّت نظرك على وسط الشاشة طوال الوقت.",
        "After an unpredictable delay, a bright target will appear. Press ": "بعد فترة انتظار لا يمكن توقعها، يظهر هدف ساطع. اضغط على ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "بعد فترة انتظار لا يمكن توقعها، يظهر هدف ساطع. اضغط على أي من الزرين الجانبيين بأسرع ما يمكنك.",
        " as quickly as you can.": " بأسرع ما يمكنك.",
        "Response Key": "مفتاح الاستجابة",
        "[J] Respond": "[J] استجب",
        "Tap either side button": "اضغط على أي من الزرين الجانبيين"
    }),
    runner: section({
        "Stay Ready": "ابقَ على استعداد",
        "Respond": "استجب"
    }),
    summary: section({
        "Lapses": "هفوات الانتباه",
        "RT Variability": "تشتت زمن الرجع",
        "Slow Trials": "المحاولات البطيئة",
        "RT ≥ 500ms": "زمن الرجع 500 ms أو أكثر",
        "Short-Wait RT": "زمن الرجع (انتظار قصير)",
        "Wait < 2.5s": "انتظار أقل من 2.5 ث",
        "Long-Wait RT": "زمن الرجع (انتظار طويل)",
        "Wait ≥ 2.5s": "انتظار 2.5 ث أو أكثر",
        "Wait-Time Effect": "أثر مدة الانتظار",
        "Short − long wait": "انتظار قصير − انتظار طويل",
        "Vigilance Decrement": "تراجع اليقظة",
        "RT change per minute": "تغيّر زمن الرجع في الدقيقة"
    })
} satisfies TaskRuntimeCopyEntry
