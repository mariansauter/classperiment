import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Serial-Reaction-Time-Aufgabe",
        "One of four locations will light up on each trial.": "In jedem Durchgang leuchtet eine von vier Positionen auf.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Drücke oder tippe die passende Bahn während der gesamten Aufgabe so schnell und genau wie möglich.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Tippe während der gesamten Aufgabe so schnell und genau wie möglich auf die passende Bahn-Taste unter dem Reiz.",
        "Lane 1": "Bahn 1",
        "Lane 2": "Bahn 2",
        "Lane 3": "Bahn 3",
        "Lane 4": "Bahn 4"
    }),
    runner: section({
        "Lane 1": "Bahn 1",
        "Lane 2": "Bahn 2",
        "Lane 3": "Bahn 3",
        "Lane 4": "Bahn 4",
        " of ": " von "
    }),
    summary: section(
        {
            "Disruption Cost": "Störungskosten",
            "Sequence RT": "Sequenz-RT",
            "Random RT": "Zufalls-RT"
        },
        {
            "ACC: ": "Genauigkeit: "
        }
    )
} satisfies TaskRuntimeCopyEntry
