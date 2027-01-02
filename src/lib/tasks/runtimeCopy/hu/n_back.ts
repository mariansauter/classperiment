import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "N-vissza feladat",
        "You will see one letter at a time in the center of the screen.": "A képernyő közepén egyszerre egy betűt látsz.",
        "Press ": "A helyes válasz ",
        "Tap ": "A helyes válasz ",
        " if the current letter matches the one shown ": " akkor, ha az aktuális betű megegyezik azzal, amely ",
        ". Otherwise press ": ". Ha nem egyezik, a válasz: ",
        ". Otherwise tap ": ". Ha nem egyezik, a válasz: ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " lépéssel",
        "s": "",
        " back": " korábban jelent meg"
    }),
    runner: section({
        "Match": "Egyezik",
        "-Back": "-vissza"
    })
} satisfies TaskRuntimeCopyEntry
