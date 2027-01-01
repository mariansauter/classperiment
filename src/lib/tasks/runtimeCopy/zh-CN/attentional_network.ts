import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Attentional Network Task": "注意网络任务",
        "You will respond to the direction of the ": "屏幕上会出现一排五个箭头。请判断 ",
        "center arrow": "中间箭头",
        " in a row of five arrows.": " 的方向。",
        "Before the arrow row appears, different cues may briefly signal when or where the target will appear.": "这排箭头出现之前，可能会短暂出现不同的线索，提示目标将在何时或何处出现。"
    })
} satisfies TaskRuntimeCopyEntry
