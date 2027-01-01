import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "قرار بشأن برنامجين",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "اقرأ الموقف الافتراضي واختر البرنامج الأفضل في رأيك. اعتمد فقط على النتائج المذكورة. قرر بمفردك، ولا تناقش الموقف إلا بعد الشرح في المحاضرة.",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "لا يوجد حد زمني، ويمكنك تخطي القرار. سيأتي الشرح في المحاضرة.",
        "How to respond": "طريقة الإجابة",
        "Choose a programme, then confirm": "اختر برنامجًا، ثم أكّد اختيارك",
        "Total decisions: 1": "مجموع القرارات: 1"
    }),
    runner: section({
        "Programme A": "البرنامج A",
        "Programme B": "البرنامج B",
        "One decision between two programmes": "قرار واحد بين برنامجين",
        "Decision 1 of 1": "القرار 1 من 1",
        "The situation": "الموقف",
        "Choose Programme A": "اختيار البرنامج A",
        "Choose Programme B": "اختيار البرنامج B",
        "Confirm choice": "تأكيد الاختيار",
        "Skip the decision": "تخطي القرار",
        "Your decision is saved.": "حُفظ قرارك."
    }),
    summary: section({
        "Risky-choice framing": "التأطير في القرارات المحفوفة بالمخاطر",
        "Your wording": "الصيغة التي ظهرت لك",
        "Gains: the people saved": "المكاسب: عدد الناجين",
        "Losses: the people who die": "الخسائر: عدد الوفيات",
        "Your choice": "اختيارك",
        "The safe programme": "البرنامج المضمون",
        "The risky programme": "البرنامج غير المضمون",
        "Skipped": "تُخطي القرار",
        "shown as Programme A": "ظهر باسم البرنامج A",
        "shown as Programme B": "ظهر باسم البرنامج B",
        "Decision time": "زمن القرار",
        "s": "ث",
        "Both wordings describe the same outcomes": "الصيغتان تصفان النتائج نفسها",
        "Wording": "الصيغة",
        "Safe programme": "البرنامج المضمون",
        "Risky programme": "البرنامج غير المضمون",
        "Gains": "المكاسب",
        "Losses": "الخسائر"
    })
} satisfies TaskRuntimeCopyEntry
