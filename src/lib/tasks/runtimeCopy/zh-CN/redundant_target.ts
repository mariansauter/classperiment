import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "圆点反应任务",
        "Keep your eyes on the cross in the center of the screen.": "请一直注视屏幕中央的十字。",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "经过一小段长短不一的等待后，左侧或右侧会闪现一个圆点，或者两侧同时各闪现一个圆点。",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "一看到圆点就尽快点击一侧的按钮，不管圆点在哪里，也不管有几个。",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "一看到圆点就尽快按键，不管圆点在哪里，也不管有几个。",
        "Use your dominant hand: always the same thumb on the same side button.": "使用惯用手：始终用同一个拇指点击同一侧的按钮。",
        "Use your dominant hand, always with the same finger.": "使用惯用手，始终用同一根手指。",
        "Sometimes no dot appears. Then do not respond.": "有时不会出现圆点，这时不要反应。",
        "Response Key": "反应键",
        "[J] or space bar": "[J] 或空格键",
        "Tap one side button": "点击一侧的按钮"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "请等到出现一个或两个圆点时再按。",
        "Respond as soon as a dot appears": "圆点一出现就反应"
    }),
    summary: section({
        "Redundancy Gain": "冗余增益",
        "One dot minus two dots": "一个圆点 − 两个圆点",
        "One Dot": "一个圆点",
        "Two Dots": "两个圆点",
        "Both sides at once": "两侧同时出现",
        "Left:": "左：",
        "Right:": "右：",
        "mean": "平均",
        "Too many responses without a dot or too many missed dots for a reliable result": "没有圆点时的反应过多，或漏掉的圆点过多，结果不可靠"
    }, {
        "Missed: ": "漏答率： ",
        "False alarms: ": "虚报率： ",
        "Too early: ": "过早反应： "
    })
} satisfies TaskRuntimeCopyEntry
