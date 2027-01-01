import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Signal Detection Task": "信号检测任务",
        "You will see a square patch of visual static or noise, like an untuned television.": "屏幕上会出现一个充满视觉噪声的正方形区域，就像老式电视机的雪花画面。",
        "On some trials, a very faint ": "在部分试次中，有一个很淡的 ",
        " will be hidden in the center of the noise. On other trials, it is just pure noise.": " 藏在噪声中央。其他试次中只有噪声。",
        "Your task is to detect whether the target signal was PRESENT or ABSENT.": "请判断目标信号是否出现。",
        "Example: the target at high visibility.": "示例：目标清晰可见时的样子。",
        "← Noise Only": "← 只有噪声",
        "Signal Present →": "有信号 →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "A faint circle in the center → Signal, only noise → Noise.": "中央有很淡的圆形 → 信号，只有噪声 → 噪声。"
    }),
    summary: section(
        {
            "Sensitivity (d-prime)": "辨别力（d′）",
            "Criterion (c)": "判断标准（c）"
        },
        {
            "Hit Rate: ": "击中率： ",
            "FA Rate: ": "虚报率： "
        }
    )
} satisfies TaskRuntimeCopyEntry
