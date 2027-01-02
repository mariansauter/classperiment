import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Szeriális reakcióidő-feladat",
        "One of four locations will light up on each trial.": "Minden próbában négy hely közül az egyik felvillan.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Nyomd meg a megfelelő sáv billentyűjét, vagy koppints a sávra, a feladat végéig minél gyorsabban és pontosabban.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Koppints az inger alatt a megfelelő sáv gombjára, a feladat végéig minél gyorsabban és pontosabban.",
        "Lane 1": "1. sáv",
        "Lane 2": "2. sáv",
        "Lane 3": "3. sáv",
        "Lane 4": "4. sáv"
    }),
    runner: section({
        "Lane 1": "1. sáv",
        "Lane 2": "2. sáv",
        "Lane 3": "3. sáv",
        "Lane 4": "4. sáv",
        " of ": " / "
    }),
    summary: section(
        {
            "Disruption Cost": "Sorozattörés költsége",
            "Sequence RT": "RI (sorozat)",
            "Random RT": "RI (véletlen)"
        },
        {
            "ACC: ": "Pontosság: "
        }
    )
} satisfies TaskRuntimeCopyEntry
