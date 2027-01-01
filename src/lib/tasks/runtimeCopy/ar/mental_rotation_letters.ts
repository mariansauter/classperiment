import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "التدوير العقلي (حروف)",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "يظهر حرف (مثل R أو F أو G)، وقد يكون مائلًا بزوايا مختلفة.",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "أعد الحرف في ذهنك إلى وضعه القائم، ثم حدد هل هو حرف ",
        " letter or a backward ": " أم ",
        " letter.": " للحرف.",
        "Respond as accurately as you can, and quickly.": "أجب بأكبر دقة ممكنة، وبسرعة أيضًا.",
        "Mirror": "صورة مرآوية"
    }),
    runner: section({
        "Normal": "عادي",
        "Mirror": "صورة مرآوية"
    }),
    summary: section({
        "Rotation Slope": "ميل التدوير",
        "Increase in RT per degree of rotation": "الزيادة في زمن الرجع لكل درجة تدوير",
        "ms/deg": "ms/درجة",
        "RT by Angle (ms)": "زمن الرجع حسب الزاوية (ms)",
        "Errors by Angle (%)": "الأخطاء حسب الزاوية (%)"
    })
} satisfies TaskRuntimeCopyEntry
