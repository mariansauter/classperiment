import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Remembering Words": "记词语",
        "You will see words one at a time. Remember as many as you can. You then have ": "词语会逐个出现，请尽量多记。之后有 ",
        " seconds to enter the words you remember, in any order. Type one word and press Enter or tap Add. Your entries remain visible and can be removed and entered again until time runs out. Recall only words from the most recent list. Please do not take notes. First, practise the input with three words.": " 秒输入记住的词，顺序不限。每输入一个词，按 Enter 键或点击“添加”。已输入的词会一直显示，时间结束前可以移除并重新输入。只输入刚刚这份词表中的词。不要做笔记。先用三个词练习输入。",
        "One list of 15 words": "一份词表，15 个词",
        "Two lists of 15 words": "两份词表，每份 15 个词",
        // v0.20.9: the filler task for every student
        "After the last word of each list, you first count backwards in threes for 30 seconds. Then you enter the words.": "每份词表的最后一个词出现后，先倒着数数 30 秒，每次减三，再输入记住的词。",
        "Violin": "Violin",
        "Enter one word": "输入一个词",
        "Add": "添加"
    }),
    runner: section({
        "First, practise the input with three words.": "先用三个词练习输入。",
        "Practise input": "练习输入",
        // v0.20.9: the filler task
        "After the words you count backwards in threes for a moment, one number per entry. Then you enter the words.": "词语全部出现后，先倒着数一会儿数，每次减三，每次输入一个数。然后输入记住的词。",
        "Count backwards in threes from this number.": "从这个数开始倒着数，每次减三。",
        "Type one number and press Enter or tap Add.": "每输入一个数，按 Enter 键或点击“添加”。",
        "Your next number": "下一个数",
        "Number": "数字",
        "After each list you count backwards in threes for 30 seconds, then you enter the words.": "每份词表之后，先倒着数数 30 秒，每次减三，再输入记住的词。",
        // the example word of the preview (in neither pool)
        "Violin": "Violin",
        "Practice": "练习",
        "List ": "词表 ",
        " of ": " / ",
        "Which words do you remember?": "你记得哪些词？",
        "Which words do you remember from this list?": "这份词表中的词，你记得哪些？",
        "Enter one word": "输入一个词",
        "Add": "添加",
        "Your entries": "已输入的词",
        "Remove entry": "移除该词",
        "Added: ": "已添加： ",
        "Time is up. Your entries have been recorded.": "时间到。输入的内容已记录。",
        "Please enter one word per entry.": "每次只输入一个词。",
        "At most 40 characters per entry.": "每次最多输入 40 个字符。",
        "You have already added this entry.": "这个词已经添加过了。",
        "Input limit reached: 40 entries.": "已达到输入上限：40 条。",
        "The practice is over. Now the words to remember follow.": "练习结束。接下来出现的是需要记住的词。",
        "Start the list": "开始记这份词表",
        "Start the two lists": "开始记这两份词表",
        "The next list will begin shortly. Remember the new words.": "下一份词表马上开始。请记住新的词。"
    }),
    summary: section({
        "Words recalled": "回忆出的词",
        "of 15": "/ 15",
        "of 30": "/ 30",
        "run incomplete": "本次未完成",
        "List 1": "词表 1",
        "List 2": "词表 2",
        "Position effects": "位置效应",
        "Other entries": "其他输入",
        "From the other list: ": "来自另一份词表： ",
        "On neither list: ": "两份词表中都没有： ",
        "recalled": "已回忆出",
        "Primacy:": "首因效应：",
        "Recency:": "近因效应：",
        "pts": "个百分点",
        "Show the lists": "显示词表",
        "Recalled words are marked; other entries are counted but not kept.": "回忆出的词带有标记；其他输入只计数，不保存。",
        // v0.20.9: the filler task, in sessions with the setting
        "Before each recall you counted backwards in threes for 30 seconds.": "每次回忆之前，都先倒着数数 30 秒，每次减三。",
        "In this run you entered the words right after each list, without counting backwards.": "在本次实验中，每份词表之后直接输入词语，没有倒着数数。"
    })
} satisfies TaskRuntimeCopyEntry
