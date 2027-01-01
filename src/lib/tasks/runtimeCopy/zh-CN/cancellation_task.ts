import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "划掉圆圈",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "找出所有缺口朝上的圆圈并逐个点击。点击过的圆圈会一直保持划掉的状态。尽量找全。找完后点击“完成”。每个区域最多一分钟，到时自动结束。",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "每次点击划掉一个圆圈；再点一次不会取消。两个搜索区域中都不显示对错。在课堂场次中，老师公布后才会显示讲解和结果。",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "1 个练习区域（最多 30 秒），然后 2 个搜索区域（每个最多 60 秒）",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "找出所有封闭的圆圈（没有缺口的圆圈）并逐个点击。点击过的圆圈会一直保持划掉的状态。尽量找全。找完后点击“完成”。每个区域最多一分钟，到时自动结束。",
        "The search fields are wide. If you use a phone, turn it to landscape.": "搜索区域较宽。如果使用手机，请转为横屏。"
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "目标：缺口朝上",
        "Target: closed": "目标：封闭",
        "Not a target": "不是目标",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "本任务需要鼠标、触控板、触控笔或触摸屏。",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "先是一个练习区域，有 12 个圆圈（最多 30 秒）；然后是两个搜索区域，各有 60 个圆圈（每个最多 60 秒）。点击过的圆圈会一直保持划掉的状态。",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "整个搜索区域必须完整可见。请放大窗口或旋转设备。",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "目标是封闭的圆圈，也就是没有缺口的圆圈。",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "横向搜索区域需要更大的宽度。请加宽窗口，或将设备转为横屏。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the field
        "Practice": "练习",
        "Field ": "区域 ",
        " of 2": " / 2",
        "Done": "完成",
        "Search field": "搜索区域",
        "The time for this field is up.": "本区域的时间到了。",
        // the practice resolution
        "Resolution of the practice field": "练习区域的答案",
        " of 4 targets found": " / 4 个目标已找到",
        "target found": "找到的目标",
        "target left out": "遗漏的目标",
        "circle marked without a target": "误划的圆圈（不是目标）",
        "Continue": "继续",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "接下来是两个搜索区域，不再显示对错。找完后点击“完成”；满 60 秒后，区域会自动结束。",
        "Start": "开始",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "休息一下，建议休息约 5 秒。准备好后请继续。",
        "Recommended pause: ": "建议休息： ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "练习区域因技术原因中断（页面切到了后台，或窗口、缩放比例、屏幕方向发生了变化）。任务继续，不再显示练习的答案。",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "本区域因技术原因中断（页面切到了后台，或窗口、缩放比例、屏幕方向发生了变化）。这个区域不会重做。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "： ",
        "Cancellation task: visualizing search paths": "划消任务：呈现搜索路径",
        "You skipped the task. Your participation is counted.": "你跳过了本任务，但仍算作已参与。",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "Your hit share over both fields:": "你在两个区域中共找到了",
        "% of the targets (both fields with equal weight).": "% 的目标（两个区域权重相同）。",
        "Only one field ended regularly. Its hit share:": "只有一个区域正常结束。你在其中找到了",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "% 的目标（该区域共 20 个）。两个区域都正常结束，才能给出综合结果。",
        "No field ended regularly, so there is no result for this run.": "没有区域正常结束，因此本次实验没有结果。",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "两个区域中你都没有遗漏目标。这在本任务中很常见（天花板效应）；点击的先后顺序仍然能提供信息。",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "你误划的圆圈：",
        "open on the left,": "个缺口朝左，",
        "open on the right.": "个缺口朝右。",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "选择路径显示的是点击的先后顺序，不是眼动轨迹。这些区域由本应用自行生成，不是临床检查。",
        "Show larger": "放大显示",
        "Show smaller": "缩小显示",
        // the legend of the path
        "first selection of a target": "首次点中目标",
        "circle marked without a target": "误划的圆圈（不是目标）",
        "revisit": "重复点选",
        "target left out": "遗漏的目标",
        // one field
        "Field ": "区域 ",
        "This field was not reached.": "没有进行到这个区域。",
        "This field was interrupted for technical reasons and is not evaluated.": "本区域因技术原因中断，不纳入分析。",
        "Targets found": "找到的目标",
        "of 20": "共 20 个",
        "Targets left out": "遗漏的目标",
        "left ": "左侧 ",
        " · right ": " · 右侧 ",
        "Side measure": "左右差值",
        "left out on the left − on the right": "左侧遗漏 − 右侧遗漏",
        "Marked without a target": "误划",
        "of 40": "共 40 个",
        "Revisits": "重复点选",
        "immediately ": "立即 ",
        " · later ": " · 稍后 ",
        "Presses beside the circles": "点在圆圈之外",
        "Time": "用时",
        "ended with “Done”": "点击“完成”结束",
        "ended after 60 s (no time to completion)": "60 秒后结束（没有完成用时）",
        "First search side": "先搜索的一侧",
        "left": "左侧",
        "right": "右侧",
        "not determinable": "无法确定",
        // the playback of the path
        "Step back": "上一步",
        "Step forward": "下一步",
        "Play": "播放",
        "Pause": "暂停",
        "Show all": "全部显示",
        "Step ": "步骤 ",
        " of ": " / ",
        "Further presses not in the record:": "未记录在内的其他点击：",
        "All steps as a list": "所有步骤列表",
        "Row ": "行 ",
        ", column ": "，列 ",
        "target, first selection": "目标，首次点中",
        "no target, marked": "不是目标，误划",
        "revisit (immediately)": "重复点选（立即）",
        "revisit (later)": "重复点选（稍后）",
        "beside the circles": "圆圈之外",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "还没有完整的搜索区域。",
        "Cell map": "位置图",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "列 ",
        "no target": "无目标",
        "For this summary, two regularly ended fields per person are needed.": "这项汇总要求每人有两个正常结束的区域。",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "每个网格位置上找到目标的比例（%），取自两个区域都正常结束的参与者；n = 该位置上实际出现的目标数。空白位置没有出现过目标。",
        "Search paths (anonymous)": "搜索路径（匿名）",
        "Single search paths are offered from 3 persons with a regularly ended field.": "至少有 3 人的区域正常结束后，才提供单人的搜索路径。",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "搜索路径",
        "Choose": "选择",
        "Choose a search path to show it. Nothing is shown before.": "选择一条搜索路径后才会显示。选择之前不显示任何内容。",
        "This field did not end regularly.": "本区域没有正常结束。",
        "The selection path shows the order of the selections, not eye movements.": "选择路径显示的是点击的先后顺序，不是眼动轨迹。",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "未提供（列表数量有上限）： "
    })
} satisfies TaskRuntimeCopyEntry
