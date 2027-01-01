import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "知覚的意思決定課題",
        "You will see a cloud of moving dots.": "たくさんの動く点が表示されます。",
        "Some of the dots randomly jump around, but a portion of them are moving ": "ばらばらに動き回る点もありますが、一部の点は ",
        "together": "そろって",
        " either to the LEFT or to the RIGHT.": " 左か右のどちらかに動きます。",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "点が全体として左右どちらに流れているかを、できるだけ速く正確に答えてください。",
        "Sometimes it will be very obvious.": "向きがはっきりわかることもあります。",
        "Other times it will be very difficult to tell. Trust your gut.": "とてもわかりにくいこともあります。そのときは、直感で答えてください。",
        "← Left": "← 左",
        "Right →": "右 →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "点がそろって動いている向き（左か右）を答えてください。"
    }),
    summary: section({
        "Accuracy / Coherence Unit": "正答率 / コヒーレンス",
        "Psychometric Slope (% Accuracy / % Coherence)": "心理測定関数の傾き（正答率の % / コヒーレンスの %）",
        "5% Coherence": "コヒーレンス 5%",
        "15% Coherence": "コヒーレンス 15%",
        "30% Coherence": "コヒーレンス 30%"
    })
} satisfies TaskRuntimeCopyEntry
