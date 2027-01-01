import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "トレイルメイキング課題",
        "You will complete two short boards by tapping or clicking items in order.": "短いボードが 2 つあります。丸を順番にタップまたはクリックしてください。",
        "Part A:": "パート A：",
        " click the numbers in ascending order.": " 数字を小さい順にクリックしてください。",
        " tap the numbers in ascending order.": " 数字を小さい順にタップしてください。",
        "Part B:": "パート B：",
        " alternate between numbers and letters.": " 数字とアルファベットを交互に選んでください。",
        "Each part times out after ": "各パートは、始まってから ",
        " seconds.": " 秒で自動的に終わります。"
    }),
    runner: section({
        "Click 1 to 8 in order.": "1 から 8 まで順番に押してください。",
        "Alternate 1-A-2-B-3-C-4-D.": "1-A-2-B-3-C-4-D の順に、交互に押してください。",
        "Board complete": "ボードが終わりました",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "1 から 4 まで順番に押してください。",
        "Click 1 to 6 in order.": "1 から 6 まで順番に押してください。",
        "Alternate 1-A-2-B.": "1-A-2-B の順に、交互に押してください。",
        "Alternate 1-A-2-B-3-C.": "1-A-2-B-3-C の順に、交互に押してください。",
        "Tap the circles in order; the next one is always shown above the board.": "丸を順番に押してください。次に押す丸は、いつもボードのすぐ上に表示されます。"
    })
} satisfies TaskRuntimeCopyEntry
