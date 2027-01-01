import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "回忆与判断",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "先回忆几个日常生活中的事例，然后回答两个简短的问题。只写简短的关键词，不要写姓名或私密细节。你写的内容不会向全班显示。",
        "Afterwards, answer according to your impression at this moment. ": "之后按照此刻的感觉回答。 ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "老师公布后才会显示讲解和结果。",
        "The explanation and your result appear right after the task.": "任务结束后会立即显示讲解和你的结果。"
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "进度",
        "Remember": "回忆",
        "Judge": "判断",
        "Finish": "结束",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "开始回忆",
        "Continue to judging": "下一步：判断",
        "I can't think of anything else right now – continue": "暂时想不出更多了，继续",
        "Save answer": "保存回答",
        "Skip question": "跳过此题",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "剩余秒数",
        "seconds left": "秒后结束",
        "Time is up.": "时间到。",
        // the fields' accessible names and the disabled button's hint
        "Situation": "事例",
        "Available once every field holds at least three characters, or when the time is up.": "每个输入框至少有三个字符，或时间到了以后，才能点击。",
        "Choose a value first, then save it.": "先选择一个数值，再保存。",
        "Your answers are saved.": "你的回答已保存。",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "关键词只供你自己使用。保留下来用于分析的是关键词的数量、所用的时间以及两个量表上的回答。"
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "可得性启发：提取的容易程度",
        "Situations requested": "要求回忆的事例数",
        "Keywords entered": "已输入的关键词",
        "fields with at least 3 characters": "至少有 3 个字符的输入框",
        "Your self-rating": "你的自我评定",
        "Ease of recall": "回忆的容易程度",
        "Skipped": "已跳过",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "这是你在本次实验中的判断。本任务不是人格测验。",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "本设备在本场次中已开始过回忆部分。这样的参与单独计数，不计入全班结果。"
    })
} satisfies TaskRuntimeCopyEntry
