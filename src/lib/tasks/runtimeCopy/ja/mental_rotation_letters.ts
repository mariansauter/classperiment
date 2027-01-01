import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "心的回転（文字）",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "文字（R、F、G など）が、さまざまな角度に傾いて表示されます。",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "頭の中で文字をまっすぐに戻してください。答えるのは、 ",
        " letter or a backward ": " の文字か、左右が逆になった ",
        " letter.": " の文字かです。",
        "Respond as accurately as you can, and quickly.": "できるだけ正確に、そして手早く答えてください。",
        "Mirror": "鏡像"
    }),
    runner: section({
        "Normal": "通常",
        "Mirror": "鏡像"
    }),
    summary: section({
        "Rotation Slope": "回転の傾き",
        "Increase in RT per degree of rotation": "回転角度 1 度あたりの RT の増加",
        "ms/deg": "ms/度",
        "RT by Angle (ms)": "角度別の RT（ms）",
        "Errors by Angle (%)": "角度別の誤答率（%）"
    })
} satisfies TaskRuntimeCopyEntry
