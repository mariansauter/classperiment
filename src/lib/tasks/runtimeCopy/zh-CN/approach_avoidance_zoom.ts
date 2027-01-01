import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "移动词语",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "屏幕上会出现积极和消极的词语。每个环节有一条规则，规定哪些词语要拉近，哪些要推远。拉近时词语变大，推远时词语变小。请用指定的按键或屏幕按钮，尽可能又快又准地操作。按键和按钮的作用始终不变；第一个环节结束后，积极词和消极词的规则会改变。每个环节之前都有练习。",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "两个按钮上下排列在方框下方：上面的按钮把词语推远，下面的把词语拉近。用键盘时，右手按 O 键（推远）和 M 键（拉近），或左手按 E 键和 C 键。请始终使用同一种操作方式：键盘、鼠标或触控板、手指、触控笔。",
        "2 × 8 practice words and 2 sections of 64 words": "2 × 8 个练习词，2 个环节，每个 64 个词",
        // the example on the instructions page
        "Bring closer": "拉近",
        "Move away": "推远"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "拉近",
        "Move away": "推远",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "积极词拉近，消极词推远。",
        "Move positive words away; bring negative words closer.": "积极词推远，消极词拉近。",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "上方按钮，O 键或 E 键：推远。下方按钮，M 键或 C 键：拉近。",
        "Upper field: move away. Lower field: bring closer.": "上方按钮：推远。下方按钮：拉近。",
        // the start screen
        "The explanation and the results follow after the joint release.": "统一公布后会显示讲解和结果。",
        "Section 1 of 2 follows this rule:": "第 1 环节（共 2 个）的规则：",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "请始终使用同一种操作方式：键盘、鼠标或触控板、手指、触控笔。",
        "First you practise with 8 words, then section 1 follows with 64 words.": "先用 8 个词练习，然后进入第 1 环节，共 64 个词。",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "规则、方框和两个按钮必须完整可见。请滚动页面或放大窗口，然后重试。",
        "Start practice": "开始练习",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "准备开始…",
        "Practice": "练习",
        "Trial ": "试次 ",
        " of 8": " / 8",
        "Section ": "环节 ",
        " of 2": " / 2",
        " of 128": " / 128",
        // the specification's practice feedback
        "Correct": "正确",
        "Other movement": "动作相反",
        "Please answer faster": "请再快一些",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "8 次反应中，正确且及时的不到 6 次。请再读一遍规则：练习会换一个顺序再做一次。",
        "Repeat practice": "再练习一次",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "8 次反应中，正确且及时的仍不到 6 次，因此任务到此结束，无法进行主要比较。",
        "Your participation is counted.": "你仍算作已参与。",
        "Continue": "继续",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "练习结束。接下来是第 1 环节（共 2 个），有 64 个词；从现在起不再显示反馈。",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "练习结束。接下来是第 2 环节（共 2 个），有 64 个词；从现在起不再显示反馈。",
        "Start section 1 of 2": "开始第 1 环节（共 2 个）",
        "Start section 2 of 2": "开始第 2 环节（共 2 个）",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "第 1 环节（共 2 个）已完成。可以休息一下，准备好后请继续。",
        "New rule for section 2:": "第 2 环节的新规则：",
        "The movement fields keep their meaning; the word rule changes.": "按钮的作用不变，词语的规则改变。",
        "First you practise the new rule with 8 words.": "先用 8 个词练习新规则。",
        "New rule read – start practice": "已读新规则，开始练习",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "刚才的操作方式与之前不同。从现在起请只用一种操作方式。准备好后请继续。",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "刚才的操作方式与之前不同。本试次不计入结果。从现在起请只用一种操作方式。准备好后请继续。",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "之前：",
        ". Now:": "。现在：",
        "the keys": "键盘",
        "the mouse or touchpad": "鼠标或触控板",
        "your finger": "手指",
        "a pen": "触控笔",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "词语呈现期间，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。这个练习试次按错误计算。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "词语呈现期间，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。准备好后请继续。",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "词语呈现期间，页面切到了后台或失去焦点，任务已暂停。这个练习试次按错误计算。准备好后请继续。",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "词语呈现期间，页面切到了后台或失去焦点，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "页面切到了后台或失去焦点，任务已暂停。准备好后请继续。",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "你已完成。请等待全班一起查看结果。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "趋近–回避：词语缩放改编版",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "第 1 环节之前的两次练习中，8 次反应里正确且及时的都不到 6 次，因此没有进行主要比较。",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "第 2 环节之前的两次练习中，8 次反应里正确且及时的都不到 6 次，因此没有进行主要比较。",
        "Your participation is counted.": "你仍算作已参与。",
        // the specification's personal text
        "Your observed mapping difference is ": "本次观察到的两种规则的差值为 ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "这个数值只反映使用这些词语、规则和你的输入设备时的情况，不是对趋近或回避倾向的诊断。",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "128 个正式试次没有全部完成，因此不计算本次的比较值。",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "四种条件中至少有一种的可用反应不足 16 次，因此不计算本次的比较值。",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "差值 I − C",
        "non-matching minus matching rule": "不匹配规则 − 匹配规则",
        "Matching rule (C)": "匹配规则（C）",
        "positive closer, negative away": "积极词拉近，消极词推远",
        "Non-matching rule (I)": "不匹配规则（I）",
        "positive away, negative closer": "积极词推远，消极词拉近",
        "Main trials": "正式试次",
        "of 128": "/ 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "四种条件下的结果：可用反应时的中位数、首次反应正确数，以及按原因列出的试次数",
        "Condition": "条件",
        "Median": "中位数",
        "Correct": "正确",
        "Usable": "可用",
        "Other movement": "动作相反",
        "Over 2000 ms": "超过 2000 ms",
        "Under 200 ms": "低于 200 ms",
        "Technical": "技术故障",
        "Positive · bring closer": "积极词 · 拉近",
        "Positive · move away": "积极词 · 推远",
        "Negative · bring closer": "消极词 · 拉近",
        "Negative · move away": "消极词 · 推远",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "可用：技术上有效的试次中，用时 200 到 2000 毫秒的正确首次反应；每种条件至少需要 16 次。",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "正确：技术上有效的试次中，首次反应正确的次数，不论用时长短。",
        "Presses during the cross (ignored):": "十字呈现期间的反应（不计入）：",
        "Input:": "操作方式：",
        "keys": "键盘",
        "touch": "触屏",
        "mouse": "鼠标",
        "pen": "触控笔",
        "mixed": "混合",
        "none": "无"
    })
} satisfies TaskRuntimeCopyEntry
