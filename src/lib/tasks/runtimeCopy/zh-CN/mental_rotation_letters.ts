import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (Letters)": "心理旋转（字母）",
        "You will see a letter (e.g., R, F, G) that may be tilted at various angles.": "屏幕上会出现一个字母（如 R、F、G），可能转了不同的角度。",
        "Your task is to mentally rotate the letter back to upright and decide if it is a ": "请在头脑中把字母转正，判断它是 ",
        " letter or a backward ": " 字母，还是左右颠倒的 ",
        " letter.": " 字母。",
        "Respond as accurately as you can, and quickly.": "以准确为先，同时尽量快。",
        "Mirror": "镜像"
    }),
    runner: section({
        "Normal": "正常",
        "Mirror": "镜像"
    }),
    summary: section({
        "Rotation Slope": "旋转斜率",
        "Increase in RT per degree of rotation": "每旋转一度所增加的反应时",
        "ms/deg": "ms/度",
        "RT by Angle (ms)": "各角度的反应时（ms）",
        "Errors by Angle (%)": "各角度的错误率（%）"
    })
} satisfies TaskRuntimeCopyEntry
