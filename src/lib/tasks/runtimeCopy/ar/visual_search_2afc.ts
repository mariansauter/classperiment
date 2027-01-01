import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "مهمة البحث البصري",
            "You will see two boxes side-by-side filled with colored shapes.": "يظهر على الشاشة إطاران متجاوران فيهما أشكال ملونة.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "ابحث عن ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "توجد دائرة زرقاء في إطار واحد فقط. ابحث عنها بأسرع ما يمكنك ودون أخطاء.",
            "Blue Circle": "الدائرة الزرقاء",
            "The task starts with a short practice block of 6 trials.": "تبدأ المهمة بتدريب قصير من 6 محاولات."
        },
        {
            "Target is on Left": "الهدف على اليسار",
            "Target is on Right": "الهدف على اليمين",
            "(+6 practice)": "(+6 محاولات تدريبية)"
        }
    ),
    runner: section({
        "Target is on Left": "الهدف على اليسار",
        "Target is on Right": "الهدف على اليمين"
    }),
    summary: section({
        "Feature Slope": "ميل البحث بالسمة",
        "Conj. Slope": "ميل البحث بالاقتران",
        "Gap Effect": "الفرق بين الميلين",
        "ms/item": "ms/عنصر"
    })
} satisfies TaskRuntimeCopyEntry
