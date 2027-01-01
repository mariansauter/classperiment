import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "עיבוד חזותי מהיר",
        "You will see short rapid streams of digits.": "על המסך יופיעו סדרות קצרות ומהירות של ספרות.",
        "Your job is to decide whether the target sequence ": "החליטו אם רצף המטרה ",
        " appeared in the stream.": " הופיע בסדרה."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "״יש״ רק אם 2, 4, 6 הופיעו ברצף, בדיוק בסדר הזה."
    })
} satisfies TaskRuntimeCopyEntry
