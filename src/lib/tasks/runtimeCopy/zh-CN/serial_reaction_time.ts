import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "序列反应时任务",
        "One of four locations will light up on each trial.": "每个试次中，四个位置中会有一个亮起。",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "按对应的键或点击对应的位置，整个任务中都要尽可能又快又准。",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "点击方块下方对应位置的按钮，整个任务中都要尽可能又快又准。",
        "Lane 1": "位置 1",
        "Lane 2": "位置 2",
        "Lane 3": "位置 3",
        "Lane 4": "位置 4"
    }),
    runner: section({
        "Lane 1": "位置 1",
        "Lane 2": "位置 2",
        "Lane 3": "位置 3",
        "Lane 4": "位置 4",
        " of ": " / "
    }),
    summary: section(
        {
            "Disruption Cost": "打乱代价",
            "Sequence RT": "固定序列反应时",
            "Random RT": "随机序列反应时"
        },
        {
            "ACC: ": "正确率： "
        }
    )
} satisfies TaskRuntimeCopyEntry
