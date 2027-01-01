import { section, type TaskRuntimeCopyEntry } from "../types"

// Ease of retrieval (v0.17.4): the chrome of "Remembering and judging"
// (the specification's buttons and steps); the task's texts (the two
// recall instructions, the privacy sentence, both questions and their
// labels) come from easeOfRetrievalMaterials.ts in the device's language
export default {
    instructions: section({
        "Remembering and judging": "思い出して答える",
        // the specification's common introduction, verbatim (lower-case du)
        "First you recall a few everyday situations, then you answer two short questions. Write only brief keywords, and no names or confidential details. Your notes are not shown to the class.": "はじめに日常の場面をいくつか思い出し、そのあと 2 つの短い質問に答えてください。書くのは短いキーワードだけにして、名前や人に知られたくない内容は書かないでください。メモがクラスに表示されることはありません。",
        "Afterwards, answer according to your impression at this moment. ": "そのあとの質問には、そのときの印象で答えてください。 ",
        // in a session; on /try the explanation and the own result follow the task at once
        "The explanation and the results appear once they are released to the whole class.": "解説と結果は、教員が表示の操作をしたあとに現れます。",
        "The explanation and your result appear right after the task.": "解説と自分の結果は、課題のすぐあとに表示されます。"
    }),
    runner: section({
        // the step line: Erinnern → Einschätzen → Abschluss
        "Progress": "進行状況",
        "Remember": "思い出す",
        "Judge": "答える",
        "Finish": "終了",
        // the specification's buttons (a no-break space before the dash:
        // on a phone the second line never starts with it)
        "Start the recall phase": "思い出し始める",
        "Continue to judging": "質問に進む",
        "I can't think of anything else right now – continue": "いまはこれ以上思いつかないので続ける",
        "Save answer": "回答を保存",
        "Skip question": "質問をスキップ",
        // the countdown, its announcements and the line after the deadline
        "Seconds left": "残り時間（秒）",
        "seconds left": "秒残っています",
        "Time is up.": "時間切れです。",
        // the fields' accessible names and the disabled button's hint
        "Situation": "場面",
        "Available once every field holds at least three characters, or when the time is up.": "すべての欄に 3 文字以上入力するか、時間切れになると押せます。",
        "Choose a value first, then save it.": "先に値を選んでから、保存してください。",
        "Your answers are saved.": "回答は保存されました。",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Your keywords are for you alone. What is kept for the analysis is the number of keywords, the time you needed and your answers on the two scales.": "キーワードは自分だけのためのものです。分析のために残るのは、キーワードの数、かかった時間、2 つの尺度への回答です。"
    }),
    summary: section({
        "Availability heuristic: ease of retrieval": "利用可能性ヒューリスティック：想起の容易さ",
        "Situations requested": "求められた場面の数",
        "Keywords entered": "入力したキーワード",
        "fields with at least 3 characters": "3 文字以上入力した欄の数",
        "Your self-rating": "自己評価",
        "Ease of recall": "思い出しやすさ",
        "Skipped": "スキップ",
        // the specification's sentence (lower-case du)
        "This is your judgement in this run. The task is not a personality test.": "これは今回の自分の判断です。この課題は性格検査ではありません。",
        "This device had already started the recall in this session. Such a run is counted apart and is not part of the class results.": "この端末では、このセッションで思い出す段階をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。"
    })
} satisfies TaskRuntimeCopyEntry
