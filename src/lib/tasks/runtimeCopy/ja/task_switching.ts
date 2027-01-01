import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "課題切り替え",
        "You will see a letter and a number paired together (e.g., ": "文字と数字が 1 組になって表示されます（例： ",
        ").": "）。",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "背景の色が、2 つの課題のどちらを行うかを示します。",
        "BLUE BACKGROUND:": "青い背景：",
        " Ignore the number. Identify the ": " 数字は無視してください。答えるのは ",
        "Letter": "文字",
        " (Vowel vs Consonant).": " の種類です（母音か子音か）。",
        "ORANGE BACKGROUND:": "オレンジ色の背景：",
        " Ignore the letter. Identify the ": " 文字は無視してください。答えるのは ",
        "Number": "数字",
        " (Odd vs Even).": " の種類です（奇数か偶数か）。",
        " or ": " や ",
        "Vowel ": "母音 ",
        "Consonant ": "子音 ",
        "Odd ": "奇数 ",
        "Even ": "偶数 ",
        "OR": "または"
    }),
    runner: section({
        "Vowel": "母音",
        "Consonant": "子音"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "規則が切り替わるときに、同じ規則が続くときよりも余分にかかる時間",
        "Switch RT - Repeat RT": "切り替え試行 RT − 反復試行 RT",
        "Repeat Task RT": "反復試行 RT",
        "Switch Task RT": "切り替え試行 RT",
        "(Slower)": "（遅い）"
    })
} satisfies TaskRuntimeCopyEntry
