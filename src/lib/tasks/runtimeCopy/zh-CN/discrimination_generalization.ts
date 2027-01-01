import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "相似的图形，相似的预期",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "观察圆形之后会发生什么。对每个圆形，估计之后出现星星的可能性有多大。通过屏幕上出现的事件，学习其中的规律。这些事件不受你的回答影响。",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "从 0% 到 100% 共有十一个百分比，点击其中一个，或用方向键移到该处再按 Enter 键。只计第一次选择。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "2 个练习试次，然后是有 32 个圆形的学习阶段，最后是有 28 次比较的测试"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "接下来出现星星的可能性有多大？",
        "How likely would a star be with this circle?": "这个圆形之后出现星星的可能性有多大？",
        "0 % – certainly no star": "0%：肯定没有星星",
        "100 % – certainly a star": "100%：肯定有星星",
        "Star appeared": "出现了星星",
        "No star": "没有星星",
        "Your choice is saved.": "选择已保存。",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "先用正方形做两个练习试次，不计入结果。",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "点击一个百分比，或用方向键移到该处再按 Enter 键。",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "圆形和量表没能完整显示在屏幕上。请检查窗口大小和缩放比例，然后重新开始。",
        // the specification's buttons
        "Try the procedure": "先试一下流程",
        "Start the learning phase": "开始学习阶段",
        "Start the test": "开始测试",
        "Skip task": "跳过任务",
        "Continue": "继续",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "练习试次 ",
        " of 2": " / 2",
        "Trial ": "试次 ",
        " of 32": " / 32",
        "Comparison ": "比较 ",
        " of 28": " / 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "页面切到了后台，或有其他窗口在前台，练习已暂停。这个练习试次会再显示一次。",
        "The practice is over. Now the learning phase with circles follows.": "练习结束。接下来是使用圆形的学习阶段。",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "观察每个圆形之后会发生什么，每次估计出现星星的可能性有多大。结束前请让页面保持在前台，不要改变窗口大小或缩放比例。",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "接下来会出现见过的和新的圆形尺寸。请估计这种尺寸的圆形之后出现星星的可能性有多大。这一阶段不显示之后是否出现星星。",
        "Run interrupted": "实验中断",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "页面切到了后台，有其他窗口在前台，或者窗口大小、缩放比例发生了变化。本次实验因此到此结束，这条曲线不计入全班结果。",
        "Done. Thank you.": "已完成，谢谢。",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "跳过任务？跳过后，本次实验就不完整了。",
        "The question follows after this trial.": "本试次结束后会询问是否跳过。"
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "辨别与泛化：判断相似的圆形",
        "You skipped the task.": "你跳过了本任务。",
        "You ended the task early. This run has no complete test curve.": "你提前结束了任务，本次没有完整的测试曲线。",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "本次实验中断了：页面切到了后台，有其他窗口在前台，或者窗口大小、缩放比例发生了变化。这条曲线不计入全班结果，数值只反映这一次的情况。",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "本设备之前已开始过此任务，因此这是重复学习。这一次单独计数，不计入全班结果。",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "学习阶段只出现了两种尺寸。在你这里，小圆（40 px）之后每次都出现星星，16 次中有 16 次；大圆（130 px）之后从不出现，16 次中有 0 次。",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "学习阶段只出现了两种尺寸。在你这里，大圆（130 px）之后每次都出现星星，16 次中有 16 次；小圆（40 px）之后从不出现，16 次中有 0 次。",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "完整的学习阶段只有两种尺寸。按本次实验的安排，小圆（40 px）之后每次都出现星星，16 次中有 16 次；大圆（130 px）之后从不出现，16 次中有 0 次。",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "完整的学习阶段只有两种尺寸。按本次实验的安排，大圆（130 px）之后每次都出现星星，16 次中有 16 次；小圆（40 px）之后从不出现，16 次中有 0 次。",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "之后出现星星的圆形叫作 CS+，另一个叫作 CS−。能把两者区分开，就是辨别。测试中加入了五种介于两者之间的新尺寸；把预期推广到相似的尺寸，就是泛化。新尺寸没有设定出现星星的概率，因此对它们的回答没有对错之分。",
        "Learning criterion (last 8 learning trials)": "学习标准（最后 8 个学习试次）",
        "Reached.": "已达到。",
        "Not reached.": "未达到。",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "缺少部分评定，无法确定是否学会。",
        "No complete learning phase.": "学习阶段不完整。",
        "After the circle with the star: ": "有星星的圆形之后： ",
        " · after the other one: ": " · 另一个圆形之后： ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "标准：两个学过的圆形之后各有至少 3 次评定；有星星的圆形之后平均不低于 70%，另一个圆形之后平均不高于 30%。",
        "Your expectations in the test": "你在测试中的预期",
        "Your expectation of a star per distance": "各距离上对星星的预期",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "横轴是与有星星的圆形（0）之间的距离，另一个学过的圆形为 6；下方是圆形的外径（px）。空心正方形：两种学过的尺寸。",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "要画出曲线，每种圆形尺寸至少需要三次评定。",
        "No complete test.": "测试不完整。",
        "Near minus far new sizes": "较近 − 较远的新尺寸",
        "points": "百分点",
        "distances 1, 2 minus 4, 5": "距离 1、2 − 距离 4、5",
        "Near new sizes (1, 2)": "较近的新尺寸（1、2）",
        "Far new sizes (4, 5)": "较远的新尺寸（4、5）",
        "No choice in time": "未及时选择",
        "learning phase ": "学习阶段 ",
        " · test ": " · 测试 ",
        "These values describe this one run. They are not a diagnosis or a grade.": "这些数值只反映这一次的情况，既不是诊断，也不是成绩。"
    })
} satisfies TaskRuntimeCopyEntry
