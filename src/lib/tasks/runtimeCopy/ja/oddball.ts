import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// screens, the progress lines, the feedback, the pause page, the
// visibility notice, the end dialog, the result tiles and sentences); the
// stimuli are two shapes drawn in code, without any text
export default {
    instructions: section({
        "Square or Diamond?": "正方形か、ひし形か？",
        // the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "画面の中央に、図形が繰り返し現れます。図形は、正方形か、ひし形（正方形を傾けて角を下にした形）のどちらかです。どちらの図形かを、できるだけ速く正確に答えてください。正方形のときは F キー、ひし形のときは J キーです。左右の人差し指を F キーと J キーに 1 本ずつ置いたままにし、マウスやタッチパッドでは答えないでください。スマートフォンやタブレットでは、図形の下にある左か右のボタンをタップします。それぞれのボタンの上に指を 1 本ずつ構えておいてください（スマートフォンでは両手の親指）。図形は回答するまで表示されますが、長くても 1.5 秒で消えます。最初に押したほうが回答になります。",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "はじめに練習が 8 試行あり、正解か不正解かが表示されます。そのあと、短い休憩をはさんで 2 つのパートを行います。各パートは 84 試行です。全体の所要時間は約 4 分です。",
        "8 practice trials, then 2 parts of 84 trials each": "練習 8 試行、そのあと 84 試行のパートが 2 つ"
    }),
    runner: section({
        // the preview on the instructions page (it speaks like the runner)
        "Square: key F or left field": "正方形：F キーまたは左のボタン",
        "Diamond: key J or right field": "ひし形：J キーまたは右のボタン",
        // the answer fields
        "Square": "正方形",
        "Diamond": "ひし形",
        // the progress line
        "Get ready …": "まもなく始まります…",
        "Practice · trial ": "練習 · 試行 ",
        " of 8": " / 8",
        "Part ": "パート ",
        " of 2 · trial ": " / 2 · 試行 ",
        " of 84": " / 84",
        // the start screen: the specification's introduction, verbatim
        "A shape keeps appearing in the middle: a square or a diamond (a square standing on its tip). Indicate as quickly and accurately as you can which shape you see: F for the square, J for the diamond – keep one index finger on F and one on J, and do not answer with the mouse or touchpad. On a phone or tablet, tap the left or the right field below the picture; keep one finger ready over each field (on a phone, both thumbs). The shape stays until you answer, at most 1.5 seconds; the first press counts.": "画面の中央に、図形が繰り返し現れます。図形は、正方形か、ひし形（正方形を傾けて角を下にした形）のどちらかです。どちらの図形かを、できるだけ速く正確に答えてください。正方形のときは F キー、ひし形のときは J キーです。左右の人差し指を F キーと J キーに 1 本ずつ置いたままにし、マウスやタッチパッドでは答えないでください。スマートフォンやタブレットでは、図形の下にある左か右のボタンをタップします。それぞれのボタンの上に指を 1 本ずつ構えておいてください（スマートフォンでは両手の親指）。図形は回答するまで表示されますが、長くても 1.5 秒で消えます。最初に押したほうが回答になります。",
        "You start with 8 practice trials with feedback. Then come two parts of 84 trials each with a short break in between. The whole task takes about 4 minutes.": "はじめに練習が 8 試行あり、正解か不正解かが表示されます。そのあと、短い休憩をはさんで 2 つのパートを行います。各パートは 84 試行です。全体の所要時間は約 4 分です。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the practice end (the score in its own text node) and its input hint
        "Practice is over: ": "練習が終わりました。正解： ",
        " of 8 trials were correct. Part 1 starts now with 84 trials. From now on, feedback only appears when you press the wrong key or answer too early or too slowly.": " / 8。次はパート 1（84 試行）です。ここからは、キーを間違えたとき、早すぎたとき、遅すぎたときだけフィードバックが表示されます。",
        "Please do not answer with a mouse, touchpad or pen in the main part: on a laptop use F and J (one index finger on each), on a phone or tablet keep one finger over each field.": "本番では、マウス、タッチパッド、ペンで答えないでください。ノートパソコンでは F キーと J キーに人差し指を 1 本ずつ置き、スマートフォンやタブレットではそれぞれのボタンの上に指を 1 本ずつ構えて答えてください。",
        "Start part 1": "パート 1 を始める",
        "Repeat practice": "もう一度練習する",
        // the break between the parts
        "Break. Part 1 of 2 is done. Continue when you are ready.": "休憩です。パート 1 / 2 が終わりました。準備ができたら続けてください。",
        "Start part 2": "パート 2 を始める",
        "Done – thank you!": "これで終わりです。ありがとうございました。",
        // the feedback (practice: every outcome; main part: a wrong key, too early, too slow)
        "Correct": "正解",
        "Wrong key – that was the square (F)": "キーが違います。いまのは正方形（F）でした",
        "Wrong key – that was the diamond (J)": "キーが違います。いまのはひし形（J）でした",
        "Wrong key": "キーが違います",
        "Too slow": "遅すぎます",
        "Too early": "早すぎます",
        // the pause page and the visibility notice, verbatim
        "The task is paused.": "課題は一時停止中です。",
        "The last trial does not count.": "直前の試行は結果に含まれません。",
        "Resume": "再開",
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
        "Oddball task: rare and frequent shapes": "オッドボール課題：まれな図形と頻繁な図形",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early. This round gives no difference value.": "課題は途中で終了しました。今回の差の値は計算されません。",
        "It does not count towards the class result.": "クラスの結果には含まれません。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Frequent shape": "頻繁な図形",
        "Rare shape": "まれな図形",
        "Your difference": "自分の差",
        "Right after a change of shape": "図形が変わった直後",
        "varies a lot: fewer trials": "試行数が少なく、値の変動が大きい",
        "Wrong key: frequent / rare": "キーの間違い：頻繁 / まれ",
        "Too slow / too early": "遅すぎ / 早すぎ",
        "missing": "欠測",
        // the result sentences, verbatim (the number in its own text node)
        "Your difference needs more valid answers: in both parts at least 10 correct answers to the rare and 40 to the frequent shape, each between 150 ms and 1.5 s.": "自分の差を計算するには、有効な回答が足りません。両方のパートで、まれな図形への正答が 10 件以上、頻繁な図形への正答が 40 件以上必要です。どれも 150 ms から 1.5 秒までの回答に限ります。",
        "Averaged over both parts, you answered the same shape ": "両方のパートを平均すると、同じ図形への回答は、その図形がまれだったときのほうが、頻繁だったときよりも ",
        " ms more slowly when it was rare than when it was frequent.": " ms 遅くなりました。",
        " ms faster when it was rare than when it was frequent.": " ms 速くなりました。",
        "You answered the same shape just as fast whether it was rare or frequent.": "同じ図形への回答の速さは、その図形がまれだったときも頻繁だったときも同じでした。",
        // the input sentence of a run answered with a mouse, touchpad or pen
        "More than one in ten of your answers came from a mouse, touchpad or pen. Then every change of shape costs a movement to the other field, and the rare shape almost always follows the other shape – so your difference also contains this movement time.": "マウス、タッチパッド、またはペンによる回答が、10 件に 1 件を超えていました。この場合、図形が変わるたびに、もう一方のボタンまで移動する時間がかかります。まれな図形は、ほとんどいつももう一方の図形のあとに現れます。そのため、自分の差にはこの移動時間も含まれています。",
        "That is why it does not count towards the class result.": "そのため、この値はクラスの結果に含まれません。",
        // the resolution: which shape was rare in which part
        "In part 1 the square was rare, in part 2 the diamond.": "パート 1 では正方形が、パート 2 ではひし形がまれでした。",
        "In part 1 the diamond was rare, in part 2 the square.": "パート 1 ではひし形が、パート 2 では正方形がまれでした。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "この端末では 2 回目以降の実施です。値はここに表示されますが、クラスの結果に含まれるのは最初の回だけです。"
    })
} satisfies TaskRuntimeCopyEntry
