import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "视觉搜索任务",
        "You will see a grid containing several shapes.": "屏幕上会出现一个网格，里面有多个图形。",
        "Your task is to determine whether a ": "请判断 ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " 是否出现，尽可能又快又准。",
        "Blue Circle": "蓝色圆形",
        "← Absent": "← 未出现",
        "Present →": "出现 →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "看到蓝色圆形选“出现”，没有则选“未出现”。"
    }),
    summary: section(
        {
            "Feature Slope": "特征搜索斜率",
            "Conjunction Slope": "联合搜索斜率",
            "ms / item": "ms/项目",
            "Reaction time increase per additional item": "每增加一个项目所增加的反应时"
        },
        {
            "Error Rate: ": "错误率： ",
            "Conjunction: ": "联合搜索： ",
            "Feature: ": "特征搜索： "
        }
    )
} satisfies TaskRuntimeCopyEntry
