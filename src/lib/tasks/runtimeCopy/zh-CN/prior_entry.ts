import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "先后还是同时？",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "每个试次中，十字的左右两侧各有一个方框。一个方框里会出现圆形，另一个方框里会出现正方形，两者可能稍有先后，也可能完全同时。",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "在这之前，其中一个方框会被标记：它的边框会短暂变粗。标记与哪个图形先出现无关：被标记方框里的图形先出现的次数，与另一个图形一样多。",
        "Keep your eyes on the cross in the middle during a trial.": "每个试次中请注视中央的十字。",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "任务分为两个部分。一个部分判断哪个图形先出现：圆形按 F 键，正方形按 J 键。另一个部分判断两个图形是否同时出现：同时按 F 键，先后按 J 键。用手机时，点击方框下方的两个区域。",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "不需要追求速度，每次回答有 2.5 秒。不确定时，凭感觉选择。",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "每个部分之前有 4 个带反馈的练习试次，之后是 54 个没有反馈的试次。整个任务大约需要 5 分钟。",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "圆形和正方形会出现，可能有先后，也可能同时。"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "圆形",
        "Square": "正方形",
        "Same time": "同时",
        "In sequence": "先后",
        "A circle and a square appear – one after the other or at the same time.": "圆形和正方形会出现，可能有先后，也可能同时。",
        // the question line of a part
        "Which shape came first?": "哪个图形先出现？",
        "Did both come at the same time?": "两个图形是同时出现的吗？",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "部分 ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " / 2：哪个图形先出现？圆形先出现按 F 键，正方形先出现按 J 键，或点击对应的区域。如果觉得是同时出现的，就凭感觉选择。",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " / 2：两个图形是同时出现的吗？同时按 F 键，先后按 J 键，或点击对应的区域。",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "每个试次中请注视十字。方框的短暂标记与先后顺序无关。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the practice end (the score in its own text node)
        "Practice is over: ": "练习结束： ",
        " of 4 correct. Now 54 trials follow without feedback.": " / 4 正确。接下来是 54 个没有反馈的试次。",
        "Start part 1": "开始第 1 部分",
        "Start part 2": "开始第 2 部分",
        "Repeat practice": "再练习一次",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "第 1 部分已完成。接下来换一个问题。",
        "Done – thank you!": "已完成，谢谢！",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "准备开始…",
        " of 2 · practice · trial ": " / 2 · 练习 · 试次 ",
        " of 4": " / 4",
        " of 2 · trial ": " / 2 · 试次 ",
        " of 54": " / 54",
        // the feedback line
        "Correct": "正确",
        "The circle came first.": "圆形先出现。",
        "The square came first.": "正方形先出现。",
        "Both came at the same time.": "两个图形同时出现。",
        "They came one after the other.": "两个图形先后出现。",
        "No answer recorded": "未记录到回答",
        "Too early – wait for both shapes": "太早了，请等两个图形都出现",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "请确保灰色区域和两个反应区域完整可见，然后继续。",
        "Continue": "继续",
        // "End task" and its dialog, verbatim
        "End task": "结束任务",
        "End the task? Your answers so far will then not count towards the class result.": "结束任务？结束后，已有的回答不计入全班结果。",
        "Keep going": "继续做",
        "End": "结束",
        "The question about ending appears after this trial.": "本试次结束后会询问是否结束任务。"
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "优先进入效应：时序判断与同时性判断",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early.": "你提前结束了任务。",
        "This round does not count towards the class result.": "这一轮不计入全班结果。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "判断先后：偏向被标记图形的偏移量",
        "Simultaneity: shift towards the marked shape": "判断是否同时：偏向被标记图形的偏移量",
        "At 0 ms: marked shape chosen first": "时间差为 0 ms 时，选择被标记图形先出现的比例",
        "Order correct at 100 and 133 ms": "时间差为 100 和 133 ms 时，先后判断正确率",
        "missing": "缺失",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "你在各时间差下的回答",
        "Onset difference:": "时间差：",
        "marked shape first (+) or later (−) (ms)": "被标记图形先出现（+）或后出现（−）（ms）",
        "Marked shape first": "回答“被标记图形先出现”",
        "Answer ‘same time’": "回答“同时”",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "两个图形同时出现时，你选择被标记方框里的图形先出现的试次占 ",
        " % of the trials.": "%。",
        "Across all onset differences, you chose the marked shape as if it had come ": "综合所有时间差，你的先后判断相当于被标记图形的出现时间偏移了 ",
        " ms earlier.": " 毫秒（更早出现）。",
        " ms later.": " 毫秒（更晚出现）。",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "综合所有时间差，你的先后判断既不偏向被标记图形，也不偏向另一个图形。",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "平均来看，你回答“同时”的中心位置大约对应两个图形相差 ",
        " ms later": " 毫秒，被标记图形出现较晚",
        " ms earlier": " 毫秒，被标记图形出现较早",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "平均来看，你回答“同时”的中心位置大约对应两个图形完全同时出现。",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "有效回答不足，无法得出你的先后判断数值：每个时间差至少需要 3 个，54 个中总共至少需要 40 个。",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "无法得出你的先后判断数值：时间差较大（100 和 133 毫秒）时，你选中真正先出现的图形的比例太低（低于 75%）。可能是把两个按键弄反了。",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "无法得出你的先后判断数值：这一部分进行期间，设备的帧率发生了变化，各个时间差因此不再可比。",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "有效回答不足，无法得出你“判断是否同时”的数值：每个时间差至少需要 3 个，54 个中总共至少需要 40 个。",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "无法得出你“判断是否同时”的数值：时间差较小和较大时，你选择“同时”的次数差不多，因此无法确定中心位置。",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "无法得出你“判断是否同时”的数值：这一部分进行期间，设备的帧率发生了变化，各个时间差因此不再可比。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "本设备之前做过此任务：你的数值会显示在这里，但只有第一次计入全班结果。"
    })
} satisfies TaskRuntimeCopyEntry
