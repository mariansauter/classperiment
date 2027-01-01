import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "N バック課題",
        "You will see one letter at a time in the center of the screen.": "画面の中央に、文字が 1 つずつ表示されます。",
        "Press ": "回答は ",
        "Tap ": "回答は ",
        " if the current letter matches the one shown ": " （いまの文字が ",
        ". Otherwise press ": "の文字と同じとき）です。それ以外のときの回答は ",
        ". Otherwise tap ": "の文字と同じとき）です。それ以外のときの回答は ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " つ前",
        "s": "",
        " back": ""
    }),
    runner: section({
        "Match": "同じ",
        "-Back": "バック"
    })
} satisfies TaskRuntimeCopyEntry
