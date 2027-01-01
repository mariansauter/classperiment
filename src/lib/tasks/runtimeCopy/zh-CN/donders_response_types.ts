import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "Donders 反应类型",
        "You will complete three short blocks:": "本任务有三个简短的区组：",
        "Simple RT:": "简单反应时：",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " 蓝色圆形一出现就按 J 键（或空格键）。其他键不起作用。",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " 蓝色圆形一出现就点击右侧（Go）按钮。左侧按钮不起作用。",
        "Go / No-Go:": "Go / No-Go：",
        " press J for the blue circle. Do not press anything for the orange circle.": " 看到蓝色圆形时按 J 键。看到橙色圆形时不要按键。",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " 看到蓝色圆形时点击右侧（Go）按钮。看到橙色圆形时不要点击。",
        "Choice RT:": "选择反应时：",
        " press F for a left arrow (<) and J for a right arrow (>).": " 箭头向左（<）按 F 键，箭头向右（>）按 J 键。",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " 箭头向左（<）点击左侧按钮，箭头向右（>）点击右侧按钮。",
        "Each block starts with a short practice round that is not scored.": "每个区组开始时有一轮简短的练习，不计入结果。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "蓝色圆形 → Go。橙色圆形 → 不反应。",
        "< → left, > → right.": "< → 左，> → 右。"
    }),
    summary: section(
        {
            "Choice: ": "选择反应： ",
            "No-Go: ": "No-Go： "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "代价： "
        }
    )
} satisfies TaskRuntimeCopyEntry
