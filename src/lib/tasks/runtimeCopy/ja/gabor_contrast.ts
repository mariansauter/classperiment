import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, subtitle, instruction,
// start note, buttons, pause, "Keine Antwort erfasst.", "Richtig",
// "Richtig wäre:") in its du-form; the room sentence comes from the
// page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Spot the Stripes": "しま模様を見つける",
        "Decide which way the stripes were tilted.": "しま模様がどちらに傾いていたかを答えてください。",
        "Look at the dot in the middle. Then a striped pattern appears very briefly. Choose tilted left or tilted right. If you are unsure, choose a direction anyway. Answer as soon as the two answer buttons appear.": "中央の点を見てください。そのあと、しま模様がごく短い時間だけ表示されます。左傾きか右傾きかを選んでください。わからないときも、どちらかを選んでください。2 つの回答ボタンが現れたら、すぐに答えてください。",
        "Use F for tilted left and J for tilted right, or tap or click the two buttons under the grey field.": "左傾きは F キー、右傾きは J キーを押すか、灰色の領域の下にある 2 つのボタンをタップまたはクリックしてください。",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに 8 回練習します。練習では正解か不正解かが表示されます。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "8 practice trials, then 60 trials in 2 blocks": "練習 8 試行、本番 60 試行（2 ブロック）"
    }),
    runner: section({
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "端末を安定した場所に置いてください。課題の間は、画面の明るさと表示の設定を変えないでください。",
        "Start 8 practice trials": "練習の 8 試行を始める",
        "Skip task": "課題をスキップ",
        "Get ready …": "まもなく始まります…",
        "Practice trial ": "練習 · 試行 ",
        " of 8": " / 8",
        "Trial ": "試行 ",
        " of 60": " / 60",
        // the answer buttons, the feedback and the example on the instructions page
        "Tilted left": "左傾き",
        "Tilted right": "右傾き",
        "Correct": "正解",
        "Correct answer:": "正しい答え：",
        "No answer recorded.": "回答は記録されませんでした。",
        "The practice is over. Next come 60 trials without feedback, with a short break after 30.": "練習が終わりました。次は本番の 60 試行で、正解か不正解かは表示されません。30 試行のあとに短い休憩があります。",
        "Start 60 trials": "60 試行を始める",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        // the pauses that void no trial (a fixation starts again, a recorded answer stays)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        // the pause screen while the zoom or the pinch zoom differs from the block's start
        "To continue, set the zoom back to how it was when this block began.": "続けるには、ズームをこのブロックの開始時と同じ状態に戻してください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Gabor patches: contrast and detectability": "ガボールパッチ：コントラストと検出しやすさ",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Your share of correct answers at each of the six contrast levels. With ten answers per level the values vary a lot; this is not an eyesight test.": "6 段階のコントラストそれぞれでの自分の正答率です。1 段階あたりの回答は 10 件なので、値は大きく変動します。これは視力検査ではありません。",
        "For the class curve, at least 8 valid answers are needed at every contrast level.": "クラスの曲線に含めるには、どの段階のコントラストでも有効回答が 8 件以上必要です。",
        "The task was ended early.": "課題は途中で終了しました。",
        "Correct answers, mean of the six levels": "正答率、6 段階の平均値",
        "chance level: 50 %": "チャンスレベル：50%",
        "Valid answers": "有効回答数",
        "of 60": "60 試行中",
        "No answer in time": "時間切れ",
        "Technical failures": "技術的な除外",
        "Your answers per nominal image contrast": "名目上の画像コントラスト別に見た自分の回答",
        "Contrast": "コントラスト",
        "Correct": "正解",
        "The percentages describe the image file (nominal image contrast), not what reached your eyes: screen, brightness, viewing distance and the display time change what is visible.": "パーセントの値は画像ファイルのコントラスト（名目上の画像コントラスト）で、実際に目に届いたコントラストではありません。見え方は、画面、明るさ、見る距離、表示時間によって変わります。"
    })
} satisfies TaskRuntimeCopyEntry
