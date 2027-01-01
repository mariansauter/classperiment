import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German instruction and content note in its
// du-form; the prompts, the feedback, the timeout note, the pause and
// display texts drafted (the masking task's wording where it fits). The
// stream words and the options are the material itself: a German
// device shows the German list, which no entry here may equal
// (tests/emotionalAttentionalBlink.test.ts)
export default {
    instructions: section({
        "Two Highlighted Words": "目立つ 2 つの単語",
        // the specification's instruction, verbatim
        "Remember the two bright words in their order. Afterwards choose first the first and then the second bright word. If you did not recognise any word, choose “Don’t know”. Pay attention to both words.": "2 つの白い単語を、出てきた順に覚えてください。そのあと、まず 1 つ目、次に 2 つ目の白い単語を選んでください。単語がわからなかったときは「わからない」を選んでください。両方の単語に注意を向けてください。",
        "Words appear one after another very quickly in the middle of a grey field. Most are black; two are bright (white). After each sequence four words appear for each question: press the digit 1–4 or tap the word; 5 or the button below them means “Don’t know”. You have up to 3 seconds per question, and the first choice counts.": "灰色の枠の中央に、単語が次々にとても速く表示されます。ほとんどは黒で、2 つだけ明るい色（白）です。単語の表示が終わると、質問ごとに 4 つの単語が表示されます。数字キー 1〜4 を押すか、単語をタップしてください。5 キー、または下のボタンは「わからない」です。回答時間は質問ごとに最長 3 秒で、最初に選んだものが回答になります。",
        "First you practise 8 times; afterwards you briefly see the two bright words and your choices. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに練習が 8 回あります。練習では、回答のあとに、2 つの白い単語と自分の選んだ単語が短く表示されます。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "8 practice trials, then 48 trials in 2 blocks": "練習 8 試行、続いて 48 試行（2 ブロック）"
    }),
    runner: section({
        // the example on the instructions page
        "Most words: black": "ほとんどの単語：黒",
        "The two words to remember: bright": "覚える 2 つの単語：白",
        // the start screen (the content note: the specification's sentence) and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "端末を安定した場所に置いてください。課題の間は、画面の明るさや表示の設定を変えないでください。",
        "The task contains words about fear, conflicts and pain. You can skip it.": "この課題には、恐怖、対立、痛みに関する単語が含まれます。課題はスキップできます。",
        "Start 8 practice trials": "練習を始める（8 試行）",
        "Skip task": "課題をスキップ",
        "Get ready …": "まもなく始まります…",
        "Practice trial ": "練習 · 試行 ",
        " of 8": " / 8",
        "Trial ": "試行 ",
        " of 48": " / 48",
        // the two questions (drafted prompts; "Weiß ich nicht" is the specification's)
        "Which was the first bright word?": "1 つ目の白い単語はどれでしたか？",
        "Which was the second bright word?": "2 つ目の白い単語はどれでしたか？",
        "Don’t know": "わからない",
        // the practice feedback and the timeout note (drafted)
        "First bright word": "1 つ目の白い単語",
        "Second bright word": "2 つ目の白い単語",
        "Your choice: ": "選んだ単語： ",
        "no answer": "無回答",
        "First bright word: ": "1 つ目の白い単語： ",
        "Second bright word: ": "2 つ目の白い単語： ",
        ". Your choice: ": "。選んだ単語： ",
        "No answer recorded": "回答は記録されませんでした",
        // the screens
        "The practice is over. 48 trials follow, with a short break after 24, now without the solution.": "練習が終わりました。続いて 48 試行を行います。24 試行のあとに短い休憩があります。ここからは答えは表示されません。",
        "Start 48 trials": "本番を始める（48 試行）",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        // the display check below 50 frames per second
        "The fast word sequence could not be shown reliably just now. Close other active windows or try the task on another device.": "単語を次々に速く、正確なタイミングで表示できませんでした。ほかのウィンドウを閉じるか、別の端末で試してください。",
        "Turn off power-saving mode.": "省電力モードをオフにしてください。",
        "Try again": "もう一度試す",
        "Skip today": "今回はスキップ",
        // the irregular-display notice before block 2 (drafted, no refusal)
        "The fast word sequence ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "単語を次々に速く表示するタイミングが不規則でした。ほかのウィンドウを閉じ、省電力モードをオフにして、このページを前面に表示したままにしてください。",
        "Continue when you are ready.": "準備ができたら続けてください。",
        // the pause texts (the platform's, with the task's word sequence and the practice repetition)
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This trial is not counted. Keep the device still and continue when you are ready.": "単語の表示中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed during the word sequence. This practice trial will be shown again. Keep the device still and continue when you are ready.": "単語の表示中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この練習試行はもう一度表示されます。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background. This practice trial will be shown again. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この練習試行はもう一度表示されます。準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        // the field not fully on screen before a stream (stageReveal; drafted)
        "The task paused because the grey field was not fully visible. Close anything that covers it and continue when you are ready.": "灰色の枠の一部が隠れていたため、課題を一時停止しました。枠を隠しているものを閉じて、準備ができたら続けてください。",
        // a part starts at the normal page size only (drafted)
        "First zoom out to the normal page size, so that the whole grey field fits on the screen.": "まず、ズームを通常の大きさに戻して、灰色の枠全体が画面に入るようにしてください。",
        "To continue, set the zoom back to how it was when this block began.": "続けるには、ズームをこのブロックの開始時と同じ大きさに戻してください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Emotional attentional blink: second word target": "情動的な注意の瞬き：2 つ目の単語ターゲット",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Second word recognised after a correctly recognised first word, negative minus neutral: at Lag 3": "1 つ目の単語が正答だった試行で、2 つ目の単語も正しく選べた割合の差（ネガティブ − 中性）は、ラグ 3 で",
        "points, at Lag 8": "ポイント、ラグ 8 で",
        "points. The values describe this run only.": "ポイントでした。この値は、今回の結果だけを表します。",
        "The display showed fewer than 50 frames per second, so the fast word sequence could not be shown reliably and the task ended early.": "画面の表示が 1 秒あたり 50 フレームに届かず、単語を次々に速く、正確なタイミングで表示できなかったため、課題は途中で終了しました。",
        "No complete comparison yet. At least 8 trials with a correctly recognised first word are needed in each of the four conditions.": "条件を比べるための回答が、まだ足りません。4 つの条件のそれぞれで、1 つ目の単語が正答だった試行が 8 試行以上必要です。",
        "The task was ended early.": "課題は途中で終了しました。",
        "Lag 3: negative − neutral": "ラグ 3：ネガティブ − 中性",
        "Lag 8: negative − neutral": "ラグ 8：ネガティブ − 中性",
        "Difference of the two": "2 つの差の違い",
        "points": "ポイント",
        "second word given a correct first word": "1 つ目が正答のときの 2 つ目の正答率",
        "Lag 3 minus Lag 8": "ラグ 3 − ラグ 8",
        "Technical failures": "技術的な除外",
        "of": "総試行数：",
        "Your answers per condition: the second word correct among the trials with a correct first word (with the number of these trials), the first word correct, and the second word correct over all valid trials.": "条件ごとの回答です。1 つ目の単語が正答だった試行での 2 つ目の単語の正答率（かっこ内はその試行数）、1 つ目の単語の正答率、すべての有効な試行での 2 つ目の単語の正答率を示します。",
        "Condition": "条件",
        "2nd | 1st correct": "2 つ目 | 1 つ目正答",
        "1st word": "1 つ目の単語",
        "2nd word": "2 つ目の単語",
        "Negative, Lag 3": "ネガティブ、ラグ 3",
        "Negative, Lag 8": "ネガティブ、ラグ 8",
        "Neutral, Lag 3": "中性、ラグ 3",
        "Neutral, Lag 8": "中性、ラグ 8",
        "“Don’t know”: first word": "「わからない」の回数：1 つ目の単語",
        ", second word": "、2 つ目の単語",
        ". No answer within 3 s: first word": "。3 秒以内に回答がなかった回数：1 つ目の単語",
        "With four options, guessing alone gives about 25 % correct answers; this reference is not an estimate of your own guessing. A trial with a wrong first word is left out of the column “2nd | 1st correct” only; technically invalid trials are not counted.": "選択肢が 4 つなので、勘だけで答えても約 25% は正答になります。これは目安であり、自分がどのくらい勘で答えたかの推定値ではありません。1 つ目の単語が誤答だった試行は、「2 つ目 | 1 つ目正答」の列だけから除かれます。技術的な理由で除外された試行は数えません。"
    })
} satisfies TaskRuntimeCopyEntry
