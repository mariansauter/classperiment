import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "停止信号任务",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "在大多数试次中，要尽快判断箭头的方向。",
        "On some trials a ": "在部分试次中，箭头出现后不久会出现 ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " 信号。这时尽量忍住，不要作出反应。",
        " stop trials expected)": " 个试次预计会出现停止信号)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT 估计值",
            "Stop Success": "成功停止率"
        },
        {
            "Mean SSD: ": "平均 SSD： "
        }
    )
} satisfies TaskRuntimeCopyEntry
