import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "记忆一份词表",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "稍后屏幕上会逐个出现词语，请尽量记住。做完一个简短的任务后，输入你还记得的所有词语，顺序不限。",
        "Please do not take notes.": "不要做笔记。",
        "First you practise with two words and 10 seconds of typing.": "先用两个词练习，输入时间为 10 秒。",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "词语和数字呈现期间，请让本页面保持在前台。在课堂场次中，老师公布后才会显示讲解和结果。",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "2 个练习词，然后是 36 个词、十个数字和 90 秒输入时间"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "记住的词语",
        "Add": "添加",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "有些词语涉及危险或不愉快的感受。可以跳过本任务，也可以随时结束。",
        "First a short practice: two words, then 10 seconds to type them.": "先做一个简短的练习：两个词，然后用 10 秒输入。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the digits
        "Even or odd?": "偶数还是奇数？",
        "even": "偶数",
        "odd": "奇数",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "剩余时间： ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "每次输入一个词，按 Enter 键或点击“添加”确认。时间结束前，可以移除或修改已输入的词。",
        "Remove": "移除",
        "Your entries": "已输入的词",
        "Your entries have been recorded.": "输入的内容已记录。",
        "Added: ": "已添加： ",
        "Please enter one word per entry.": "每次请只输入一个词。",
        "At most 40 characters per entry.": "每条最多 40 个字符。",
        "This word is already in your list.": "这个词已在列表中。",
        "Input limit reached: 40 entries.": "已达到输入上限：40 条。",
        "Finish recall": "结束回忆",
        "Finish the recall now? You cannot enter more words afterwards.": "现在结束回忆？结束后不能再输入词语。",
        "Keep typing": "继续输入",
        "Finish": "结束",
        "Your recall took": "回忆用时",
        " seconds": " 秒",
        " second": " 秒",
        "Time is up.": "时间到。",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "练习已暂停。两个练习词会再显示一次。准备好后请继续。",
        "Continue": "继续",
        "The practice is over. The word list follows now.": "练习结束。接下来是词表。",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "之后出现十个数字，每个显示 3 秒。请判断每个数字是偶数还是奇数。然后有 90 秒时间输入词语。",
        "Even: left button or F. Odd: right button or J.": "偶数：左侧按钮或 F 键。奇数：右侧按钮或 J 键。",
        "Even: left button. Odd: right button.": "偶数：左侧按钮。奇数：右侧按钮。",
        "Keep this page in front while the words and the digits are shown.": "词语和数字呈现期间，请让本页面保持在前台。",
        "Start the word list": "开始呈现词表",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "词表的呈现中断了，这次回忆不计入与全班的比较。",
        "The digit task was interrupted; this recall is not part of the class comparison.": "数字任务中断了，这次回忆不计入与全班的比较。",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "词表不会再显示。接下来是数字任务和回忆，之后会显示你自己的结果。",
        "The remaining digits and the recall follow; you will see your own result.": "接下来是剩余的数字和回忆，之后会显示你自己的结果。",
        "The recall follows; you will see your own result.": "接下来是回忆，之后会显示你自己的结果。",
        // "End task" (the platform's EndTaskControl)
        "End task": "结束任务",
        "End the task now? Your answers so far are then not evaluated.": "现在结束任务？结束后，已有的回答不纳入分析。",
        "Continue the task": "继续任务",
        "End the task": "结束任务",
        "The task ends after the current word or digit.": "当前的词语或数字显示完后，任务就会结束。"
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "消极 / 威胁",
        "Neutral / tools": "中性 / 工具",
        "Neutral / mixed": "中性 / 混合",
        "(recalled)": "（已回忆）",
        "Emotional word memory and semantic relatedness": "情绪词记忆与语义关联",
        "You skipped the task.": "你跳过了本任务。",
        "You ended the task early. No result was computed.": "你提前结束了任务，没有计算结果。",
        "The word list was interrupted; this recall is not part of the class comparison.": "词表的呈现中断了，这次回忆不计入与全班的比较。",
        "The digit task was interrupted; this recall is not part of the class comparison.": "数字任务中断了，这次回忆不计入与全班的比较。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "Your difference, negative minus tool words: ": "你的差值（消极词 − 工具词）： ",
        " points.": " 个百分点。",
        "Descriptive comparisons: negative minus mixed words": "描述性比较：消极词减混合词为",
        " points, tool minus mixed words": " 个百分点，工具词减混合词为",
        "With twelve words per group, each value moves in steps of about 8 points.": "每组有十二个词，每多回忆一个词，数值约增加 8 个百分点。",
        " of 12": " / 12",
        "Your recall took": "回忆用时",
        " seconds": " 秒",
        " second": " 秒",
        " (finished early)": " （提前完成）",
        "Other entries (counted, not kept):": "其他输入（只计数，不保存）：",
        "; repeated entries of a word:": "；同一个词的重复输入：",
        "You did not enter any words. Your recall counts as 0 %.": "你没有输入任何词语，回忆率按 0% 计算。",
        "The three word groups": "三组词语",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "差异可能与情绪内容、语义关联、熟悉度或个别词语的特点有关。工具词这一组主题相关但属于中性，可用来对照。本教学版的词语尚未为此做过标准化评定。",
        "Ticked and bold: the words you recalled.": "打勾并加粗的是你回忆出的词语。",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "本任务是自编的简短版本，只测即时回忆，不能据此判断长时记忆、情绪记忆的巩固或个人的心理特点。",
        // the projector's panel (rendered with this section)
        "German word list": "德语词表",
        "English word list": "英语词表"
    })
} satisfies TaskRuntimeCopyEntry
