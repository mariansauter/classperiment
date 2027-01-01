import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// operation text, the buttons "4 Übungsdurchgänge starten", "112
// Vorhersagen starten", "Weiter", "Aufgabe beenden", the progress text,
// the feedback lines, the tie sentence, the empty text, the button
// "Wahrscheinlichkeitstabelle ansehen") in its du-form; the pause text is
// the owner's. The symbols carry no words.
export default {
    instructions: section({
        "Predicting the weather from cues": "手がかりから天気を予測する",
        // the specification's introduction and operation text, verbatim
        "On each screen you see some cards. Predict whether sun or rain follows. You learn the relations from the feedback. The same cards can lead to different weather. So try to find the prediction that is more likely in the long run. Do not take notes.": "毎回、画面に何枚かのカードが表示されます。そのあとの天気が晴れか雨かを予測してください。カードと天気の関係は、予測のあとに表示される天気から学びます。同じカードでも、天気が違うことがあります。そのため、長い目で見て当たりやすい予測を見つけるようにしてください。メモは取らないでください。",
        "F stands for the left answer, J for the right one. You can also tap an answer. Decide even when you are unsure.": "左の答えは F キー、右の答えは J キーです。答えをタップしてもかまいません。はっきりわからないときも、どちらかを選んでください。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "4 practice trials, then 112 predictions in 4 blocks with a pause after each of the first three": "練習 4 試行、続けて 112 回の予測（4 ブロック、最初の 3 ブロックのあとにそれぞれ休憩）"
    }),
    runner: section({
        // the answer areas and the example screen
        "Sun": "晴れ",
        "Rain": "雨",
        // the start screen
        "First, four practice trials with a star card. They are not scored.": "はじめに、星のカードを使った練習が 4 試行あります。練習は結果に含まれません。",
        "F stands for the left answer, J for the right one. You can also tap or click an answer.": "左の答えは F キー、右の答えは J キーです。答えをタップまたはクリックしてもかまいません。",
        "Tap the answer Sun or Rain.": "「晴れ」か「雨」をタップして答えてください。",
        // the specification's buttons
        "Start 4 practice trials": "練習 4 試行を始める",
        "Start 112 predictions": "112 回の予測を始める",
        "Continue": "続ける",
        "End task": "課題を終了",
        // the specification's progress text ("Vorhersage 17 von 112")
        "Practice trial ": "練習試行 ",
        " of 4": " / 4",
        "Prediction ": "予測 ",
        " of 112": " / 112",
        // the specification's feedback
        "Today: Sun": "今日の天気：晴れ",
        "Today: Rain": "今日の天気：雨",
        "Your prediction was right": "予測が当たりました",
        "It turned out differently today": "今日は予測と違いました",
        "No prediction made": "予測がありませんでした",
        // the screens
        "The practice is over. Now 112 predictions follow with four other cards.": "練習が終わりました。続けて、別の 4 枚のカードで 112 回の予測を行います。",
        "After every prediction you see the weather of that day. After 28, 56 and 84 predictions there is a pause.": "予測するたびに、その日の天気が表示されます。28 回、56 回、84 回の予測のあとに休憩があります。",
        // the owner's pause text
        "Pause. When you are ready, press “Continue”.": "休憩です。準備ができたら「続ける」を押してください。",
        "The practice paused because the page was in the background or another window was in front. This practice trial is shown again.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。この練習試行はもう一度表示されます。",
        "Run interrupted": "課題が中断されました",
        "The page was in the background, another window was in front, or the window size or zoom changed during a prediction. This run therefore ends here and is not part of the class results.": "予測の途中で、ページが表示されなくなったか、別のウィンドウが前面に出たか、ウィンドウの大きさまたはズームが変わりました。そのため、課題はここで終了します。今回の回答はクラスの結果に含まれません。",
        "The run will remain incomplete and will give no learning curve. End the task?": "このまま終了すると、課題は途中までとなり、学習曲線は得られません。課題を終了しますか？",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Probabilistic category learning: weather prediction": "確率的カテゴリー学習：天気予測課題",
        "You ended the task early. This run gives no learning curve.": "課題を途中で終了しました。今回は学習曲線が得られません。",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed during a prediction. It is not part of the class results; your values describe this run only.": "課題が中断されました。予測の途中で、ページが表示されなくなったか、別のウィンドウが前面に出たか、ウィンドウの大きさまたはズームが変わったためです。今回の回答はクラスの結果に含まれません。値は今回の結果だけを表しています。",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています（繰り返しの学習になります）。今回の回答は別に数えられ、クラスの結果には含まれません。",
        // the specification's figure title
        "Choice of the more frequent category": "多いほうの天気の選択",
        "Your choices of the more frequent category per block": "多いほうの天気を選んだ割合（ブロックごと）",
        "Block ": "ブロック ",
        // the colon after the block number ("Block 1: 14 of 20") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "： ",
        " of ": " / ",
        "no value": "値なし",
        // the specification's empty text
        "No complete learning curve yet: at least 18 answered non-tie trials are needed in every block.": "学習曲線を示すにはデータが足りません。晴れと雨が同じ回数になる組み合わせを除いて、各ブロックに 18 回以上の回答が必要です。",
        "The twelve combinations with a more frequent category are counted: a prediction fits when it names the category that is more frequent for these cards, whatever the weather of that day.": "数えるのは、晴れか雨のどちらかが多い 12 通りの組み合わせです。そのカードで多いほうの天気を答えた予測を、その日の実際の天気にかかわらず数えます。",
        "Block 4 minus block 1": "ブロック 4 − ブロック 1",
        "points": "ポイント",
        "choice of the more frequent category": "多いほうの天気を選んだ割合",
        "Hits on the actual weather": "実際の天気を当てた割合",
        " answered predictions": " 回（回答した予測）",
        "only for a complete run with at least 84 answered predictions": "84 回以上の予測に回答し、最後まで終えたときだけ計算",
        "No prediction in time": "時間切れ",
        "of ": "表示された ",
        " predictions shown": " 回の予測のうち",
        "Always choosing the more frequent category (and one fixed choice on the two 50/50 combinations) hits exactly 76 of 112 days, ": "いつも多いほうの天気を選ぶと（2 つの 50/50 の組み合わせでは、決めた一方を選び続けるとして）、用意されたどの順序でも、112 日のうちちょうど 76 日で予測が当たります。割合では ",
        " %, with every prepared sequence: a good prediction can still be wrong on a single day.": "% です。よい予測でも、1 日だけを見れば外れることがあります。",
        "On the two 50/50 combinations (16 predictions): Sun ": "2 つの 50/50 の組み合わせ（予測 16 回）では：晴れ ",
        ", Rain ": "、雨 ",
        ", no prediction ": "、予測なし ",
        "These values describe this one run. They are not a diagnosis or a grade, and they do not measure memory ability.": "これらの値は今回の 1 回だけを表しています。診断でも成績でもなく、記憶力を測るものでもありません。",
        // the specification's button and the table
        "View the probability table": "確率の表を見る",
        "Every combination appeared 8 times. The table shows how often it was followed by sun, which weather was more frequent and how you predicted it. The cards are in the same places as on your screen.": "どの組み合わせも 8 回ずつ現れました。表は、そのうち晴れになった回数、多いほうの天気、自分の予測を示しています。カードの位置は、課題の画面と同じです。",
        // a run that ended before the 112th prediction
        "Every combination was planned 8 times. The table shows how often sun was planned for it, which weather was more frequent and how you predicted it in the predictions shown before the end. The cards are in the same places as on your screen.": "どの組み合わせも 8 回ずつ予定されていました。表は、そのうち晴れの予定だった回数、多いほうの天気、終了までに表示された試行での自分の予測を示しています。カードの位置は、課題の画面と同じです。",
        // the symbols' names for screen readers (the glyphs are hidden from them)
        "circle": "丸",
        "triangle": "三角形",
        "square": "正方形",
        "plus": "プラス",
        "Your symbols for cues 1 to 4:": "手がかり 1〜4 を表す自分の記号：",
        "Cards": "カード",
        "Sun of 8": "晴れ（8 回中）",
        "More frequent": "多いほう",
        "Your predictions": "自分の予測",
        "Sun": "晴れ",
        "Rain": "雨",
        // the specification's tie sentence
        "For this combination both kinds of weather are equally frequent.": "この組み合わせでは、晴れと雨の回数が同じです。",
        "Sun ": "晴れ ",
        " · Rain ": " · 雨 ",
        " · none ": " · なし ",
        // the projector's panel after the reveal
        "Every student had their own symbols for cues 1 to 4 (24 balanced assignments); their personal result shows their own. Each combination appeared 8 times; 56 days were sunny and 56 rainy.": "手がかり 1〜4 を表す記号は、参加者ごとに異なります（24 通りをカウンターバランスして割り当て）。自分の結果の画面には、自分の記号が表示されます。どの組み合わせも 8 回ずつ現れ、56 日が晴れ、56 日が雨でした。",
        "Cues present": "表示された手がかり",
        // the cues of a row for screen readers ("Cues 1, 2")
        "Cue ": "手がかり ",
        "Cues ": "手がかり ",
        "P(sun)": "P(晴れ)",
        "Cues 1 and 2 point towards rain, cues 3 and 4 towards sun, cues 1 and 4 most strongly. The weights −2, −1, +1 and +2 were only used to build the table: P(sun) = (4 + the sum of the weights) / 8.": "手がかり 1 と 2 は雨、手がかり 3 と 4 は晴れを示し、最も強く示すのは 1 と 4 です。重み −2、−1、+1、+2 は、表を作るためだけに使いました：P(晴れ) = (4 + 重みの合計) / 8。"
    })
} satisfies TaskRuntimeCopyEntry
