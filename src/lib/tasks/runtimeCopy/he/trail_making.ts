import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "מטלת המסלול (Trail Making)",
        "You will complete two short boards by tapping or clicking items in order.": "במטלה יש שני לוחות קצרים. בכל לוח לחצו על הפריטים לפי הסדר.",
        "Part A:": "חלק A:",
        " click the numbers in ascending order.": " לחצו על המספרים מהקטן לגדול.",
        " tap the numbers in ascending order.": " לחצו על המספרים מהקטן לגדול.",
        "Part B:": "חלק B:",
        " alternate between numbers and letters.": " לחצו לסירוגין על מספרים ועל אותיות.",
        "Each part times out after ": "כל חלק מסתיים מעצמו אחרי ",
        " seconds.": " שניות."
    }),
    runner: section({
        "Click 1 to 8 in order.": "לחצו לפי הסדר מ־1 עד 8.",
        "Alternate 1-A-2-B-3-C-4-D.": "לחצו לסירוגין: 1-A-2-B-3-C-4-D.",
        "Board complete": "הלוח הושלם",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "לחצו לפי הסדר מ־1 עד 4.",
        "Click 1 to 6 in order.": "לחצו לפי הסדר מ־1 עד 6.",
        "Alternate 1-A-2-B.": "לחצו לסירוגין: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "לחצו לסירוגין: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "לחצו על העיגולים לפי הסדר. העיגול הבא מופיע תמיד מעל הלוח."
    })
} satisfies TaskRuntimeCopyEntry
