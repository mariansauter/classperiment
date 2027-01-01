import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback and question line, the
// fields, the pause texts, the end dialogs, the result tiles, the table
// and the sentences); the stimuli are arrows and line patterns drawn in
// code, without any text. Every German meaning has its own English
// text: Continue / Resume / Keep going / End task / End / Skip task /
// Skip today
export default {
    instructions: section({
        "Arrows and Patterns": "矢印と模様",
        // the specification's introduction, verbatim
        "In each trial a large arrow appears above or below the middle. Indicate as quickly and accurately as possible which way it points: F for left, J for right. On a phone, tap the left or the right field below the picture.": "各試行で、中央の上か下に大きい矢印が現れます。その向きを、できるだけ速く正確に答えてください。左向きのときは F キー、右向きのときは J キーを押してください。スマートフォンでは、画像の下にある左か右のボタンをタップしてください。",
        "Keep looking at the middle. Shortly before the large arrow, a small arrow flashes there each time, often followed by a pattern of lines. The small arrow does not tell you which way the large one points: respond only to the large arrow.": "視線は中央に向けたままにしてください。大きい矢印の少し前に、小さい矢印が毎回中央に一瞬現れます。そのあとに、線の模様が出ることもよくあります。小さい矢印を見ても、大きい矢印の向きはわかりません。大きい矢印の向きだけを答えてください。",
        "You start with 12 practice trials with feedback. Then come 168 trials in two blocks with a short break, and finally a short part with 24 trials about the small arrow. The whole task takes about 6 minutes.": "はじめに練習が 12 試行あり、正解か不正解かが表示されます。そのあと、短い休憩をはさんで 2 ブロック、合計 168 試行を行います。最後に、小さい矢印についての短いパートが 24 試行あります。全体の所要時間は約 6 分です。",
        "12 practice trials, then 168 trials in 2 blocks and 24 trials about the small arrow": "練習 12 試行、本番 168 試行（2 ブロック）、小さい矢印のパート 24 試行",
        // the preview's captions and the fields' words
        "small arrow": "小さい矢印",
        "pattern": "模様",
        "large arrow (above or below)": "大きい矢印（上か下）",
        "left": "左",
        "right": "右"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "small arrow": "小さい矢印",
        "pattern": "模様",
        "large arrow (above or below)": "大きい矢印（上か下）",
        "left": "左",
        "right": "右",
        // the fields' accessible names
        "Left (F)": "左（F）",
        "Right (J)": "右（J）",
        // the question line of the identification part
        "Which way did the small arrow point?": "小さい矢印はどちら向きでしたか？",
        // the start screen
        "Place your device on a steady surface or hold it still. Do not set the brightness too low, and keep it unchanged during the task.": "端末は安定した場所に置くか、動かさないように持ってください。画面の明るさは暗くしすぎないようにし、課題の間は変えないでください。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the display check (the wording of visual_masking, as the task's own entries)
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "短い時間だけ出る矢印を、いま正確に表示できませんでした。使用中のほかのウィンドウを閉じるか、別の端末で課題を試してください。",
        "Turn off power-saving mode.": "省電力モードをオフにしてください。",
        "Try again": "もう一度試す",
        "Skip today": "今回はスキップ",
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "短い時間だけ出る矢印の表示が、いま不規則になりました。ほかのウィンドウを閉じ、省電力モードをオフにして、このページを前面に表示したままにしてください。",
        "Continue when you are ready.": "準備ができたら続けてください。",
        "Continue": "続ける",
        // the practice end (the score in its own text node)
        "Practice is over: ": "練習が終わりました。正解： ",
        " of 12 trials were correct. Now come 168 trials in two blocks with a short break. From now on, feedback only follows errors.": " / 12。次は、短い休憩をはさんで 2 ブロック、合計 168 試行を行います。ここからは、間違えたときだけフィードバックが表示されます。",
        "Start the main part": "本番を始める",
        "Repeat practice": "もう一度練習する",
        // the break and the screen before the identification part
        "Break. Block 1 of 2 is done. Keep responding only to the large arrow, as quickly and accurately as possible.": "休憩です。ブロック 1 / 2 が終わりました。続きでも、大きい矢印の向きだけを、できるだけ速く正確に答えてください。",
        "Almost done. Finally, 24 trials with a different task. The small arrow was there in every trial, even when the pattern came. Now watch the small arrow in the middle: after each trial we ask which way it pointed. If you did not see it, guess. You have up to 4 seconds for each answer; you do not need to be fast here. You do not need to respond to the large arrow.": "もうすぐ終わりです。最後に、これまでと違う課題が 24 試行あります。小さい矢印は、模様が出た試行も含めて、毎回現れていました。ここからは、中央の小さい矢印に注意してください。試行が終わるたびに、その向きを質問します。見えなかったときは、勘で答えてください。回答時間は 1 回につき 4 秒までです。ここでは急ぐ必要はありません。大きい矢印に答える必要はありません。",
        "Start the identification part": "小さい矢印のパートを始める",
        "Done – thank you!": "これで終わりです。ありがとうございました。",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "まもなく始まります…",
        "Practice · trial ": "練習 · 試行 ",
        " of 12": " / 12",
        "Identification · trial ": "小さい矢印 · 試行 ",
        " of 24": " / 24",
        "Block ": "ブロック ",
        " of 2 · trial ": " / 2 · 試行 ",
        " of 84": " / 84",
        // the feedback line
        "Correct": "正解",
        "Wrong direction": "向きが違います",
        "Too early": "早すぎます",
        "Too slow": "遅すぎます",
        "No answer recorded": "回答は記録されませんでした",
        // the pause page and the zoom sentence (visual_masking's wording, as the task's own entries)
        "The task is paused.": "課題は一時停止中です。",
        "The last trial does not count.": "直前の試行は結果に含まれません。",
        "To continue, set the zoom back to how it was when this block began.": "続けるには、ズームをこのブロックの開始時と同じ状態に戻してください。",
        "Resume": "再開",
        // "End task" and its two dialogs, verbatim
        "End task": "課題を終了",
        "End the task? Your answers so far will then not count towards the class result.": "課題を終了しますか？　終了すると、これまでの回答はクラスの結果に含まれません。",
        "End the identification part? Your answers from the main part stay saved.": "小さい矢印のパートを終了しますか？　本番の回答は保存されたままです。",
        "Keep going": "続ける",
        "End": "終了",
        "The question about ending appears after this trial.": "終了の確認は、この試行のあとに表示されます。"
    }),
    summary: section({
        "Response priming with arrows: visible and masked primes": "矢印による反応プライミング：見えるプライムとマスクされたプライム",
        "The display showed fewer than 50 frames per second, so the brief arrows could not be shown reliably.": "画面の表示が 1 秒あたり 50 フレーム未満だったため、短い時間だけ出る矢印を正確に表示できませんでした。",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early. This round gives no priming effect.": "課題は途中で終了しました。今回のプライミング効果は計算されません。",
        "It does not count towards the class result.": "クラスの結果には含まれません。",
        // the tiles, verbatim; a missing value is the platform's dash
        "No pattern": "模様なし",
        "Pattern with the large arrow": "模様あり（大きい矢印と同時）",
        "Pattern before the large arrow": "模様あり（大きい矢印の前）",
        "opposite minus same direction": "反対向き − 同じ向き",
        "Small arrow identified – with pattern": "小さい矢印の正答率：模様あり",
        "Small arrow identified – without pattern": "小さい矢印の正答率：模様なし",
        "Large arrow correct": "大きい矢印の正答率",
        " of ": " / ",
        // the table
        "Your response times (median, ms)": "自分の反応時間（中央値、ms）",
        "Condition": "条件",
        "same direction": "同じ向き",
        "opposite direction": "反対向き",
        "difference": "差",
        "no pattern": "模様なし",
        "pattern with the large arrow": "模様あり（大きい矢印と同時）",
        "pattern before the large arrow": "模様あり（大きい矢印の前）",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "Your values need more valid trials: with the pattern, each of the two pattern conditions needs at least 22 of 36 correct answers within 1.5 s, for the same direction and for the opposite direction each.": "自分の値を計算するには、有効な試行が足りません。模様が出る 2 つの条件のそれぞれで、同じ向きと反対向きのどちらについても、36 試行のうち 22 試行以上で 1.5 秒以内に正答している必要があります。",
        "When the pattern came together with the large arrow, your median answer was ": "模様と大きい矢印が同時に出たとき、小さい矢印が反対向きだった試行の反応時間の中央値は、同じ向きだった試行よりも ",
        " ms slower when the small arrow pointed the other way than when it pointed the same way.": " ms 長くなりました。",
        " ms faster when the small arrow pointed the other way than when it pointed the same way.": " ms 短くなりました。",
        "When the pattern came together with the large arrow, your median answer was just as fast whether the small arrow pointed the same way or the other way.": "模様と大きい矢印が同時に出たとき、反応時間の中央値は、小さい矢印が同じ向きでも反対向きでも同じでした。",
        "Your value without the pattern needs more valid trials (at least 6 of 12 for each direction).": "模様がないときの値を計算するには、有効な試行が足りません（同じ向きと反対向きのそれぞれで、12 試行のうち 6 試行以上が必要です）。",
        "You identified the small arrow with the pattern correctly in ": "模様があるときの小さい矢印の正答数： ",
        " trials (": " 試行（",
        " %). Pure guessing gives half on average. Fewer hits do not show that you did not see the small arrow – ": "%）。勘だけで答えても、平均すると半分は正解になります。正答が少なくても、小さい矢印が見えていなかったとはいえません。それを判断するには、 ",
        " trials are too few for that.": " 試行では少なすぎます。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "この端末では 2 回目以降の実施です。値はここに表示されますが、クラスの結果に含まれるのは最初の回だけです。",
        "You ended the part about the small arrow; there are no values for it.": "小さい矢印のパートは途中で終了したため、このパートの値はありません。"
    })
} satisfies TaskRuntimeCopyEntry
