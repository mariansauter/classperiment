import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "再认词语",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "先学习两份简短的词表，尽量记住这些词。然后判断每个测试词是否在其中一份词表中出现过。以完全相同的词为准；不确定时，选择你觉得更有可能的回答。不要做笔记。",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "点击“看到了”或“没看到”按钮，或按 F 键和 J 键回答。哪一侧代表“看到了”，练习开始前会显示。",
        "You have up to 6 seconds for each answer.": "每次回答最多有 6 秒时间。",
        "You have up to 10 seconds for each answer.": "每次回答最多有 10 秒时间。",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "词表显示期间，请让本页面保持在前台：页面切到后台或其他窗口切到前面，本次实验就会结束。在课堂场次中，老师公布后才会显示讲解和结果。",
        "2 practice words, then 2 lists of 12 words and 28 questions": "2 个练习词，然后是 2 份词表（每份 12 个词）和 28 个问题"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "看到了：左侧按钮。没看到：右侧按钮。",
        "Not seen: left button. Seen: right button.": "没看到：左侧按钮。看到了：右侧按钮。",
        "Seen: left button or F. Not seen: right button or J.": "看到了：左侧按钮或 F 键。没看到：右侧按钮或 J 键。",
        "Not seen: left button or F. Seen: right button or J.": "没看到：左侧按钮或 F 键。看到了：右侧按钮或 J 键。",
        "First a short practice: two words, then two practice decisions.": "先做一轮简短的练习：看两个词，然后做两次练习判断。",
        // the specification's buttons
        "Start practice": "开始练习",
        "Start main task": "开始正式任务",
        "Seen": "看到了",
        "Not seen": "没看到",
        // the specification's screens
        "Next list": "下一份词表",
        "Decide now for each word whether it appeared in the two lists.": "现在逐个判断：每个词是否在两份词表中出现过。",
        "Question ": "问题 ",
        " of 28": " / 28",
        "No answer recorded": "未记录到回答",
        "Practice decision ": "练习判断 ",
        " of 2": " / 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "两次练习的回答都已记录。",
        "One practice decision was not answered.": "有一次练习判断未回答。",
        "Neither practice decision was answered.": "两次练习判断都未回答。",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "接下来是两份词表。显示期间请让本页面保持在前台，否则本次实验会结束。",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面。这个问题不计入结果，也不会再次显示。准备好后请继续。",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，练习已暂停。两个练习词会重新显示。准备好后请继续。",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，练习已暂停。这次练习判断会重新显示。准备好后请继续。",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，任务已暂停。准备好后请继续。",
        // the specification's neutral continue page
        "Continue": "继续",
        "Run interrupted": "实验中断",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "词表显示期间，页面切到了后台，或其他窗口切到了前面。本次实验记为中断，不计入全班结果；词表不会再次显示。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM：语义词表与错误再认",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "实验中断：词表显示期间，页面切到了后台，或其他窗口切到了前面。本次实验不纳入分析，也不计入全班结果。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "Your difference for the theme words (theme studied minus not studied): ": "你在主题词上的差值（主题学过 − 未学过）： ",
        " points.": " 个百分点。",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "两种情况各只有两个主题词，这个数值每变动一级就是 50 个百分点，很不确定。",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "主题词的比较不完整；已有的回答逐个列出。",
        "You did not judge either of the two theme words of the studied lists as seen.": "学过的词表对应的两个主题词，你都没有判断为“看到了”。",
        // the specification's result headings and sub-labels
        "Studied words recognised": "学过的词：正确再认",
        "New control words judged as seen": "新的控制词：判断为“看到了”",
        "Never-shown theme words judged as seen": "从未显示的主题词：判断为“看到了”",
        "Theme studied before": "主题之前学过",
        "Theme not studied before": "主题之前未学过",
        " of ": " / ",
        "no valid answer": "无有效回答",
        "No answer in time:": "未及时回答：",
        " of 28": " / 28",
        "Not counted after an interruption:": "因中断不计入：",
        // the specification's resolution
        "Show the lists and test words": "查看词表和测试词",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "查看词表和主题词",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "四个主题词（已标出）从未在词表中显示：两个属于上面的词表，两个属于你没有学过的词表。",
        "List ": "词表 ",
        " · theme word ": " · 主题词 ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "四个主题词（已标出）从未在词表中显示。每个主题词都测试一次：其中两个对应的词表学过，另外两个没有学过。",
        "Word": "词",
        "From": "来源",
        "Your answer": "你的回答",
        "Theme word, never shown; list studied": "主题词，从未显示；学过该词表",
        "Theme word, never shown; list not studied": "主题词，从未显示；未学过该词表",
        "New (in neither list)": "新词（两份词表中都没有）",
        "Seen": "看到了",
        "Not seen": "没看到",
        "No answer in time": "未及时回答",
        "Not counted (interruption)": "不计入（中断）"
    })
} satisfies TaskRuntimeCopyEntry
