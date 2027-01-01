import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "空间工作记忆",
        "You will see a grid of squares on the screen.": "屏幕上会出现一个由正方形组成的网格。",
        "On each trial, a sequence of squares will flash one by one.": "每个试次中，会有几个正方形依次闪一下。",
        "Your task is to memorize the sequence and then ": "请记住闪亮的顺序，然后 ",
        "tap the squares in the exact same order": "按完全相同的顺序点击正方形",
        "Wait until the GO signal before you start clicking.": "看到“开始！”后再点击。",
        "Wait until the GO signal before you start tapping.": "看到“开始！”后再点击。",
        "The sequences will range from 3 to 7 items long.": "序列长度为 3 到 7 个正方形。",
        "Response Input": "操作方式",
        "Use your ": "用 ",
        "mouse or touchscreen": "鼠标或触摸屏",
        " to tap the squares.": " 点击正方形。",
        "Tap the squares directly on the screen.": "直接点击屏幕上的正方形。",
        "You can also use the arrow keys and Enter to select squares.": "也可以用方向键和 Enter 键选择正方形。"
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "开始！",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "按闪亮的先后顺序选择正方形。"
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "行 ",
        ", column ": "，列 "
    }),
    summary: section({
        "Memory Span Threshold": "记忆广度（阈值）",
        "Average highest sequence length recalled successfully": "能正确回忆的最长序列的平均长度",
        "Items Capacity": "容量（项目数）"
    })
} satisfies TaskRuntimeCopyEntry
