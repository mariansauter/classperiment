import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "Tarea n-back",
        "You will see one letter at a time in the center of the screen.": "Verás las letras de una en una en el centro de la pantalla.",
        "Press ": "Presiona ",
        "Tap ": "Toca ",
        " if the current letter matches the one shown ": " si la letra actual es la misma que apareció ",
        ". Otherwise press ": ". Si no, presiona ",
        ". Otherwise tap ": ". Si no, toca ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " paso",
        "s": "s",
        " back": " antes"
    }),
    runner: section({
        "Match": "Coincide",
        "-Back": "-Back"
    })
} satisfies TaskRuntimeCopyEntry
