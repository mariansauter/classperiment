import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "پردازش سریع دیداری",
        "You will see short rapid streams of digits.": "در هر کوشش چند رقم یکی پس از دیگری و خیلی سریع ظاهر می‌شود.",
        "Your job is to decide whether the target sequence ": "بگویید که آیا توالی هدف ",
        " appeared in the stream.": " در میان این رقم‌ها بود یا نه."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "«هست» فقط وقتی درست است که 2 و 4 و 6 پشت سر هم و به همین ترتیب آمده باشد."
    })
} satisfies TaskRuntimeCopyEntry
