import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "词语归类",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "尽可能又快又准地把词语归到左侧或右侧。上方的类别标签说明哪些类别在左、哪些在右。如果出现叉号，改选正确的一侧才能继续。类别变化时，请再看一遍说明。共有七个环节。在课堂场次中，老师公布后才会显示讲解和结果。",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "左侧按 F 键，右侧按 J 键；使用触摸屏时点击两侧的按钮。",
        "Total trials: 190 in 7 sections": "试次总数：190 个，分 7 个环节"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "在本任务中，每个词只属于其中一个类别。请始终按照这里的划分来归类。",
        "Start the first section": "开始第一个环节",
        "Back to the section": "返回当前环节",
        "End run": "结束本次实验",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "现在结束本次实验？已有的回答会保存，但没有做完全部七个环节，就无法得出 D 分数。",
        "Continue the task": "继续任务",
        "Yes, end the run": "是，结束本次实验",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "Blumen 和 Insekten 的左右位置现已互换。Angenehm 和 Unangenehm 的位置不变。",
        "The sides for 花卉 and 昆虫 are now swapped. 愉快 and 不愉快 keep their sides.": "花卉 和 昆虫 的左右位置现已互换。愉快 和 不愉快 的位置不变。",
        "When you are ready, start section 1 of 7.": "准备好后，请开始第 1 环节（共 7 个）。",
        "When you are ready, start section 2 of 7.": "准备好后，请开始第 2 环节（共 7 个）。",
        "When you are ready, start section 3 of 7.": "准备好后，请开始第 3 环节（共 7 个）。",
        "When you are ready, start section 4 of 7.": "准备好后，请开始第 4 环节（共 7 个）。",
        "When you are ready, start section 5 of 7.": "准备好后，请开始第 5 环节（共 7 个）。",
        "When you are ready, start section 6 of 7.": "准备好后，请开始第 6 环节（共 7 个）。",
        "When you are ready, start section 7 of 7.": "准备好后，请开始第 7 环节（共 7 个）。",
        "Start section 1": "开始第 1 环节",
        "Start section 2": "开始第 2 环节",
        "Start section 3": "开始第 3 环节",
        "Start section 4": "开始第 4 环节",
        "Start section 5": "开始第 5 环节",
        "Start section 6": "开始第 6 环节",
        "Start section 7": "开始第 7 环节",
        "Show the category overview": "查看类别一览",
        "Section ": "环节 ",
        " of 7": " / 7",
        " of ": " / ",
        "Please sort the word to one of the two sides.": "请把这个词归到左侧或右侧。",
        "Wrong side": "左右选反了",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "手机转成了竖屏，任务已暂停。这个词不计入结果。准备好后请继续。",
        "The task paused because the phone was turned upright. Continue when you are ready.": "手机转成了竖屏，任务已暂停。准备好后请继续。",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "页面切到了后台或失去焦点，任务已暂停。这个词不计入结果。准备好后请继续。",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "页面切到了后台或失去焦点，任务已暂停。准备好后请继续。",
        "Continue": "继续",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "IAT: flowers and insects": "IAT：花与昆虫",
        "Your observed D score is ": "你本次测得的 D 分数为 ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": "。在本任务中，正值表示“花卉 + 愉快”时反应更快，负值表示“昆虫 + 愉快”时反应更快。每次做的结果可能有所不同。",
        "No D score could be computed for your run:": "本次实验无法得出 D 分数：",
        "The run was ended early.": "本次实验已提前结束。",
        "Too few usable answers after an interruption.": "中断之后，可用回答太少。",
        "Too few usable answers because some answers took longer than 10 seconds.": "有些回答用了 10 秒以上，可用回答太少。",
        "Too many answers were faster than 300 ms.": "快于 300 毫秒的回答太多。",
        "Too few usable answers in at least one combined section.": "至少有一个组合环节的可用回答太少。",
        "The answer times showed no measurable spread.": "各试次的反应时没有可测出的离散程度。",
        "Your participation is counted.": "你仍算作已参与。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "D score": "D 分数",
        "positive: faster for flowers + pleasant": "正值：“花卉 + 愉快”时更快",
        "Time A: flowers + pleasant": "用时 A：花卉 + 愉快",
        "Time B: insects + pleasant": "用时 B：昆虫 + 愉快",
        "mean, incl. error correction": "平均数，含纠正错误的时间",
        "First answer wrong, A": "首次反应错误，A",
        "First answer wrong, B": "首次反应错误，B",
        "of the valid trials": "占有效试次的比例",
        "Usable answers": "可用回答",
        "of 120 in sections 3, 4, 6 and 7": "共 120 个（第 3、4、6、7 环节）",
        "Your start: insects + pleasant together in sections 3 and 4.": "你的顺序：第 3 和第 4 环节中，“昆虫”与“愉快”在同一侧。",
        "Your start: flowers + pleasant together in sections 3 and 4.": "你的顺序：第 3 和第 4 环节中，“花卉”与“愉快”在同一侧。",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "用时从词语出现算起，到正确反应为止，包括出现叉号后纠正的时间。超过 10 秒的反应和因技术原因无效的试次不纳入计算。"
    })
} satisfies TaskRuntimeCopyEntry
