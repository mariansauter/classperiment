import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "系列反応時間課題",
        "One of four locations will light up on each trial.": "各試行で、4 つの場所のうち 1 つが光ります。",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "光った場所に対応するレーンのキーかボタンを押してください。課題の最後まで、できるだけ速く正確に答えてください。",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "刺激の下にある、光った場所に対応するレーンボタンをタップしてください。課題の最後まで、できるだけ速く正確に答えてください。",
        "Lane 1": "レーン 1",
        "Lane 2": "レーン 2",
        "Lane 3": "レーン 3",
        "Lane 4": "レーン 4"
    }),
    runner: section({
        "Lane 1": "レーン 1",
        "Lane 2": "レーン 2",
        "Lane 3": "レーン 3",
        "Lane 4": "レーン 4",
        " of ": " / "
    }),
    summary: section(
        {
            "Disruption Cost": "系列変更コスト",
            "Sequence RT": "系列 RT",
            "Random RT": "ランダム RT"
        },
        {
            "ACC: ": "正答率： "
        }
    )
} satisfies TaskRuntimeCopyEntry
