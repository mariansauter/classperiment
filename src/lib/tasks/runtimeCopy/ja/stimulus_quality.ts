import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Stimulus Quality": "刺激の鮮明さ",
        "You will see either the digit ": "画面に表示される数字： ",
        " or ": " または ",
        "Some digits will be clear and some will be visually degraded. Identify the digit as quickly and accurately as you can.": "はっきり見える数字と、見えにくくした数字があります。どちらの数字かを、できるだけ速く正確に答えてください。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "2 → left, 5 → right, however clear the digit looks.": "2 → 左、5 → 右。数字の見えやすさは関係ありません。"
    })
} satisfies TaskRuntimeCopyEntry
