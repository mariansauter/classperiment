import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Judging symbols": "記号の印象判断",
        // the specification's intro (lower-case du)
        "You will briefly see a photograph or a grey square, followed by an unfamiliar symbol. Judge only the symbol: does it look more pleasant or more unpleasant to you? There is no correct answer. Respond with your first impression when the black-and-white pattern appears. The preceding image may influence your impression; try to base your answer only on the symbol. There are six practice trials and two sections of 30 trials. In a classroom session, the explanation and results appear after the instructor releases them.": "写真または灰色の四角が短く表示され、続いて見慣れない記号が現れます。記号だけを見て、どちらかといえば感じがよいか、感じが悪いかを判断してください。正解はありません。白黒の模様が現れたら、第一印象で答えてください。直前の画像が印象に影響することがありますが、できるだけ記号だけをもとに答えてください。練習が 6 試行あり、そのあと 30 試行のセクションが 2 つあります。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "Answer with F and J or with the two answer fields under the picture frame. Which side stands for rather pleasant is shown before the practice.": "F キーと J キー、または画像の枠の下にある 2 つの回答ボタンで答えてください。左右のどちらが「感じがよい」かは、練習の前に表示されます。",
        "Two symbols of the kind you will judge:": "判断する記号の例を 2 つ示します：",
        "6 practice trials, then 60 trials in 2 sections": "練習 6 試行、本番 60 試行（2 セクション）"
    }),
    runner: section({
        // the specification's mapping line, mirrored for the right side
        "F / left: rather pleasant. J / right: rather unpleasant.": "左（F キー）：感じがよい。右（J キー）：感じが悪い。",
        "F / left: rather unpleasant. J / right: rather pleasant.": "左（F キー）：感じが悪い。右（J キー）：感じがよい。",
        "rather pleasant": "感じがよい",
        "rather unpleasant": "感じが悪い",
        // the specification's content note
        "The task contains pleasant and unpleasant pictures of everyday scenes, animals and nature.": "この課題では、日常の場面、動物、自然の画像が表示されます。感じのよい画像と感じの悪い画像があります。",
        "Loading the pictures …": "画像を読み込み中…",
        // the specification's load-error text
        "The pictures have not fully loaded yet. Please try again.": "画像の読み込みがまだ終わっていません。もう一度試してください。",
        "Try again": "もう一度試す",
        "First six practice trials, then two sections of 30 symbols.": "はじめに練習が 6 試行あり、そのあと 30 個の記号のセクションが 2 つあります。",
        "Start practice": "練習を始める",
        "Skip today": "今回はスキップ",
        "Get ready …": "まもなく始まります…",
        "Practice": "練習",
        "Trial ": "試行 ",
        " of 6": " / 6",
        "Section ": "セクション ",
        " of 2": " / 2",
        " of 60 done": " / 60 完了",
        // the practice interval (the specification's texts)
        "Answer recorded": "回答が記録されました",
        "Please answer once the pattern appears": "模様が現れてから答えてください",
        "Fewer than four answers came in time. Please answer as soon as the black-and-white pattern appears. The practice is repeated once in a new order.": "時間内の回答が 4 件未満でした。白黒の模様が現れたら、すぐに答えてください。順序を変えて、練習をもう一度だけ行います。",
        "Repeat practice": "もう一度練習する",
        "In the practice, fewer than four answers came in time again, so the task ends here without the main part.": "2 回目の練習でも時間内の回答が 4 件未満だったため、本番は行わず、課題はここで終わります。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Continue": "続ける",
        "The practice is over. Two sections of 30 symbols follow; from now on, no message appears after your answers.": "練習が終わりました。次は、30 個の記号のセクションが 2 つあります。ここからは、回答のあとにメッセージは表示されません。",
        "Section 1 of 2 – Start": "セクション 1 / 2 を始める",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        // the specification's button before the second section
        "Section 2 of 2 – Continue": "セクション 2 / 2 に進む",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This practice trial is shown again. Continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この練習試行はもう一度表示されます。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus. This practice trial is shown again. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。この練習試行はもう一度表示されます。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。準備ができたら続けてください。",
        // the specification's closing question and its five options
        "Did you base your answers mainly on the symbols or on the preceding pictures?": "主に記号をもとに答えましたか、それとも直前の画像をもとに答えましたか？",
        "The symbols": "記号",
        "The preceding pictures": "直前の画像",
        "Both": "両方",
        "Unsure": "わからない",
        "Prefer not to say": "回答しない",
        // the specification's closing line in a session
        "You are done. Please wait for the joint evaluation.": "これで終わりです。授業での解説をお待ちください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Affect Misattribution Procedure (AMP)": "感情誤帰属手続き（AMP）",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "You skipped the task today.": "今回は課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "In both practice rounds, fewer than four answers came in time, so the main part did not take place.": "2 回の練習のどちらでも時間内の回答が 4 件未満だったため、本番は行われませんでした。",
        "Your observed difference (positive minus negative photo): ": "今回の差（ポジティブな写真 − ネガティブな写真）： ",
        " points.": " ポイント。",
        "The value describes this run only.": "これは今回だけの値です。",
        "Not all 60 trials were completed, so no comparison value is calculated for your run.": "60 試行すべてが完了していないため、今回は比較の値を計算していません。",
        // the specification's personal failure text
        "In at least one picture condition there are fewer than twelve valid judgements. Therefore no comparison value is calculated for your run.": "少なくとも 1 つの画像条件で、有効な判断が 12 件未満でした。そのため、今回は比較の値を計算していません。",
        "Judged rather pleasant, of your valid judgements": "有効な判断のうち「感じがよい」と答えた数",
        "Before the symbol": "記号の直前の画像",
        "Rather pleasant": "感じがよい",
        "Share": "割合",
        "Positive photo": "ポジティブな写真",
        "Grey square": "灰色の四角",
        "Negative photo": "ネガティブな写真",
        " of ": " / ",
        "Difference": "差",
        "points": "ポイント",
        "positive minus negative photo": "ポジティブな写真 − ネガティブな写真",
        "Valid judgements": "有効な判断",
        "of 60": "60 試行中",
        "No answer in time": "時間切れ",
        "Answers under 100 ms": "100 ms 未満の回答",
        "Technically invalid trials (interruptions, display timing):": "技術的な理由で除外された試行（中断、表示時間のずれ）：",
        // F / J presses and touches of an answer field
        "Presses before the pattern:": "模様が現れる前の入力：",
        // the specification's material note
        "The neutral condition showed a grey square. It therefore also differed from the photographs in its picture content and its visual complexity. For the main conclusion we compare the positive and the negative photographs.": "中立条件では灰色の四角を表示しました。そのため、写真とは画像の内容と視覚的な複雑さも異なります。主な結論では、ポジティブな写真とネガティブな写真を比べます。"
    })
} satisfies TaskRuntimeCopyEntry
