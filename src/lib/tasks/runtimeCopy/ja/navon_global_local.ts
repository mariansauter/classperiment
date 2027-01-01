import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "大域処理と局所処理（Navon 課題）",
        "You will see a large letter that is made up of smaller letters.": "小さい文字を並べて作った、大きい文字が表示されます。",
        "Before each trial, an instruction will tell you to focus on either the ": "各試行の前に、どちらの文字に注目するかが指示されます。注目するのは、 ",
        " letter or the ": " 文字か、 ",
        " letters.": " 文字のどちらかです。",
        "Identify whether the letter you are focusing on is an ": "答えるのは、注目している文字が ",
        " or an ": " か ",
        ".": "かです。",
        "LARGE": "大きい",
        "SMALL": "小さい"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "「大きい」のときは大きい文字を、「小さい」のときは小さい文字を答えてください。"
    }),
    summary: section({
        "Global Precedence": "大域優先性",
        "Interference Effect": "干渉効果",
        "Congruent RT": "一致 RT",
        "Global RT": "大域 RT",
        "Local RT": "局所 RT",
        "Local RT - Global RT": "局所 RT − 大域 RT",
        "Incongruent RT - Congruent RT": "不一致 RT − 一致 RT",
        "Time difference identifying Local vs Global targets": "局所のターゲットと大域のターゲットで、答えるまでにかかる時間の差",
        "Interference from the distractor level": "無視するほうの文字による干渉"
    })
} satisfies TaskRuntimeCopyEntry
