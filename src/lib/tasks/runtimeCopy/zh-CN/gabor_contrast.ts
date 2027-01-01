import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "辨认条纹",
        "Decide which way the stripes were tilted.": "判断条纹向哪一边倾斜。",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "请注视中央的圆点。随后会极短暂地出现一个条纹图案。判断条纹向左倾斜还是向右倾斜，不确定时也要选一个方向。两个按钮一出现就回答。",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "向左倾斜按 F 键，向右倾斜按 J 键，或点击灰色区域下方的两个按钮。",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "先做 8 个有反馈的练习试次。在课堂场次中，老师公布后才会显示讲解和结果。",
        "8 practice trials, then 60 trials in 2 blocks": "8 个练习试次，然后是 60 个试次，分 2 个区组"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "请把设备放在平稳的表面上。任务期间不要改变亮度和显示设置。",
        "Start 8 practice trials": "开始 8 个练习试次",
        "Skip task": "跳过任务",
        "Get ready …": "准备开始…",
        "Practice trial ": "练习试次 ",
        " of 8": " / 8",
        "Trial ": "试次 ",
        " of 60": " / 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "向左倾斜",
        "Tilted right": "向右倾斜",
        "Correct": "正确",
        "Correct answer:": "正确答案：",
        "No answer recorded.": "未记录到回答。",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "练习结束。接下来是 60 个没有反馈的试次，做完 30 个后休息一下。",
        "Start 60 trials": "开始 60 个试次",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "请将缩放比例恢复到本区组开始时的状态，然后继续。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "Gabor 图案：对比度与可觉察性",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "这是你在六个对比度水平上各自的正确率。每个水平只有十个回答，数值波动很大；这不是视力检查。",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "要计入全班曲线，每个对比度水平至少需要 8 个有效回答。",
        "The task was ended early.": "任务已提前结束。",
        "Correct answers, mean of the six levels": "正确率，六个水平的平均数",
        "chance level: 50 %": "随机水平：50%",
        "Valid answers": "有效回答",
        "of 60": "共 60 个",
        "No answer in time": "未及时回答",
        "Technical failures": "技术故障",
        "Your answers per nominal image contrast": "你的回答，按图像的标称对比度",
        "Contrast": "对比度",
        "Correct": "正确",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "百分比描述的是图像文件（图像的标称对比度），不是实际到达眼睛的对比度：屏幕、亮度、观看距离和呈现时间都会改变看得见的内容。"
    })
} satisfies TaskRuntimeCopyEntry
