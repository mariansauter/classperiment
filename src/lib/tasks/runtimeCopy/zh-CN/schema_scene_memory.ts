import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "房间与物品",
        "Look at the room carefully. A few short tasks follow.": "认真看这个房间，之后有几个简短的任务。",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "开始时有一个简短的大小检查，显示房间会以多大的尺寸出现；请用屏幕上的按钮回答。",
        "Later you answer with two buttons on the screen or with the keys F and J.": "之后用屏幕上的两个按钮或 F 键和 J 键回答。",
        "Later you answer with two buttons on the screen.": "之后用屏幕上的两个按钮回答。",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "房间显示期间，请让本页面保持在前台：页面切到后台，其他窗口切到前面，或者窗口显示发生变化，本次实验就会结束。在课堂场次中，老师公布后才会显示讲解和结果。",
        "A size check, a room for 30 seconds, then a few short tasks": "一次大小检查，显示房间 30 秒，然后是几个简短的任务"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "看到了：左侧按钮。没看到：右侧按钮。",
        "Not seen: left button. Seen: right button.": "没看到：左侧按钮。看到了：右侧按钮。",
        "Seen: left button or F. Not seen: right button or J.": "看到了：左侧按钮或 F 键。没看到：右侧按钮或 J 键。",
        "Not seen: left button or F. Seen: right button or J.": "没看到：左侧按钮或 F 键。看到了：右侧按钮或 J 键。",
        // the size check
        "Before the start: a short size check.": "开始之前：一次简短的大小检查。",
        "The room will be shown at this size. Can you clearly make out both objects?": "房间会以这个大小显示。这两件物品都能看清楚吗？",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "请放大显示区域或旋转设备。",
        "Please zoom the page back to its normal size before you start.": "开始之前，请将页面缩放恢复到正常大小。",
        "I can clearly make out both": "两件都能看清楚",
        "Not clearly": "看不清楚",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "接下来房间会显示 30 秒。请认真看。",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "然后出现十个数字，每 3 秒一个。判断每个数字是偶数还是奇数。",
        "Even: left button or F. Odd: right button or J.": "偶数：左侧按钮或 F 键。奇数：右侧按钮或 J 键。",
        "Even: left button. Odd: right button.": "偶数：左侧按钮。奇数：右侧按钮。",
        "Keep this page in front while the room is shown; otherwise the run ends.": "房间显示期间，请让本页面保持在前台，否则本次实验就会结束。",
        "Show the room": "显示房间",
        // the picture's neutral accessible name
        "Picture of a room": "房间的图片",
        // the digits
        "Even or odd?": "偶数还是奇数？",
        "even": "偶数",
        "odd": "奇数",
        // the test
        "Object ": "物品 ",
        " of 16": " / 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "图片中有这件物品吗？",
        "Seen": "看到了",
        "Not seen": "没看到",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "判断每件物品是否在图片中出现过。请凭记忆回答，现在不能再看图片。",
        "You have up to 6 seconds for each object.": "每件物品最多有 6 秒时间。",
        "Start": "开始",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "页面切到了后台，或其他窗口切到了前面。这件物品不计入结果，也不会重新显示。准备好后请继续。",
        "Continue": "继续",
        "Run interrupted": "实验中断",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "房间显示期间，页面切到了后台，其他窗口切到了前面，或者窗口显示发生了变化。本次实验记录为已中断，不计入全班结果；房间不会重新显示。",
        "OK": "确定",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "图式引导的场景记忆：办公室里有什么？",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "本次实验中断了：房间显示期间，页面切到了后台，其他窗口切到了前面，或者窗口显示发生了变化。本次实验不纳入分析，也不计入全班结果。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "你的错误再认之差（未出现的办公室常见物品 − 未出现的不寻常物品）： ",
        " points.": " 个百分点。",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "每类只有四件物品，这个数值每次变动的幅度都较大，因此很不确定。",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "缺少对多件物品的回答，无法比较。",
        // the four cells
        "In the picture: judged as seen": "图片中有的：判断为“看到了”",
        "Not in the picture: judged as seen": "图片中没有的：判断为“看到了”",
        "Office-typical objects": "办公室常见物品",
        "Unusual objects": "不寻常物品",
        " of ": " / ",
        "no valid answer": "没有有效回答",
        "No answer in time:": "未及时回答：",
        " of 16": " / 16",
        "Not counted after an interruption:": "因中断不计入结果：",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "两张图片中的物品不同。这样就能对每件物品作比较：它实际出现时和没有出现时，各有多少人记得见过它。",
        "Picture A": "图片 A",
        "Picture B": "图片 B",
        "your picture": "你的图片",
        "Office-typical: ": "办公室常见： ",
        "Unusual: ": "不寻常： ",
        "Object": "物品",
        "In picture": "图片中有",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "有底色的行：你的图片中有的物品。加粗的回答：你的图片中没有这件物品，却判断为“看到了”。",
        "Your answer": "你的回答",
        "office-typical": "办公室常见",
        "unusual": "不寻常",
        "Seen": "看到了",
        "Not seen": "没看到",
        "No answer in time": "未及时回答",
        "Not counted (interruption)": "不计入结果（中断）",
        "not asked": "未询问"
    })
} satisfies TaskRuntimeCopyEntry
