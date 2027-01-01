import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Perceptual Decision Task": "知觉决策任务",
        "You will see a cloud of moving dots.": "屏幕上会出现一片移动的点。",
        "Some of the dots randomly jump around, but a portion of them are moving ": "一些点随机乱跳，另一些点则 ",
        "together": "一起",
        " either to the LEFT or to the RIGHT.": " 向左或向右移动。",
        "Your task is to determine the main direction of the moving wind or flow as quickly and accurately as possible.": "请判断这片点的主要移动方向，尽可能又快又准。",
        "Sometimes it will be very obvious.": "有时方向非常明显。",
        "Other times it will be very difficult to tell. Trust your gut.": "有时很难看出方向。这时凭感觉判断。",
        "← Left": "← 左",
        "Right →": "右 →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction the dots move together in, left or right.": "判断一起移动的点朝哪个方向：左还是右。"
    }),
    summary: section({
        "Accuracy / Coherence Unit": "正确率 / 单位相干性",
        "Psychometric Slope (% Accuracy / % Coherence)": "心理测量函数的斜率（正确率 % / 相干性 %）",
        "5% Coherence": "相干性 5%",
        "15% Coherence": "相干性 15%",
        "30% Coherence": "相干性 30%"
    })
} satisfies TaskRuntimeCopyEntry
