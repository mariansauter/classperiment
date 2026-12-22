import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "Tarefa n-back",
        "You will see one letter at a time in the center of the screen.": "No centro da tela aparece uma letra de cada vez.",
        "Press ": "Pressione ",
        "Tap ": "Toque em ",
        " if the current letter matches the one shown ": " se a letra atual for a mesma que apareceu ",
        ". Otherwise press ": ". Se não for, pressione ",
        ". Otherwise tap ": ". Se não for, toque em ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " letra",
        "s": "s",
        " back": " antes"
    }),
    runner: section({
        "Match": "Igual",
        "-Back": "-back"
    })
} satisfies TaskRuntimeCopyEntry
