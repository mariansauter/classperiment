import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Negative Priming": "ネガティブプライミング",
        "You will see two numbers on the screen at the same time: one ": "画面に 2 つの数字が同時に表示されます。1 つは ",
        " (Target) and one ": " （ターゲット）、もう 1 つは ",
        "GRAY": "灰色",
        " (Distractor).": " （妨害刺激）です。",
        "Your task is to identify whether the ": "答えるのは、 ",
        " number is ODD or EVEN.": " の数字が奇数か偶数かです。",
        "ONLY pay attention to the BLUE number.": "青い数字だけに注目してください。",
        "BLUE": "青",
        "ODD Target": "ターゲットが奇数",
        "EVEN Target": "ターゲットが偶数"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Judge only the blue number: odd or even.": "青い数字だけを見て、奇数か偶数かを答えてください。"
    }),
    summary: section({
        "Negative Priming": "ネガティブプライミング",
        "NP RT - Control RT": "NP 試行 RT − 統制試行 RT",
        "Control Trial RT": "統制試行 RT",
        "Negative Primed RT": "NP 試行 RT",
        "(Slower)": "（遅い）",
        "Time taken longer to respond to a previously ignored distractor": "前に無視した妨害刺激に答えるときに、余分にかかる時間"
    })
} satisfies TaskRuntimeCopyEntry
