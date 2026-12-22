import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Tâche de temps de réaction sériel",
        "One of four locations will light up on each trial.": "À chaque essai, l’une des quatre positions s’allume.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Pendant toute la tâche, appuyez le plus vite possible, en évitant les erreurs, sur la touche ou le bouton de la colonne qui s’allume.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Pendant toute la tâche, appuyez le plus vite possible, en évitant les erreurs, sur le bouton de la colonne qui s’allume (sous l’affichage).",
        "Lane 1": "Colonne 1",
        "Lane 2": "Colonne 2",
        "Lane 3": "Colonne 3",
        "Lane 4": "Colonne 4"
    }),
    runner: section({
        "Lane 1": "Colonne 1",
        "Lane 2": "Colonne 2",
        "Lane 3": "Colonne 3",
        "Lane 4": "Colonne 4",
        " of ": " sur "
    }),
    summary: section(
        {
            "Disruption Cost": "Coût de perturbation",
            "Sequence RT": "TR séquence",
            "Random RT": "TR aléatoire"
        },
        {
            "ACC: ": "Préc. : "
        }
    )
} satisfies TaskRuntimeCopyEntry
