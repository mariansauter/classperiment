import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "مهمة إشارة التوقف",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "في معظم المحاولات، حدد اتجاه السهم بأسرع ما يمكنك.",
        "On some trials a ": "في بعض المحاولات تظهر إشارة ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " بعد السهم بقليل. عندئذ حاول ألا تضغط على أي مفتاح أو زر.",
        " stop trials expected)": " منها تقريبًا محاولات توقف)"
    }),
    summary: section(
        {
            "Approx. SSRT": "زمن SSRT التقريبي",
            "Stop Success": "نجاح التوقف"
        },
        {
            "Mean SSD: ": "متوسط SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
