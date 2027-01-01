import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the assignment lines, the feedback, the pause page, the end
// dialog, the result tiles and sentences); the stimuli are the digits
// 1-9 without 5, which equal no key here (tests/snarc.test.ts)
export default {
    instructions: section({
        "Even or Odd?": "偶数か、奇数か？",
        // the specification's introduction, verbatim
        "In each trial a digit appears in the middle. Decide as quickly and as accurately as possible whether it is even or odd.": "各試行で、画面の中央に数字が 1 つ現れます。偶数か奇数かを、できるだけ速く正確に答えてください。",
        "One of the two answers belongs to the left side, the other to the right. The task has two parts; after the first part the assignment switches. Before each part you see the assignment and practise 8 trials with feedback.": "2 つの答えは、一方が左側、もう一方が右側に割り当てられています。課題は 2 つのパートに分かれていて、最初のパートのあとに左右の割り当てが入れ替わります。各パートの前に割り当てが表示されます。続いて練習が 8 試行あり、正解か不正解かが表示されます。",
        "On a laptop: left index finger on F, right index finger on J – please do not use the mouse. On a phone: hold it upright with both hands and tap the left field with your left thumb and the right field with your right thumb.": "ノートパソコンでは、左手の人差し指を F キー、右手の人差し指を J キーに置いてください。マウスは使わないでください。スマートフォンでは、縦向きにして両手で持ち、左のボタンは左手の親指、右のボタンは右手の親指でタップしてください。",
        "There are 160 trials in all. The whole task takes about 5 minutes.": "全部で 160 試行あります。全体の所要時間は約 5 分です。"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "left (F)": "左（F）",
        "right (J)": "右（J）",
        "Which side is even and which is odd is shown before each part.": "左右のどちらが偶数でどちらが奇数かは、各パートの前に表示されます。",
        // the progress line
        "Get ready …": "まもなく始まります…",
        "Practice · trial ": "練習 · 試行 ",
        " of 8": " / 8",
        "Part ": "パート ",
        " of 2 · trial ": " / 2 · 試行 ",
        " of 80": " / 80",
        // the answer fields (lower case on purpose: not the noun „Gerade“)
        "even": "偶数",
        "odd": "奇数",
        // the assignment, always left first, in the device's wording
        "Left side – key F: even · Right side – key J: odd": "左側（F キー）：偶数 · 右側（J キー）：奇数",
        "Left side – key F: odd · Right side – key J: even": "左側（F キー）：奇数 · 右側（J キー）：偶数",
        "Left field – left thumb: even · Right field – right thumb: odd": "左のボタン（左手の親指）：偶数 · 右のボタン（右手の親指）：奇数",
        "Left field – left thumb: odd · Right field – right thumb: even": "左のボタン（左手の親指）：奇数 · 右のボタン（右手の親指）：偶数",
        // the screens, verbatim
        "Part 1 of 2": "パート 1 / 2",
        "Answer as quickly and as accurately as possible. You first practise 8 trials with feedback.": "できるだけ速く正確に答えてください。はじめに練習が 8 試行あり、正解か不正解かが表示されます。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        "Practice is over: ": "練習が終わりました。正解： ",
        " of 8 correct. Part ": " / 8。次はパート ",
        " of 2 starts now: 80 trials with this assignment. From now on, feedback only follows errors.": " / 2 です。この割り当てで 80 試行を行います。ここからは、間違えたときだけフィードバックが表示されます。",
        "Please answer with the keys F and J, not with the mouse.": "マウスではなく、F キーと J キーで答えてください。",
        "Start part 1": "パート 1 を始める",
        "Start part 2": "パート 2 を始める",
        "Repeat practice": "もう一度練習する",
        "Part 1 is done – take a short break. Now the assignment switches:": "パート 1 が終わりました。短い休憩をとってください。次のパートでは、左右の割り当てが入れ替わります：",
        "You first practise 8 trials with feedback again.": "はじめに、もう一度練習が 8 試行あり、正解か不正解かが表示されます。",
        "Done – thank you!": "これで終わりです。ありがとうございました。",
        // the feedback: the practice words (PracticeFeedback) and the main part's lines
        "Correct": "正解",
        "Wrong": "不正解",
        "Too slow": "遅すぎます",
        "Too early": "早すぎます",
        "Left: even · Right: odd": "左：偶数 · 右：奇数",
        "Left: odd · Right: even": "左：奇数 · 右：偶数",
        "Too early – wait until the digit appears.": "早すぎます。数字が現れるまで待ってください。",
        // the pause page, verbatim
        "The task is paused.": "課題は一時停止中です。",
        "The last trial does not count.": "直前の試行は結果に含まれません。",
        "Make sure the light grey digit field and both answer fields are fully visible, then choose “Resume”.": "数字が出る明るい灰色の領域と 2 つの回答ボタンがすべて見えるようにしてから、「再開」を押してください。",
        "Resume": "再開",
        // "End task" and its dialog, verbatim
        "End task": "課題を終了",
        "End the task? Your answers so far will then not count towards the class result.": "課題を終了しますか？　終了すると、これまでの回答はクラスの結果に含まれません。",
        "Keep going": "続ける",
        "End": "終了",
        "The question about ending appears after this trial.": "終了の確認は、この試行のあとに表示されます。"
    }),
    summary: section(
        {
            "SNARC effect: numbers and space in parity judgments": "SNARC 効果：偶奇判断における数と空間",
            "You skipped the task.": "課題をスキップしました。",
            "Your participation is counted.": "参加者数には含まれます。",
            "You ended the task early. This round gives no slope.": "課題は途中で終了しました。今回の傾きは計算されません。",
            "It does not count towards the class result.": "クラスの結果には含まれません。",
            // the tiles, verbatim; a missing value is a dash read as "missing"
            "Your slope": "自分の傾き",
            "per number step": "数が 1 増えるごと",
            "Large minus small digits": "大きい数字 − 小さい数字",
            "Correct": "正解",
            "Response time (median)": "反応時間（中央値）",
            "missing": "欠測",
            // the personal figure
            "right minus left (ms)": "右 − 左（ms）",
            "Digit": "数字",
            "Above 0: faster on the left · below 0: faster on the right": "0 より上：左側が速い · 0 より下：右側が速い",
            // the result sentences, verbatim (the number in its own text node)
            "With every number one step larger, the right side gained ": "数が 1 増えるごとに、右側での回答は、左側に比べて平均 ",
            " ms on the left, on average: small numbers were relatively faster on the left, large ones relatively faster on the right.": " ms ずつ速くなりました。相対的に見ると、小さい数では左側が、大きい数では右側が速かったことになります。",
            "With every number one step larger, the left side gained ": "数が 1 増えるごとに、左側での回答は、右側に比べて平均 ",
            " ms on the right, on average – the reverse of the pattern that is typical for people who read from left to right.": " ms ずつ速くなりました。これは、左から右へ文字を読む人に典型的なパターンとは逆の向きです。",
            "For you, the difference between right and left did not depend on the size of the number (slope 0.0).": "右側と左側の差は、数の大きさによって変わりませんでした（傾き 0.0）。",
            "A single value from 160 trials is very uncertain: a second round would probably give a clearly different value, and even with a real effect many individuals show the reverse direction by chance.": "160 試行から得た 1 つの値は、とても不確かです。もう一度行えば、おそらくかなり違う値になります。また、実際に効果があるときでも、多くの人が偶然に逆の向きの値を示します。",
            "Your slope needs more valid answers: for every digit, at least 5 correct answers between 200 and 1,500 ms on each side.": "自分の傾きを計算するには、有効な回答が足りません。どの数字についても、左右それぞれの側で、200〜1,500 ms の正答が 5 件以上必要です。",
            "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "この端末では 2 回目以降の実施です。値はここに表示されますが、クラスの結果に含まれるのは最初の回だけです。",
            "You answered mostly with the mouse or a pen. A pointer that travels between the fields changes the response times for each side.": "回答の多くが、マウスまたはペンによるものでした。ポインターをボタンの間で動かすと、左右それぞれの反応時間が変わってしまいます。",
            "That is why this round does not count towards the class result.": "そのため、今回の回答はクラスの結果に含まれません。"
        },
        {
            // the personal figure's accessible name around the slope (aria-label)
            "Right-minus-left difference by digit with the fitted line, slope ": "数字ごとに見た右と左の差（右 − 左）と回帰直線、傾き ",
            " ms per number step": " ms（数が 1 増えるごと）"
        }
    )
} satisfies TaskRuntimeCopyEntry
