import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "快速视觉信息加工",
        "You will see short rapid streams of digits.": "屏幕上会快速、连续地出现一小串数字。",
        "Your job is to decide whether the target sequence ": "请判断目标序列 ",
        " appeared in the stream.": " 是否在其中出现过。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "只有 2、4、6 按这个顺序连续出现时，才算“出现”。"
    })
} satisfies TaskRuntimeCopyEntry
