import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "刺激质量",
        "You will see either the digit ": "屏幕上会出现数字 ",
        " or ": " 或 ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "有的数字清晰，有的数字模糊。请尽可能又快又准地判断是哪个数字。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → 左，5 → 右，不管数字是否清晰。"
    })
} satisfies TaskRuntimeCopyEntry
