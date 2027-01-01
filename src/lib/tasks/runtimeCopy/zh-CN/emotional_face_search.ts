import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "那张脸在吗？",
        "You search for a given face among other faces and decide whether it is there.": "在多张面孔中搜索指定的面孔，判断它是否出现。",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "每个区组开始前，会先显示要搜索的面孔。然后浅色区域内会出现多张面孔。请尽可能又快又准地判断其中有没有这张面孔：“出现”或“未出现”。用该区域下方的两个反应按钮回答，或用 F 键和 J 键回答；点击面孔不起作用。哪一侧代表“出现”，会在练习前说明。",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "先练习 8 次，每次都会显示正确答案。然后是 4 个区组，每个 16 个试次，区组之间可以休息。最后可以评定你对两张面孔的印象。在课堂场次中，老师公布后才会显示讲解和结果。",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "本任务需要能看清并区分面孔符号。可以跳过本任务。",
        "8 practice trials, then 64 trials in 4 blocks": "8 个练习试次，然后 64 个试次，分 4 个区组"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "示例：包含四张面孔的画面",
        // the answer fields and the mapping (the specification's words)
        "Present": "出现",
        "Absent": "未出现",
        ": F (left field)": "：F 键（左侧按钮）",
        ": J (right field)": "：J 键（右侧按钮）",
        ": left field": "：左侧按钮",
        ": right field": "：右侧按钮",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "本区组请搜索这张面孔。",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "请尽可能又快又准地判断其他面孔中有没有这张面孔，选择“出现”或“未出现”。它最多出现一次。",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "请把设备放在平稳的表面上，任务期间让本页面保持在前台。",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "本任务需要能看清并区分面孔符号。可以跳过本任务。",
        "Start the practice": "开始练习",
        "Skip task": "跳过任务",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "练习：先用这张面孔做 4 个试次，再换另一张做 4 个。每个试次后会显示正确答案。",
        "Practice: now 4 trials with another face.": "练习：现在换另一张面孔，做 4 个试次。",
        "Continue the practice": "继续练习",
        "The practice is over. Now the main part follows. There is no feedback any more.": "练习结束。接下来是正式部分，不再显示反馈。",
        "Block ": "区组 ",
        " of 4 done. Take a break for as long as you like.": " / 4 已完成。想休息多久都可以。",
        "Start block ": "开始区组 ",
        " of 4": " / 4",
        "Get ready …": "准备开始…",
        // the practice solution and the timeout note
        "Correct": "正确",
        "Not correct": "错误",
        "No answer recorded": "未记录到回答",
        "The face was there.": "刚才有这张面孔。",
        "The face was not there.": "刚才没有这张面孔。",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "试次进行中，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "搜索区域和两个反应按钮没有完整显示，任务已暂停。准备好后请继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        "Continue": "继续",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "最后是两个选答问题，关于刚才搜索的两张面孔。",
        "Question ": "问题 ",
        " of 2": " / 2",
        "How does this face seem to you?": "你觉得这张面孔看起来怎么样？",
        "very unfriendly": "非常不友善",
        "very friendly": "非常友善",
        "Save": "保存",
        "Skip": "跳过",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Emotional visual search: schematic faces": "情绪性视觉搜索：示意面孔",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "你仍算作已参与。",
        "Your search difference friendly − angry: at 4 faces": "你的搜索差值（友善 − 愤怒）：4 张面孔时",
        ", at 8 faces": "，8 张面孔时",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": "。正值表示这一次找到看似愤怒的面孔更快。这些数值只反映本次实验的情况。",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "还无法得出完整的搜索比较。在目标出现的试次中，每种目标和每种项目数至少需要 5 次正确且有效的反应。",
        "The task was ended early.": "任务已提前结束。",
        "Your median response times with the face present (correct, valid answers only):": "目标面孔出现时的反应时中位数（只含正确且有效的反应）：",
        "Searched face": "搜索的面孔",
        "4 faces": "4 张面孔",
        "8 faces": "8 张面孔",
        "friendly-looking": "看似友善",
        "angry-looking": "看似愤怒",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "各类试次的正确率，分目标面孔出现和未出现（3 秒内未回答按错误计算；过早的反应和因技术原因无效的试次不计入）：",
        "Trials": "试次",
        "Present · 4 faces": "出现 · 4 张面孔",
        "Present · 8 faces": "出现 · 8 张面孔",
        "Absent · 4 faces": "未出现 · 4 张面孔",
        "Absent · 8 faces": "未出现 · 8 张面孔",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "这一格的有效试次还太少。",
        "This device had already started the task in this session; this run is kept apart.": "本设备在本场次中已开始过此任务，这一次单独计数。",
        "Of the ": "共 ",
        " main trials: ": " 个正式试次： ",
        " without an answer within 3 s, ": " 次在 3 秒内未回答， ",
        " technically invalid, ": " 次因技术原因无效， ",
        " premature (under 150 ms).": " 次反应过早（低于 150 ms）。",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "“看似友善”",
        "“angry-looking”": "“看似愤怒”",
        "neutral (the other faces)": "中性（其他面孔）",
        "Corners of the mouth up": "嘴角向上",
        "Corners of the mouth down": "嘴角向下",
        "Mouth straight": "嘴巴平直",
        "Brows higher at the inside": "眉毛内侧较高",
        "Brows lower at the inside": "眉毛内侧较低",
        "Brows horizontal": "眉毛水平",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "这些只是自绘图形的暂用名称。所有面孔的轮廓、眼睛、鼻子和线条粗细都相同；两张要搜索的面孔与其他面孔的区别在于嘴的弧度和眉毛的方向。这些图形没有经过标准化评定。搜索时每张面孔宽 40 个 CSS 像素。"
    })
} satisfies TaskRuntimeCopyEntry
