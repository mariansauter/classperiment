import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "一眼看字母",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "请注视中央。随后会极短暂地出现三行字母，尽量记住全部内容。字母消失后，箭头才会指出要报告哪一行。从左到右输入该行的",
        "four letters": "四个字母",
        "three letters": "三个字母",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "。遇到不知道的字母，选择“不知道”。最后确认这一行，每次最多有",
        "seconds for this.": "秒时间。",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "在字母键盘上点击字母，或用键盘输入：? 代表“不知道”，Backspace 键删除，Enter 键确认。点击某个位置可以更正。",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "先看三个示例，示例中的字母一直显示；再做 6 个练习试次。在课堂场次中，老师公布后才会显示讲解和结果。",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "3 个示例，6 个练习试次，然后是 36 个试次，分 3 个区组"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "请把设备平放好，保持不动。任务期间不要改变亮度和显示设置。",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "先看三个示例，示例中的字母一直显示；再做 6 个练习试次；最后是 36 个试次，分 3 个区组。",
        "Start the examples": "开始示例",
        "Skip task": "跳过任务",
        // the status line
        "Get ready …": "准备开始…",
        "Example ": "示例 ",
        " of 3": " / 3",
        "Practice ": "练习 ",
        " of 6": " / 6",
        "Block ": "区组 ",
        "Trial ": "试次 ",
        " of 36": " / 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "箭头指向上面一行。从左到右输入该行的四个字母，然后确认。",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "箭头指向中间一行。从左到右输入该行的四个字母，然后确认。",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "箭头指向下面一行。从左到右输入该行的四个字母，然后确认。",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "箭头指向上面一行。从左到右输入该行的三个字母，然后确认。",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "箭头指向中间一行。从左到右输入该行的三个字母，然后确认。",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "箭头指向下面一行。从左到右输入该行的三个字母，然后确认。",
        " of 3 letters in the right position.": " / 3 个字母位置正确。",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "示例中的字母一直显示，也没有时间限制。之后字母只会极短暂地出现，箭头在字母消失后才出现。",
        " of 4 letters in the right position.": " / 4 个字母位置正确。",
        "Next": "下一步",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "上面一行",
        "Middle row": "中间一行",
        "Bottom row": "下面一行",
        "Answer positions": "回答位置",
        "Position ": "位置 ",
        "empty": "空",
        "right position": "位置正确",
        "not right": "不正确",
        // the letter pad
        "Letter pad": "字母键盘",
        "Don’t know": "不知道",
        "Confirm row": "确认这一行",
        // the practice feedback
        "Correct row": "正确答案",
        "Your answer": "你的回答",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "接下来是 6 个练习试次，时间安排与正式任务相同：字母只会极短暂地出现，然后出现箭头。每个试次后会短暂显示正确答案和你的回答。",
        "Start practice": "开始练习",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "接下来是 36 个试次。每个试次只需输入箭头所指的一行。这一轮不显示正确答案。",
        "Start": "开始",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "刚才的短暂画面没能正常显示。请关闭其他窗口，或换一台设备再试。",
        "Turn off power-saving mode.": "请关闭省电模式。",
        "Try again": "重试",
        "Skip today": "今天跳过",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "To continue, set the zoom back to how it was when this block began.": "请将缩放比例恢复到本区组开始时的状态，然后继续。",
        // the specification's closing line
        "Done. The results can now be looked at together.": "已完成。现在可以一起查看结果。"
    }),
    summary: section({
        "Sperling partial report: cue delay": "Sperling 部分报告法：线索延迟",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "Letters in the right position: with the immediate cue": "位置正确的字母：即时线索时",
        ", with the cue after 1 second": "，线索延迟 1 秒时",
        ". Your difference:": "。你的差值：",
        "points. The values describe this run only.": "个百分点。这些数值只说明本次实验。",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "屏幕每秒显示的画面不足 50 帧，短暂出现的字母无法可靠显示，因此任务提前结束。",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "要进行比较，每种线索时间至少需要 12 个技术上有效的试次，其中每一行至少 3 个。",
        "The task was ended early.": "任务已提前结束。",
        "Advantage of the immediate cue": "即时线索的优势",
        "points": "百分点",
        "immediately minus after 1 second": "即时 − 延迟 1 秒",
        "Cue immediately": "即时线索",
        "Cue after 1 second": "线索延迟 1 秒",
        "letters in the right position; valid trials": "位置正确的字母；有效试次",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " / ",
        "of": "共",
        "Technical failures": "技术故障",
        "Letters in the right position per row (valid trials in brackets)": "各行位置正确的字母（括号内为有效试次数）",
        "Row": "行",
        "Top row": "上面一行",
        "Middle row": "中间一行",
        "Bottom row": "下面一行",
        "Of your valid trials – deadline passed:": "有效试次中，超过时限：",
        "; all positions empty:": "；所有位置为空：",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "本次实验的设置：字母显示",
        "ms;": "毫秒，每行",
        "letters per row;": "个字母，回答时限",
        "seconds to answer.": "秒。",
        "; empty positions:": "；空着的位置：",
        "%; “Don’t know”:": "%；“不知道”：",
        "A letter counts only at its original position.": "字母只有填在原来的位置上才算正确。"
    })
} satisfies TaskRuntimeCopyEntry
