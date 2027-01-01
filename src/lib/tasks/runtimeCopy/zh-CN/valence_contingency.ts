import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "快速归类词语",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "尽可能又快又准地判断下方的词表示的事物令人愉快还是不愉快。每次先出现一个无意义的字母串。请只对下方的词作出判断。对应的按键显示在屏幕下方。",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "也可以点击屏幕下方的两个区域。词语呈现期间，请让本页面保持在前台。可以随时跳过本任务。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "12 个练习试次，然后 3 个区组，每个 48 个试次，最后 4 个简短的问题"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "愉快",
        "Unpleasant": "不愉快",
        "pleasant": "愉快",
        "unpleasant": "不愉快",
        "left": "左",
        "right": "右",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F 键或左侧区域：愉快。J 键或右侧区域：不愉快。",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F 键或左侧区域：不愉快。J 键或右侧区域：愉快。",
        "Left area: pleasant. Right area: unpleasant.": "左侧区域：愉快。右侧区域：不愉快。",
        "Left area: unpleasant. Right area: pleasant.": "左侧区域：不愉快。右侧区域：愉快。",
        // the start screen
        "These six words appear. Sort each one into its category:": "会出现下面六个词。请把每个词归入它的类别：",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "先做 12 个练习试次，显示的是 XXXX；然后是 3 个区组，每个 48 个试次；最后是 4 个简短的问题。",
        "Start 12 practice trials": "开始 12 个练习试次",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "练习",
        "Trial ": "试次 ",
        " of 12": " / 12",
        "Block ": "区组 ",
        " of 3": " / 3",
        " of 48": " / 48",
        // the specification's feedback
        "Wrong category": "类别错误",
        "No answer": "未回答",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "练习结束。",
        " of 12 correct and in time": " / 12 个试次正确且及时",
        "For these words the answer did not fit or came too late:": "这些词的反应不正确或太慢：",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "有些反应不到 200 毫秒，太快了，不计入。请看清下方的词之后再作出反应。",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "有些试次受到技术干扰（页面切到了后台、切换到了其他窗口、窗口发生了变化或显示时间不稳定），这里不计入。",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "如果觉得这些词或这个任务太难，可以点击“跳过任务”。没有关系。",
        "The words and their categories:": "词语及其类别：",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "正式部分中，上方出现的不再是 XXXX，而是一个字母串。仍然只对下方的词作出判断。共 3 个区组，每个 48 个试次，区组之间可以休息。",
        "Start main task": "开始正式任务",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "休息。准备好后，点击“继续”。",
        "Next: block ": "接下来：区组 ",
        " of 3.": " / 3。",
        "Continue": "继续",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "最后是四个关于字母串的简短问题，每个最多 6 秒。",
        "Question ": "问题 ",
        " of 4": " / 4",
        "Which kind of word followed more often?": "后面更常出现哪一类词？",
        "don't know": "不知道",
        "Keys 1 to 3, or the arrow keys and Enter.": "按 1 到 3 键，或用方向键选择后按 Enter 键。",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "任务已暂停：试次进行期间，页面切到了后台、切换到了其他窗口，或者窗口大小、缩放比例发生了变化。本试次不计入结果。点击“继续”进入下一试次。",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "页面切到了后台，或切换到了其他窗口，任务已暂停。你上一次的反应已保存。点击“继续”进入下一试次。",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "页面切到了后台，或切换到了其他窗口，任务已暂停。点击“继续”进入下一试次。",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "页面切到了后台，或切换到了其他窗口，任务已暂停。点击“继续”进入下一个问题。",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "页面切到了后台，或切换到了其他窗口，任务已暂停。点击“继续”后，会再次显示这个问题。",
        "Resume": "继续",
        "Done. Thank you.": "已完成，谢谢。",
        // "Skip task" and its question
        "Skip task": "跳过任务",
        "Skip the task? Your run is then not part of the class results.": "跳过任务？跳过后，本次实验不计入全班结果。",
        "Back to the task": "返回任务",
        "The question follows after this trial.": "本试次结束后会询问是否跳过。",
        "You can confirm skipping after this question.": "回答完这个问题后，可以确认跳过。"
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "效价相倚学习：可预测的词语类别",
        "You skipped the task. This run gives no values and is not part of the class results.": "你跳过了本任务。本次实验没有数值，不计入全班结果。",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "超过 7 个试次受到技术干扰（页面切到了后台、切换到了其他窗口、窗口发生了变化或显示时间不稳定）。因此，本次实验不计入全班比较。",
        // the specification's main value
        "Additional time for rare combinations: ": "少见组合多用的时间： ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "对每个字母串，用少见组合中正确反应的反应时中位数减去常见组合的中位数（区组 2 和 3），再求四个差值的平均数。负号表示少见组合反应更快。",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "四个字母串的正确反应数量不足，无法作完整的反应时比较。",
        "Frequent combination": "常见组合",
        "Rare combination": "少见组合",
        "mean of four medians": "四个中位数的平均数",
        "Errors, frequent": "错误率，常见组合",
        "Errors, rare": "错误率，少见组合",
        "blocks 2 and 3": "区组 2 和 3",
        "No answer in time": "未及时回答",
        "blocks 2 and 3, of 96": "区组 2 和 3，共 96 个",
        "Under 200 ms": "不到 200 ms",
        "logged, not scored": "有记录，不计入结果",
        "Rare − frequent, category named": "少见 − 常见，答出类别",
        "Rare − frequent, category not named": "少见 − 常见，未答出类别",
        " of 4 letter strings": " / 4 个字母串",
        "Block 1 (lead-in, not in the main value): ": "区组 1（学习起始阶段，不计入主要结果）： ",
        "Block 2: ": "区组 2： ",
        "Block 3: ": "区组 3： ",
        "frequent ": "常见 ",
        " · rare ": " · 少见 ",
        "Your four letter strings": "你的四个字母串",
        "Letter string": "字母串",
        "Mostly followed by": "后面多为",
        "Your answer": "你的回答",
        "Fits?": "是否相符",
        "pleasant words": "愉快的词",
        "unpleasant words": "不愉快的词",
        "pleasant": "愉快",
        "unpleasant": "不愉快",
        "don't know": "不知道",
        "no answer": "未回答",
        "fits": "相符",
        "does not fit": "不相符",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "没有回答或回答错误，并不说明你是在无意识中学会的。",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "这些数值只说明这一次实验，不是诊断，也不能说明你对某个字母串更喜欢还是更不喜欢。"
    })
} satisfies TaskRuntimeCopyEntry
