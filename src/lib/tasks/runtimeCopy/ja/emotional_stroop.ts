import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the content
// note, the practice feedback, the quality sentence) in its du-form; the
// colour check, the practice screens, the pauses, the end question and
// the personal view are drafted for review. The words are stimuli and
// never keys of this table (tests/emotionalStroop.test.ts).
export default {
    instructions: section({
        "Words in Colour": "色のついた単語",
        // the specification's instruction, verbatim (lower-case du)
        "Press the key or tap the field for the font colour. Respond as quickly and accurately as possible. The meaning of the word does not matter for your answer.": "文字の色に合うキーを押すか、ボタンをタップしてください。できるだけ速く正確に答えてください。単語の意味は、回答には関係ありません。",
        "Four fixed fields from left to right: Blue, Green, Orange, Violet (keys F, G, H, J). They keep their places throughout.": "ボタンは 4 つで、左から順に青、緑、オレンジ、紫です（F、G、H、J キー）。位置は最後まで変わりません。",
        "Blue": "青",
        "Green": "緑",
        "Orange": "オレンジ",
        "Violet": "紫",
        "First 12 practice trials with ####, then four blocks with words, with a short automatic pause after each of the first three.": "はじめに #### を使った練習が 12 試行あり、続いて単語のブロックが 4 つあります。最初の 3 つのブロックのあとには、それぞれ短い休憩が自動で入ります。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "Total trials: 12 practice trials, then 96 in 4 blocks": "総試行数：練習 12 試行、続いて 96 試行（4 ブロック）"
    }),
    runner: section({
        // the field names (the specification's colour names) and the group's name
        "Blue": "青",
        "Green": "緑",
        "Orange": "オレンジ",
        "Violet": "紫",
        "Font colour": "文字の色",
        // the progress lines
        "Block ": "ブロック ",
        " of 4": " / 4",
        "Practice": "練習",
        "Trial ": "試行 ",
        " of 12": " / 12",
        // the colour check (the content note is the specification's)
        "This task also contains unpleasant words, for example about danger and loss. You can end your participation at any time.": "この課題には、危険や喪失など、不快な単語も含まれます。参加はいつでもやめることができます。",
        "First 12 practice trials with ####, then four blocks with words.": "はじめに #### を使った練習が 12 試行あり、続いて単語のブロックが 4 つあります。",
        "Can you tell the four font colours apart here?": "この画面で、文字の 4 つの色を見分けられますか？",
        "Yes, start practice": "はい、練習を始める",
        "Skip today": "今回はスキップ",
        // the specification's practice feedback
        "Correct": "正解",
        "Other colour": "別の色です",
        "Please answer faster": "もう少し速く答えてください",
        // the block pause (the specification's neutral cross and block progress)
        " of 4 done": " / 4 が終わりました",
        "The next block starts in": "次のブロックの開始まであと",
        // the screens
        "The task was interrupted because the page was in the background or another window was in front. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題が中断されました。準備ができたら続けてください。",
        "Continue": "続ける",
        "The practice is over. Now words will appear. Keep responding only to the font colour. There is no feedback in the main part.": "練習が終わりました。ここからは単語が表示されます。これまでと同じように、文字の色だけを答えてください。本番では、正解かどうかは表示されません。",
        "Start main part": "本番を始める",
        "Please check the colour keys again. You can repeat the practice once.": "色とキーの組み合わせをもう一度確認してください。練習は、あと 1 回だけ繰り返せます。",
        "Repeat practice": "もう一度練習する",
        "Please check the colour keys again before you start.": "始める前に、色とキーの組み合わせをもう一度確認してください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。",
        // "End task" and its question
        "End task": "課題を終了",
        "The run will remain incomplete and is not part of the comparison. End the task?": "いま終了すると、この回は途中までの記録となり、比較には含まれません。課題を終了しますか？",
        "The question about ending follows after this trial.": "終了の確認は、この試行のあとに表示されます。"
    }),
    summary: section({
        "Emotional Stroop task: naming colours": "情動ストループ課題：色の回答",
        "You skipped the task today. You can still take part in the discussion.": "今回は課題をスキップしました。このあとの話し合いには参加できます。",
        "You ended the task early. This run is incomplete and is not part of the comparison.": "課題を途中で終了しました。この回は途中までの記録のため、比較には含まれません。",
        "Your observed difference is": "今回観察された差は",
        ": negative minus neutral words.": "（ネガティブ語 − 中性語）です。",
        "A single run varies a lot; it is not a test result.": "1 回だけの値は大きく変動します。検査の結果ではありません。",
        // the specification's sentence for a run without the comparison
        "Too few correct and timely usable answers for this comparison.": "時間内の正しい回答が、この比較に必要な数に足りませんでした。",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Difference": "差",
        "negative minus neutral words": "ネガティブ語 − 中性語",
        "Negative words": "ネガティブ語",
        "Neutral words": "中性語",
        "Errors:": "誤答率：",
        "Your four blocks in the order shown": "4 つのブロック（表示された順）",
        "Block": "ブロック",
        "Words": "単語",
        "Median": "中央値",
        "Correct of 24": "正答数（24 試行中）",
        "Usable times": "有効な反応時間",
        "Not shown": "未表示",
        "Usable times are correct answers from 200 to 1,800 ms in trials without an interruption. A block counts with at least 18 of 24 correct answers and at least 12 usable times; your values need all four blocks.": "有効な反応時間とは、中断のなかった試行での、200〜1,800 ms の正しい回答の時間です。24 試行中 18 試行以上で正しく答え、有効な反応時間が 12 個以上あるブロックだけを使います。自分の値を計算するには、4 つのブロックすべてが必要です。",
        "Errors: another colour or no answer in time.": "誤答には、別の色を選んだ場合と、時間内に回答しなかった場合が含まれます。"
    })
} satisfies TaskRuntimeCopyEntry
