import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "Pontösszekötés (Trail Making)",
        "You will complete two short boards by tapping or clicking items in order.": "Két rövid lapot oldasz meg: sorban rákoppintasz vagy rákattintasz a körökre.",
        "Part A:": "„A” rész:",
        " click the numbers in ascending order.": " kattints a számokra növekvő sorrendben.",
        " tap the numbers in ascending order.": " koppints a számokra növekvő sorrendben.",
        "Part B:": "„B” rész:",
        " alternate between numbers and letters.": " haladj felváltva a számok és a betűk között.",
        "Each part times out after ": "Időkorlát részenként: ",
        " seconds.": " másodperc."
    }),
    runner: section({
        "Click 1 to 8 in order.": "Haladj sorban 1-től 8-ig.",
        "Alternate 1-A-2-B-3-C-4-D.": "Haladj felváltva: 1-A-2-B-3-C-4-D.",
        "Board complete": "Kész a lap",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "Haladj sorban 1-től 4-ig.",
        "Click 1 to 6 in order.": "Haladj sorban 1-től 6-ig.",
        "Alternate 1-A-2-B.": "Haladj felváltva: 1-A-2-B.",
        "Alternate 1-A-2-B-3-C.": "Haladj felváltva: 1-A-2-B-3-C.",
        "Tap the circles in order; the next one is always shown above the board.": "Koppints vagy kattints sorban a körökre. A következőt mindig látod a lap fölött."
    })
} satisfies TaskRuntimeCopyEntry
