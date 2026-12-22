import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "Tarea de flancos de Eriksen",
        "You will see a row of 5 arrows on the screen.": "Verás una fila de 5 flechas en la pantalla.",
        "Your task is to identify the direction of the ": "Tienes que indicar hacia dónde apunta la ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": ", con la mayor rapidez y precisión posibles. No hagas caso de las flechas de los lados.",
        "CENTER arrow": "flecha CENTRAL",
        "← Left": "← Izquierda",
        "Right →": "Derecha →"
    }),
    runner: section({
        "← Left": "← Izquierda",
        "Right →": "Derecha →"
    })
} satisfies TaskRuntimeCopyEntry
