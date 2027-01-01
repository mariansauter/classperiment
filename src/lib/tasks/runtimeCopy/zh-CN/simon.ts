import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Simon Task": "Simon 任务",
        "You will see a colored circle appear on either the left or right side of the screen.": "屏幕左侧或右侧会出现一个彩色圆形。",
        "Your task is to respond to the ": "请根据 ",
        "COLOR": "颜色",
        " of the circle as quickly and accurately as possible, while ignoring where it appears.": " 对圆形作出反应，尽可能又快又准，不管它出现在哪一侧。",
        " Blue": " 蓝色",
        " Green": " 绿色"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue → left, green → right, wherever the circle appears.": "蓝色 → 左，绿色 → 右，不管圆形出现在哪一侧。"
    })
} satisfies TaskRuntimeCopyEntry
