import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "正方形还是菱形？",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "屏幕中央会反复出现一个图形：正方形或菱形（尖角朝下的正方形）。尽可能又快又准地判断是哪一个：正方形按 F 键，菱形按 J 键。两个食指分别放在 F 键和 J 键上，不要用鼠标或触控板。用手机或平板时，点击图片下方左侧或右侧的区域，两个区域上方各放一个手指（手机上用两个拇指）。图形会一直显示到你作出反应为止，最长 1.5 秒；以第一次按键或点击为准。",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "先做 8 个有反馈的练习试次。之后是两个部分，每部分 84 个试次，中间有短暂休息。整个任务大约需要 4 分钟。",
        "8 practice trials, then 2 parts of 84 trials each": "8 个练习试次，之后 2 个部分，每部分 84 个试次"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "正方形：F 键或左侧区域",
        "Diamond: key J or right field": "菱形：J 键或右侧区域",
        // the answer fields
        "Square": "正方形",
        "Diamond": "菱形",
        // the progress line
        "Get ready …": "准备开始…",
        "Practice · trial ": "练习 · 试次 ",
        " of 8": " / 8",
        "Part ": "部分 ",
        " of 2 · trial ": " / 2 · 试次 ",
        " of 84": " / 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "屏幕中央会反复出现一个图形：正方形或菱形（尖角朝下的正方形）。尽可能又快又准地判断是哪一个：正方形按 F 键，菱形按 J 键。两个食指分别放在 F 键和 J 键上，不要用鼠标或触控板。用手机或平板时，点击图片下方左侧或右侧的区域，两个区域上方各放一个手指（手机上用两个拇指）。图形会一直显示到你作出反应为止，最长 1.5 秒；以第一次按键或点击为准。",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "先做 8 个有反馈的练习试次。之后是两个部分，每部分 84 个试次，中间有短暂休息。整个任务大约需要 4 分钟。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "练习结束： ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " / 8 个试次正确。现在开始第 1 部分，共 84 个试次。从现在起，只有按错、反应太早或太慢时才有反馈。",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "正式部分请不要用鼠标、触控板或触控笔：用笔记本电脑时，两个食指分别放在 F 键和 J 键上；用手机或平板时，两个区域上方各放一个手指。",
        "Start part 1": "开始第 1 部分",
        "Repeat practice": "再练习一次",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "休息一下。第 1 部分已完成（共 2 个部分）。准备好后请继续。",
        "Start part 2": "开始第 2 部分",
        "Done – thank you!": "已完成，谢谢！",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "正确",
        "Wrong key – that was the square (F)": "按错了，刚才是正方形（F）",
        "Wrong key – that was the diamond (J)": "按错了，刚才是菱形（J）",
        "Wrong key": "按错了",
        "Too slow": "太慢了",
        "Too early": "太早了",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "任务已暂停。",
        "The last trial does not count.": "上一个试次不计入结果。",
        "Resume": "继续",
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
        "Oddball task: rare and frequent shapes": "Oddball 任务：少见与常见的图形",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early. This round gives no difference value.": "你提前结束了任务。这一轮无法得出差值。",
        "It does not count towards the class result.": "不计入全班结果。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "常见图形",
        "Rare shape": "少见图形",
        "Your difference": "你的差值",
        "Right after a change of shape": "图形刚变化之后",
        "varies a lot: fewer trials": "波动较大：试次较少",
        "Wrong key: frequent / rare": "按错：常见 / 少见",
        "Too slow / too early": "太慢 / 太早",
        "missing": "缺失",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "有效反应不足，无法得出你的差值：两个部分都需要至少 10 次对少见图形的正确反应和 40 次对常见图形的正确反应，每次反应时在 150 毫秒到 1.5 秒之间。",
        "Averaged over both parts, you answered the same shape ": "两个部分平均下来，同一图形在少见时和常见时，你的反应时相差 ",
        " ms more slowly when it was rare than when it was frequent.": " 毫秒：少见时更慢。",
        " ms faster when it was rare than when it was frequent.": " 毫秒：少见时更快。",
        "You answered the same shape just as fast whether it was rare or frequent.": "同一图形无论少见还是常见，你的反应都一样快。",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "你有超过十分之一的反应来自鼠标、触控板或触控笔。这样一来，图形每变化一次，就要多花时间移动到另一个区域，而少见图形几乎总是紧接在另一种图形之后。因此，你的差值里也包含了这部分移动时间。",
        "That is why it does not count towards the class result.": "因此这个差值不计入全班结果。",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "第 1 部分中正方形少见，第 2 部分中菱形少见。",
        "In part 1 the diamond was rare, in part 2 the square.": "第 1 部分中菱形少见，第 2 部分中正方形少见。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "本设备之前做过此任务：你的数值会显示在这里，但只有第一次计入全班结果。"
    })
} satisfies TaskRuntimeCopyEntry
