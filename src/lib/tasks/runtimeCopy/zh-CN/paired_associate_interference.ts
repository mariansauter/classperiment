import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German texts (lower-case du), keyed by the exact
// English strings of paired_associate_interference.tsx; the words of the
// pairs are stimuli and never keys here (tests/pairedAssociateInterference.test.ts
// checks both pools and every pair string).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Remembering word pairs": "记忆词对",
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "接下来会出现一些词对，每次一对，每对显示四秒。请记住每对中与第一个词搭配的第二个词。共有两份词表，一份接着一份。之后会显示词对的第一个词，由你输入第二个词：先回答第一份词表，再回答第二份。不确定时可以猜。不要做笔记。",
        "First you practise with two word pairs.": "先用两个词对练习一下。",
        "Keep this page in front while the word pairs are shown.": "词对显示期间，请让本页面保持在前台。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "2 practice pairs, then two lists of 15 word pairs and 20 questions": "2 个练习词对，然后是两份词表，每份 15 个词对，共 20 个问题"
    }),
    runner: section({
        // the start screen: the specification's intro and its lines (lower-case du)
        "In a moment you will see pairs of words, one pair at a time, for four seconds each. For each first word, remember the second word. There are two lists, one after the other. Afterwards you see the first word of a pair and type the second word: first for the first list, then for the second. If you are unsure, you may guess. Please do not take notes.": "接下来会出现一些词对，每次一对，每对显示四秒。请记住每对中与第一个词搭配的第二个词。共有两份词表，一份接着一份。之后会显示词对的第一个词，由你输入第二个词：先回答第一份词表，再回答第二份。不确定时可以猜。不要做笔记。",
        "First you practise with two word pairs.": "先用两个词对练习一下。",
        "Keep this page in front while the word pairs are shown.": "词对显示期间，请让本页面保持在前台。",
        "Please hold the phone upright: in landscape the on-screen keyboard covers the words.": "请竖屏握持手机：横屏时，屏幕键盘会遮住词语。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the progress lines
        "Practice · Pair ": "练习 · 词对 ",
        " of 2": " / 2",
        "List 1 · Pair ": "词表 1 · 词对 ",
        "List 2 · Pair ": "词表 2 · 词对 ",
        " of 15": " / 15",
        "Practice · Question ": "练习 · 问题 ",
        "First list · Question ": "第一份词表 · 问题 ",
        "Second list · Question ": "第二份词表 · 问题 ",
        " of 10": " / 10",
        // the practice
        "Now two practice questions. You see the first word of a pair. Type the second word and confirm with Enter or “Next”.": "下面是两个练习问题。屏幕上会出现词对的第一个词。输入第二个词，然后按 Enter 键或点击“下一个”确认。",
        "Start practice questions": "开始练习问题",
        "Second word": "第二个词",
        "Correct.": "正确。",
        "The word was: ": "正确的词是： ",
        "The practice is over. The first list with 15 word pairs starts in a moment.": "练习结束。第一份词表即将开始，共 15 个词对。",
        "Start the first list": "开始第一份词表",
        "The practice was paused. Continue when you are ready.": "练习已暂停。准备好后请继续。",
        "Continue": "继续",
        // the break and the lists
        "The first list is over. The second list with 15 word pairs starts in a moment. Remember these pairs too; later we will ask about both lists.": "第一份词表结束。第二份词表即将开始，共 15 个词对。这些词对也要记住，之后两份词表都会问到。",
        "Start the second list": "开始第二份词表",
        "The list was interrupted because the page was not in front. You can continue; your answers will then appear only in your own result, not in the class comparison.": "页面不在前台，词表已中断。可以继续做，但你的回答只会显示在自己的结果中，不计入全班比较。",
        // the questions
        "Now we ask about the first list. You see the first word of a pair. Type the second word that went with it in the first list and confirm with Enter or “Next”. If it does not come to mind, choose “Don’t know”. You have twelve seconds for each question.": "现在回答关于第一份词表的问题。屏幕上会出现词对的第一个词。输入它在第一份词表中搭配的第二个词，然后按 Enter 键或点击“下一个”确认。想不起来就选择“不知道”。每个问题有十二秒。",
        "Questions about the first list": "关于第一份词表的问题",
        "Word from the first list": "第一份词表中的词",
        "Now we ask about the second list. Each time, type the second word that went with it in the second list.": "现在回答关于第二份词表的问题。每次输入这个词在第二份词表中搭配的第二个词。",
        "Questions about the second list": "关于第二份词表的问题",
        "Word from the second list": "第二份词表中的词",
        "Next": "下一个",
        "Don’t know": "不知道",
        "Type a word or choose “Don’t know”.": "输入一个词，或选择“不知道”。",
        "Only one word, please.": "只能输入一个词。",
        "At most 40 characters.": "最多 40 个字符。",
        "Time is up": "时间到",
        "This question was interrupted and is not scored.": "此题被中断，不计入结果。",
        // the final question and the closing line
        "One last question: did the second list contain words that had already been in the first list?": "最后一个问题：第二份词表中是否有第一份词表里已经出现过的词？",
        "Yes": "是",
        "No": "否",
        "Not sure": "不确定",
        "Save answer": "保存回答",
        "Continue without answering": "不回答，继续",
        "Done. Thank you!": "已完成，谢谢！",
        // "End task" (the platform's EndTaskControl)
        "End task": "结束任务",
        "End the task now? Your answers will then not be analysed.": "现在结束任务？结束后，你的回答不纳入分析。",
        "Keep going": "继续做",
        "End": "结束",
        "The task will pause after this word pair.": "这个词对显示完后，任务会暂停。",
        "The task will pause after this question.": "这个问题结束后，任务会暂停。"
    }),
    summary: section({
        // the own result (the specification's labels and explanation, lower-case du)
        "Your result": "你的结果",
        "You skipped the task.": "你跳过了本任务。",
        "You ended the task early. Your answers were not analysed.": "你提前结束了任务。你的回答未纳入分析。",
        "A study list was interrupted; your answers are not part of the class comparison.": "有一份学习词表被中断，你的回答不计入全班比较。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "First list asked": "问第一份词表时",
        "Second list asked": "问第二份词表时",
        "Cue word only in the first list": "线索词仅在第一份词表中",
        "Cue word also in the second list": "线索词也在第二份词表中",
        "Cue word only in the second list": "线索词仅在第二份词表中",
        "Cue word also in the first list": "线索词也在第一份词表中",
        " of ": " / ",
        "Retroactive interference": "倒摄干扰",
        "Proactive interference": "前摄干扰",
        "Answers from the other list": "答成另一份词表的词",
        "points": "百分点",
        "not available": "无法计算",
        "This is how the task was built: ten cue words appeared in both lists, each time with a different second word – for you, for example, first “": "任务是这样设计的：有十个线索词在两份词表中都出现，但每次搭配的第二个词不同。以你看到的词对为例，先是“",
        "”, then “": "”，后来是“",
        "”. Ten more cue words stood in only one of the two lists. When the second list disturbs remembering the first, this is called retroactive interference; when the first list disturbs remembering the second, proactive interference. A positive value means that you remembered fewer words for cue words from both lists. With five pairs per condition, every single answer moves your value by 20 points or more, so your value says nothing about your memory. Few correct answers are normal after seeing 30 pairs once.": "”。另外十个线索词只在其中一份词表中出现。第二份词表妨碍回忆第一份，叫做倒摄干扰；第一份词表妨碍回忆第二份，叫做前摄干扰。数值为正，表示对两份词表中都有的线索词，你正确回忆的词较少。每个条件只有五个词对，一个回答就会让数值变动 20 个百分点或更多，因此这个数值不能说明你的记忆力。30 个词对只看一遍，答对得少是正常的。",
        // the projector's panel "Show the design" (rendered with this section)
        "Cue word": "线索词",
        "First list": "第一份词表",
        "Second list": "第二份词表",
        "Asked about": "提问的词表",
        "only in the first list": "仅在第一份词表中",
        "in both lists": "两份词表中都有",
        "only in the second list": "仅在第二份词表中",
        "cue – word": "线索词 – 词",
        "cue – word 1": "线索词 – 词 1",
        "cue – word 2": "线索词 – 词 2",
        "first list": "第一份词表",
        "second list": "第二份词表",
        "Example of a cue word in both lists: “": "两份词表中都有的线索词，举例：“",
        "” in the first list, “": "”在第一份词表中，“",
        "” in the second.": "”在第二份词表中。",
        "Five cue words in each row; every cue word was asked once. Retroactive interference: rows 1 minus 2. Proactive interference: rows 3 minus 4.": "每行五个线索词，每个线索词问一次。倒摄干扰：第 1 行减第 2 行。前摄干扰：第 3 行减第 4 行。"
    })
} satisfies TaskRuntimeCopyEntry
