import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Serial Reaction Time Task": "Tarea de tiempo de reacción serial",
        "One of four locations will light up on each trial.": "En cada ensayo se ilumina una de cuatro posiciones.",
        "Press or tap the matching lane as quickly and accurately as possible throughout the task.": "Durante toda la tarea, presiona la tecla del carril que se ilumina, o tócalo, lo más rápido posible y sin equivocarte.",
        "Tap the matching lane button under the stimulus as quickly and accurately as possible throughout the task.": "Durante toda la tarea, toca el botón del carril que se ilumina, debajo del estímulo, lo más rápido posible y sin equivocarte.",
        "Lane 1": "Carril 1",
        "Lane 2": "Carril 2",
        "Lane 3": "Carril 3",
        "Lane 4": "Carril 4"
    }),
    runner: section({
        "Lane 1": "Carril 1",
        "Lane 2": "Carril 2",
        "Lane 3": "Carril 3",
        "Lane 4": "Carril 4",
        " of ": " de "
    }),
    summary: section(
        {
            "Disruption Cost": "Costo de ruptura",
            "Sequence RT": "TR de secuencia",
            "Random RT": "TR aleatorio"
        },
        {
            "ACC: ": "Precisión: "
        }
    )
} satisfies TaskRuntimeCopyEntry
