import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "Tarea de búsqueda visual",
        "You will see a grid containing several shapes.": "Verás una cuadrícula con varias formas.",
        "Your task is to determine whether a ": "Tienes que decidir si un ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " está PRESENTE o AUSENTE, lo más rápido posible y sin equivocarte.",
        "Blue Circle": "círculo azul",
        "← Absent": "← Ausente",
        "Present →": "Presente →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "Presente si ves un círculo azul; si no, Ausente."
    }),
    summary: section(
        {
            "Feature Slope": "Pendiente de rasgo",
            "Conjunction Slope": "Pendiente de conjunción",
            "ms / item": "ms / elemento",
            "Reaction time increase per additional item": "Aumento del tiempo de reacción por cada elemento añadido"
        },
        {
            "Error Rate: ": "Tasa de errores: ",
            "Conjunction: ": "Conjunción: ",
            "Feature: ": "Rasgo: "
        }
    )
} satisfies TaskRuntimeCopyEntry
