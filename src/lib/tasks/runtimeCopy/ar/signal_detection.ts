import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "مهمة كشف الإشارة",
        "You will see a square patch of visual static or noise, like an untuned television.": "يظهر مربع من التشويش البصري، مثل شاشة تلفاز بلا بث.",
        "On some trials, a very faint ": "في بعض المحاولات تكون ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " مخفية في وسط التشويش وباهتة جدًا. وفي المحاولات الأخرى لا يوجد سوى التشويش.",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "حدد هل توجد إشارة (الدائرة الهدف) أم لا.",
        "Example: the target at high visibility.": "مثال: هكذا يبدو الهدف عندما يكون واضحًا.",
        "← Noise Only": "← تشويش فقط",
        "Signal Present →": "توجد إشارة →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "«إشارة» إذا ظهرت دائرة باهتة في الوسط، و«تشويش» إذا لم يظهر سوى التشويش."
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "الحساسية (d′)",
            "Criterion (c)": "معيار القرار (c)"
        },
        {
            "Hit Rate: ": "نسبة الإصابة: ",
            "FA Rate: ": "نسبة الإنذار الكاذب: "
        }
    )
} satisfies TaskRuntimeCopyEntry
