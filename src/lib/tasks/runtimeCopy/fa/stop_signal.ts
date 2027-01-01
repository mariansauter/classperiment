import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "تکلیف علامت ایست",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "در بیشتر کوشش‌ها هرچه سریع‌تر به جهت پیکان پاسخ دهید.",
        "On some trials a ": "در بعضی کوشش‌ها علامت ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " کمی بعد از پیکان ظاهر می‌شود. در این صورت سعی کنید پاسخ ندهید.",
        " stop trials expected)": " کوشش ایست پیش‌بینی می‌شود)"
    }),
    summary: section(
        {
            "Approx. SSRT": "مقدار تقریبی SSRT",
            "Stop Success": "ایست موفق"
        },
        {
            "Mean SSD: ": "میانگین SSD: "
        }
    )
} satisfies TaskRuntimeCopyEntry
