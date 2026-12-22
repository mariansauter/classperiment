import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Compito di tempi di reazione seriali",
        "One of four locations will light up on each trial.": "A ogni prova si illumina una di quattro posizioni.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Per tutto il compito premi il tasto o tocca la corsia corrispondente, il più velocemente possibile, cercando di non sbagliare.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Per tutto il compito tocca il pulsante della corsia corrispondente, sotto lo stimolo, il più velocemente possibile, cercando di non sbagliare.",
        "Lane 1": "Corsia 1",
        "Lane 2": "Corsia 2",
        "Lane 3": "Corsia 3",
        "Lane 4": "Corsia 4"
    }),
    runner: section({
        "Lane 1": "Corsia 1",
        "Lane 2": "Corsia 2",
        "Lane 3": "Corsia 3",
        "Lane 4": "Corsia 4",
        " of ": " di "
    }),
    summary: section(
        {
            "Disruption Cost": "Costo dell’interruzione",
            "Sequence RT": "TR sequenza",
            "Random RT": "TR casuale"
        },
        {
            "ACC: ": "Acc.: "
        }
    )
} satisfies TaskRuntimeCopyEntry
