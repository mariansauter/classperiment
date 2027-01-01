import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "两个突出显示的词",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "按顺序记住两个亮色的词。之后先选第一个亮色词，再选第二个。如果没有认出来，选择“不知道”。两个词都要注意。",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "灰色区域中央会一个接一个地快速出现词语。大多数是黑色，有两个是亮色（白色）。每个序列之后有两个问题，每个问题显示四个词：按数字键 1–4，或点击词语；按 5 或点击下方的按钮表示“不知道”。每个问题最多 3 秒，以第一次选择为准。",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "先练习 8 次；每次之后会短暂显示两个亮色词和你的选择。在课堂场次中，老师公布后才会显示讲解和结果。",
        "8 practice trials, then 48 trials in 2 blocks": "8 个练习试次，然后 48 个试次，分为 2 个区组"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "大多数词：黑色",
        "The two words to remember: bright": "要记住的两个词：亮色",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "请把设备放在平稳的表面上。任务期间不要改变亮度和显示设置。",
        "The task contains words about fear, conflicts and pain. You can skip it.": "本任务包含与恐惧、冲突和疼痛有关的词语。可以跳过。",
        "Start 8 practice trials": "开始 8 个练习试次",
        "Skip task": "跳过任务",
        "Get ready …": "准备开始…",
        "Practice trial ": "练习试次 ",
        " of 8": " / 8",
        "Trial ": "试次 ",
        " of 48": " / 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "第一个亮色词是哪个？",
        "Which was the second bright word?": "第二个亮色词是哪个？",
        "Don’t know": "不知道",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "第一个亮色词",
        "Second bright word": "第二个亮色词",
        "Your choice: ": "你的选择： ",
        "no answer": "未回答",
        "First bright word: ": "第一个亮色词： ",
        "Second bright word: ": "第二个亮色词： ",
        ". Your choice: ": "。你的选择： ",
        "No answer recorded": "未记录到回答",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "练习结束。接下来是 48 个试次，第 24 个之后有一次短暂休息；不再显示答案。",
        "Start 48 trials": "开始 48 个试次",
        "Short break. Continue when you are ready.": "休息一下。准备好后请继续。",
        "Continue": "继续",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "刚才快速出现的词语没能正常显示。请关闭其他窗口，或换一台设备再试。",
        "Turn off power-saving mode.": "请关闭省电模式。",
        "Try again": "重试",
        "Skip today": "今天跳过",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "刚才词语的快速播放不稳定。请关闭其他窗口和省电模式，并让本页面保持在前台。",
        "Continue when you are ready.": "准备好后请继续。",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "词语播放期间，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。本试次不计入结果。请保持设备不动，准备好后继续。",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "词语播放期间，窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。这个练习试次会重新显示。请保持设备不动，准备好后继续。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "窗口大小、缩放比例或屏幕方向发生了变化，任务已暂停。请保持设备不动，准备好后继续。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "页面切到了后台，任务已暂停。本试次不计入结果。准备好后请继续。",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "页面切到了后台，任务已暂停。这个练习试次会重新显示。准备好后请继续。",
        "The task paused because the page was in the background. Continue when you are ready.": "页面切到了后台，任务已暂停。准备好后请继续。",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "灰色区域没有完整显示，任务已暂停。请关闭遮挡它的内容，准备好后继续。",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "请先将页面缩小到正常大小，让整个灰色区域都显示在屏幕上。",
        "To continue, set the zoom back to how it was when this block began.": "请将缩放比例恢复到本区组开始时的状态，然后继续。",
        "Done. Thank you.": "已完成，谢谢。"
    }),
    summary: section({
        "Emotional attentional blink: second word target": "情绪性注意瞬脱：第二个目标词",
        "You skipped the task.": "你跳过了本任务。",
        "Your participation is counted.": "仍算作已参与。",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "第一个词正确时，第二个词的正确率之差（消极 − 中性）：Lag 3 时为",
        "points, at Lag 8": "个百分点，Lag 8 时为",
        "points. The values describe this run only.": "个百分点。这些数值只说明本次实验。",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "屏幕每秒显示不到 50 帧，快速出现的词语无法正常显示，因此任务提前结束。",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "还不能作完整的比较。四个条件中，每个条件都至少需要 8 个第一个词正确的试次。",
        "The task was ended early.": "任务已提前结束。",
        "Lag 3: negative − neutral": "Lag 3：消极 − 中性",
        "Lag 8: negative − neutral": "Lag 8：消极 − 中性",
        "Difference of the two": "两者之差",
        "points": "百分点",
        "second word given a correct first word": "第一个词正确时的第二个词",
        "Lag 3 minus Lag 8": "Lag 3 − Lag 8",
        "Technical failures": "技术故障",
        "of": "/",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "各条件下你的回答：第一个词正确的试次中第二个词的正确率（附这些试次的数量）、第一个词的正确率，以及所有有效试次中第二个词的正确率。",
        "Condition": "条件",
        "2nd | 1st correct": "第二个 | 第一个正确",
        "1st word": "第一个词",
        "2nd word": "第二个词",
        "Negative, Lag 3": "消极，Lag 3",
        "Negative, Lag 8": "消极，Lag 8",
        "Neutral, Lag 3": "中性，Lag 3",
        "Neutral, Lag 8": "中性，Lag 8",
        "“Don’t know”: first word": "选择“不知道”：第一个词",
        ", second word": "，第二个词",
        ". No answer within 3 s: first word": "。3 秒内未回答：第一个词",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "四个选项中，单凭猜测约有 25% 的回答正确；这只是参考值，并非对你实际猜测情况的估计。第一个词错误的试次只在“第二个 | 第一个正确”一列中不计；因技术原因无效的试次都不计入。"
    })
} satisfies TaskRuntimeCopyEntry
