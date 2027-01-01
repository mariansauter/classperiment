import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "المعالجة البصرية السريعة",
        "You will see short rapid streams of digits.": "تظهر أرقام في تتابع قصير وسريع.",
        "Your job is to decide whether the target sequence ": "حدد هل ظهرت السلسلة الهدف ",
        " appeared in the stream.": " بين هذه الأرقام أم لا."
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "الإجابة «موجود» فقط إذا ظهرت الأرقام 2 ثم 4 ثم 6 متتالية مباشرة وبهذا الترتيب."
    })
} satisfies TaskRuntimeCopyEntry
