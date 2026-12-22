import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "Tâche n-back",
        "You will see one letter at a time in the center of the screen.": "Des lettres apparaissent une par une au centre de l’écran.",
        "Press ": "Appuyez sur ",
        "Tap ": "Appuyez sur ",
        " if the current letter matches the one shown ": " si la lettre actuelle est la même que celle présentée ",
        ". Otherwise press ": ". Sinon, appuyez sur ",
        ". Otherwise tap ": ". Sinon, appuyez sur ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " position",
        "s": "s",
        " back": " plus tôt"
    }),
    runner: section({
        "Match": "Identique",
        "-Back": "-back"
    })
} satisfies TaskRuntimeCopyEntry
