import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "记忆中的颜色",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "记住各种颜色及其位置。短暂停顿后，其中一个位置会突出显示。在色环上尽可能准确地选出该位置原来的颜色，并确认选择。准确比快更重要。每次最多有 8 秒时间。",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "先试用一次色环，再做 6 个练习试次。在课堂场次中，老师公布后才会显示讲解和结果。",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "1 次试用，6 个练习试次，然后是 48 个试次，分 2 个区组"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "本任务需要能够分辨颜色。你可以跳过本任务。",
        "Start": "开始",
        "Skip task": "跳过任务",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "先试用一下色环。这一次目标颜色会一直显示。点击与它相同的色调，然后选择“确认颜色”。",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "也可以沿着色环拖动。使用键盘时，方向键从色环顶端开始小步移动选择，同时按住 Shift 键则步幅更大；按 Enter 键或空格键确认。",
        "Get ready …": "准备开始…",
        "Try-out": "试用",
        "Practice": "练习",
        "Block ": "区组 ",
        " of 2": " / 2",
        "Colour wheel": "色环",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "用方向键选择颜色，按 Enter 键或空格键确认。",
        "Confirm colour": "确认颜色",
        "Target": "目标颜色",
        "Your colour": "你选的颜色",
        "Deviation: ": "偏差： ",
        "° on the colour wheel": "°（色环上）",
        "No confirmed colour recorded": "未记录到已确认的颜色",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "请在 8 秒内从色环上选出颜色并确认。",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "接下来是 6 个练习试次，时间安排与正式任务相同。每个试次后会显示目标颜色、你选的颜色和偏差。",
        "Start practice": "开始练习",
        "Now 48 trials follow. You will get a summary only at the end.": "接下来是 48 个试次。全部完成后才会显示结果摘要。",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Continuous colour report: two or six colours": "连续颜色报告：两种或六种颜色",
        "Continuous colour report: two or four colours": "连续颜色报告：两种或四种颜色",
        "You skipped the task. Your participation is counted.": "你跳过了本任务，但仍算作已参与。",
        "Your additional deviation with 6 colours is": "你在 6 种颜色时增加的偏差为",
        "Your additional deviation with 4 colours is": "你在 4 种颜色时增加的偏差为",
        ": the mean deviation on the colour wheel with six colours minus that with two.": "，即六种颜色时在色环上的平均偏差，减去两种颜色时的平均偏差。",
        ": the mean deviation on the colour wheel with four colours minus that with two.": "，即四种颜色时在色环上的平均偏差，减去两种颜色时的平均偏差。",
        "This describes this run; a short run does not show a fixed number of memory slots.": "这只说明本次实验；一次简短的实验不能说明记忆有固定数量的槽位。",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "要进行比较，两种颜色至少需要 16 个、六种颜色也至少需要 16 个已确认且技术上有效的回答。",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "要进行比较，两种颜色至少需要 16 个、四种颜色也至少需要 16 个已确认且技术上有效的回答。",
        "Additional deviation with 6 colours": "6 种颜色时增加的偏差",
        "Additional deviation with 4 colours": "4 种颜色时增加的偏差",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "已跳过任务",
        "fewer than 16 valid answers with 2 or 6 colours": "2 种或 6 种颜色的有效回答不足 16 个",
        "fewer than 16 valid answers with 2 or 4 colours": "2 种或 4 种颜色的有效回答不足 16 个",
        "6 minus 2 colours": "6 种颜色 − 2 种颜色",
        "4 minus 2 colours": "4 种颜色 − 2 种颜色",
        "2 colours": "2 种颜色",
        "6 colours": "6 种颜色",
        "4 colours": "4 种颜色",
        "mean deviation; valid": "平均偏差；有效回答",
        "of 24": "/ 24",
        "Your answers by the size of the deviation (share of your valid answers)": "你的回答，按偏差大小分组（占有效回答的比例）",
        "Deviation": "偏差",
        "Omissions:": "漏答：",
        "(2 colours),": "（2 种颜色），",
        "(6 colours); technically invalid:": "（6 种颜色）；技术原因无效：",
        "(4 colours); technically invalid:": "（4 种颜色）；技术原因无效：",
        "(6 colours).": "（6 种颜色）。",
        "(4 colours).": "（4 种颜色）。",
        "Degrees refer to the colour wheel, not to visual angle.": "度数指色环上的角度，不是视角。"
    })
} satisfies TaskRuntimeCopyEntry
