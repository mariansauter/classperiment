import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "负启动",
        "You will see two numbers on the screen at the same time: one ": "屏幕上会同时出现两个数字：一个 ",
        " (Target) and one ": " （目标），一个 ",
        "GRAY": "灰色",
        " (Distractor).": " （干扰项）。",
        "Your task is to identify whether the ": "请判断 ",
        " number is ODD or EVEN.": " 数字是奇数还是偶数。",
        "ONLY pay attention to the BLUE number.": "只看蓝色数字。",
        "BLUE": "蓝色",
        "ODD Target": "目标为奇数",
        "EVEN Target": "目标为偶数"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "只判断蓝色数字：奇数还是偶数。"
    }),
    summary: section({
        "Negative Priming": "负启动",
        "NP RT - Control RT": "负启动试次反应时 − 控制试次反应时",
        "Control Trial RT": "控制试次反应时",
        "Negative Primed RT": "负启动试次反应时",
        "(Slower)": "（较慢）",
        "Time taken longer to respond to a previously ignored distractor": "对先前忽略过的干扰项作出反应时多用的时间"
    })
} satisfies TaskRuntimeCopyEntry
