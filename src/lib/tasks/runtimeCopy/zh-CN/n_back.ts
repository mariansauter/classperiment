import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "N-Back Task": "N-back 任务",
        "You will see one letter at a time in the center of the screen.": "屏幕中央每次出现一个字母。",
        "Press ": "以下情况按 ",
        "Tap ": "以下情况点击 ",
        " if the current letter matches the one shown ": " ：当前字母与 ",
        ". Otherwise press ": "的字母相同。否则按 ",
        ". Otherwise tap ": "的字母相同。否则点击 ",
        // "{n} step{s} back" renders as separate text nodes; together they become "{n} Schritt(en)"
        " step": " 步",
        "s": "",
        " back": " 之前"
    }),
    runner: section({
        "Match": "匹配",
        "-Back": "-back"
    })
} satisfies TaskRuntimeCopyEntry
