import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "Compito n-back",
        "You will see one letter at a time in the center of the screen.": "Al centro dello schermo vedrai una lettera alla volta.",
        "Press ": "Premi ",
        "Tap ": "Tocca ",
        " if the current letter matches the one shown ": " se la lettera attuale è uguale alla ",
        ". Otherwise press ": ". Altrimenti premi ",
        ". Otherwise tap ": ". Altrimenti tocca ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": "ª",
        "s": "",
        " back": " lettera precedente"
    }),
    runner: section({
        "Match": "Corrisponde",
        "-Back": "-back"
    })
} satisfies TaskRuntimeCopyEntry
