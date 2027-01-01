import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "مهمة كشف التغير",
        "You will briefly see an array of colored squares.": "تظهر مربعات ملونة لفترة وجيزة (العرض الأول).",
        "Then, the screen will go blank for a short moment.": "بعد ذلك تبقى الشاشة فارغة للحظة قصيرة.",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "ثم تظهر المربعات من جديد (العرض الثاني). حدد هل العرض الثاني ",
        " as the first, or if one square has a ": " تمامًا مع الأول، أم أن لون أحد المربعات ",
        " color.": " هذه المرة.",
        "← Same": "← متطابق",
        "Different →": "مختلف →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "«متطابق» إذا بقي لون كل مربع كما كان، و«مختلف» إذا تغيّر لون أحد المربعات."
    }),
    summary: section({
        "Visual WM Capacity": "سعة الذاكرة العاملة البصرية",
        "Cowan's K Capacity": "السعة K (كوان)",
        "Set Size 2": "عدد العناصر: 2",
        "Set Size 4": "عدد العناصر: 4",
        "Set Size 6": "عدد العناصر: 6",
        "items": "عنصر",
        // established abbreviation, kept as-is in German
        "ACC": "الدقة"
    })
} satisfies TaskRuntimeCopyEntry
