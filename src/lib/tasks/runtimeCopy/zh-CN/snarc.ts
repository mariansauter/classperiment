import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "偶数还是奇数？",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "每个试次中，屏幕中央会出现一个数字。尽可能又快又准地判断它是偶数还是奇数。",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "两种回答一个对应左侧，一个对应右侧。任务分为两个部分，第一部分之后左右对调。每个部分之前会显示对应关系，并有 8 个带反馈的练习试次。",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "用笔记本电脑时，左手食指放在 F 键上，右手食指放在 J 键上，不要使用鼠标。用手机时，双手竖屏握持，左手拇指点击左侧区域，右手拇指点击右侧区域。",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "总共 160 个试次。整个任务大约需要 5 分钟。"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "左（F）",
        "right (J)": "右（J）",
        "Which side is even and which is odd is shown before each part.": "每个部分之前会显示哪一侧是偶数，哪一侧是奇数。",
        // the progress line
        "Get ready …": "准备开始…",
        "Practice · trial ": "练习 · 试次 ",
        " of 8": " / 8",
        "Part ": "部分 ",
        " of 2 · trial ": " / 2 · 试次 ",
        " of 80": " / 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "偶数",
        "odd": "奇数",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "左侧，F 键：偶数 · 右侧，J 键：奇数",
        "Left side – key F: odd · Right side – key J: even": "左侧，F 键：奇数 · 右侧，J 键：偶数",
        "Left field – left thumb: even · Right field – right thumb: odd": "左侧区域，左手拇指：偶数 · 右侧区域，右手拇指：奇数",
        "Left field – left thumb: odd · Right field – right thumb: even": "左侧区域，左手拇指：奇数 · 右侧区域，右手拇指：偶数",
        // the screens, verbatim
        "Part 1 of 2": "部分 1 / 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "尽可能又快又准地作出反应。先做 8 个有反馈的练习试次。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        "Practice is over: ": "练习结束： ",
        " of 8 correct. Part ": " / 8 正确。现在开始第 ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " 部分（共 2 个部分）：80 个试次，对应关系与练习时相同。从现在起，只有出错时才有反馈。",
        "Please answer with the keys F and J, not with the mouse.": "请用 F 键和 J 键反应，不要用鼠标。",
        "Start part 1": "开始第 1 部分",
        "Start part 2": "开始第 2 部分",
        "Repeat practice": "再练习一次",
        "Part 1 is done – take a short break. Now the assignment switches:": "第 1 部分已完成，休息一下。接下来左右对调：",
        "You first practise 8 trials with feedback again.": "同样先做 8 个有反馈的练习试次。",
        "Done – thank you!": "已完成，谢谢！",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "正确",
        "Wrong": "错误",
        "Too slow": "太慢了",
        "Too early": "太早了",
        "Left: even · Right: odd": "左：偶数 · 右：奇数",
        "Left: odd · Right: even": "左：奇数 · 右：偶数",
        "Too early – wait until the digit appears.": "太早了，请等数字出现后再反应。",
        // the pause page, verbatim
        "The task is paused.": "任务已暂停。",
        "The last trial does not count.": "上一个试次不计入结果。",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "请确保浅灰色的数字区域和两个反应区域完整可见，然后点击“继续”。",
        "Resume": "继续",
        // "End task" and its dialog, verbatim
        "End task": "结束任务",
        "End the task? Your answers so far will then not count towards the class result.": "结束任务？结束后，已有的回答不计入全班结果。",
        "Keep going": "继续做",
        "End": "结束",
        "The question about ending appears after this trial.": "本试次结束后会询问是否结束任务。"
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "SNARC 效应：奇偶判断中的数字与空间",
            "You skipped the task.": "你跳过了本任务。",
            "Your participation is counted.": "你仍算作已参与。",
            "You ended the task early. This round gives no slope.": "你提前结束了任务。这一轮无法得出斜率。",
            "It does not count towards the class result.": "不计入全班结果。",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "你的斜率",
            "per number step": "数字每增加 1",
            "Large minus small digits": "大数字 − 小数字",
            "Correct": "正确",
            "Response time (median)": "反应时（中位数）",
            "missing": "缺失",
            // the personal figure
            "right minus left (ms)": "右 − 左（ms）",
            "Digit": "数字",
            "Above 0: faster on the left · below 0: faster on the right": "大于 0：左侧更快 · 小于 0：右侧更快",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "数字每增加 1，右侧的反应相对于左侧平均加快 ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " 毫秒：较小的数字，左侧相对较快；较大的数字，右侧相对较快。",
            "With every number one step larger, the left side gained ": "数字每增加 1，左侧的反应相对于右侧平均加快 ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " 毫秒：这与习惯从左向右阅读的人的典型模式相反。",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "你的左右差异与数字大小无关（斜率 0.0）。",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "仅凭 160 个试次得出的单个数值很不确定：再做一轮，数值很可能明显不同；即使效应确实存在，也有不少人会偶然表现出相反的方向。",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "有效反应不足，无法得出你的斜率：每个数字在左右两侧各需要至少 5 次反应时在 200 到 1,500 毫秒之间的正确反应。",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "本设备之前做过此任务：你的数值会显示在这里，但只有第一次计入全班结果。",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "你大多用鼠标或触控笔作出反应。指针在两个区域之间移动，会改变左右两侧的反应时。",
            "That is why this round does not count towards the class result.": "因此这一轮不计入全班结果。"
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "各数字的右 − 左差值及拟合直线，斜率 ",
            " ms per number step": " ms（数字每增加 1）"
        }
    )
} satisfies TaskRuntimeCopyEntry
