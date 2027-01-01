import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "两个词和一个圆点",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "请注视中央的标记。随后出现两个词。圆点一出现，就尽可能又快又准地判断它在左侧还是右侧。不必评价词语。",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "圆点在左侧时，按 F 键或点击左侧区域；在右侧时，按 J 键或点击右侧区域。最多有 1.5 秒时间，只计第一次反应。",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "先练习 8 次，有反馈。在课堂场次中，老师公布后才会显示讲解和结果。",
        "8 practice trials, then 96 trials in 2 blocks": "8 个练习试次，然后 96 个试次，分 2 个区组",
        // the example on the instructions page
        "Two words": "两个词",
        "Then a dot: here on the left": "然后出现圆点：这里在左侧",
        "left": "左",
        "right": "右"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "两个词",
        "Then a dot: here on the left": "然后出现圆点：这里在左侧",
        // the answer areas (the specification's sides)
        "left": "左",
        "right": "右",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "请注视中央的标记。随后出现两个词。圆点一出现，就尽可能又快又准地判断它在左侧还是右侧。不必评价词语。",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "圆点在左侧时，按 F 键或点击左侧区域；在右侧时，按 J 键或点击右侧区域。",
        "Some words relate to fear, conflict and pain. You can skip the task.": "有些词语涉及恐惧、冲突和疼痛。可以跳过本任务。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the status line
        "Get ready …": "准备开始…",
        "Practice trial ": "练习试次 ",
        " of 8": " / 8",
        "Trial ": "试次 ",
        " of 96": " / 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "正确",
        "The dot was on the left.": "圆点在左侧。",
        "The dot was on the right.": "圆点在右侧。",
        "No answer recorded": "未记录到回答",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "练习结束。接下来是 96 个试次，分两个区组，做完 48 个后休息一下。从现在起不再显示反馈。",
        "Start 96 trials": "开始 96 个试次",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "在此结束任务",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "在此结束任务？已有的回答会保存，但本轮得不出差值。",
        "Continue the task": "继续任务",
        "End the task": "结束任务",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "请确认灰色区域和左右两个反应区域都完整可见，然后继续。",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "情绪点探测任务：方法演示",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early. This round gives no difference value.": "你提前结束了任务，本轮得不出差值。",
        "Your difference in this round:": "你在本轮的差值：",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "（圆点在中性词位置 − 在情绪词位置）。它只反映这一轮的情况，不能说明个人的焦虑程度。",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "无法比较：四种组合中有一种的有效正确反应不足 16 次。",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "要得出两个区组的数值，每个区组的每种组合至少需要 8 次有效的正确反应。",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "每对词中，一个是情绪词（消极），另一个是中性词。一致：圆点出现在情绪词原来的位置。不一致：圆点出现在中性词原来的位置。两种情况出现得一样多。差值为正，表示本轮中对情绪词位置上的圆点反应更快；零和负值同样是有效的结果。",
        "Difference": "差值",
        "incongruent minus congruent": "不一致 − 一致",
        "Block 1": "区组 1",
        "Block 2": "区组 2",
        "Block 1 (ms)": "区组 1（ms）",
        "Block 2 (ms)": "区组 2（ms）",
        "difference in block 1": "区组 1 的差值",
        "difference in block 2": "区组 2 的差值",
        "Correct answers": "正确反应",
        "of": "/",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "每种组合的反应时中位数（150 到 1500 ms 的正确反应），以及有效反应数 / 已呈现试次数和两个区组各自的中位数。“一致”是前两行的平均数，“不一致”是后两行的平均数。",
        "Combination": "组合",
        "Median": "中位数",
        "Valid": "有效反应",
        "Emotional left, dot left": "情绪词在左，圆点在左",
        "Emotional right, dot right": "情绪词在右，圆点在右",
        "Emotional left, dot right": "情绪词在左，圆点在右",
        "Emotional right, dot left": "情绪词在右，圆点在左",
        "congruent": "一致",
        "incongruent": "不一致",
        "Correct answers when the dot was at the emotional word:": "圆点在情绪词位置时的正确率：",
        ", at the neutral word:": "，在中性词位置时：",
        ". Errors:": "。错误数：",
        ", no answer within 1.5 seconds:": "，1.5 秒内未回答：",
        ", too early (under 150 ms):": "，太早（低于 150 ms）：",
        ", technically disturbed:": "，技术故障："
    })
} satisfies TaskRuntimeCopyEntry
