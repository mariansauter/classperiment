import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "أنواع الاستجابة عند دوندرز",
        "You will complete three short blocks:": "تتكون المهمة من ثلاث كتل قصيرة:",
        "Simple RT:": "زمن الرجع البسيط:",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " اضغط على المفتاح J (أو مفتاح المسافة) بمجرد ظهور الدائرة الزرقاء. المفاتيح الأخرى لا تعمل.",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " اضغط على الزر الأيمن (Go) بمجرد ظهور الدائرة الزرقاء. الزر الأيسر لا يعمل.",
        "Go / No-Go:": "Go / No-Go:",
        " press J for the blue circle. Do not press anything for the orange circle.": " عند ظهور الدائرة الزرقاء اضغط على المفتاح J. عند ظهور الدائرة البرتقالية لا تضغط على أي مفتاح.",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " عند ظهور الدائرة الزرقاء اضغط على الزر الأيمن (Go). عند ظهور الدائرة البرتقالية لا تضغط على أي زر.",
        "Choice RT:": "زمن الرجع الاختياري:",
        " press F for a left arrow (<) and J for a right arrow (>).": " عند ظهور سهم إلى اليسار (<) اضغط على المفتاح F، وعند ظهور سهم إلى اليمين (>) اضغط على المفتاح J.",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " عند ظهور سهم إلى اليسار (<) اضغط على الزر الأيسر، وعند ظهور سهم إلى اليمين (>) اضغط على الزر الأيمن.",
        "Each block starts with a short practice round that is not scored.": "تبدأ كل كتلة بتدريب قصير لا يُحتسب في النتيجة."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "الدائرة الزرقاء: Go. الدائرة البرتقالية: لا تضغط.",
        "< → left, > → right.": "سهم إلى اليسار: يسار. سهم إلى اليمين: يمين."
    }),
    summary: section(
        {
            "Choice: ": "الاختيار: ",
            "No-Go: ": "No-Go: "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "التكلفة: "
        }
    )
} satisfies TaskRuntimeCopyEntry
