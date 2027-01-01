import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "哪里变了？",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "屏幕上会出现日常场景的图片。每张图片与另一个版本不断交替，两个版本只有一处不同：某个物体时有时无。两个版本之间有时会短暂出现灰色画面，因此图片会闪烁。",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "请寻找变化。清楚地看到变化后，立即点击图片下方的“找到了”按钮，或按空格键。然后选择发生变化的格子并确认。每张图片只有一次机会。不要猜：如果没有找到，30 秒后会自动进入下一张图片。",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "先用 2 张图片练习，然后是 12 张图片。整个任务大约需要 3 到 5 分钟。",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "找到了",
        "Space": "空格",
        "Each picture alternates with a changed version.": "每张图片与改动过的版本交替出现。"
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "屏幕上会出现日常场景的图片。每张图片与另一个版本不断交替，两个版本只有一处不同：某个物体时有时无。两个版本之间有时会短暂出现灰色画面，因此图片会闪烁。",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "请寻找变化。清楚地看到变化后，立即点击图片下方的“找到了”按钮，或按空格键。然后选择发生变化的格子并确认。每张图片只有一次机会。不要猜：如果没有找到，30 秒后会自动进入下一张图片。",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "先用 2 张图片练习，然后是 12 张图片。整个任务大约需要 3 到 5 分钟。",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "本任务中，图片与灰色画面每秒约交替两次半，因此会闪烁。如果闪烁的图片让你不舒服，或你对闪烁的光敏感，请跳过本任务。可以随时选择“结束任务”，闪烁会立即停止。",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "你的设备开启了“减弱动态效果”。本任务会闪烁，可以跳过。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        // the status row (the numbers in their own text nodes)
        "One moment …": "请稍候…",
        "Practice · picture ": "练习 · 图片 ",
        " of 2": " / 2",
        "Picture ": "图片 ",
        " of 12": " / 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "一看到变化就点击“找到了”。",
        "Where did something change? Choose the box.": "哪里变了？请选择格子。",
        "Correct – this is where something changed.": "正确，变化就在这里。",
        "Not quite – the change was here.": "没选对，变化在这里。",
        "Time is up – the change was here.": "时间到，变化在这里。",
        // the picture, the grid and the action button
        "Picture": "图片",
        "Box of the change": "变化所在的格子",
        "Found it": "找到了",
        "Space": "空格",
        "Confirm choice": "确认选择",
        "Next picture": "下一张图片",
        "Continue": "继续",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "练习结束。接下来是 12 张图片。每张图片都要寻找变化，点击“找到了”，然后选择格子。每张图片只有一次机会，最多 30 秒。请不要告诉别人你找到了什么。",
        "Start the pictures": "开始看图片",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "图片目前无法在窗口中完整显示。请放大窗口或旋转设备，然后点击“继续”。",
        "The task is paused. The last picture does not count.": "任务已暂停。上一张图片不计入结果。",
        "The task is paused. The picture starts again when you continue.": "任务已暂停。继续后，这张图片会重新开始。",
        "Resume": "继续",
        "Done – thank you!": "已完成，谢谢！",
        // "End task" and its dialog, verbatim
        "End task": "结束任务",
        "End the task? Your answers so far will then not count towards the class result.": "结束任务？结束后，已有的回答不计入全班结果。",
        "Keep going": "继续做",
        "End": "结束"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "行 ",
        ", column ": "，列 "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "变化盲视：有空屏与无空屏的闪烁范式",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "You ended the task early. This round gives no comparison.": "你提前结束了任务。这一轮无法得出比较结果。",
        "It does not count towards the class result.": "不计入全班结果。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "有空屏（中位数）",
        "Without the blank (median)": "无空屏（中位数）",
        "Your difference": "你的差值",
        "Found with / without the blank": "找到的变化，有空屏 / 无空屏",
        "With the blank: central object / marginal detail": "有空屏：主要物体 / 次要细节",
        "30 s (time limit)": "30 秒（时限）",
        " of 6": " / 6",
        "missing": "缺失",
        "Blank = the brief grey field between the two versions.": "空屏 = 两个版本之间短暂出现的灰色画面。",
        // the personal figure
        "Your 12 searches": "你的 12 次搜索",
        "with the blank": "有空屏",
        "without the blank": "无空屏",
        "found": "找到",
        "wrong box (counts as 30 s)": "格子选错（按 30 秒计）",
        "not found (30 s)": "未找到（30 秒）",
        "median": "中位数",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "有空屏时，你的搜索时间中位数为 ",
        " s; without it, ": " 秒；无空屏时为 ",
        " s, that is ": " 秒。两者相差 ",
        " s longer.": " 秒，有空屏时更长。",
        " s shorter.": " 秒，有空屏时更短。",
        " s, the same.": " 秒，用时相同。",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "有空屏时，多数变化你没能在 30 秒内正确找到（中位数达到时限）；无空屏时，中位数为 ",
        " s, that is at least ": " 秒。两者至少相差 ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "有效图片不足，无法比较。有空屏和无空屏各至少需要 4 张有效图片，无空屏时还至少需要正确找到 4 处变化。",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "本设备在之前的一轮中已显示过这些图片。你的数值会显示在这里，但不计入全班结果。",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "主要物体",
        "Marginal details": "次要细节",
        "with the blank: ": "有空屏： ",
        "without the blank: ": "无空屏： ",
        " s · ": " 秒 · ",
        " % found (n = ": "% 找到 (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "各场景之间差别很大；主要物体与次要细节的比较只基于这十二幅画。",
        "Play with the blank": "播放有空屏的版本",
        "Play without the blank": "播放无空屏的版本",
        "Stop": "停止",
        "Show the change": "显示变化",
        "Back to all scenes": "返回所有场景",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "有空屏的版本播放时，每秒约闪烁两次半。请事先告知，对闪烁敏感的人可以移开视线。",
        // the scenes' names (the material table)
        "Kitchen": "厨房",
        "Harbour": "港口",
        "Street": "街道",
        "Market": "市场",
        "Living room": "客厅",
        "Farm": "农场",
        "Workshop": "工作间",
        "Station": "火车站",
        "Beach": "海滩",
        "Playground": "儿童游乐场"
    })
} satisfies TaskRuntimeCopyEntry
