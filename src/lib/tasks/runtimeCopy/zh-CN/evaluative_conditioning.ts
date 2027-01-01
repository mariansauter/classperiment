import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "名字与印象",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "先评定几个虚构的名字。然后名字会和词语一起出现，请认真观看这些配对。之后凭个人感觉重新评定这些名字。评定没有对错之分。",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "用七个按钮回答，从 −3（非常不愉快）到 +3（非常愉快），点击即可；用键盘时，使用方向键和 Enter 键。每个名字最多有 6 秒时间。",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "名字和词语显示期间，请让本页面保持在前台：页面切到后台，或其他窗口切到前面，本轮就会结束。在课堂场次中，老师公布后才会显示讲解和结果。",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "1 次练习评定，6 个名字，48 次配对（分两半），再次评定这 6 个名字，12 个词，6 个简短的问题"
    }),
    runner: section({
        "Names and Impressions": "名字与印象",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "先评定几个虚构的名字。然后名字会和词语一起出现，请认真观看这些配对。之后凭个人感觉重新评定这些名字。评定没有对错之分。",
        // the specification's buttons
        "Start rating": "开始评定",
        "Start pairings": "开始配对",
        "Continue": "继续",
        "Skip task": "跳过任务",
        "Pairings: part ": "配对：部分 ",
        " of 2": " / 2",
        "Name ": "名字 ",
        " of 6": " / 6",
        "Word ": "词语 ",
        " of 12": " / 12",
        "Question ": "问题 ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "这个名字给你的感觉有多愉快？",
        "very unpleasant": "非常不愉快",
        "neutral": "中性",
        "very pleasant": "非常愉快",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "这个词给你的感觉有多愉快？",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "哪类词最常和这个名字一起出现？",
        "pleasant words": "愉快词",
        "unpleasant words": "不愉快词",
        "neutral words": "中性词",
        "don't know": "不知道",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "未记录到评定",
        "No answer recorded": "未记录到回答",
        // the practice rating
        "Practice rating: this name does not appear again.": "练习评定：这个名字之后不会再出现。",
        "With the keyboard: arrow keys, then Enter.": "使用键盘时：先按方向键，再按 Enter 键。",
        "Recorded: ": "已记录： ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "接下来的评定也和这里一样，以第一次选择为准；每个名字最多有 6 秒时间。",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "接下来，名字会和词语一起出现。请认真观看这些配对。",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "配对期间（每半约一分钟），请让本页面保持在前台，否则本轮就会结束。",
        "Short break. When you are ready, press “Continue”.": "休息一下。准备好后点击“继续”。",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "现在这些名字给你的感觉有多愉快？按照此刻的印象评定每个名字。",
        "To finish, you rate single words on the same scale.": "最后，用同一个量表评定一些单独的词。",
        "Last, a few short questions about the pairings.": "还有几个关于配对的简短问题。",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "页面切到了后台，或其他窗口切到了前面，任务已暂停。",
        "This rating will be shown again.": "这次评定会重新显示。",
        "This question will be shown again.": "这个问题会重新显示。",
        "This rating is not counted.": "这次评定不计入结果。",
        "This question is not counted.": "这个问题不计入结果。",
        "Continue when you are ready.": "准备好后请继续。",
        // an interrupted pairing phase
        "Round interrupted": "本轮已中断",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "配对期间，页面切到了后台，其他窗口切到了前面，或者窗口显示发生了变化。本轮记录为已中断，不计入全班结果；配对不会重新显示。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "评价性条件作用：名字与词语的配对",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "本轮已中断：配对期间，页面切到了后台，其他窗口切到了前面，或者窗口显示发生了变化。本轮不纳入分析，也不计入全班结果。",
        "You skipped the task.": "你跳过了本任务。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "Your difference: pleasantly − unpleasantly paired names": "你的差值：与愉快词配对的名字 − 与不愉快词配对的名字",
        "scale points": "分",
        "change after minus before, mean of the two names in each group": "配对后 − 配对前的变化，每组两个名字的平均数",
        "Names paired with pleasant words": "与愉快词配对的名字",
        "Names paired with unpleasant words": "与不愉快词配对的名字",
        "Names paired with neutral words": "与中性词配对的名字",
        "mean change": "平均变化",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "缺少对同一批名字的评定，无法比较配对前后的变化。",
        "Your names": "你评定的名字",
        "Name": "名字",
        "Paired with": "配对词语",
        "Before": "之前",
        "After": "之后",
        "Change": "变化",
        "pleasant words": "愉快词",
        "unpleasant words": "不愉快词",
        "neutral words": "中性词",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "评定范围从 −3（非常不愉快）到 +3（非常愉快）；“—”表示没有有效评定。",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "你对名字的评定",
        "The pairings did not run for every name, so the names are shown without word groups.": "并非每个名字都完成了配对，因此这里显示的名字不附词语类别。",
        "Rating": "评定",
        "Your word ratings": "你对词语的评定",
        "Pleasant words": "愉快词",
        "Unpleasant words": "不愉快词",
        "Neutral words": "中性词",
        "The mean of the four words of a group, with at least three of them rated.": "每类四个词的平均数，至少评定了其中三个才计算。",
        "Which words appeared most often with each name?": "哪类词最常和各个名字一起出现？",
        "Your answer": "你的回答",
        "pleasant": "愉快词",
        "unpleasant": "不愉快词",
        "neutral": "中性",
        "don't know": "不知道",
        "no answer in time": "未及时回答",
        "not counted (interruption)": "不计入结果（中断）",
        "No rating in time: ": "未及时评定：名字 ",
        " of 12 names, ": " / 12，词语 ",
        " of 12 words; questions without an answer in time: ": " / 12；未及时回答的问题： ",
        " of 6.": " / 6。",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "差值为正，说明在你的评定中，与愉快词配对的名字比与不愉快词配对的名字提高得更多。每组只有两个名字，单次实验的数值波动很大，全班的整体情况更能说明问题。仅凭这个简短的任务，不能对个人下判断。"
    })
} satisfies TaskRuntimeCopyEntry
