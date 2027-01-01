import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Task Switching": "任务切换",
        "You will see a letter and a number paired together (e.g., ": "屏幕上会同时出现一个字母和一个数字（如 ",
        ").": "）。",
        "The pair will be presented on a colored background which tells you which of the two tasks to perform:": "背景颜色表示这一次要做哪个任务：",
        "BLUE BACKGROUND:": "蓝色背景：",
        " Ignore the number. Identify the ": " 忽略数字，判断 ",
        "Letter": "字母",
        " (Vowel vs Consonant).": " 是元音还是辅音。",
        "ORANGE BACKGROUND:": "橙色背景：",
        " Ignore the letter. Identify the ": " 忽略字母，判断 ",
        "Number": "数字",
        " (Odd vs Even).": " 是奇数还是偶数。",
        " or ": " 或 ",
        "Vowel ": "元音 ",
        "Consonant ": "辅音 ",
        "Odd ": "奇数 ",
        "Even ": "偶数 ",
        "OR": "或"
    }),
    runner: section({
        "Vowel": "元音",
        "Consonant": "辅音"
    }),
    summary: section({
        "Time taken longer to execute a rule switch over repeating a rule": "切换规则比重复规则多用的时间",
        "Switch RT - Repeat RT": "切换试次反应时 − 重复试次反应时",
        "Repeat Task RT": "重复试次反应时",
        "Switch Task RT": "切换试次反应时",
        "(Slower)": "（较慢）"
    })
} satisfies TaskRuntimeCopyEntry
