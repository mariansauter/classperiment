import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the title, the introduction, the
// buttons "Übung starten", "Lernphase starten", "Test starten", the
// counters, the feedback, the end dialog, the criterion sentences, the
// time-comparison sentence) in its du-form. The names on the cards are
// never translated (the same material in both languages).
export default {
    instructions: section({
        "Discover a ranking": "順位を見つける",
        // the specification's introduction, verbatim
        "Six invented names form one fixed ranking. For each pair, choose the name that ranks higher. You may guess at first. During learning, feedback shows which name ranks higher. Later, familiar and new pairs will be tested without feedback. The ranking stays the same. Please do not take notes.": "6 つの架空の名前に、決まった順位があります。2 つの名前が出るたびに、順位が高いほうを選んでください。はじめは勘でかまいません。学習中は、どちらの順位が高いかが回答のあとに表示されます。そのあとのテストでは、学習したペアと新しいペアが出ますが、答えは表示されません。順位は最後まで変わりません。メモはとらないでください。",
        "Answer with the left or the right card, or with the keys F (left) and J (right). Each pair stays on screen for at most 4 seconds. There is no “Don’t know” and no skipping of individual pairs; you can end the task at any time with “End task”.": "左または右のカードを選ぶか、左は F キー、右は J キーを押して答えてください。それぞれのペアが表示される時間は、最長 4 秒です。「わからない」という選択肢はなく、ペアを 1 つだけスキップすることもできません。課題は「課題を終了」でいつでもやめることができます。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "4 practice comparisons, 2 to 4 learning blocks of 20 comparisons, then 48 test comparisons": "練習の比較 4 回、学習 2〜4 ブロック（各 20 回の比較）、テストの比較 48 回"
    }),
    runner: section({
        // the start screen
        "First, four practice comparisons with two other names. They are not scored.": "はじめに、別の 2 つの名前を使って 4 回練習します。練習は結果に含まれません。",
        "Choose the name that ranks higher: the left card or F, the right card or J.": "順位が高いほうの名前を選んでください。左のカードは F キー、右のカードは J キーでも選べます。",
        "Choose the name that ranks higher: tap its card.": "順位が高いほうの名前のカードをタップしてください。",
        // the specification's buttons
        "Start practice": "練習を始める",
        "Start learning": "学習を始める",
        "Start test": "テストを始める",
        // the specification's counters
        "Practice comparison ": "練習の比較 ",
        " of 4": " / 4",
        "Learning block ": "学習ブロック ",
        " of at most 4": " / 最大 4",
        "Comparison ": "比較 ",
        // the same word after the dot of the learning line ("Learning block 2
        // of at most 4 · Comparison 5 of 20"): its own text, so a language that
        // writes lower case after the dot can do so
        " · Comparison ": " · 比較 ",
        " of 20": " / 20",
        " of 48": " / 48",
        // the specification's feedback: "Richtig: [Name] steht höher." /
        // "[Name] steht höher." / "Keine Antwort. [Name] steht höher."
        "Correct: ": "正解： ",
        " ranks higher.": " のほうが順位が高いです。",
        "No answer. ": "時間内に回答がありませんでした。 ",
        // the neutral note between two blocks
        "Short pause. Learning block ": "短い休憩です。まもなく学習ブロック ",
        " of at most 4 follows in a moment.": " が始まります（最大 4 ブロック）。",
        // the screens
        "The practice is over. Now the learning phase begins with the six names of the ranking.": "練習が終わりました。ここから、順位のある 6 つの名前を使った学習が始まります。",
        "After each answer you see which name ranks higher. There are 2 to 4 learning blocks of 20 comparisons.": "回答するたびに、どちらの名前の順位が高いかが表示されます。学習は 2〜4 ブロックあり、比較はそれぞれ 20 回です。",
        // the end of learning, called neutrally
        "The learning phase is over.": "学習が終わりました。",
        "Now 48 comparisons follow without feedback. Some pairs are familiar from the learning phase, others are new. As before, choose the name that ranks higher; the ranking is the same. If you are unsure, decide as best you can.": "次は 48 回の比較です。答えは表示されません。学習したペアもあれば、新しいペアもあります。これまでと同じように、順位が高いほうの名前を選んでください。順位は変わっていません。わからないときは、勘で答えてください。",
        // the pages after an interruption
        "The practice paused because the page was in the background or another window was in front. This practice comparison is shown again. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。この練習の比較はもう一度表示されます。準備ができたら続けてください。",
        // the practice comparison was answered already: the next one, or the end of the practice
        "The practice paused because the page was in the background or another window was in front. The next practice comparison follows. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。続けると、次の練習の比較に進みます。準備ができたら続けてください。",
        "The practice paused because the page was in the background or another window was in front. The practice is complete. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。練習はこれで終わりです。準備ができたら続けてください。",
        "The page was in the background or another window was in front. This run is therefore not part of the class results; you will still see your own result. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にありました。そのため、今回の回答はクラスの結果に含まれません。自分の結果は表示されます。準備ができたら続けてください。",
        "Continue": "続ける",
        // the specification's end dialog
        "The run will remain incomplete. End the task?": "課題を終了しますか？　終了すると、今回の課題は未完了のままになります。",
        "End task": "課題を終了",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Transitive inference: learning a hidden order": "推移的推論：隠れた順序の学習",
        "You ended the task early. This run gives no transfer value.": "課題は途中で終了しました。今回は転移の値を計算できません。",
        "The run was interrupted: the page was in the background, another window was in front or the end dialog was opened during a comparison. It is not part of the class results; your values describe this run only.": "課題が中断されました。比較の途中で、ページが表示されていなかったか、別のウィンドウが前面にあったか、終了の確認が開かれました。今回の回答はクラスの結果に含まれません。ここに示すのは今回だけの値です。",
        "This run follows an earlier start on this device (prior exposure). It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています（事前の経験あり）。今回の回答は別に数えられ、クラスの結果には含まれません。",
        // the specification's criterion sentences, verbatim
        "The learning criterion was reached.": "学習基準に達しました。",
        "The learning criterion was not reached within the available blocks. The test value therefore describes a ranking that may not yet have been learned securely.": "決められたブロック数の中では、学習基準に達しませんでした。そのため、テストの値は、まだ確実には学習されていない可能性のある順位についてのものです。",
        "Learning blocks completed:": "完了した学習ブロック：",
        "Block ": "ブロック ",
        // the colon after the block number ("Block 1: 15 of 20 correct") is a
        // text of its own, so a language can write it with a space before it
        ": ": "： ",
        " of 20 correct": " / 20 正答",
        // the specification's label for more than 9 test timeouts
        "Too many missing decisions:": "無回答が多すぎます：",
        " of 48 test comparisons without an answer. The test values are shown to you only, as a description.": " / 48 回のテストの比較で、回答がありませんでした。テストの値は、参考として自分にだけ表示されます。",
        "Untrained inner pairs": "未学習の内側のペア",
        "correct: ": "正答： ",
        " of 24": " / 24",
        "Trained neighbouring pairs": "学習した隣どうしのペア",
        " of 10": " / 10",
        "Untrained pairs with an endpoint": "端を含む未学習のペア",
        " of 14": " / 14",
        "First encounter with each inner pair": "内側の各ペアの初回",
        "correct out of 3 – very few comparisons, very uncertain": "3 回中の正答数。比較の回数がとても少なく、非常に不確かな値です",
        "Rank distance": "順位の距離",
        "Distance 2: ": "距離 2： ",
        "Distance 3: ": "距離 3： ",
        "Accuracy at distance 3 minus distance 2:": "正答率の差、距離 3 − 距離 2：",
        " points": " ポイント",
        "Time of correct answers (median): distance 2 ": "正答の反応時間（中央値）：距離 2 は ",
        " ms, distance 3 ": " ms、距離 3 は ",
        " ms; distance 2 minus distance 3: ": " ms。距離 2 − 距離 3： ",
        // the specification's sentence
        "For the time comparison there are not enough correct answers in all three inner pairs.": "反応時間の比較には、内側の 3 つのペアすべてで正答が必要ですが、その数が足りません。",
        "No answer within 4 s:": "4 秒以内に回答なし：",
        " of 48": " / 48",
        "These values describe this one run. They are not a diagnosis or a grade; how the ranking was learned cannot be decided from this task alone.": "これは今回 1 回だけの値です。診断でも成績でもありません。順位がどのように学習されたかは、この課題だけでは判断できません。",
        // the specification's "Rangfolge ansehen": the six names from the highest to the lowest rank
        "Show the ranking": "順位を表示",
        "highest rank": "最も高い順位",
        "lowest rank": "最も低い順位"
    })
} satisfies TaskRuntimeCopyEntry
