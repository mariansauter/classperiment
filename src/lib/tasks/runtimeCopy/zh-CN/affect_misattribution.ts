import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "判断符号",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "屏幕上先短暂出现一张照片或一个灰色方块，随后出现一个陌生的符号。只判断符号：它给你的感觉比较愉快还是比较不愉快？没有标准答案。黑白图案出现后，凭第一印象回答。前面的图片可能会影响印象，尽量只根据符号来判断。先做六个练习试次，再做两个环节，每个环节 30 个试次。在课堂场次中，老师公布后才会显示讲解和结果。",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "用 F 键和 J 键回答，或点击图片框下方的两个按钮。哪一侧代表“比较愉快”，练习开始前会显示。",
        "Two symbols of the kind you will judge:": "要判断的符号类似下面两个：",
        "6 practice trials, then 60 trials in 2 sections": "6 个练习试次，然后是 60 个试次，分 2 个环节"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "F 键 / 左侧：比较愉快。J 键 / 右侧：比较不愉快。",
        "F / left: rather unpleasant. J / right: rather pleasant.": "F 键 / 左侧：比较不愉快。J 键 / 右侧：比较愉快。",
        "rather pleasant": "比较愉快",
        "rather unpleasant": "比较不愉快",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "任务中有令人愉快和令人不愉快的图片，内容是日常场景、动物和自然。",
        "Loading the pictures …": "正在加载图片…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "图片还没有全部加载。请重试。",
        "Try again": "重试",
        "First six practice trials, then two sections of 30 symbols.": "先做六个练习试次，再做两个环节，每个环节 30 个符号。",
        "Start practice": "开始练习",
        "Skip today": "今天跳过",
        "Get ready …": "准备开始…",
        "Practice": "练习",
        "Trial ": "试次 ",
        " of 6": " / 6",
        "Section ": "环节 ",
        " of 2": " / 2",
        " of 60 done": " / 60 已完成",
        // the practice interval (the specification's texts)
        "Answer recorded": "已记录回答",
        "Please answer once the pattern appears": "请等图案出现后再回答",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "及时的回答不足四个。黑白图案一出现就请回答。练习会换一个顺序再做一次。",
        "Repeat practice": "再练习一次",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "这次练习中，及时的回答仍不足四个，因此任务到此结束，不进入正式部分。",
        "Your participation is counted.": "你仍算作已参与。",
        "Continue": "继续",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "练习结束。接下来是两个环节，每个环节 30 个符号；从现在起，回答后不再显示提示。",
        "Section 1 of 2 – Start": "第 1 环节（共 2 个）：开始",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "第 2 环节（共 2 个）：继续",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。这个练习试次会重新显示。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。准备好后请继续。",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "页面切到了后台或失去焦点，任务已暂停。这个练习试次会重新显示。准备好后请继续。",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "页面切到了后台或失去焦点，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "页面切到了后台或失去焦点，任务已暂停。准备好后请继续。",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "你的回答主要是根据符号，还是根据前面的图片？",
        "The symbols": "符号",
        "The preceding pictures": "前面的图片",
        "Both": "两者都有",
        "Unsure": "不确定",
        "Prefer not to say": "不想回答",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "你已完成。请等待全班一起查看结果。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "情感错误归因程序（AMP）",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "You skipped the task today.": "你今天跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "两轮练习中，及时的回答都不足四个，因此没有进行正式部分。",
        "Your observed difference (positive minus negative photo): ": "你本次测得的差值（积极照片 − 消极照片）： ",
        " points.": " 个百分点。",
        "The value describes this run only.": "这个数值只说明本次实验。",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "60 个试次没有全部完成，因此不计算你本次的比较值。",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "至少有一种图片条件的有效判断不足十二个，因此不计算你本次的比较值。",
        "Judged rather pleasant, of your valid judgements": "判断为“比较愉快”的次数，占有效判断的比例",
        "Before the symbol": "符号前的图片",
        "Rather pleasant": "比较愉快",
        "Share": "比例",
        "Positive photo": "积极照片",
        "Grey square": "灰色方块",
        "Negative photo": "消极照片",
        " of ": " / ",
        "Difference": "差值",
        "points": "百分点",
        "positive minus negative photo": "积极照片 − 消极照片",
        "Valid judgements": "有效判断",
        "of 60": "共 60 个",
        "No answer in time": "未及时回答",
        "Answers under 100 ms": "快于 100 ms 的回答",
        "Technically invalid trials (interruptions, display timing):": "因技术原因无效的试次（中断、显示时间异常）：",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "图案出现前的按键或点击：",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "中性条件显示的是灰色方块，因此它在图片内容和视觉复杂程度上也与照片不同。主要结论来自积极照片与消极照片的比较。"
    })
} satisfies TaskRuntimeCopyEntry
