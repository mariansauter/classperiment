import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the block intro "Suche in
// diesem Block dieses Gesicht.", the instruction, "Keine Antwort
// erfasst", the rating question with its anchors, "Überspringen", the
// accuracy empty text) in its du-form; the screens follow the visual
// masking task (pause texts), the rest drafted for review.
export default {
    instructions: section({
        "Is the Face There?": "その顔はある？",
        "You search for a given face among other faces and decide whether it is there.": "決められた顔をほかの顔の中から探し、あるかないかを答えてください。",
        "Before each block you see the face you are looking for. Then several faces appear on a light field. Decide as quickly and accurately as possible whether the face is among them: “Present” or “Absent”. Answer with the two answer fields below the field or with the keys F and J; tapping or clicking a face does nothing. Which side means “Present” is shown before the practice.": "各ブロックの前に、探す顔が表示されます。次に、明るいフィールドにいくつかの顔が現れます。その中に探す顔があるかどうかを、「あり」か「なし」で、できるだけ速く正確に答えてください。フィールドの下にある 2 つの回答ボタンか、F キーと J キーを使います。顔をタップしたりクリックしたりしても反応しません。左右のどちらが「あり」かは、練習の前に表示されます。",
        "First you practise 8 times with the solution shown. Then 4 blocks of 16 trials follow, with a break between the blocks. At the end you can give your impression of two faces. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに 8 試行の練習があり、試行のたびに答えが表示されます。そのあと、16 試行のブロックが 4 つあります。ブロックの間には休憩があります。最後に、2 つの顔の印象を答えられます。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "この課題では、顔の図を見て区別できる必要があります。この課題はスキップできます。",
        "8 practice trials, then 64 trials in 4 blocks": "練習 8 試行、本番 64 試行（4 ブロック）"
    }),
    runner: section({
        // the example on the instructions page
        "An example field with four faces": "4 つの顔があるフィールドの例",
        // the answer fields and the mapping (the specification's words)
        "Present": "あり",
        "Absent": "なし",
        ": F (left field)": "：F キー（左のボタン）",
        ": J (right field)": "：J キー（右のボタン）",
        ": left field": "：左のボタン",
        ": right field": "：右のボタン",
        // the block intro and the instruction, verbatim
        "Search for this face in this block.": "このブロックでは、この顔を探してください。",
        "Decide as quickly and accurately as possible whether this face appears among the other faces. Choose “Present” or “Absent”. It can appear at most once.": "この顔がほかの顔の中にあるかどうかを、できるだけ速く正確に答えてください。「あり」か「なし」を選びます。この顔は、あっても 1 つだけです。",
        // the start screen
        "Place your device on a steady surface and keep this page in front during the task.": "端末を安定した場所に置き、課題の間はこのページを前面に表示したままにしてください。",
        "For this task you need to see and tell apart the face symbols. You can skip the task.": "この課題では、顔の図を見て区別できる必要があります。この課題はスキップできます。",
        "Start the practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the intros of the practice halves and the blocks
        "Practice: 4 trials with this face, then 4 with another one. You see the solution after each trial.": "練習：この顔で 4 試行、次に別の顔で 4 試行です。試行のたびに答えが表示されます。",
        "Practice: now 4 trials with another face.": "練習：次は別の顔で 4 試行です。",
        "Continue the practice": "練習を続ける",
        "The practice is over. Now the main part follows. There is no feedback any more.": "練習が終わりました。次は本番です。ここからは、正解か不正解かは表示されません。",
        "Block ": "ブロック ",
        " of 4 done. Take a break for as long as you like.": " / 4 が終わりました。好きなだけ休憩してください。",
        "Start block ": "ブロック ",
        " of 4": " / 4 を始める",
        "Get ready …": "まもなく始まります…",
        // the practice solution and the timeout note
        "Correct": "正解",
        "Not correct": "不正解",
        "No answer recorded": "回答は記録されませんでした",
        "The face was there.": "探していた顔はありました。",
        "The face was not there.": "探していた顔はありませんでした。",
        // the pause texts (the platform's, and one for a field out of view)
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the search field and the two answer fields were not completely visible. Continue when you are ready.": "フィールドと 2 つの回答ボタンの一部が見えていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "Continue": "続ける",
        // the optional ratings (the specification's question, anchors and skip)
        "Finally, two optional questions about the two faces you searched for.": "最後に、探した 2 つの顔について、任意の質問が 2 つあります。",
        "Question ": "質問 ",
        " of 2": " / 2",
        "How does this face seem to you?": "この顔はどのように見えますか？",
        "very unfriendly": "とても非友好的",
        "very friendly": "とても友好的",
        "Save": "保存",
        "Skip": "スキップ",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Emotional visual search: schematic faces": "情動的視覚探索：線画の顔",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Your search difference friendly − angry: at 4 faces": "自分の探索時間の差（友好的な顔 − 怒り顔）。顔 4 つのとき：",
        ", at 8 faces": "、顔 8 つのとき：",
        ". Positive values mean that you found the angry-looking face faster in this run. The values describe this run only.": "。値が正のときは、今回、怒って見える顔のほうを速く見つけたことを示します。どちらも今回だけの値です。",
        // the specification's RT empty text
        "No complete search comparison yet. For each target type and set size, at least 5 correct, valid answers with the target present are needed.": "探索時間の比較に必要なデータがそろっていません。探す顔の種類と顔の数の組み合わせごとに、探す顔が「あり」の試行で、分析に使える正答が 5 件以上必要です。",
        "The task was ended early.": "課題は途中で終了しました。",
        "Your median response times with the face present (correct, valid answers only):": "探す顔が「あり」の試行での反応時間の中央値（分析に使える正答のみ）：",
        "Searched face": "探した顔",
        "4 faces": "顔 4 つ",
        "8 faces": "顔 8 つ",
        "friendly-looking": "友好的に見える顔",
        "angry-looking": "怒って見える顔",
        "Your correct answers per cell, with the face present and without it (a missing answer within 3 seconds counts as not correct; premature answers and technically invalid trials are not counted):": "条件ごとの正答数。探す顔が「あり」の試行と「なし」の試行を分けて示します（3 秒以内に回答がなければ不正解に数えます。早すぎる回答と、技術的な理由で除外された試行は数えません）：",
        "Trials": "試行",
        "Present · 4 faces": "あり · 顔 4 つ",
        "Present · 8 faces": "あり · 顔 8 つ",
        "Absent · 4 faces": "なし · 顔 4 つ",
        "Absent · 8 faces": "なし · 顔 8 つ",
        // the specification's accuracy empty text
        "There are still too few valid trials for this cell.": "この条件では、分析に使える試行がまだ足りません。",
        "This device had already started the task in this session; this run is kept apart.": "この端末では、このセッションでこの課題をすでに一度始めています。今回の回答は別に扱われます。",
        "Of the ": "本番の ",
        " main trials: ": " 試行のうち： ",
        " without an answer within 3 s, ": " 件は 3 秒以内に回答なし、 ",
        " technically invalid, ": " 件は技術的な理由で除外、 ",
        " premature (under 150 ms).": " 件は早すぎる回答（150 ms 未満）。",
        // the projector's panel "The three faces" (rendered with this section)
        "“friendly-looking”": "「友好的に見える顔」",
        "“angry-looking”": "「怒って見える顔」",
        "neutral (the other faces)": "中性（そのほかの顔）",
        "Corners of the mouth up": "口角が上がっている",
        "Corners of the mouth down": "口角が下がっている",
        "Mouth straight": "口がまっすぐ",
        "Brows higher at the inside": "眉の内側が高い",
        "Brows lower at the inside": "眉の内側が低い",
        "Brows horizontal": "眉が水平",
        "Working labels of our own drawings: outline, eyes, nose and line width are the same; the two searched faces differ from the others in the curvature of the mouth and the direction of the brows. The drawings are not normed. In the search each face was 40 CSS pixels wide.": "独自に描いた図の仮の呼び名です。輪郭、目、鼻、線の太さはすべて同じです。探す 2 つの顔は、口の曲がり方と眉の向きがほかの顔と違います。これらの図には、標準化された評定の基準がありません。探索画面での顔の幅は、どれも 40 CSS ピクセルでした。"
    })
} satisfies TaskRuntimeCopyEntry
