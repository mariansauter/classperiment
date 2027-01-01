import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "字母搜索",
        "Each screen shows one T among several Ls. The T lies on its side.": "每个画面中有一个 T，混在多个 L 中间。T 是横放的。",
        "Find the T and decide which way its stem points.": "找到 T，判断它的底端朝向哪一边。",
        "Stem points left": "底端朝左",
        "Press F": "按 F 键",
        "Tap the left button": "点击左侧按钮",
        "Stem points right": "底端朝右",
        "Press J": "按 J 键",
        "Tap the right button": "点击右侧按钮",
        "Answer as quickly as you can without making mistakes.": "在不出错的前提下，反应越快越好。",
        "A short message appears after a wrong or late answer.": "反应错误或太慢时，会短暂显示提示。",
        "Look at the cross in the middle before each screen.": "每个画面出现之前，请注视中央的十字。",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "把两个拇指放在两侧按钮的外半边，手机的握法从头到尾保持不变。",
        "Keep your fingers on F and J.": "手指一直放在 F 键和 J 键上。",
        "There are no breaks.": "中途没有休息。"
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "太慢了",
        "One last question": "最后一个问题",
        "In which quarter did the T appear most often?": "T 最常出现在哪个象限？",
        "Choose that quarter. If you are not sure, guess.": "选择这个象限。不确定的话就猜一个。",
        "How sure are you?": "有多大把握？",
        "I guessed": "猜的",
        "I had a feeling": "有点感觉",
        "I am fairly sure": "比较有把握",
        "Top left quarter": "左上象限",
        "Top right quarter": "右上象限",
        "Bottom left quarter": "左下象限",
        "Bottom right quarter": "右下象限",
        "Stem left": "底端朝左",
        "Stem right": "底端朝右"
    }),
    summary: section({
        "Your Advantage, Part 1": "高频象限优势，第 1 部分",
        "Other quarters minus your frequent quarter": "其他象限 − 高频象限",
        "Frequent Quarter": "高频象限",
        "Other Quarters": "其他象限",
        "Part 1": "第 1 部分",
        "Advantage, Part 2": "优势，第 2 部分",
        "All quarters equally often": "T 在各象限出现得一样多",
        "Your Frequent Quarter": "实际的高频象限",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "回答： ",
        "No answer": "未回答",
        "Top left": "左上",
        "Top right": "右上",
        "Bottom left": "左下",
        "Bottom right": "右下",
        "Too many errors for a reliable effect": "错误太多，无法得出可靠的效应"
    })
} satisfies TaskRuntimeCopyEntry
