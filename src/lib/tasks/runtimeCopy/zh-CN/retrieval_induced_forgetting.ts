import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "类别与例子",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "屏幕上会出现由类别和例子组成的词对，例如“WEATHER – Hail”（天气 – 冰雹）。请记牢这些词对。之后会问到其中一些例子：屏幕显示类别和词的开头，请输入完整的词。做完一个简短的数字任务后，还有一些关于词对的问题。不要做笔记，并让本页面保持在前台。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。"
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "下一步",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "类别与例子",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "屏幕上会出现由类别和例子组成的词对，例如“WEATHER – Hail”（天气 – 冰雹）。请记牢这些词对。之后会问到其中一些例子：屏幕显示类别和词的开头，请输入完整的词。做完一个简短的数字任务后，还有一些关于词对的问题。不要做笔记，并让本页面保持在前台。",
        "Try the procedure": "先试一下流程",
        "Skip task": "跳过任务",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "练习已暂停。准备好后请继续。",
        "Continue": "继续",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "现在是两个示例问题。输入完整的词，然后按 Enter 键或点击“下一步”。",
        "Start the sample questions": "开始示例问题",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "接下来会出现 24 个由类别和例子组成的词对，每个显示 3 秒。请尽量多记。不要做笔记。",
        "Start the pairs": "开始呈现词对",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "页面切到了后台，词对的呈现中断了。本次实验不计入与全班的比较，但仍可以做完任务。",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "现在是一些关于词对的问题。屏幕显示类别和词对中某个词的前两个字母。输入完整的词，然后按 Enter 键或点击“下一步”。想不起来就直接点击“下一步”。每题最多 7 秒。",
        "Start the questions": "开始提问",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "页面切到了后台，提问中断了。本次实验不计入与全班的比较，但仍可以做完任务。",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "简短的数字任务：判断每个数字是偶数还是奇数。偶数按 F 键或点击“偶数”，奇数按 J 键或点击“奇数”。每个数字显示 3 秒。",
        "Start the digits": "开始数字任务",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "最后一轮：屏幕显示类别和词对中某个词的首字母。请输入完整的词。不显示反馈。每题最多 8 秒。",
        "Start the final questions": "开始最后一轮提问",
        "The page was in the background. This question does not count. The next question follows.": "页面切到了后台，这一题不计入结果。接下来是下一题。",
        "Done. Your answers are saved.": "已完成。你的回答已保存。",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "练习 · 词对 ",
        " of 2": " / 2",
        "Pair ": "词对 ",
        " of 24": " / 24",
        "Practice · Question ": "练习 · 问题 ",
        "Question ": "问题 ",
        " of 18": " / 18",
        "Digit ": "数字 ",
        " of 10": " / 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "正确。",
        "The word was: ": "正确的词是： ",
        "word begins with": "词的开头是",
        "Please type one word only.": "请只输入一个词。",
        "At most 40 characters.": "最多 40 个字符。",
        "Nothing comes to mind? Just press “Next”.": "想不起来？直接点击“下一步”。",
        // the digits
        "Even or odd?": "偶数还是奇数？",
        "even": "偶数",
        "odd": "奇数",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "结束任务",
        "End the task now? Your answers so far will then not be analysed.": "现在结束任务？结束后，已有的回答不纳入分析。",
        "Continue task": "继续任务",
        "The task stops after the current pair, question or digit.": "当前的词对、问题或数字结束后，任务会停下来。"
    }),
    summary: section({
        "You skipped the task.": "你跳过了本任务。",
        "You ended the task early. No result was computed.": "你提前结束了任务，没有计算结果。",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "练习过的词（Rp+）",
        "Comparison words for Rp+ (Nrp+)": "Rp+ 的对照词（Nrp+）",
        "Unpractised words from practised categories (Rp−)": "已练习类别中未练习的词（Rp−）",
        "Comparison words for Rp− (Nrp−)": "Rp− 的对照词（Nrp−）",
        " of ": " / ",
        "Your difference Nrp− minus Rp−: ": "你的差值，Nrp− 减 Rp−： ",
        "Your practice benefit Rp+ minus Nrp+: ": "你的练习收益，Rp+ 减 Nrp+： ",
        "cannot be determined": "无法确定",
        " points": " 个百分点",
        "In the first questions you practised words from: ": "第一轮提问中，你练习的词来自这些类别： ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "每种条件只有六个词，一个词就会使数值改变约 17 个百分点。因此个人数值很不确定，全班平均数才有意义。",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "本次实验不计入与全班的比较，因为本设备之前已开始过此任务。",
        "Your run is not in the class comparison because the first questions were interrupted.": "本次实验不计入与全班的比较，因为第一轮提问中断了。",
        "Your run is not in the class comparison because the pairs were interrupted.": "本次实验不计入与全班的比较，因为词对的呈现中断了。",
        "Your run is not in the class comparison because the first questions have no answer.": "本次实验不计入与全班的比较，因为第一轮提问没有任何回答。",
        "Your run is not in the class comparison because the final questions have no answer.": "本次实验不计入与全班的比较，因为最后一轮提问没有任何回答。",
        "Your run is not in the class comparison because too few questions were valid.": "本次实验不计入与全班的比较，因为有效的问题太少。",
        "Your run is not in the class comparison because it used an earlier word list.": "本次实验不计入与全班的比较，因为使用的是较早的词表。",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "练习哪些类别是随机分配的。服务器轮流分配四个版本，因此在全班范围内，每个类别和每个词被练习的次数大致相同。这里要考察的是：练习一些词，会怎样影响同一类别中的其他词。",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "练习哪些类别是随机分配的。人数较多时，每个类别和每个词被练习的次数相同。这里要考察的是：练习一些词，会怎样影响同一类别中的其他词。",
        // the projector's panel (rendered with this section)
        "German word material": "德语单词材料",
        "English word material": "英语单词材料",
        "Half": "半组",
        "Category": "类别",
        "Set 1": "第 1 套",
        "Set 2": "第 2 套",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "每人练习哪个半组、哪一套词，由服务器分配（版本 A1、A2、B1、B2）。"
    })
} satisfies TaskRuntimeCopyEntry
