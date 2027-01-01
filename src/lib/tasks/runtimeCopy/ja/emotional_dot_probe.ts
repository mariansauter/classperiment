import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the material
// note, "Richtig" / the dot's side, "Keine Antwort erfasst", both empty
// texts) in its du-form; the words of the pairs are stimuli and never
// keys here (tests/emotionalDotProbe.test.ts checks both pools).
export default {
    instructions: section({
        "Two Words and a Dot": "2 つの単語と点",
        // the specification's instruction, verbatim
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "画面の中央の印を見てください。次に、2 つの単語が表示されます。そのあと点が現れたら、左右どちらにあるかを、できるだけ速く正確に答えてください。単語を評価する必要はありません。",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right. You have up to 1.5 seconds; the first press counts.": "点が左にあるときは F キー、右にあるときは J キーを押してください。左または右の回答ボタンをタップしてもかまいません。制限時間は 1.5 秒です。最初に押した回答が記録されます。",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに 8 試行の練習があり、回答するたびに正解か不正解かが表示されます。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "8 practice trials, then 96 trials in 2 blocks": "練習 8 試行、本番 96 試行（2 ブロック）",
        // the example on the instructions page
        "Two words": "2 つの単語",
        "Then a dot: here on the left": "次に現れる点：この例では左",
        "left": "左",
        "right": "右"
    }),
    runner: section({
        // the example on the instructions page
        "Two words": "2 つの単語",
        "Then a dot: here on the left": "次に現れる点：この例では左",
        // the answer areas (the specification's sides)
        "left": "左",
        "right": "右",
        // the start screen: the specification's instruction and material note
        "Look at the mark in the middle. Then two words appear. As soon as the dot appears, indicate as quickly and accurately as possible whether it is on the left or on the right. You do not have to rate the words.": "画面の中央の印を見てください。次に、2 つの単語が表示されます。そのあと点が現れたら、左右どちらにあるかを、できるだけ速く正確に答えてください。単語を評価する必要はありません。",
        "Press F or tap the left area when the dot is on the left, and J or the right area when it is on the right.": "点が左にあるときは F キー、右にあるときは J キーを押してください。左または右の回答ボタンをタップしてもかまいません。",
        "Some words relate to fear, conflict and pain. You can skip the task.": "恐怖、対立、痛みに関する単語が含まれています。この課題はスキップできます。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the status line
        "Get ready …": "まもなく始まります…",
        "Practice trial ": "練習試行 ",
        " of 8": " / 8",
        "Trial ": "試行 ",
        " of 96": " / 96",
        // the practice feedback and the timeout note (the specification's words)
        "Correct": "正解",
        "The dot was on the left.": "点は左にありました。",
        "The dot was on the right.": "点は右にありました。",
        "No answer recorded": "回答は記録されませんでした",
        // the screens
        "The practice is over. 96 trials follow in two blocks with a short break after 48, now without feedback.": "練習が終わりました。本番は 96 試行、2 ブロックです。48 試行のあとに短い休憩があります。ここからは、正解か不正解かは表示されません。",
        "Start 96 trials": "96 試行を始める",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        // the end control at the break and on the pause screens (drafted)
        "End the task here": "ここで課題を終了",
        "End the task here? Your answers so far are saved, but this round then gives no difference value.": "ここで課題を終了しますか？　これまでの回答は保存されますが、今回の差の値は計算されません。",
        "Continue the task": "課題を続ける",
        "End the task": "課題を終了",
        // the stage could not be shown whole before a part (drafted)
        "Make sure the grey field with both answer areas is fully visible, then continue.": "灰色の領域と 2 つの回答ボタンがすべて見えるようにしてから、続けてください。",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Emotional dot probe: a methods demonstration": "情動ドットプローブ課題：方法の実演",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early. This round gives no difference value.": "課題は途中で終了しました。今回の差の値は計算されません。",
        "Your difference in this round:": "今回の自分の差：",
        "(dot at the neutral word minus dot at the emotional word). It describes this single round only and says nothing about personal anxiety.": "（点が中性語の位置にあったとき − 情動語の位置にあったとき）。これは今回 1 回だけの値で、個人の不安の強さを示すものではありません。",
        // the specification's empty texts, verbatim
        "For the comparison, at least 16 valid correct answers are missing in one of the four combinations.": "4 つの組み合わせのうち少なくとも 1 つで、分析に使える正答が 16 件に足りないため、比較の値は計算できません。",
        "For both block values, at least 8 valid correct answers per combination and block are needed.": "2 つのブロックの値を出すには、組み合わせとブロックごとに、分析に使える正答が 8 件以上必要です。",
        // congruent and incongruent, explained only after the run
        "One word of each pair was emotional (negative), the other neutral. Congruent: the dot appeared where the emotional word had been. Incongruent: it appeared where the neutral word had been. Both kinds were equally frequent. A positive difference means that dots at the emotional word were answered faster in this round; zero and negative values are just as valid.": "どのペアも、一方は情動語（ネガティブな単語）、もう一方は中性語でした。一致：点が情動語のあった位置に現れた試行。不一致：点が中性語のあった位置に現れた試行。どちらの試行も同じ数だけありました。差が正のときは、今回、情動語の位置に現れた点への回答のほうが速かったことを示します。差が 0 や負になっても、結果として同じように有効です。",
        "Difference": "差",
        "incongruent minus congruent": "不一致 − 一致",
        "Block 1": "ブロック 1",
        "Block 2": "ブロック 2",
        "Block 1 (ms)": "ブロック 1（ms）",
        "Block 2 (ms)": "ブロック 2（ms）",
        "difference in block 1": "ブロック 1 での差",
        "difference in block 2": "ブロック 2 での差",
        "Correct answers": "正答数",
        "of": "/",
        "Your median response time per combination (correct answers of 150 to 1500 ms), with the valid answers out of the trials shown and the medians of both blocks. Congruent is the mean of the first two rows, incongruent the mean of the last two.": "組み合わせごとの反応時間の中央値（150〜1,500 ms の正答）です。提示された試行のうち分析に使えた回答の数と、ブロックごとの中央値も示しています。一致は上の 2 行の平均値、不一致は下の 2 行の平均値です。",
        "Combination": "組み合わせ",
        "Median": "中央値",
        "Valid": "有効回答",
        "Emotional left, dot left": "情動語が左、点が左",
        "Emotional right, dot right": "情動語が右、点が右",
        "Emotional left, dot right": "情動語が左、点が右",
        "Emotional right, dot left": "情動語が右、点が左",
        "congruent": "一致",
        "incongruent": "不一致",
        "Correct answers when the dot was at the emotional word:": "正答率。点が情動語の位置にあったとき：",
        ", at the neutral word:": "、中性語の位置にあったとき：",
        ". Errors:": "。誤答：",
        ", no answer within 1.5 seconds:": "、1.5 秒以内に回答なし：",
        ", too early (under 150 ms):": "、早すぎる回答（150 ms 未満）：",
        ", technically disturbed:": "、技術的な除外："
    })
} satisfies TaskRuntimeCopyEntry
