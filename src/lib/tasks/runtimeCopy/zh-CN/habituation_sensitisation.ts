import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "箭头指向哪边？",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "屏幕中央会短暂出现一个小箭头。尽可能又快又准地判断它指向哪边：左按 F 键，右按 J 键；用手机或平板时，点击图片下方左侧或右侧的区域。边缘有时会短暂出现图形。它们与任务无关，只看箭头。任务包括一轮简短的练习和三个部分，中间有休息，大约需要六分钟。",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "8 practice trials, then 3 parts with 180 trials in all": "8 个练习试次，然后是 3 个部分，共 180 个试次",
        // the example on the instructions page
        "A cross in the middle": "中央有一个十字",
        "Then the arrow: here to the left (F)": "然后出现箭头：这里向左（F）",
        "left": "左",
        "right": "右"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "中央有一个十字",
        "Then the arrow: here to the left (F)": "然后出现箭头：这里向左（F）",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "屏幕中央会短暂出现一个小箭头。尽可能又快又准地判断它指向哪边：左按 F 键，右按 J 键；用手机或平板时，点击图片下方左侧或右侧的区域。边缘有时会短暂出现图形。它们与任务无关，只看箭头。任务包括一轮简短的练习和三个部分，中间有休息，大约需要六分钟。",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "最后一部分中，会短暂出现几次较大的深色色块（每次只变化一次，不闪烁）。可以跳过本任务。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the answer fields
        "left": "左",
        "right": "右",
        // the status line (updated between two trials only)
        "Practice": "练习",
        " of 8": " / 8",
        "Part 1 of 3": "部分 1 / 3",
        " of 96": " / 96",
        "Part 2 of 3": "部分 2 / 3",
        " of 36": " / 36",
        "Part 3 of 3": "部分 3 / 3",
        " of 48": " / 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "正确",
        "Wrong side": "左右选反了",
        "Too slow": "太慢了",
        "Too early": "太早了",
        "No answer recorded": "未记录到回答",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "现在开始第 1 部分（共 3 个部分）：96 个试次，没有反馈。只看箭头。",
        "Start part 1": "开始第 1 部分",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "练习中有几次反应错误。提醒一下：箭头向左按 F 键（左侧区域），箭头向右按 J 键（右侧区域）。",
        "Practise again": "再练习一次",
        "Continue to part 1": "进入第 1 部分",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "第 1 部分已完成。休息一下。第 2 部分（共 3 个部分）有 36 个试次，做法相同：只看箭头。",
        "Start part 2": "开始第 2 部分",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "第 2 部分已完成。第 3 部分（共 3 个部分）有 48 个试次，做法相同。在前后两次箭头出现之间，屏幕中央有时会短暂出现一个色块，无需反应。",
        "Start part 3": "开始第 3 部分",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "图片和反应区域没有完整显示。请滚动页面，使两者完整可见，或将设备转为竖屏，或放大窗口。然后继续。",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "任务短暂中断（页面在后台或窗口发生变化）。本试次不计入结果。接下来是下一个试次。",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "任务短暂中断（页面在后台或窗口发生变化）。接下来是下一个试次。",
        "Continue": "继续",
        // the end dialog (the specification's)
        "End task": "结束任务",
        "End the task? Your answers so far are saved but only partly evaluated.": "结束任务？已有的回答会保存，但只有一部分纳入分析。",
        "Continue the task": "继续任务",
        "The dialog opens after this trial.": "本试次结束后会打开对话框。",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "最后一个问题：在这一次之前，你做过这个任务（判断箭头，边缘会出现图形）吗？今天做过，或只是体验过，也算。",
        "Yes": "是",
        "No": "否",
        "Not sure": "不确定",
        "Done": "完成",
        "Skip question": "跳过此题",
        "Thank you! Your answers are saved.": "谢谢！你的回答已保存。"
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "习惯化与敏感化：重复图形造成的分心",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early.": "你提前结束了任务。",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "本设备之前已显示过此任务。这种情况单独计数，不计入全班结果。",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "开始时图形造成的减慢（环节 1）",
        "Slowing at the end of part 1 (section 4)": "第 1 部分结束时的减慢（环节 4）",
        "Decrease in slowing (section 1 minus 4)": "减慢量的下降（环节 1 − 环节 4）",
        "New minus familiar shape (part 2)": "新图形 − 熟悉图形（第 2 部分）",
        "After the large minus after the small patch (part 3)": "大色块之后 − 小色块之后（第 3 部分）",
        "Correct answers": "正确反应",
        "Typical response time without a shape (median)": "无图形时的典型反应时（中位数）",
        "not reached (task ended earlier)": "未进行（任务提前结束）",
        "not available (too few valid answers)": "无法计算（有效反应太少）",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "图形造成的减慢（有图形时的反应时减去无图形时的反应时，单位 ms）：第 1 部分按环节，第 2 部分按熟悉图形和新图形，第 3 部分按小色块之后和大色块之后。虚线表示零。",
        "Your slowing by the shape per part (ms)": "各部分中图形造成的减慢（ms）",
        "familiar": "熟悉",
        "new": "新",
        "after small": "小色块后",
        "after large": "大色块后",
        "Part 1": "第 1 部分",
        "Part 2": "第 2 部分",
        "Part 3": "第 3 部分",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "第 1 部分，环节 1",
        "Part 1, section 2": "第 1 部分，环节 2",
        "Part 1, section 3": "第 1 部分，环节 3",
        "Part 1, section 4": "第 1 部分，环节 4",
        "Part 2, familiar shape": "第 2 部分，熟悉图形",
        "Part 2, new shape": "第 2 部分，新图形",
        "Part 3, after the small patch": "第 3 部分，小色块之后",
        "Part 3, after the large patch": "第 3 部分，大色块之后",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "个人数值只来自少量试次，波动很大；出现负值并不是出错。"
    })
} satisfies TaskRuntimeCopyEntry
