import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "是词还是非词？",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "两个字母串会先后短暂出现。只判断第二个字母串是不是真正的词。",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "请注视中央的加号。先短暂出现一个词，然后出现需要判断的字母串。如果第二个字母串是真正的词，选择“词”；如果不是，选择“非词”。反应要尽可能又快又准。不需要记住任何内容。",
        "Use the left button for Word and the right button for Nonword.": "“词”用左侧按钮，“非词”用右侧按钮。",
        "Place one finger on F for Word and one on J for Nonword.": "一根手指放在 F 键上（词），另一根放在 J 键上（非词）。",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "先做 12 个练习试次，会提示是否正确。然后是 96 个测试试次。",
        "Total trials: 96 in 3 blocks": "试次总数：96，分为 3 个区组",
        "Word": "词", "Nonword": "非词", "Left": "左", "Right": "右",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "先做 12 个练习试次，会提示是否正确。然后是 96 个测试试次。",
        "Start practice": "开始练习",
        "Skip today": "今天跳过",
        "Practice": "练习",
        "Correct": "正确",
        "Too slow": "太慢了",
        "Wrong – word": "错误：应为“词”",
        "Wrong – nonword": "错误：应为“非词”",
        "The task paused while the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "练习结束。测试中不再提示每次反应是否正确。按键和按钮保持不变。",
        "Start test": "开始测试",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "请再看一遍对应关系：F 键 / 左侧表示“词”；J 键 / 右侧表示“非词”。",
        "Repeat practice once": "再练习一次",
        "The task does not fit safely today. You can follow the class discussion.": "从练习来看，今天还不适合做这个任务，任务到此结束。你仍然可以参加课堂讨论。",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        "Done. Thank you.": "已完成，谢谢。",
        "Word": "词", "Nonword": "非词", "Left": "左", "Right": "右",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "区组 ",
        " of 3": " / 3",
        " of 96": " / 96",
        " of 12": " / 12",
        "Trial ": "试次 "
    }),
    summary: section({
        "Semantic priming": "语义启动",
        "Priming effect": "启动效应",
        "unrelated − related": "无关 − 相关",
        "run skipped": "本次已跳过",
        "practice not passed": "练习未通过",
        "too few usable responses": "可用反应太少",
        "accuracy below 80 %": "正确率低于 80%",
        "Related": "相关",
        "Unrelated": "无关",
        "Accuracy": "正确率",
        "Accuracy:": "正确率：",
        "Nonwords": "非词",
        "Overall accuracy": "总正确率",
        "Timeouts: ": "超时： "
    })
} satisfies TaskRuntimeCopyEntry
