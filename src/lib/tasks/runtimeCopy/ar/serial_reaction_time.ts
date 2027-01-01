import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "مهمة زمن الرجع التسلسلي",
        "One of four locations will light up on each trial.": "في كل محاولة يضيء واحد من أربعة مواضع.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "طوال المهمة، اضغط على مفتاح المسار الذي يضيء أو على زره بأقصى سرعة ودقة ممكنة.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "طوال المهمة، اضغط على زر المسار الذي يضيء، تحت المثير، بأقصى سرعة ودقة ممكنة.",
        "Lane 1": "المسار 1",
        "Lane 2": "المسار 2",
        "Lane 3": "المسار 3",
        "Lane 4": "المسار 4"
    }),
    runner: section({
        "Lane 1": "المسار 1",
        "Lane 2": "المسار 2",
        "Lane 3": "المسار 3",
        "Lane 4": "المسار 4",
        " of ": " من "
    }),
    summary: section(
        {
            "Disruption Cost": "تكلفة تغيّر السلسلة",
            "Sequence RT": "زمن الرجع (السلسلة)",
            "Random RT": "زمن الرجع (عشوائي)"
        },
        {
            "ACC: ": "الدقة: "
        }
    )
} satisfies TaskRuntimeCopyEntry
