import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "Zadanie n-back",
        "You will see one letter at a time in the center of the screen.": "Na środku ekranu pojawiają się litery, jedna po drugiej.",
        "Press ": "Naciśnij ",
        "Tap ": "Naciśnij ",
        " if the current letter matches the one shown ": " wtedy, gdy widoczna litera jest taka sama jak litera pokazana ",
        ". Otherwise press ": ". W przeciwnym razie naciśnij ",
        ". Otherwise tap ": ". W przeciwnym razie naciśnij ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " krok",
        "s": "i",
        " back": " wstecz"
    }),
    runner: section({
        "Match": "Pasuje",
        "-Back": "-back"
    })
} satisfies TaskRuntimeCopyEntry
