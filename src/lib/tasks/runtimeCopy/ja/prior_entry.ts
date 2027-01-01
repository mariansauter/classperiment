import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the question line, the fields, the progress lines, the
// feedback, the pause texts, the end dialog, the result tiles, the
// figure and the sentences); the stimuli are boxes, a cross, a circle and
// a square drawn in code, without any text
export default {
    instructions: section({
        "First or at the Same Time?": "どちらが先か、それとも同時か？",
        // the specification's introduction, verbatim
        "In each trial you see two boxes to the left and right of a cross. A circle appears in one box and a square in the other – one shortly after the other or exactly at the same time.": "各試行で、十字の左右に枠が 1 つずつ表示されます。一方の枠に丸が、もう一方の枠に正方形が現れます。2 つの図形は、少しの時間差で続けて現れるか、まったく同時に現れます。",
        "Just before, one of the boxes is marked: its outline turns thick for a moment. The marking says nothing about which shape comes first: the shape in the marked box comes first just as often as the other one.": "その直前に、一方の枠の線が一瞬太くなります。これが目印です。目印は、どちらの図形が先に現れるかとは関係ありません。目印のついた枠の図形が先に現れる回数は、もう一方の図形が先に現れる回数と同じです。",
        "Keep your eyes on the cross in the middle during a trial.": "試行中は、視線を中央の十字に向けたままにしてください。",
        "The task has two parts. In one part you say which shape came first: F for the circle, J for the square. In the other you say whether both came at the same time: F for ‘same time’, J for ‘in sequence’. On a phone, tap the two fields below the boxes.": "課題は 2 つのパートに分かれています。一方のパートでは、どちらの図形が先に現れたかを答えます。丸のときは F キー、正方形のときは J キーです。もう一方のパートでは、2 つが同時に現れたかどうかを答えます。「同時」のときは F キー、「時間差あり」のときは J キーです。スマートフォンでは、枠の下にある 2 つのボタンをタップしてください。",
        "Speed does not matter; you have 2.5 seconds for each answer. If you are unsure, go with your impression.": "速く答える必要はありません。回答時間は 1 回につき 2.5 秒です。迷ったときは、印象で答えてください。",
        "Before each part you practise 4 trials with feedback; then 54 trials follow in each part without feedback. The whole task takes about 5 minutes.": "各パートの前に練習が 4 試行あり、正解か不正解かが表示されます。そのあと、各パートで 54 試行を行います。ここでは正解か不正解かは表示されません。全体の所要時間は約 5 分です。",
        // the preview's caption
        "A circle and a square appear – one after the other or at the same time.": "丸と正方形が、少しの時間差で、または同時に現れます。"
    }),
    runner: section({
        // the answer fields (the preview on the instructions page speaks like the runner)
        "Circle": "丸",
        "Square": "正方形",
        "Same time": "同時",
        "In sequence": "時間差あり",
        "A circle and a square appear – one after the other or at the same time.": "丸と正方形が、少しの時間差で、または同時に現れます。",
        // the question line of a part
        "Which shape came first?": "どちらの図形が先でしたか？",
        "Did both come at the same time?": "2 つは同時に現れましたか？",
        // the instruction of a part (start screen and switch screen; the part's number in its own text node)
        "Part ": "パート ",
        " of 2: Which shape came first? Press F if the circle came first and J if the square came first – or tap the matching field. If they seemed simultaneous to you, go with your impression.": " / 2：どちらの図形が先に現れましたか？　丸が先のときは F キー、正方形が先のときは J キーを押すか、対応するボタンをタップしてください。同時に見えたときは、印象で答えてください。",
        " of 2: Did both shapes come at the same time? Press F for ‘same time’ and J for ‘in sequence’ – or tap the matching field.": " / 2：2 つの図形は同時に現れましたか？　「同時」のときは F キー、「時間差あり」のときは J キーを押すか、対応するボタンをタップしてください。",
        // the start screen
        "Keep your eyes on the cross during a trial. The brief marking of a box says nothing about the order.": "試行中は、視線を十字に向けたままにしてください。枠に一瞬つく目印は、図形の順序とは関係ありません。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the practice end (the score in its own text node)
        "Practice is over: ": "練習が終わりました。正解： ",
        " of 4 correct. Now 54 trials follow without feedback.": " / 4。次は 54 試行です。ここからは、正解か不正解かは表示されません。",
        "Start part 1": "パート 1 を始める",
        "Start part 2": "パート 2 を始める",
        "Repeat practice": "もう一度練習する",
        // the switch between the parts
        "Part 1 is done. Now the question changes.": "パート 1 が終わりました。次のパートでは質問が変わります。",
        "Done – thank you!": "これで終わりです。ありがとうございました。",
        // the progress line (the numbers in their own text nodes)
        "Get ready …": "まもなく始まります…",
        " of 2 · practice · trial ": " / 2 · 練習 · 試行 ",
        " of 4": " / 4",
        " of 2 · trial ": " / 2 · 試行 ",
        " of 54": " / 54",
        // the feedback line
        "Correct": "正解",
        "The circle came first.": "丸が先でした。",
        "The square came first.": "正方形が先でした。",
        "Both came at the same time.": "2 つは同時でした。",
        "They came one after the other.": "2 つは少しの時間差で現れました。",
        "No answer recorded": "回答は記録されませんでした",
        "Too early – wait for both shapes": "早すぎます。2 つの図形が現れるまで待ってください",
        // the pause texts (the wording of emotional_dot_probe, as the task's own entries) and the visibility notice
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "Make sure the grey field with both answer fields is fully visible, then continue.": "灰色の領域と 2 つの回答ボタンがすべて見えるようにしてから、続けてください。",
        "Continue": "続ける",
        // "End task" and its dialog, verbatim
        "End task": "課題を終了",
        "End the task? Your answers so far will then not count towards the class result.": "課題を終了しますか？　終了すると、これまでの回答はクラスの結果に含まれません。",
        "Keep going": "続ける",
        "End": "終了",
        "The question about ending appears after this trial.": "終了の確認は、この試行のあとに表示されます。"
    }),
    summary: section({
        "Prior entry: temporal order vs simultaneity judgments": "先行入力効果（prior entry）：時間順序判断と同時性判断",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early.": "課題は途中で終了しました。",
        "This round does not count towards the class result.": "今回の回答はクラスの結果に含まれません。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Order: shift towards the marked shape": "順序：目印側へのずれ",
        "Simultaneity: shift towards the marked shape": "同時性：目印側へのずれ",
        "At 0 ms: marked shape chosen first": "0 ms：目印側を先と回答",
        "Order correct at 100 and 133 ms": "100 と 133 ms での順序の正答率",
        "missing": "欠測",
        // the personal figure (the axis title in two text nodes after the colon)
        "Your answers by onset difference": "時間差ごとに見た自分の回答",
        "Onset difference:": "時間差：",
        "marked shape first (+) or later (−) (ms)": "目印側の図形が先（+）または後（−）（ms）",
        "Marked shape first": "目印側が先",
        "Answer ‘same time’": "回答「同時」",
        // the result sentences, verbatim (the number in its own text node)
        "When both appeared at the same time, you chose the shape in the marked box first in ": "2 つが同時に現れたとき、目印のついた枠の図形を「先」と答えた割合は ",
        " % of the trials.": "% でした。",
        "Across all onset differences, you chose the marked shape as if it had come ": "すべての時間差をまとめると、目印側の図形が実際よりも ",
        " ms earlier.": " ms 早く現れたかのように答えていました。",
        " ms later.": " ms 遅く現れたかのように答えていました。",
        "Across all onset differences, your order judgments were shifted neither towards the marked nor towards the other shape.": "すべての時間差をまとめると、順序の判断は、目印側にも反対側にもずれていませんでした。",
        // the simultaneity sentence: its closing period apart, so its words differ from the order sentence's
        "On average, your ‘same time’ answers centred on about the point where the marked shape came ": "平均すると、「同時」という回答の中心は、目印側の図形がもう一方よりも ",
        " ms later": " ms 遅く現れるあたりでした",
        " ms earlier": " ms 早く現れるあたりでした",
        "On average, your ‘same time’ answers centred on about the point where both shapes came exactly at the same time.": "平均すると、「同時」という回答の中心は、2 つの図形がちょうど同時に現れるあたりでした。",
        // why a value is missing
        "Your order value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "順序の値を計算するには、有効な回答が足りません。どの時間差でも 3 件以上、全体で 54 件中 40 件以上が必要です。",
        "For your order value, you chose the shape that really came first too rarely at the large onset differences (100 and 133 ms; below 75 %). Perhaps the keys were swapped.": "順序の値は計算できませんでした。時間差が大きい試行（100 と 133 ms）で、実際に先に現れた図形を選んだ割合が低すぎました（75% 未満）。キーを逆に押していた可能性があります。",
        "For your order value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "順序の値は計算できませんでした。パートの途中で端末のフレームレートが変わり、時間差を比べられなくなったためです。",
        "Your simultaneity value needs more valid answers: at least 3 at every onset difference and at least 40 of 54 in total.": "同時性の値を計算するには、有効な回答が足りません。どの時間差でも 3 件以上、全体で 54 件中 40 件以上が必要です。",
        "For your simultaneity value, you chose ‘same time’ about as often at small as at large onset differences; no centre can be determined from that.": "同時性の値は計算できませんでした。「同時」と答えた割合が、時間差の小さい試行と大きい試行でほぼ同じだったため、回答の中心を決められません。",
        "For your simultaneity value, your device’s frame rate changed during the part, so the onset differences are no longer comparable.": "同時性の値は計算できませんでした。パートの途中で端末のフレームレートが変わり、時間差を比べられなくなったためです。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "この端末では 2 回目以降の実施です。値はここに表示されますが、クラスの結果に含まれるのは最初の回だけです。"
    })
} satisfies TaskRuntimeCopyEntry
