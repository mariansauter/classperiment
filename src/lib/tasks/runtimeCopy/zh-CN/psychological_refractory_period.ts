import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "图形与箭头",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "每个试次会接连出现两个符号：先是左边的图形，再是右边的箭头。两个都要判断，始终先判断图形，再判断箭头。",
        "Shape with your left hand: D for a circle, F for a square.": "左手判断图形：圆形按 D 键，正方形按 F 键。",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "右手判断箭头：箭头向左按 J 键，箭头向右按 K 键。",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "用手机时请竖屏握持，左手拇指点击图形，右手拇指点击箭头。用笔记本电脑时请按键，不要用鼠标。",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "图形一出现就判断，不要等箭头。然后尽可能又快又准地判断箭头。",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "先做 8 个有反馈的练习试次，然后是 80 个试次，分两个区组，中间短暂休息。整个任务大约需要 4 分钟。"
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "练习 · 试次 ",
        " of 8": " / 8",
        "Block ": "区组 ",
        " of 2 · trial ": " / 2 · 试次 ",
        " of 40": " / 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "圆形（D）",
        "Square (F)": "正方形（F）",
        "Arrow pointing left (J)": "向左的箭头（J）",
        "Arrow pointing right (K)": "向右的箭头（K）",
        // the feedback lines, verbatim
        "Correct": "正确",
        "Shape: wrong key": "图形：按错了键",
        "Arrow: wrong key": "箭头：按错了键",
        "Shape first, then the arrow": "先图形，后箭头",
        "Too slow": "太慢了",
        "Too early": "太早了",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "两次反应几乎同时：图形一出现就判断，不要等箭头",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "两次反应用同一个指针不算：请用 D、F、J、K 键，或用两根手指",
        // the screens, verbatim
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        "Practice is over: ": "练习结束： ",
        " of 8 trials were fully correct.": " / 8 个试次完全正确。",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "现在开始正式部分：80 个试次，分两个区组。从现在起，只有出错或两次反应几乎同时，才会显示反馈。",
        "Start the main part": "开始正式部分",
        "Repeat practice": "再练习一次",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "休息一下。第 1 区组（共 2 个）已完成。记住：图形一出现就判断，然后判断箭头。",
        "Continue": "继续",
        "The task is paused. The last trial does not count.": "任务已暂停。上一个试次不计入结果。",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "任务已暂停。",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "任务已暂停。请确保灰色区域和四个反应按钮完整可见。",
        "Resume": "继续",
        "Done – thank you!": "已完成，谢谢！",
        // "End task" and its dialog, verbatim
        "End task": "结束任务",
        "End the task? Your answers so far will then not count towards the class result.": "结束任务？结束后，已有的回答不计入全班结果。",
        "Keep going": "继续做",
        "End": "结束",
        "The question about ending appears after this trial.": "本试次结束后会询问是否结束任务。"
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "心理不应期（PRP）：紧接着的两个任务",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early. This round gives no PRP effect.": "你提前结束了任务。这一轮无法得出 PRP 效应。",
        "It does not count towards the class result.": "不计入全班结果。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "箭头，间隔 50 ms",
        "Arrow at a 950 ms interval": "箭头，间隔 950 ms",
        "Your PRP effect": "你的 PRP 效应",
        "Shape at 50 / 950 ms": "图形，间隔 50 / 950 ms",
        "Correct: shape / arrow": "正确率：图形 / 箭头",
        "Answered almost at the same time": "几乎同时的反应",
        "missing": "缺失",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "四种间隔下你的反应时中位数，分别从各自的符号出现时算起",
        "Shape (first)": "图形（先）",
        "Arrow (second)": "箭头（后）",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "有效试次不足，无法计算你的 PRP 效应。每种间隔至少需要 8 个有效试次：两次反应都正确，先判断图形，不是几乎同时，也没有都用鼠标或触控笔。",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "间隔 50 毫秒时，你对箭头的反应时与间隔 950 毫秒时一样长（中位数，从箭头出现时算起）。",
        "At a 50 ms interval you needed ": "间隔 50 毫秒与 950 毫秒相比，你对箭头的反应时相差 ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " 毫秒：间隔 50 毫秒时更长（中位数，从箭头出现时算起）。",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " 毫秒：间隔 50 毫秒时更短（中位数，从箭头出现时算起）。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "本设备之前做过此任务：你的数值会显示在这里，但只有第一次计入全班结果。",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "你主要用鼠标或触控笔作出反应。两个任务共用一个指针，会使第二次反应更慢。",
        "That is why this round does not count towards the class result.": "因此这一轮不计入全班结果。"
    })
} satisfies TaskRuntimeCopyEntry
