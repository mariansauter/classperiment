import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Trail Making": "连线任务",
        "You will complete two short boards by tapping or clicking items in order.": "任务中有两张小图，按顺序点击图上的圆圈。",
        "Part A:": "A 部分：",
        " click the numbers in ascending order.": " 从小到大依次点击数字。",
        " tap the numbers in ascending order.": " 从小到大依次点击数字。",
        "Part B:": "B 部分：",
        " alternate between numbers and letters.": " 交替点击数字和字母。",
        "Each part times out after ": "每个部分的时限为 ",
        " seconds.": " 秒。"
    }),
    runner: section({
        "Click 1 to 8 in order.": "按顺序点击 1 到 8。",
        "Alternate 1-A-2-B-3-C-4-D.": "交替点击 1-A-2-B-3-C-4-D。",
        "Board complete": "本图已完成",
        // the rule before a practice board of 4 or 6 circles and the reminder after a practice board with a wrong tap (v0.25.0)
        "Click 1 to 4 in order.": "按顺序点击 1 到 4。",
        "Click 1 to 6 in order.": "按顺序点击 1 到 6。",
        "Alternate 1-A-2-B.": "交替点击 1-A-2-B。",
        "Alternate 1-A-2-B-3-C.": "交替点击 1-A-2-B-3-C。",
        "Tap the circles in order; the next one is always shown above the board.": "按顺序点击圆圈，下一个要点击的圆圈始终显示在图的上方。"
    })
} satisfies TaskRuntimeCopyEntry
