import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Łączenie punktów",
        "You will complete two short boards by tapping or clicking items in order.": "Są dwie krótkie plansze. Na każdej naciskaj kółka we właściwej kolejności.",
        "Part A:": "Część A:",
        " click the numbers in ascending order.": " naciskaj liczby w kolejności rosnącej.",
        " tap the numbers in ascending order.": " naciskaj liczby w kolejności rosnącej.",
        "Part B:": "Część B:",
        " alternate between numbers and letters.": " naciskaj na przemian liczby i litery.",
        "Each part times out after ": "Limit czasu na każdą część: ",
        " seconds.": " s."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Naciskaj po kolei od 1 do 8.",
        "Alternate 1-A-2-B-3-C-4-D.": "Naciskaj na przemian: 1-A-2-B-3-C-4-D.",
        "Board complete": "Plansza ukończona",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Naciskaj po kolei od 1 do 4.",
        "Click 1 to 6 in order.": "Naciskaj po kolei od 1 do 6.",
        "Alternate 1-A-2-B.": "Naciskaj na przemian: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Naciskaj na przemian: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Naciskaj kółka po kolei; następne jest zawsze podane nad planszą."
    })
} satisfies TaskRuntimeCopyEntry
