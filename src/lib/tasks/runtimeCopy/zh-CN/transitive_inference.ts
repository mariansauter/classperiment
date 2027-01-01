import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "找出排序",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "六个虚构的名字有一个固定的排序。每次出现两个名字，选择排名更高的一个。开始时可以猜。学习阶段会有反馈，显示哪个名字排名更高。之后测试学过的和新的名字对，没有反馈。排序始终不变。不要做笔记。",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "点击左侧或右侧的卡片，或按 F 键（左）和 J 键（右）回答。每对名字最多显示 4 秒。没有“不知道”这个选项，也不能跳过某一对；可以随时点击“结束任务”结束。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "4 次练习比较，2 到 4 个学习区组（每个 20 次比较），然后是 48 次测试比较"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "先用另外两个名字做四次练习比较，不计入结果。",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "选择排名更高的名字：左侧卡片或 F 键，右侧卡片或 J 键。",
        "Choose the name that ranks higher: tap its card.": "选择排名更高的名字：点击它的卡片。",
        // the specification's buttons
        "Start practice": "开始练习",
        "Start learning": "开始学习",
        "Start test": "开始测试",
        // the specification's counters
        "Practice comparison ": "练习比较 ",
        " of 4": " / 4",
        "Learning block ": "学习区组 ",
        " of at most 4": " / 最多 4",
        "Comparison ": "比较 ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · 比较 ",
        " of 20": " / 20",
        " of 48": " / 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "正确： ",
        " ranks higher.": " 排名更高。",
        "No answer. ": "未回答。 ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "稍作休息。即将开始学习区组 ",
        " of at most 4 follows in a moment.": " （最多 4 个）。",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "练习结束。现在进入学习阶段，出现的是排序中的六个名字。",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "每次回答后都会显示哪个名字排名更高。共有 2 到 4 个学习区组，每个 20 次比较。",
        // the end of learning, called neutrally
        "The learning phase is over.": "学习阶段结束。",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "接下来是 48 次比较，没有反馈。有些名字对在学习阶段见过，有些是新的。和之前一样，选择排名更高的名字；排序不变。不确定时，也要尽力判断。",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，练习已暂停。这次练习比较会重新显示。准备好后请继续。",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，练习已暂停。接下来是下一次练习比较。准备好后请继续。",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，练习已暂停。练习部分已经做完。准备好后请继续。",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面，因此本次实验不计入全班结果；你仍会看到自己的结果。准备好后请继续。",
        "Continue": "继续",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "结束后，本次实验不完整。结束任务？",
        "End task": "结束任务",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "传递性推理：学习隐藏的顺序",
        "You ended the task early. This run gives no transfer value.": "你提前结束了任务，这一次得不出迁移值。",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "本次实验中断了：比较过程中，页面切到了后台，或其他窗口切到了前面，或打开了结束任务的对话框。本次实验不计入全班结果；你的数值只说明这一次。",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "已达到学习标准。",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "在规定的区组内没有达到学习标准。因此，测试值反映的排序可能还没有学牢。",
        "Learning blocks completed:": "完成的学习区组：",
        "Block ": "区组 ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": "： ",
        " of 20 correct": " / 20 正确",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "未回答的比较太多：",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " / 48 次测试比较未回答。测试值只显示给你本人，仅作描述。",
        "Untrained inner pairs": "未训练的内部名字对",
        "correct: ": "正确： ",
        " of 24": " / 24",
        "Trained neighbouring pairs": "训练过的相邻名字对",
        " of 10": " / 10",
        "Untrained pairs with an endpoint": "未训练的含端点名字对",
        " of 14": " / 14",
        "First encounter with each inner pair": "首次遇到各内部名字对",
        "correct out of 3 – very few comparisons, very uncertain": "3 次中的正确次数；比较次数很少，很不确定",
        "Rank distance": "排序距离",
        "Distance 2: ": "距离 2： ",
        "Distance 3: ": "距离 3： ",
        "Accuracy at distance 3 minus distance 2:": "正确率，距离 3 − 距离 2：",
        " points": " 个百分点",
        "Time of correct answers (median): distance 2 ": "正确回答的用时（中位数）：距离 2 ",
        " ms, distance 3 ": " ms，距离 3 ",
        " ms; distance 2 minus distance 3: ": " ms；距离 2 − 距离 3： ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "三个内部名字对的正确回答不够多，无法比较用时。",
        "No answer within 4 s:": "4 秒内未回答：",
        " of 48": " / 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "这些数值只说明这一次实验，既不是诊断，也不是成绩；仅凭这项任务无法判断排序是怎样学会的。",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "查看排序",
        "highest rank": "排名最高",
        "lowest rank": "排名最低"
    })
} satisfies TaskRuntimeCopyEntry
