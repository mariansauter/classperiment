import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "标出中点",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "尽可能准确地标出线段的中点，在那里点击一次。所有线段都用同一只手和同一种操作方式。重要的是估计得准，不必特别快。",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "每条线段出现之前，点击“就绪”后松开；片刻后线段出现，最多显示 10 秒。只有在线段上的第一次点击有效，而且不能更改。在课堂场次中，老师公布后才会显示讲解和结果。",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "尽可能准确地标出线段的中点。点击那里，会出现一个标记。可以拖动标记，或再次点击来移动它，然后选择“确认”。所有线段都用同一只手和同一种操作方式。重要的是估计得准，不必特别快。",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "每条线段出现之前，点击“就绪”后松开；片刻后线段出现，在第一次点击之前最多显示 10 秒。之后最多有 20 秒时间确认。在课堂场次中，老师公布后才会显示讲解和结果。",
        "4 practice lines, then 24 lines": "4 条练习线段，然后是 24 条线段"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "本任务需要鼠标、触控板、触控笔或触摸屏。",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "每条线段出现之前，点击“就绪”后松开；片刻后线段出现。点击一次，标出它的中点。先做 4 条练习线段，然后是 24 条线段。",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "每条线段出现之前，点击“就绪”后松开；片刻后线段出现。点击它的中点，会出现一个标记；可以移动标记，然后选择“确认”。先做 4 条练习线段，然后是 24 条线段。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the status line
        "Practice ": "练习 ",
        " of 4": " / 4",
        "Line ": "线段 ",
        " of 24": " / 24",
        "Marking recorded": "已记录标记",
        "No marking recorded": "未记录到标记",
        "Click or tap directly on the line": "请直接点击线段",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "请滚动或缩小页面，直到能看到整个灰色区域，然后再点击一次“就绪”。",
        // the field and its button (also the preview on the instructions page)
        "Task field": "任务区域",
        "Ready": "就绪",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "点击线段，需要时移动标记，然后确认。",
        "Confirm": "确认",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "接下来是 24 条线段，不提供准确性反馈。",
        "Start": "开始",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "线段显示期间，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。这条线段不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "线段显示期间，页面切到了后台，任务已暂停。这条线段不计入结果。准备好后请继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "Continue": "继续",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "线段二等分：中点与左右偏向",
        "You skipped the task. Your participation is counted.": "你跳过了本任务，但仍算作已参与。",
        "Your mean deviation from the true middle:": "你的标记与真正中点的平均偏差（占线段长度的比例）：",
        "% of the line length": "%",
        "(a leftward deviation in this round).": "（本轮偏左）。",
        "(a rightward deviation in this round).": "（本轮偏右）。",
        "(no lateral deviation in this round).": "（本轮没有左右偏差）。",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "这个数值只说明本次实验，不表明存在单侧空间忽视，也不表明任何其他神经心理学特征。",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "本次实验没有完整的结果：对于线段长度和位置的每种组合，4 个标记中至少要有 3 个有效，其中“就绪”在左侧和在右侧时各至少一个。",
        "Signed deviation": "带符号偏差",
        "of the line length; minus = left": "占线段长度；负值 = 偏左",
        "Absolute inaccuracy": "绝对偏差",
        "of the line length, without direction": "占线段长度，不分方向",
        "120 px lines": "120 px 线段",
        "180 px lines": "180 px 线段",
        "240 px lines": "240 px 线段",
        "signed deviation": "带符号偏差",
        "Valid markings:": "有效标记：",
        "of 24; no marking within 10 s:": "/ 24；10 秒内未标记：",
        "; technically interrupted:": "；因技术原因中断：",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "百分比以屏幕上各条线段的长度为基准；屏幕像素不等于厘米。"
    })
} satisfies TaskRuntimeCopyEntry
