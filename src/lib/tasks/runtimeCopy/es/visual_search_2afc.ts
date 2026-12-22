import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section(
        {
            "Visual Search Task": "Tarea de búsqueda visual",
            "You will see two boxes side-by-side filled with colored shapes.": "Verás dos recuadros, uno al lado del otro, llenos de formas de colores.",
            // segment-wise rewrite cannot move the German verb to the end
            // ("... den blauen Kreis zu finden"), so use the imperative
            "Your task is to find the ": "Tienes que encontrar el ",
            "Exactly ONE of the boxes will contain a Blue Circle. Find it as quickly as possible without making mistakes.": "Solo UNO de los dos recuadros tiene un círculo azul. Encuéntralo lo más rápido posible y sin equivocarte.",
            "Blue Circle": "círculo azul",
            "The task starts with a short practice block of 6 trials.": "La tarea empieza con un bloque corto de práctica de 6 ensayos."
        },
        {
            "Target is on Left": "A la izquierda",
            "Target is on Right": "A la derecha",
            "(+6 practice)": "(+6 de práctica)"
        }
    ),
    runner: section({
        "Target is on Left": "A la izquierda",
        "Target is on Right": "A la derecha"
    }),
    summary: section({
        "Feature Slope": "Pendiente de rasgo",
        "Conj. Slope": "Pendiente de conj.",
        "Gap Effect": "Diferencia de pendientes",
        "ms/item": "ms/elemento"
    })
} satisfies TaskRuntimeCopyEntry
