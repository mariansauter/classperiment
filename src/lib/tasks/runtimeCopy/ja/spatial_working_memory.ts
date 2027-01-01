import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Spatial Working Memory": "空間性ワーキングメモリ",
        "You will see a grid of squares on the screen.": "画面に正方形が縦横に並んで表示されます。",
        "On each trial, a sequence of squares will flash one by one.": "各試行で、いくつかの正方形が 1 つずつ順番に光ります。",
        "Your task is to memorize the sequence and then ": "光った順番を覚えてください。そのあと、 ",
        "tap the squares in the exact same order": "まったく同じ順番で正方形を押してください",
        "Wait until the GO signal before you start clicking.": "「GO」と表示されるまで、クリックを始めないでください。",
        "Wait until the GO signal before you start tapping.": "「GO」と表示されるまで、タップを始めないでください。",
        "The sequences will range from 3 to 7 items long.": "光る正方形は 3〜7 個です。",
        "Response Input": "回答方法",
        "Use your ": "正方形を選ぶときは ",
        "mouse or touchscreen": "マウスかタッチスクリーン",
        " to tap the squares.": " を使ってください。",
        "Tap the squares directly on the screen.": "画面の正方形を直接タップしてください。",
        "You can also use the arrow keys and Enter to select squares.": "矢印キーと Enter キーでも正方形を選べます。"
    }),
    runner: section({
        // matches the instructions, which keep the "GO" signal untranslated
        "GO!": "GO",
        // the reminder after a wrong practice answer (v0.25.0)
        "Pick the squares in the same order as they flashed.": "光ったのと同じ順番で正方形を選んでください。"
    }, {
        // substring entries: the grid cells' dynamic aria-labels
        // ("Row 2, column 3") are rewritten piecewise
        "Row ": "行 ",
        ", column ": "、列 "
    }),
    summary: section({
        "Memory Span Threshold": "記憶スパン（閾値）",
        "Average highest sequence length recalled successfully": "正しく思い出せた最も長い系列の長さの平均",
        "Items Capacity": "容量（個数）"
    })
} satisfies TaskRuntimeCopyEntry
