import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "دنباله‌سازی (Trail Making)",
        "You will complete two short boards by tapping or clicking items in order.": "دو برگه کوتاه را کامل می‌کنید. در هر برگه، دایره‌ها را به ترتیب لمس کنید یا روی آنها کلیک کنید.",
        "Part A:": "بخش A:",
        " click the numbers in ascending order.": " روی عددها به ترتیب از کوچک به بزرگ کلیک کنید.",
        " tap the numbers in ascending order.": " عددها را به ترتیب از کوچک به بزرگ لمس کنید.",
        "Part B:": "بخش B:",
        " alternate between numbers and letters.": " یکی در میان عدد و حرف را انتخاب کنید.",
        "Each part times out after ": "هر بخش بعد از ",
        " seconds.": " ثانیه خودبه‌خود تمام می‌شود."
    }),
    runner: section({
        "Click 1 to 8 in order.": "عددهای 1 تا 8 را به ترتیب انتخاب کنید.",
        "Alternate 1-A-2-B-3-C-4-D.": "یکی در میان عدد و حرف: 1-A-2-B-3-C-4-D.",
        "Board complete": "برگه کامل شد",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "عددهای 1 تا 4 را به ترتیب انتخاب کنید.",
        "Click 1 to 6 in order.": "عددهای 1 تا 6 را به ترتیب انتخاب کنید.",
        "Alternate 1-A-2-B.": "یکی در میان عدد و حرف: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "یکی در میان عدد و حرف: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "دایره‌ها را به ترتیب لمس کنید. دایره بعدی همیشه بالای برگه نوشته شده است."
    })
} satisfies TaskRuntimeCopyEntry
