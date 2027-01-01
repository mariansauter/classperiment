import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "Posner 线索任务",
        "Keep your eyes on the center cross ": "请注视中央的十字 ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "屏幕上有两个方框。目标出现之前，会有一次短暂的闪光（线索）。",
        "Sometimes the left or right box will flash.": "有时左侧或右侧的方框会闪一下。",
        "Sometimes both boxes will flash at the same time.": "有时两个方框会同时闪一下。",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "紧接着，其中一个方框里会出现一个三角形（目标），尖端朝上或朝下。按对应方向的键；三角形出现在哪个方框里并不重要。",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "紧接着，其中一个方框里会出现一个三角形（目标），尖端朝上或朝下。点击对应方向的按钮；三角形出现在哪个方框里并不重要。",
        "▲ Up": "▲ 上",
        "▼ Down": "▼ 下",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "请始终注视屏幕中央，箭头出现时也一样。",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "屏幕上有两个方框。目标出现之前，中央的十字会变成箭头，指向左侧或右侧的方框。",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "每 4 个试次中有 3 个，箭头指向三角形将要出现的方框。",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "箭头只在一半的试次中指向三角形所在的方框，因此不能靠它预测三角形的位置。",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "在约 ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% 的试次中，箭头指向三角形将要出现的方框。"
    }),
    summary: section({
        "Invalid - Valid": "无效 − 有效",
        "Valid RT": "有效线索反应时",
        "Invalid RT": "无效线索反应时",
        "Neutral RT": "中性线索反应时"
    })
} satisfies TaskRuntimeCopyEntry
