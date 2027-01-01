import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "心理旋转（3D 物体）",
        "You will see a pair of three-dimensional shapes.": "屏幕上会出现两个立体图形。",
        "The shape on the right will be rotated. It might be the ": "右边的图形经过旋转。它与左边的图形可能是 ",
        " object, just turned in space, or it might be a backward ": " 的物体，只是在空间中转动过，也可能是 ",
        " of the shape on the left.": " 关系。",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "请判断两个图形是相同还是镜像。",
        "Respond as accurately as you can, and quickly.": "以准确为先，同时尽量快。",
        "Same Object": "相同物体",
        "Mirror Object": "镜像物体"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "右边的图形只是转动过，选“相同”；是镜像，选“镜像”。"
    }),
    summary: section({
        "3D Rotation Slope": "3D 旋转斜率",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "每旋转一度所增加的反应时（心理旋转的速度）",
        "ms/deg": "ms/度",
        "RT by Disparity (ms)": "各角度差的反应时（ms）",
        "Errors by Disparity (%)": "各角度差的错误率（%）"
    })
} satisfies TaskRuntimeCopyEntry
