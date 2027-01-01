import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "学习并评定词语",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "24 个词会逐个出现，请尽量多记。每个词之后，估计自己最后能回忆出它的可能性，从 0% 到 100%。",
        "You will then have one minute to type the words you remember in any order.": "之后有一分钟输入记住的词，顺序不限。",
        "You will then have 45 seconds to type the words you remember in any order.": "之后有 45 秒输入记住的词，顺序不限。",
        "Please do not take notes.": "不要做笔记。",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "先用两个词做练习，输入时间为 10 秒。在课堂场次中，老师公布后才会显示讲解和结果。",
        "2 practice words, then 24 words and one recall": "2 个练习词，然后是 24 个词和一次回忆"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "先做一轮简短的练习：两个词，每个词之后作出估计，然后用 10 秒输入。",
        "Start practice": "开始练习",
        "Practice word ": "练习词 ",
        " of 2": " / 2",
        "Word ": "词 ",
        " of 24": " / 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "你最后能记起这个词的可能性有多大？",
        "0% – certainly not": "0%：肯定不能",
        "100% – certainly": "100%：肯定能",
        "Choose a value within 5 seconds. The bar shows the time left.": "请在 5 秒内选择一个数值。进度条显示剩余时间。",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "输入所有记住的词，顺序不限。每输入一个词，按 Enter 键或点击“添加”。已输入的词会一直显示。",
        "Remaining: ": "剩余： ",
        "Remembered word": "记住的词",
        "Add": "添加",
        "Remove": "移除",
        "Your entries": "已输入的词",
        "Time is up. Your entries have been recorded.": "时间到。输入的内容已记录。",
        "Added: ": "已添加： ",
        "Please enter one word per entry.": "每次只输入一个词。",
        "At most 40 characters per entry.": "每次最多输入 40 个字符。",
        "This word is already in your list.": "这个词已经添加过了。",
        "Input limit reached: 40 entries.": "已达到输入上限：40 条。",
        "The practice is over. Next come the 24 words, then the recall.": "练习结束。接下来是 24 个词，然后回忆。",
        "Start main task": "开始正式任务",
        "Run interrupted": "实验中断",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "任务期间页面切到了后台，或者窗口大小或缩放比例发生了变化。本次实验记录为中断，不计入全班结果。",
        "Continue": "继续"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "元记忆：字号与学习判断",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "实验中断：本次实验不纳入分析，也不计入全班结果。",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "There are too few ratings in one or both font sizes to compare expectations.": "一种或两种字号的评定太少，无法比较预期。",
        "You did not enter any words. The recall rate is 0 %.": "你没有输入任何词。回忆率为 0%。",
        "Expectation: large − small": "预期：大 − 小",
        "Recall: large − small": "回忆：大 − 小",
        "pts": "个百分点",
        "mean rating, large minus small print": "平均评定值，大字减小字",
        "recalled share, large minus small print": "回忆出的比例，大字减小字",
        "Small print": "小字",
        "Large print": "大字",
        "mean rating; recalled": "平均评定值；回忆出",
        "of 12": "/ 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "在评定过的词中，评定值减回忆率（高估或低估）：小字",
        ", large print": "，大字",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "这些数值描述的是本次实验。只有 24 个词，结果波动很大；全班的整体情况更能说明问题。",
        "Show the words": "显示词语",
        "Word": "词",
        "Print": "字号",
        "Your rating": "你的评定",
        "Recalled": "回忆出",
        "large": "大",
        "small": "小",
        "none": "无",
        "yes": "是",
        "with a typo": "有错字",
        "no": "否",
        "Other entries are counted but not kept.": "其他输入只计数，不保存。"
    })
} satisfies TaskRuntimeCopyEntry
