import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Zadanie seryjnego czasu reakcji",
        "One of four locations will light up on each trial.": "W każdej próbie rozświetla się jedno z czterech pól.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Przez całe zadanie naciskaj jak najszybciej i jak najdokładniej rozświetlone pole lub odpowiadający mu klawisz.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Przez całe zadanie naciskaj jak najszybciej i jak najdokładniej przycisk pod bodźcem, który odpowiada rozświetlonemu polu.",
        "Lane 1": "Pole 1",
        "Lane 2": "Pole 2",
        "Lane 3": "Pole 3",
        "Lane 4": "Pole 4"
    }),
    runner: section({
        "Lane 1": "Pole 1",
        "Lane 2": "Pole 2",
        "Lane 3": "Pole 3",
        "Lane 4": "Pole 4",
        " of ": " z "
    }),
    summary: section(
        {
            "Disruption Cost": "Koszt zaburzenia",
            "Sequence RT": "RT (sekwencja)",
            "Random RT": "RT (losowo)"
        },
        {
            "ACC: ": "Poprawność: "
        }
    )
} satisfies TaskRuntimeCopyEntry
