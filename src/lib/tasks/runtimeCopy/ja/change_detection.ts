import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "変化検出課題",
        "You will briefly see an array of colored squares.": "色のついた正方形がいくつか、短い間だけ表示されます。",
        "Then, the screen will go blank for a short moment.": "そのあと、画面に一瞬何も表示されなくなります。",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "続いて、正方形がもう一度表示されます。2 回目の画面が最初の画面と完全に ",
        " as the first, or if one square has a ": " か、それとも 1 つだけ ",
        " color.": " 色になっているかを答えてください。",
        "← Same": "← 同じ",
        "Different →": "違う →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "どの正方形の色も変わっていなければ「同じ」、1 つ変わっていれば「違う」です。"
    }),
    summary: section({
        "Visual WM Capacity": "視覚性ワーキングメモリ容量",
        "Cowan's K Capacity": "Cowan の K による容量",
        "Set Size 2": "項目数 2",
        "Set Size 4": "項目数 4",
        "Set Size 6": "項目数 6",
        "items": "個",
        // established abbreviation, kept as-is in German
        "ACC": "正答"
    })
} satisfies TaskRuntimeCopyEntry
