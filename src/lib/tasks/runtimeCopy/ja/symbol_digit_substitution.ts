import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "記号と数字の置き換え課題",
        "Use the visible code table to decide which digit matches the current symbol.": "画面の対応表を見て、いまの記号に対応する数字を答えてください。",
        "The code table stays the same for the entire task. The mapping never changes.": "対応表は、課題の最後まで変わりません。記号と数字の組み合わせはいつも同じです。",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "数字キーか、画面にある 1〜4 の数字ボタンで、できるだけ速く答えてください。",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "記号の下にある 1〜4 の数字ボタンをタップして、できるだけ速く答えてください。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "対応表から記号を探し、その下にある数字を答えてください。"
    })
} satisfies TaskRuntimeCopyEntry
