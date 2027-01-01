import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "辨认短暂出现的图形",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "请注视中间的圆点。随后会短暂出现一个 T，记住它的横杠朝哪个方向。之后可能会出现一些线条。然后选择相同的 T。不确定时也要选一个。",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "四个选项框显示四个方向的 T：1 朝上，2 朝右，3 朝下，4 朝左。按对应的数字键或点击选项框；最多有 2 秒时间，以第一次选择为准。",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "先做 8 个有反馈的练习试次。在课堂场次中，老师公布后才会显示讲解和结果。",
        "8 practice trials, then 64 trials in 2 blocks": "8 个练习试次，然后是 64 个试次，分 2 个区组"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "一个 T（横杠朝上）",
        "Lines that may follow": "之后可能出现的线条",
        // the answer fields (the specification's labels)
        "up": "朝上",
        "right": "朝右",
        "down": "朝下",
        "left": "朝左",
        "Answer fields": "选项框",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "请把设备放在平稳的表面上。任务期间不要改变亮度和显示设置。",
        "Start 8 practice trials": "开始 8 个练习试次",
        "Skip task": "跳过任务",
        "Get ready …": "准备开始…",
        "Practice trial ": "练习试次 ",
        " of 8": " / 8",
        "Trial ": "试次 ",
        " of 64": " / 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "正确",
        "This T was shown": "刚才出现的是这个 T",
        "This T was shown:": "刚才出现的 T：",
        "No answer recorded": "未记录到回答",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "练习结束。接下来有 64 个试次，做完 32 个后稍作休息，不再提供反馈。",
        "Start 64 trials": "开始 64 个试次",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "刚才的短暂画面没能正常显示。请关闭其他窗口，或换一台设备再试。",
        "Turn off power-saving mode.": "请关闭省电模式。",
        "Try again": "重试",
        "Skip today": "今天跳过",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "刚才的短暂画面显示不稳定。请关闭其他窗口和省电模式，并让本页面保持在前台。",
        "Continue when you are ready.": "准备好后请继续。",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "To continue, set the zoom back to how it was when this block began.": "请将缩放比例恢复到本区组开始时的状态，然后继续。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Visual masking: backward pattern mask": "视觉掩蔽：后向模式掩蔽",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "Correct identifications without a mask:": "无掩蔽时的正确率：",
        ", with the mask right after the T (ISI 0):": "，掩蔽刺激紧接在 T 之后时（ISI 0）的正确率：",
        ". Your difference:": "。你的差值：",
        "points. The values describe this run only.": "个百分点。这些数值只说明本次实验。",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "屏幕显示低于每秒 50 帧，短暂的 T 无法可靠呈现，任务因此提前结束。",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "要进行比较，每个条件至少需要 12 个有效回答，其中每个方向至少 2 个。",
        "The task was ended early.": "任务已提前结束。",
        "Difference": "差值",
        "points": "百分点",
        "without a mask minus ISI 0": "无掩蔽 − ISI 0",
        "Valid answers": "有效回答",
        "of": "共",
        "No answer in time": "未及时回答",
        "Technical failures": "技术故障",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "你在各条件下的回答：正确率、所呈现试次中的有效回答、2 秒内未回答、因技术原因无效的试次（ISI：从 T 消失到掩蔽刺激出现的间隔）。",
        "Condition": "条件",
        "Correct": "正确率",
        "Valid": "有效",
        "No answer": "未回答",
        "Technical": "技术故障",
        "No mask": "无掩蔽",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "有四个选项时，仅靠猜测的正确率约为 25%。每个条件的正确率是四个方向正确率的平均数；超过 2 秒的回答和因技术原因无效的试次不计入。"
    })
} satisfies TaskRuntimeCopyEntry
