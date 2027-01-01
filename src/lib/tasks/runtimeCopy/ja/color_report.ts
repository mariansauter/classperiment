import { section, type TaskRuntimeCopyEntry } from "../types"

// The German sentences of the specification (instruction, try-out,
// the screen before the main part, the start screen, the omission
// message, the feedback line) in its du-form; no number or colour name
// is shown during the task. The wheel's aria-valuetext is set by the
// runner in the page's language (not a localized attribute).
export default {
    instructions: section({
        "Colours in Memory": "色の記憶",
        "Remember the colours and their positions. After a short pause, one position is highlighted. On the colour wheel, choose the colour that was there as precisely as you can, and confirm your choice. Accuracy matters more than speed. You have up to 8 seconds for this.": "色とその位置を覚えてください。短い間をおいて、1 つの位置が強調表示されます。そこにあった色を、カラーホイールでできるだけ正確に選び、確定してください。速さよりも正確さが大切です。制限時間は 8 秒です。",
        "First you try out the colour wheel, then you practise 6 times. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめにカラーホイールの操作を試し、そのあと 6 回練習します。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "1 try-out, 6 practice trials, then 48 trials in 2 blocks": "操作の確認 1 回、練習 6 試行、本番 48 試行（2 ブロック）"
    }),
    runner: section({
        "For this task you need to be able to tell colours apart. You can skip the task.": "この課題では、色を見分ける必要があります。課題をスキップすることもできます。",
        "Start": "開始",
        "Skip task": "課題をスキップ",
        "Try out the colour wheel. Here the target colour stays visible. Click or tap the matching hue, then choose “Confirm colour”.": "カラーホイールの操作を試してください。ここでは、正解の色が表示されたままになります。同じ色合いの場所をクリックまたはタップして、「色を確定」を選んでください。",
        "You can also drag along the ring. With the keyboard, the arrow keys move the choice from the top of the wheel in small steps, with Shift in larger steps; Enter or the space bar confirms.": "リングに沿ってドラッグすることもできます。キーボードでは、ホイールの一番上から始めて、矢印キーで少しずつ、Shift キーを押しながらだと大きく動かせます。確定は Enter キーまたはスペースキーです。",
        "Get ready …": "まもなく始まります…",
        "Try-out": "操作の確認",
        "Practice": "練習",
        "Block ": "ブロック ",
        " of 2": " / 2",
        "Colour wheel": "カラーホイール",
        "Arrow keys choose a colour, Enter or the space bar confirms.": "矢印キーで色を選び、Enter キーまたはスペースキーで確定します。",
        "Confirm colour": "色を確定",
        "Target": "正解の色",
        "Your colour": "選んだ色",
        "Deviation: ": "ずれ： ",
        "° on the colour wheel": "°（カラーホイール上）",
        "No confirmed colour recorded": "確定された色は記録されませんでした",
        "Choose a colour on the wheel and confirm it within 8 seconds.": "カラーホイールで色を選び、8 秒以内に確定してください。",
        "Now 6 practice trials follow, with the timing of the task. After each one you see the target colour, your colour and the deviation.": "次に、本番と同じタイミングで 6 回練習します。1 回ごとに、正解の色、選んだ色、ずれの大きさが表示されます。",
        "Start practice": "練習を始める",
        "Now 48 trials follow. You will get a summary only at the end.": "ここから本番の 48 試行です。結果のまとめは最後に表示されます。",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "試行中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        // the pauses that void no trial (between trials, after an answer, during the frame measurement)
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Continuous colour report: two or six colours": "連続的な色再生：2 色または 6 色",
        "Continuous colour report: two or four colours": "連続的な色再生：2 色または 4 色",
        "You skipped the task. Your participation is counted.": "課題をスキップしました。参加者数には含まれます。",
        "Your additional deviation with 6 colours is": "6 色でのずれの増加分：",
        "Your additional deviation with 4 colours is": "4 色でのずれの増加分：",
        ": the mean deviation on the colour wheel with six colours minus that with two.": "。カラーホイール上のずれの平均値について、6 色のときの値から 2 色のときの値を引いた差です。",
        ": the mean deviation on the colour wheel with four colours minus that with two.": "。カラーホイール上のずれの平均値について、4 色のときの値から 2 色のときの値を引いた差です。",
        "This describes this run; a short run does not show a fixed number of memory slots.": "これは今回だけの値です。短い課題の結果から、記憶のスロットの数が決まっているとは言えません。",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with six colours are needed.": "比較には、確定された技術的に有効な回答が、2 色で 16 件以上、6 色で 16 件以上必要です。",
        "For a comparison, at least 16 confirmed, technically valid answers with two colours and 16 with four colours are needed.": "比較には、確定された技術的に有効な回答が、2 色で 16 件以上、4 色で 16 件以上必要です。",
        "Additional deviation with 6 colours": "6 色でのずれの増加分",
        "Additional deviation with 4 colours": "4 色でのずれの増加分",
        // the tile's sub-line (a variable in the SummaryView)
        "task skipped": "課題をスキップしました",
        "fewer than 16 valid answers with 2 or 6 colours": "2 色または 6 色の有効回答が 16 件未満",
        "fewer than 16 valid answers with 2 or 4 colours": "2 色または 4 色の有効回答が 16 件未満",
        "6 minus 2 colours": "6 色 − 2 色",
        "4 minus 2 colours": "4 色 − 2 色",
        "2 colours": "2 色",
        "6 colours": "6 色",
        "4 colours": "4 色",
        "mean deviation; valid": "ずれの平均値 · 有効回答：",
        "of 24": "/ 24",
        "Your answers by the size of the deviation (share of your valid answers)": "ずれの大きさ別に見た自分の回答（有効回答に占める割合）",
        "Deviation": "ずれ",
        "Omissions:": "無回答：",
        "(2 colours),": "（2 色）、",
        "(6 colours); technically invalid:": "（6 色）。技術的な除外：",
        "(4 colours); technically invalid:": "（4 色）。技術的な除外：",
        "(6 colours).": "（6 色）。",
        "(4 colours).": "（4 色）。",
        "Degrees refer to the colour wheel, not to visual angle.": "角度はカラーホイール上の角度で、視角ではありません。"
    })
} satisfies TaskRuntimeCopyEntry
