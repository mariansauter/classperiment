import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mueller-Lyer Illusion": "خداع مولر-لاير",
        "You will see two horizontal lines with different arrowhead patterns.": "يظهر خطان أفقيان، وعلى أطرافهما رؤوس أسهم مختلفة.",
        "Your task is to decide which ": "حدد ",
        "central line looks longer": "أي الخطين الأفقيين يبدو أطول",
        ", even when they are physically similar.": "، حتى لو كان طولاهما متقاربين."
    }),
    runner: section({
        "Left": "يسار",
        "Right": "يمين"
    }),
    summary: section({
        "Illusion Strength": "قوة الخداع",
        "Chose the wings-out line as longer when both were equal": "اختيار الخط ذي الأطراف المتجهة إلى الخارج مع تساوي الخطين",
        "Illusion vs. Reality": "الخداع والواقع",
        "Chose wings-out even when the wings-in line was truly longer": "اختيار الخط ذي الأطراف المتجهة إلى الخارج مع أن الخط الآخر أطول فعلًا"
    })
} satisfies TaskRuntimeCopyEntry
