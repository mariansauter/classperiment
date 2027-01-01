import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "彩色的词",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "按对应字体颜色的键，或点击对应的按钮，尽可能又快又准。词的意思与回答无关。",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "四个按钮从左到右固定为：蓝色、绿色、橙色、紫色（F、G、H、J 键）。位置始终不变。",
        "Blue": "蓝色",
        "Green": "绿色",
        "Orange": "橙色",
        "Violet": "紫色",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "先做 12 个练习试次，显示的是 ####；然后是四个区组，显示的是词语。前三个区组之后各有一次自动的短暂休息。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "在课堂场次中，老师公布后才会显示讲解和结果。",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "试次总数：12 个练习试次，然后 96 个试次，分为 4 个区组"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "蓝色",
        "Green": "绿色",
        "Orange": "橙色",
        "Violet": "紫色",
        "Font colour": "字体颜色",
        // the progress lines
        "Block ": "区组 ",
        " of 4": " / 4",
        "Practice": "练习",
        "Trial ": "试次 ",
        " of 12": " / 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "本任务也包含令人不愉快的词语，例如与危险和丧失有关的词。可以随时停止参与。",
        "First 12 practice trials with ####, then four blocks with words.": "先做 12 个练习试次，显示的是 ####；然后是四个区组，显示的是词语。",
        "Can you tell the four font colours apart here?": "在这里能分清这四种字体颜色吗？",
        "Yes, start practice": "能，开始练习",
        "Skip today": "今天跳过",
        // the specification's practice feedback
        "Correct": "正确",
        "Other colour": "是另一种颜色",
        "Please answer faster": "请再快一些",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " / 4 已完成",
        "The next block starts in": "距下一区组开始还有",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "页面切到了后台，或切换到了其他窗口，任务已暂停。准备好后请继续。",
        "Continue": "继续",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "练习结束。接下来出现的是词语。仍然只判断字体颜色。正式部分不显示对错。",
        "Start main part": "开始正式部分",
        "Please check the colour keys again. You can repeat the practice once.": "请再看一下颜色和按键的对应关系。可以再练习一次。",
        "Repeat practice": "再练习一次",
        "Please check the colour keys again before you start.": "开始之前，请再看一下颜色和按键的对应关系。",
        "Done. Thank you.": "已完成，谢谢。",
        // "End task" and its question
        "End task": "结束任务",
        "The run will remain incomplete and is not part of the comparison. End the task?": "结束后，本次实验不完整，不计入比较。结束任务？",
        "The question about ending follows after this trial.": "本试次结束后会询问是否结束任务。"
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "情绪 Stroop 任务：颜色命名",
        "You skipped the task today. You can still take part in the discussion.": "你今天跳过了本任务，仍然可以参加讨论。",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "你提前结束了任务。本次实验不完整，不计入比较。",
        "Your observed difference is": "你的差值为",
        ": negative minus neutral words.": "，即消极词减去中性词。",
        "A single run varies a lot; it is not a test result.": "单次实验的数值波动很大，不是测验结果。",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "正确而及时的可用反应太少，无法作这项比较。",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "Difference": "差值",
        "negative minus neutral words": "消极词 − 中性词",
        "Negative words": "消极词",
        "Neutral words": "中性词",
        "Errors:": "错误率：",
        "Your four blocks in the order shown": "你的四个区组（按呈现顺序）",
        "Block": "区组",
        "Words": "词语",
        "Median": "中位数",
        "Correct of 24": "正确数（共 24）",
        "Usable times": "可用反应时",
        "Not shown": "未呈现",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "可用反应时指未中断的试次中 200 到 1,800 毫秒的正确反应。一个区组的 24 个试次中至少有 18 个正确，并且至少有 12 个可用反应时，该区组才计入；四个区组都计入，才能得出你的数值。",
        "Errors: another colour or no answer in time.": "计为错误：选了其他颜色，或未及时回答。"
    })
} satisfies TaskRuntimeCopyEntry
