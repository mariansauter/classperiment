import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "تکلیف زمان واکنش زنجیره‌ای",
        "One of four locations will light up on each trial.": "در هر کوشش یکی از چهار خانه روشن می‌شود.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "در تمام مدت تکلیف، کلید همان خانه را فشار دهید یا دکمه آن را لمس کنید، هرچه سریع‌تر و دقیق‌تر.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "در تمام مدت تکلیف، دکمه همان خانه را در زیر محرک لمس کنید، هرچه سریع‌تر و دقیق‌تر.",
        "Lane 1": "خانه 1",
        "Lane 2": "خانه 2",
        "Lane 3": "خانه 3",
        "Lane 4": "خانه 4"
    }),
    runner: section({
        "Lane 1": "خانه 1",
        "Lane 2": "خانه 2",
        "Lane 3": "خانه 3",
        "Lane 4": "خانه 4",
        " of ": " از "
    }),
    summary: section(
        {
            "Disruption Cost": "هزینه به هم خوردن توالی",
            "Sequence RT": "زمان واکنش (توالی)",
            "Random RT": "زمان واکنش (تصادفی)"
        },
        {
            "ACC: ": "دقت: "
        }
    )
} satisfies TaskRuntimeCopyEntry
