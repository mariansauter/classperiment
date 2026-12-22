import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Tarea de Simon",
        "You will see a colored circle appear on either the left or right side of the screen.": "A la izquierda o a la derecha de la pantalla aparece un círculo de color.",
        "Your task is to respond to the ": "Tienes que responder según el ",
        "COLOR": "COLOR",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " del círculo, con la mayor rapidez y precisión posibles. No importa en qué lado aparezca.",
        " Blue": " Azul",
        " Green": " Verde"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "Azul → izquierda, verde → derecha, aparezca donde aparezca el círculo."
    })
} satisfies TaskRuntimeCopyEntry
