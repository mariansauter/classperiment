import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Psychomotor Vigilance Task": "精神运动警觉性任务",
        "Keep watching the center of the screen.": "请一直注视屏幕中央。",
        "After an unpredictable delay, a bright target will appear. Press ": "间隔一段无法预测的时间后，会出现一个明亮的目标。看到后尽快按 ",
        "After an unpredictable delay, a bright target will appear. Tap either side button as quickly as you can.": "间隔一段无法预测的时间后，会出现一个明亮的目标。看到后尽快点击任意一侧的按钮。",
        " as quickly as you can.": " 键。",
        "Response Key": "反应键",
        "[J] Respond": "[J] 反应",
        "Tap either side button": "点击任意一侧的按钮"
    }),
    runner: section({
        "Stay Ready": "保持准备",
        "Respond": "反应"
    }),
    summary: section({
        "Lapses": "注意失误",
        "RT Variability": "反应时变异性",
        "Slow Trials": "慢反应试次",
        "RT ≥ 500ms": "反应时 ≥ 500 ms",
        "Short-Wait RT": "短等待反应时",
        "Wait < 2.5s": "等待 < 2.5 秒",
        "Long-Wait RT": "长等待反应时",
        "Wait ≥ 2.5s": "等待 ≥ 2.5 秒",
        "Wait-Time Effect": "等待时间效应",
        "Short − long wait": "短等待 − 长等待",
        "Vigilance Decrement": "警觉性下降",
        "RT change per minute": "每分钟的反应时变化"
    })
} satisfies TaskRuntimeCopyEntry
