import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "观看图形",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "屏幕上先依次出现一组抽象图形。认真看这些图形，不必点击，也不必记忆。之后凭个人感觉评定一些图形，评定没有对错之分。老师公布后才会显示讲解和全班结果。",
        "About one minute of looking, then 12 ratings": "观看约一分钟，然后作 12 次评定"
    }),
    runner: section({
        "Abstract shape": "抽象图形",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "观看阶段约一分钟。其间请让本页面保持在前台，不必点击。",
        "Start looking at the shapes": "开始观看图形",
        "Viewing phase": "观看阶段",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "有一个图形没有按计划的时长显示，观看阶段已中断。",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "页面切到了后台，或其他窗口切到了前面，观看阶段已中断。",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "窗口大小、缩放比例或屏幕方向发生了变化，观看阶段已中断。",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "任务可以继续做完，但本次实验不纳入与全班的比较。观看阶段会从后面的图形继续。准备好后请继续。",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "任务可以继续做完，但本次实验不纳入与全班的比较。观看阶段已结束，接下来是评定。准备好后请继续。",
        "Continue": "继续",
        "The viewing phase is over.": "观看阶段已结束。",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "接下来凭个人感觉评定图形：1 表示完全不喜欢，4 表示一般，7 表示非常喜欢。评定没有对错之分。",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "举个例子（不属于任务）：如果非常喜欢这个三角形，就选 7；完全不喜欢，选 1；介于两者之间，就选中间的某个数值。",
        "You can change a value until you save it. Saved ratings cannot be changed.": "保存之前可以修改数值，保存之后不能再改。",
        "Start rating": "开始评定",
        "Rating ": "评定 ",
        " of 12": " / 12",
        "How much do you like this shape?": "你有多喜欢这个图形？",
        "I do not like it at all": "完全不喜欢",
        "medium": "一般",
        "I like it very much": "非常喜欢",
        "Save rating": "保存评定",
        "Skip this shape": "跳过此图形",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Mere exposure: repetition and liking": "单纯曝光：重复与喜好",
        "Your ratings": "你的评定",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "本设备在本场次中已开始过此任务。这样的参与单独计数，不计入全班结果。",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "本次实验有缺失的评定，或观看阶段曾中断。各项评定仍会显示，但不据此计算不同重复次数之间的比较，因为这样的比较不可靠。",
        "Difference: 8 − 0 previous presentations": "差值：先前呈现 8 次 − 0 次",
        "scale points": "分",
        "mean liking, scale 1 to 7": "平均喜好程度，量表为 1 到 7",
        "Shown 0 times before": "之前呈现过 0 次",
        "Shown 2 times before": "之前呈现过 2 次",
        "Shown 8 times before": "之前呈现过 8 次",
        "mean of 4 ratings": "4 次评定的平均数",
        "Ratings given: ": "已作评定： ",
        " of 12": " / 12",
        " · skipped: ": " · 已跳过： ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "差值为正，说明比起评定时才首次见到的图形，你更喜欢之前看过八次的图形。每种呈现次数只有四个图形，单次实验的数值波动很大，全班的整体情况更能说明问题。仅凭这个简短的任务，不能判断一个人有多容易受影响。",
        "Show the twelve shapes with your ratings": "显示十二个图形和你的评定",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "这里列出的是计划的呈现次数；你的观看阶段曾中断。",
        "Not shown before (new when rated)": "之前未呈现（评定时首次见到）",
        "your rating: ": "你的评定： ",
        "skipped": "已跳过",
        "not reached": "未进行到",
        "Group ": "图形组 ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "各图形组在评定前的呈现次数，按材料轮换方式列出（每人对应一种轮换方式）",
        "Rotation": "轮换方式"
    })
} satisfies TaskRuntimeCopyEntry
