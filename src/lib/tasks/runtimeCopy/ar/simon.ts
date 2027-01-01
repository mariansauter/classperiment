import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "مهمة سايمون",
        "You will see a colored circle appear on either the left or right side of the screen.": "تظهر دائرة ملونة على يسار الشاشة أو على يمينها.",
        "Your task is to respond to the ": "حدد ",
        "COLOR": "لون",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " الدائرة بأقصى سرعة ودقة ممكنة، وتجاهل موضعها.",
        " Blue": " أزرق",
        " Green": " أخضر"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "الأزرق: يسار، الأخضر: يمين، أينما ظهرت الدائرة."
    })
} satisfies TaskRuntimeCopyEntry
