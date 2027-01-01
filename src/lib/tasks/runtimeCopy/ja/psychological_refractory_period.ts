import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the feedback
// lines, the screens, the pause and end texts, the result sentences) in
// its du-form; every German meaning has its own English key ("Continue" =
// „Weiter", "Resume" = „Fortsetzen", "Keep going" = „Weitermachen", "End
// task" = „Aufgabe beenden", "End" = „Beenden", "Skip task" = „Aufgabe
// überspringen"). The stimuli are shapes without text.
export default {
    instructions: section({
        "Shape and Arrow": "図形と矢印",
        // the specification's introduction, verbatim
        "Each trial shows two signs in quick succession: first a shape on the left, then an arrow on the right. Answer both – always the shape first, then the arrow.": "どの試行でも、2 つの記号が短い間隔で続けて現れます。先に左側に図形、次に右側に矢印が現れます。両方に答えてください。順番は、必ず図形が先、矢印があとです。",
        "Shape with your left hand: D for a circle, F for a square.": "図形には左手で答えます。丸のときは D キー、正方形のときは F キーを押してください。",
        "Arrow with your right hand: J for an arrow pointing left, K for an arrow pointing right.": "矢印には右手で答えます。左向きのときは J キー、右向きのときは K キーを押してください。",
        "On a phone, hold it upright and tap the shape with your left thumb and the arrow with your right thumb. On a laptop, please use the keys, not the mouse.": "スマートフォンでは縦向きに持ち、図形のボタンは左手の親指、矢印のボタンは右手の親指でタップしてください。ノートパソコンでは、マウスではなくキーを使ってください。",
        "Answer the shape as soon as it appears, without waiting for the arrow. Then answer the arrow as quickly and accurately as possible.": "図形が現れたら、矢印を待たずにすぐ答えてください。そのあと、矢印にできるだけ速く正確に答えてください。",
        "You start with 8 practice trials with feedback. Then come 80 trials in two blocks with a short break. The whole task takes about 4 minutes.": "はじめに練習が 8 試行あり、正解か不正解かが表示されます。そのあと、短い休憩をはさんで 2 ブロック、合計 80 試行を行います。全体の所要時間は約 4 分です。"
    }),
    runner: section({
        // the progress line
        "Practice · trial ": "練習 · 試行 ",
        " of 8": " / 8",
        "Block ": "ブロック ",
        " of 2 · trial ": " / 2 · 試行 ",
        " of 40": " / 40",
        // the four answer fields' accessible names (the specification's)
        "Circle (D)": "丸（D）",
        "Square (F)": "正方形（F）",
        "Arrow pointing left (J)": "左向きの矢印（J）",
        "Arrow pointing right (K)": "右向きの矢印（K）",
        // the feedback lines, verbatim
        "Correct": "正解",
        "Shape: wrong key": "図形：キーが違います",
        "Arrow: wrong key": "矢印：キーが違います",
        "Shape first, then the arrow": "先に図形、次に矢印です",
        "Too slow": "遅すぎます",
        "Too early": "早すぎます",
        "Almost at the same time – answer the shape right away, without waiting for the arrow": "ほぼ同時の回答です。矢印を待たずに、図形にすぐ答えてください",
        "One pointer for both answers does not count – use the keys D, F, J, K or two fingers": "マウス、ペン、または 1 本の指だけで両方に答えると、結果に含まれません。D、F、J、K のキーか、2 本の指を使ってください",
        // the screens, verbatim
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        "Practice is over: ": "練習が終わりました。両方とも正解した試行： ",
        " of 8 trials were fully correct.": " / 8。",
        "The main part starts now: 80 trials in two blocks. From now on, feedback only follows errors and answers given almost at the same time.": "ここから本番です。2 ブロックで合計 80 試行を行います。これからは、間違えたときと、ほぼ同時に答えたときだけメッセージが表示されます。",
        "Start the main part": "本番を始める",
        "Repeat practice": "もう一度練習する",
        "Break. Block 1 of 2 is done. Remember: answer the shape as soon as it appears, then the arrow.": "休憩です。ブロック 1 / 2 が終わりました。図形が現れたらすぐに答え、そのあと矢印に答えることを忘れないでください。",
        "Continue": "続ける",
        "The task is paused. The last trial does not count.": "課題は一時停止中です。直前の試行は結果に含まれません。",
        // a pause that voided nothing, and an area that could not be shown whole (drafted)
        "The task is paused.": "課題は一時停止中です。",
        "The task is paused. Make sure the grey field and the four answer fields are fully visible.": "課題は一時停止中です。灰色の表示領域と 4 つの回答ボタンが、すべて見えるようにしてください。",
        "Resume": "再開",
        "Done – thank you!": "これで終わりです。ありがとうございました。",
        // "End task" and its dialog, verbatim
        "End task": "課題を終了",
        "End the task? Your answers so far will then not count towards the class result.": "課題を終了しますか？　終了すると、これまでの回答はクラスの結果に含まれません。",
        "Keep going": "続ける",
        "End": "終了",
        "The question about ending appears after this trial.": "終了の確認は、この試行のあとに表示されます。"
    }),
    summary: section({
        "Psychological refractory period (PRP): two tasks in quick succession": "心理的不応期（PRP）：続けて行う 2 つの課題",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early. This round gives no PRP effect.": "課題を途中で終了しました。今回の回答からは PRP 効果を計算できません。",
        "It does not count towards the class result.": "クラスの結果には含まれません。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "Arrow at a 50 ms interval": "矢印（間隔 50 ms）",
        "Arrow at a 950 ms interval": "矢印（間隔 950 ms）",
        "Your PRP effect": "自分の PRP 効果",
        "Shape at 50 / 950 ms": "図形（間隔 50 / 950 ms）",
        "Correct: shape / arrow": "正答率：図形 / 矢印",
        "Answered almost at the same time": "ほぼ同時の回答",
        "missing": "欠測",
        // the personal figure (the title drafted, the legend verbatim)
        "Your median response times at the four intervals, each counted from its own sign": "4 つの間隔での自分の反応時間の中央値。図形と矢印のそれぞれが現れた時点から測定",
        "Shape (first)": "図形（1 つ目）",
        "Arrow (second)": "矢印（2 つ目）",
        // the result sentences, verbatim
        "Your PRP effect needs more valid trials: at every interval at least 8 trials with both answers correct, the shape first, not at the same time and not both with the mouse or a pen.": "自分の PRP 効果を計算するには、分析に使える試行が足りません。どの間隔でも、次の条件をすべて満たす試行が 8 試行以上必要です。両方に正解していること、図形に先に答えていること、ほぼ同時に答えていないこと、両方をマウスまたはペンで答えていないこと。",
        "At a 50 ms interval you needed just as long (median, counted from the arrow's appearance) as at 950 ms.": "間隔が 50 ms のとき、矢印への反応時間（矢印が現れた時点から測った中央値）は、950 ms のときと同じでした。",
        "At a 50 ms interval you needed ": "間隔が 50 ms のとき、矢印への反応時間は ",
        " ms longer (median, counted from the arrow's appearance) than at 950 ms.": " ms 長くなりました（矢印が現れた時点から測った中央値、間隔 950 ms との比較）。",
        " ms less (median, counted from the arrow's appearance) than at 950 ms.": " ms 短くなりました（矢印が現れた時点から測った中央値、間隔 950 ms との比較）。",
        "This was a repeat on this device: your values are shown here, but only the first round counts towards the class result.": "この端末では 2 回目以降の実施です。値はここに表示されますが、クラスの結果に含まれるのは最初の回だけです。",
        "You answered mostly with the mouse or a pen. One pointer for both tasks slows the second answer further.": "ほとんどの回答がマウスまたはペンによるものでした。1 つのマウスやペンで両方に答えると、2 つ目の回答がさらに遅くなります。",
        "That is why this round does not count towards the class result.": "そのため、今回の回答はクラスの結果に含まれません。"
    })
} satisfies TaskRuntimeCopyEntry
