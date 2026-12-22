import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "N-Back-Aufgabe",
        "You will see one letter at a time in the center of the screen.": "Du siehst jeweils einen Buchstaben in der Mitte des Bildschirms.",
        "Press ": "Drücke ",
        "Tap ": "Tippe auf ",
        " if the current letter matches the one shown ": " wenn der aktuelle Buchstabe mit dem Buchstaben von vor ",
        ". Otherwise press ": " übereinstimmt. Andernfalls drücke ",
        ". Otherwise tap ": " übereinstimmt. Andernfalls tippe auf ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " Schritt",
        "s": "en",
        " back": ""
    }),
    runner: section({
        "Match": "Gleich",
        "-Back": "-Back"
    })
} satisfies TaskRuntimeCopyEntry
