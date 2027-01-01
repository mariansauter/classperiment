import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Dizisel tepki süresi görevi",
        "One of four locations will light up on each trial.": "Her denemede dört konumdan biri aydınlanır.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Görev boyunca olabildiğince hızlı ve doğru yanıt verin: Aydınlanan şeridin tuşuna basın ya da düğmesine dokunun.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Görev boyunca olabildiğince hızlı ve doğru yanıt verin: Uyaranın altında, aydınlanan şeridin düğmesine dokunun.",
        "Lane 1": "Şerit 1",
        "Lane 2": "Şerit 2",
        "Lane 3": "Şerit 3",
        "Lane 4": "Şerit 4"
    }),
    runner: section({
        "Lane 1": "Şerit 1",
        "Lane 2": "Şerit 2",
        "Lane 3": "Şerit 3",
        "Lane 4": "Şerit 4",
        " of ": " / "
    }),
    summary: section(
        {
            "Disruption Cost": "Dizi bozulma maliyeti",
            "Sequence RT": "TS (dizi)",
            "Random RT": "TS (rastgele)"
        },
        {
            "ACC: ": "Doğruluk: "
        }
    )
} satisfies TaskRuntimeCopyEntry
