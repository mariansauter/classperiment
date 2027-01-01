import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "مهمة تتبع المسار",
        "You will complete two short boards by tapping or clicking items in order.": "في المهمة لوحتان قصيرتان. اضغط على العناصر بالترتيب.",
        "Part A:": "الجزء A:",
        " click the numbers in ascending order.": " انقر على الأعداد بترتيب تصاعدي.",
        " tap the numbers in ascending order.": " اضغط على الأعداد بترتيب تصاعدي.",
        "Part B:": "الجزء B:",
        " alternate between numbers and letters.": " انتقل بالتناوب بين الأعداد والحروف.",
        "Each part times out after ": "تنتهي مهلة كل جزء بعد ",
        " seconds.": " ثانية."
    }),
    runner: section({
        "Click 1 to 8 in order.": "اضغط على الأعداد من 1 إلى 8 بالترتيب.",
        "Alternate 1-A-2-B-3-C-4-D.": "اضغط بالتناوب: 1-A-2-B-3-C-4-D.",
        "Board complete": "اكتملت اللوحة",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "اضغط على الأعداد من 1 إلى 4 بالترتيب.",
        "Click 1 to 6 in order.": "اضغط على الأعداد من 1 إلى 6 بالترتيب.",
        "Alternate 1-A-2-B.": "اضغط بالتناوب: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "اضغط بالتناوب: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "اضغط على الدوائر بالترتيب. الدائرة التالية مبينة دائمًا فوق اللوحة."
    })
} satisfies TaskRuntimeCopyEntry
