import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "N-geri görevi",
        "You will see one letter at a time in the center of the screen.": "Ekranın ortasında harfler tek tek görünür.",
        "Press ": "Harfler aynıysa ",
        "Tap ": "Harfler aynıysa ",
        " if the current letter matches the one shown ": " yanıtını verin. Şu harfleri karşılaştırın: şu anki harf ve ",
        ". Otherwise press ": ". Harfler farklıysa ",
        ". Otherwise tap ": ". Harfler farklıysa ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " adım",
        "s": "",
        " back": " önce gösterilen harf"
    }),
    runner: section({
        "Match": "Eşleşiyor",
        "-Back": "-geri"
    })
} satisfies TaskRuntimeCopyEntry
