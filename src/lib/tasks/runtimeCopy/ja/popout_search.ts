import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Visual Search Task": "視覚探索課題",
        "You will see a grid containing several shapes.": "いくつかの図形が並んだ画面が表示されます。",
        "Your task is to determine whether a ": "答えるのは、画面の中に ",
        " is PRESENT or ABSENT as quickly and accurately as possible.": " があるか、ないかです。できるだけ速く正確に答えてください。",
        "Blue Circle": "青い丸",
        "← Absent": "← なし",
        "Present →": "あり →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Present if you see a blue circle, Absent if there is none.": "青い丸があれば「あり」、なければ「なし」です。"
    }),
    summary: section(
        {
            "Feature Slope": "特徴探索の傾き",
            "Conjunction Slope": "結合探索の傾き",
            "ms / item": "ms/項目",
            "Reaction time increase per additional item": "項目が 1 つ増えるごとの反応時間の増加"
        },
        {
            "Error Rate: ": "誤答率： ",
            "Conjunction: ": "結合探索： ",
            "Feature: ": "特徴探索： "
        }
    )
} satisfies TaskRuntimeCopyEntry
