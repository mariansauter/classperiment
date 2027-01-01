import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Rapid Visual Processing": "高速視覚情報処理課題",
        "You will see short rapid streams of digits.": "短い数字の列が、1 文字ずつ高速で表示されます。",
        "Your job is to decide whether the target sequence ": "数字の列の中に、ターゲットの並び ",
        " appeared in the stream.": " があったかどうかを答えてください。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present only when 2, 4, 6 came in a row, in that order.": "「あり」は、2、4、6 がこの順番で続けて出たときだけです。"
    })
} satisfies TaskRuntimeCopyEntry
