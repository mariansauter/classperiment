import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Flanker Task": "フランカー課題",
        "You will see a row of 5 arrows on the screen.": "画面に 5 つの矢印が横一列に表示されます。",
        "Your task is to identify the direction of the ": "答えるのは ",
        " as quickly and accurately as possible, ignoring the flanking arrows on the outside.": " の向きです。できるだけ速く正確に答えてください。両側の矢印は無視してください。",
        "CENTER arrow": "中央の矢印",
        "← Left": "← 左",
        "Right →": "右 →"
    }),
    runner: section({
        "← Left": "← 左",
        "Right →": "右 →"
    })
} satisfies TaskRuntimeCopyEntry
