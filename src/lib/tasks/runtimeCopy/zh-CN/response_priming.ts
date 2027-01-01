import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "箭头与图案",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "每个试次中，屏幕中央的上方或下方会出现一个大箭头。尽可能又快又准地判断它指向哪边：左按 F 键，右按 J 键。用手机时，点击图片下方左侧或右侧的区域。",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "请一直注视屏幕中央。每次在大箭头出现之前，中央会短暂闪过一个小箭头，随后往往还有一个由线条组成的图案。小箭头不能告诉你大箭头指向哪边：只对大箭头作出反应。",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "先做 12 个有反馈的练习试次。之后是 168 个试次，分为两个区组，中间有短暂休息。最后是一个简短的部分，有 24 个关于小箭头的试次。整个任务大约需要 6 分钟。",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "12 个练习试次，之后 168 个试次（分 2 个区组），最后 24 个关于小箭头的试次",
        // the preview's captions and the fields' words
        "small arrow": "小箭头",
        "pattern": "图案",
        "large arrow (above or below)": "大箭头（上方或下方）",
        "left": "左",
        "right": "右"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "小箭头",
        "pattern": "图案",
        "large arrow (above or below)": "大箭头（上方或下方）",
        "left": "左",
        "right": "右",
        // the fields' accessible names
        "Left (F)": "左（F）",
        "Right (J)": "右（J）",
        // the question line of the identification part
        "Which way did the small arrow point?": "小箭头指向哪边？",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "请把设备放在平稳的表面上，或拿稳不动。屏幕亮度不要太低，任务期间不要改变亮度。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "刚才的短暂画面没能正常显示。请关闭其他窗口，或换一台设备再试。",
        "Turn off power-saving mode.": "请关闭省电模式。",
        "Try again": "重试",
        "Skip today": "今天跳过",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "刚才的短暂画面显示不稳定。请关闭其他窗口和省电模式，并让本页面保持在前台。",
        "Continue when you are ready.": "准备好后请继续。",
        "Continue": "继续",
        // the practice end (the score in its own text node)
        "Practice is over: ": "练习结束： ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " / 12 个试次正确。接下来是 168 个试次，分为两个区组，中间有短暂休息。从现在起，只有出错时才有反馈。",
        "Start the main part": "开始正式部分",
        "Repeat practice": "再练习一次",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "休息一下。第 1 区组已完成（共 2 个区组）。接下来仍然只对大箭头作出反应，尽可能又快又准。",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "快做完了。最后还有 24 个试次，任务有所不同。小箭头在每个试次中都出现过，有图案时也不例外。现在请留意中央的小箭头：每个试次结束后，会询问它指向哪边。如果没有看到，就猜一个。每次回答最多 4 秒，这里不需要追求速度，也不必对大箭头作出反应。",
        "Start the identification part": "开始辨认部分",
        "Done – thank you!": "已完成，谢谢！",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "准备开始…",
        "Practice · trial ": "练习 · 试次 ",
        " of 12": " / 12",
        "Identification · trial ": "辨认 · 试次 ",
        " of 24": " / 24",
        "Block ": "区组 ",
        " of 2 · trial ": " / 2 · 试次 ",
        " of 84": " / 84",
        // the feedback line
        "Correct": "正确",
        "Wrong direction": "方向错误",
        "Too early": "太早了",
        "Too slow": "太慢了",
        "No answer recorded": "未记录到回答",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "任务已暂停。",
        "The last trial does not count.": "上一个试次不计入结果。",
        "To continue, set the zoom back to how it was when this block began.": "请将缩放比例恢复到本区组开始时的状态，然后继续。",
        "Resume": "继续",
        // "End task" and its two dialogs, verbatim
        "End task": "结束任务",
        "End the task? Your answers so far will then not count towards the class result.": "结束任务？结束后，已有的回答不计入全班结果。",
        "End the identification part? Your answers from the main part stay saved.": "结束辨认部分？正式部分的回答仍会保存。",
        "Keep going": "继续做",
        "End": "结束",
        "The question about ending appears after this trial.": "本试次结束后会询问是否结束任务。"
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "箭头反应启动：可见与被掩蔽的启动刺激",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "屏幕每秒显示的画面少于 50 帧，因此无法可靠地呈现短暂的箭头。",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early. This round gives no priming effect.": "你提前结束了任务。这一轮无法得出启动效应。",
        "It does not count towards the class result.": "不计入全班结果。",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "无图案",
        "Pattern with the large arrow": "图案与大箭头同时出现",
        "Pattern before the large arrow": "图案先于大箭头出现",
        "opposite minus same direction": "方向相反 − 方向相同",
        "Small arrow identified – with pattern": "小箭头辨认正确率：有图案",
        "Small arrow identified – without pattern": "小箭头辨认正确率：无图案",
        "Large arrow correct": "大箭头正确率",
        " of ": " / ",
        // the table
        "Your response times (median, ms)": "你的反应时（中位数，ms）",
        "Condition": "条件",
        "same direction": "方向相同",
        "opposite direction": "方向相反",
        "difference": "差值",
        "no pattern": "无图案",
        "pattern with the large arrow": "图案与大箭头同时出现",
        "pattern before the large arrow": "图案先于大箭头出现",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "有效试次不足，无法得出你的数值：两种有图案的条件下，方向相同和方向相反各有 36 个试次，每种方向都至少需要 22 个在 1.5 秒内的正确反应。",
        "When the pattern came together with the large arrow, your median answer was ": "图案与大箭头同时出现时，小箭头与大箭头方向相反和相同这两种情况下，你的反应时中位数相差 ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " 毫秒：方向相反时更慢。",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " 毫秒：方向相反时更快。",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "图案与大箭头同时出现时，无论小箭头与大箭头方向相同还是相反，你的反应时中位数都一样。",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "有效试次不足，无法得出无图案时的数值（每个方向的 12 个试次中至少需要 6 个）。",
        "You identified the small arrow with the pattern correctly in ": "有图案时，你正确判断出小箭头方向的有 ",
        " trials (": " 个试次（",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%）。纯靠猜测，平均能对一半。正确次数较少并不说明你没有看到小箭头： ",
        " trials are too few for that.": " 个试次太少，不足以说明这一点。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "本设备之前做过此任务：你的数值会显示在这里，但只有第一次计入全班结果。",
        "You ended the part about the small arrow; there are no values for it.": "你结束了关于小箭头的部分，因此这一部分没有数值。"
    })
} satisfies TaskRuntimeCopyEntry
