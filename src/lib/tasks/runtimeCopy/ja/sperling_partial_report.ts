import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, instruction, the sentence
// before the main part, the closing line, the instability sentence,
// "Weiß ich nicht", "Zeile bestätigen", "Aufgabe überspringen") in its
// du-form; the room sentence comes from the page's shared notice
// (pages.task.space). The letters of the field and of the pad are never
// translated (they are no keys here).
export default {
    instructions: section({
        "Letters at a Glance": "一瞬で見る文字",
        // v0.20.9: the letters per row and the time to answer follow the settings
        "Look at the middle. In a moment a field with three rows will appear very briefly. Remember as much as you can from the whole field. Only afterwards does an arrow show which row you should report. Enter its": "画面の中央を見てください。まもなく、3 行の文字がごく短い時間だけ表示されます。全体からできるだけ多くの文字を覚えてください。どの行を答えるかは、文字が消えたあとに矢印で示されます。その行の",
        "four letters": "4 文字",
        "three letters": "3 文字",
        "from left to right. If you do not know one, choose “Don’t know”. Confirm your row; you have up to": "を左から順に入力してください。わからない文字があれば「わからない」を選んでください。最後に行を確定してください。制限時間は",
        "seconds for this.": "秒です。",
        "Tap or click the letters on the letter pad, or type them on the keyboard: ? stands for “Don’t know”, Backspace deletes, Enter confirms. Tap a position to correct it.": "文字ボタンをタップまたはクリックするか、キーボードで入力してください。? キーは「わからない」、Backspace キーは削除、Enter キーは確定です。修正するときは、その位置をタップしてください。",
        "First, three examples in which the field stays visible, then 6 practice trials. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに、文字が表示されたままの例が 3 つあり、そのあと 6 回練習します。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "3 examples, 6 practice trials, then 36 trials in 3 blocks": "例 3 つ、練習 6 試行、本番 36 試行（3 ブロック）"
    }),
    runner: section({
        // the start screen
        "Lay your device down so that it stays still, and keep the brightness and the display settings unchanged during the task.": "端末を動かないように置いてください。課題の間は、画面の明るさと表示の設定を変えないでください。",
        "First, three examples in which the field stays visible, then 6 practice trials and 36 trials in 3 blocks.": "はじめに、文字が表示されたままの例が 3 つあります。そのあと、練習が 6 試行、本番が 36 試行（3 ブロック）あります。",
        "Start the examples": "例を始める",
        "Skip task": "課題をスキップ",
        // the status line
        "Get ready …": "まもなく始まります…",
        "Example ": "例 ",
        " of 3": " / 3",
        "Practice ": "練習 ",
        " of 6": " / 6",
        "Block ": "ブロック ",
        "Trial ": "試行 ",
        " of 36": " / 36",
        // the examples
        "The arrow points to the top row. Enter its four letters from left to right, then confirm.": "矢印は上の行を指しています。その 4 文字を左から順に入力して、確定してください。",
        "The arrow points to the middle row. Enter its four letters from left to right, then confirm.": "矢印は中央の行を指しています。その 4 文字を左から順に入力して、確定してください。",
        "The arrow points to the bottom row. Enter its four letters from left to right, then confirm.": "矢印は下の行を指しています。その 4 文字を左から順に入力して、確定してください。",
        // v0.20.9: rows of three letters
        "The arrow points to the top row. Enter its three letters from left to right, then confirm.": "矢印は上の行を指しています。その 3 文字を左から順に入力して、確定してください。",
        "The arrow points to the middle row. Enter its three letters from left to right, then confirm.": "矢印は中央の行を指しています。その 3 文字を左から順に入力して、確定してください。",
        "The arrow points to the bottom row. Enter its three letters from left to right, then confirm.": "矢印は下の行を指しています。その 3 文字を左から順に入力して、確定してください。",
        " of 3 letters in the right position.": " / 3 文字が正しい位置でした。",
        "In the examples the field stays visible and there is no time limit. Later the field appears only very briefly, and the arrow follows afterwards.": "例では、文字は表示されたままで、制限時間もありません。このあとの試行では、文字はごく短い時間だけ表示され、矢印はそのあとに出ます。",
        " of 4 letters in the right position.": " / 4 文字が正しい位置でした。",
        "Next": "次へ",
        // the queried row (the heading of the answer) and the answer positions
        "Top row": "上の行",
        "Middle row": "中央の行",
        "Bottom row": "下の行",
        "Answer positions": "回答の位置",
        "Position ": "位置 ",
        "empty": "空欄",
        "right position": "正しい位置",
        "not right": "正しくない",
        // the letter pad
        "Letter pad": "文字ボタン",
        "Don’t know": "わからない",
        "Confirm row": "行を確定",
        // the practice feedback
        "Correct row": "正しい行",
        "Your answer": "自分の回答",
        // the screens
        "Now 6 practice trials follow with the real timing: the field appears only very briefly, then the arrow. After each trial you see the correct row and your answer for a moment.": "次に、本番と同じタイミングで 6 回練習します。文字はごく短い時間だけ表示され、そのあと矢印が出ます。1 回ごとに、正しい行と自分の回答が短く表示されます。",
        "Start practice": "練習を始める",
        "Now 36 trials follow. After each trial you enter only the marked row. During this round we do not show the correct answers.": "ここから本番の 36 試行です。試行ごとに、示された行だけを入力してください。本番では、正しい答えは表示されません。",
        "Start": "開始",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        // the display check below 50 frames per second, and the instability sentence
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "いま、文字をごく短い時間だけ正確に表示することができませんでした。使用中のほかのウィンドウを閉じるか、別の端末で課題を試してください。",
        "Turn off power-saving mode.": "省電力モードをオフにしてください。",
        "Try again": "もう一度試す",
        "Skip today": "今回はスキップ",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "To continue, set the zoom back to how it was when this block began.": "続けるには、ズームをこのブロックの開始時と同じ状態に戻してください。",
        // the specification's closing line
        "Done. The results can now be looked at together.": "これで終わりです。結果はこのあと授業で一緒に見られます。"
    }),
    summary: section({
        "Sperling partial report: cue delay": "スパーリングの部分報告法：手がかりの遅延",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Letters in the right position: with the immediate cue": "正しい位置に答えた文字の割合。手がかりが直後のとき：",
        ", with the cue after 1 second": "、手がかりが 1 秒後のとき：",
        ". Your difference:": "。自分の差：",
        "points. The values describe this run only.": "ポイント。これは今回だけの値です。",
        "The display showed fewer than 50 frames per second, so the brief field could not be shown reliably and the task ended early.": "画面の表示が 1 秒あたり 50 フレーム未満だったため、文字をごく短い時間だけ正確に表示することができず、課題は途中で終了しました。",
        "For a comparison, at least 12 technically valid trials with each cue time are needed, at least 3 of them for each row.": "比較には、手がかりの時点ごとに技術的に有効な試行が 12 試行以上、そのうち各行につき 3 試行以上必要です。",
        "The task was ended early.": "課題は途中で終了しました。",
        "Advantage of the immediate cue": "直後の手がかりの利点",
        "points": "ポイント",
        "immediately minus after 1 second": "直後 − 1 秒後",
        "Cue immediately": "手がかりが直後",
        "Cue after 1 second": "手がかりが 1 秒後",
        "letters in the right position; valid trials": "正しい位置の文字 · 有効な試行：",
        // the denominators: the main trials the run showed (fewer after an early end)
        " of ": " / ",
        "of": "総試行数：",
        "Technical failures": "技術的な除外",
        "Letters in the right position per row (valid trials in brackets)": "行ごとの、正しい位置に答えた文字の割合（かっこ内は有効な試行数）",
        "Row": "行",
        "Top row": "上の行",
        "Middle row": "中央の行",
        "Bottom row": "下の行",
        "Of your valid trials – deadline passed:": "有効な試行のうち、時間切れ：",
        "; all positions empty:": "、すべて空欄：",
        // v0.20.9: the settings of the run, when they differ from the standard
        "Settings of this run: letters shown for": "今回の設定：文字の表示時間",
        "ms;": "ms、1 行あたり",
        "letters per row;": "文字、回答時間",
        "seconds to answer.": "秒。",
        "; empty positions:": "、空欄の割合：",
        "%; “Don’t know”:": "%、「わからない」：",
        "A letter counts only at its original position.": "文字は、もとの位置に答えたときだけ正答になります。"
    })
} satisfies TaskRuntimeCopyEntry
