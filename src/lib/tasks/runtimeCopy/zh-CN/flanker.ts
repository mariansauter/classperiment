import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Flanker 任务",
        "You will see a row of 5 arrows on the screen.": "屏幕上会出现一排 5 个箭头。",
        "Your task is to identify the direction of the ": "请判断 ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " 的方向，尽可能又快又准，不理会两侧的箭头。",
        "CENTER arrow": "中间箭头",
        "← Left": "← 左",
        "Right →": "右 →"
    }),
    runner: section({
        "← Left": "← 左",
        "Right →": "右 →"
    })
} satisfies TaskRuntimeCopyEntry
