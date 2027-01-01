import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stop Signal Task": "ストップシグナル課題",
        "Most of the time you will respond to the direction of the arrow as quickly as possible.": "ほとんどの試行では、矢印の向きをできるだけ速く答えてください。",
        "On some trials a ": "一部の試行では、矢印のすぐあとに ",
        " signal will appear shortly after the arrow. If that happens, try to withhold your response.": " の合図が現れます。そのときは、回答を止めるようにしてください。",
        " stop trials expected)": " 試行はストップ試行の予定)"
    }),
    summary: section(
        {
            "Approx. SSRT": "SSRT（概算）",
            "Stop Success": "停止の成功率"
        },
        {
            "Mean SSD: ": "平均 SSD： "
        }
    )
} satisfies TaskRuntimeCopyEntry
