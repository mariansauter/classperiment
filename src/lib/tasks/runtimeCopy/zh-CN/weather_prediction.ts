import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "根据线索预测天气",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "每个画面会出现几张卡片，预测接下来是晴天还是雨天，并从反馈中学习其中的关系。同样的卡片可能对应不同的天气，所以要找出从长远看可能性更大的预测。不要做笔记。",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "F 键对应左侧的选项，J 键对应右侧的选项，也可以直接点击选项。不确定时也要选一个。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "4 个练习试次，然后是 112 次预测，分 4 个区组，前三个区组之后各休息一次"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "晴天",
        "Rain": "雨天",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "先用一张星形卡片做四个练习试次，不计入结果。",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "F 键对应左侧的选项，J 键对应右侧的选项，也可以直接点击选项。",
        "Tap the answer Sun or Rain.": "点击“晴天”或“雨天”。",
        // the specification's buttons
        "Start 4 practice trials": "开始 4 个练习试次",
        "Start 112 predictions": "开始 112 次预测",
        "Continue": "继续",
        "End task": "结束任务",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "练习试次 ",
        " of 4": " / 4",
        "Prediction ": "预测 ",
        " of 112": " / 112",
        // the specification's feedback
        "Today: Sun": "今天：晴天",
        "Today: Rain": "今天：雨天",
        "Your prediction was right": "预测对了",
        "It turned out differently today": "今天的天气与预测不同",
        "No prediction made": "没有作出预测",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "练习结束。接下来是 112 次预测，使用另外四张卡片。",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "每次预测后会显示当天的天气。完成 28、56 和 84 次预测后各休息一次。",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "休息一下。准备好后点击“继续”。",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "页面切到了后台，或其他窗口切到了前面，练习已暂停。这个练习试次会重新显示。",
        "Run interrupted": "实验中断",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "预测期间，页面切到了后台，其他窗口切到了前面，或者窗口大小或缩放比例发生了变化。本次实验因此在这里结束，不计入全班结果。",
        "The run will remain incomplete and will give no learning curve. End the task?": "本次实验将不完整，无法得出学习曲线。结束任务？",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "概率类别学习：天气预测",
        "You ended the task early. This run gives no learning curve.": "你提前结束了任务，本次实验没有学习曲线。",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "本次实验中断了：预测期间，页面切到了后台，其他窗口切到了前面，或者窗口大小或缩放比例发生了变化。本次实验不计入全班结果；你的数值只说明这一次。",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "本设备之前已开始过此任务（这一次是重复学习）。这一次单独计数，不计入全班结果。",
        // the specification's figure title
        "Choice of the more frequent category": "选择较常见的类别",
        "Your choices of the more frequent category per block": "你在各区组中选择较常见类别的情况",
        "Block ": "区组 ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "： ",
        " of ": " / ",
        "no value": "无数值",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "还没有完整的学习曲线：每个区组至少需要 18 个已回答的试次，两种天气同样常见的试次不算在内。",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "这里只统计有较常见类别的十二种组合：只要预测的是这组卡片较常对应的天气，就算符合，不论当天实际天气如何。",
        "Block 4 minus block 1": "区组 4 − 区组 1",
        "points": "百分点",
        "choice of the more frequent category": "选择较常见类别的比例",
        "Hits on the actual weather": "猜中实际天气的比例",
        " answered predictions": " 次已回答的预测",
        "only for a complete run with at least 84 answered predictions": "仅在实验完整且至少回答了 84 次预测时显示",
        "No prediction in time": "未及时预测",
        "of ": "共显示 ",
        " predictions shown": " 次预测",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "如果始终选择较常见的类别（两种 50/50 的组合始终选同一个），在每一套预先排好的顺序中都恰好猜中 112 天中的 76 天，即 ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "%。所以，好的预测在某一天仍然可能出错。",
        "On the two 50/50 combinations (16 predictions): Sun ": "两种 50/50 的组合（16 次预测）：晴天 ",
        ", Rain ": "，雨天 ",
        ", no prediction ": "，未预测 ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "这些数值只说明这一次实验，既不是诊断，也不是成绩，也不衡量记忆能力。",
        // the specification's button and the table
        "View the probability table": "查看概率表",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "每种组合出现了 8 次。表中列出其中有多少次是晴天、哪种天气较常见，以及你的预测。卡片的位置与你屏幕上的相同。",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "每种组合计划出现 8 次。表中列出其中计划有多少次是晴天、哪种天气较常见，以及你在实验结束前作出的预测。卡片的位置与你屏幕上的相同。",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "圆形",
        "triangle": "三角形",
        "square": "正方形",
        "plus": "加号",
        "Your symbols for cues 1 to 4:": "线索 1 到 4 在你屏幕上的符号：",
        "Cards": "卡片",
        "Sun of 8": "8 次中的晴天",
        "More frequent": "较常见",
        "Your predictions": "你的预测",
        "Sun": "晴天",
        "Rain": "雨天",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "这种组合中，两种天气同样常见。",
        "Sun ": "晴天 ",
        " · Rain ": " · 雨天 ",
        " · none ": " · 未预测 ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "线索 1 到 4 所用的符号因人而异（24 种平衡的分配方式），个人结果中显示的是本人的符号。每种组合出现 8 次；56 天是晴天，56 天是雨天。",
        "Cues present": "出现的线索",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "线索 ",
        "Cues ": "线索 ",
        "P(sun)": "P（晴天）",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "线索 1 和 2 指向雨天，线索 3 和 4 指向晴天，其中线索 1 和 4 的作用最强。权重 −2、−1、+1 和 +2 只用于编制概率表：P（晴天）=（4 + 权重之和）/ 8。"
    })
} satisfies TaskRuntimeCopyEntry
