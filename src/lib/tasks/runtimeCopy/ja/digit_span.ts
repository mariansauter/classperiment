import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Digit Memory Span": "数字スパン課題",
        // two sequences per length (2.0)
        "You will see short digit sequences, one digit at a time. Remember the digits and their order.": "短い数字の列が、1 桁ずつ表示されます。数字とその順番を覚えてください。",
        "When the response field appears, enter the entire sequence using the on-screen buttons. Tap Delete last digit to correct a mistake. Tap Submit when you are ready.": "回答欄が表示されたら、画面のボタンで数字の列をすべて入力してください。間違えたときは「最後の数字を削除」をタップしてください。入力が終わったら「確定」をタップしてください。",
        "When the response field appears, enter the entire sequence using your keyboard or the on-screen buttons. Use Delete last digit or Backspace to correct a mistake. Press Submit or Enter when you are ready.": "回答欄が表示されたら、キーボードか画面のボタンで数字の列をすべて入力してください。間違えたときは「最後の数字を削除」か Backspace キーを使ってください。入力が終わったら「確定」か Enter キーを押してください。",
        "When time runs out, the sequence entered so far will be scored automatically. Please do not take notes. You will receive two different sequences at each length.": "時間切れになると、それまでに入力した数字が自動的に回答として扱われます。メモは取らないでください。どの桁数でも、異なる数字の列が 2 つずつ出されます。",
        "In one direction you enter the digits in the same order, in the other in reverse order. Each direction starts with a short practice sequence.": "数字を同じ順番で入力する部分と、逆の順番で入力する部分があります。どちらも、はじめに短い練習があります。",
        "You enter the digits in the same order. A short practice sequence comes first.": "数字を同じ順番で入力してください。はじめに短い練習があります。",
        "You enter the digits in reverse order. A short practice sequence comes first.": "数字を逆の順番で入力してください。はじめに短い練習があります。",
        // one sequence per length (1.0), as before v0.13.1
        "You will see short digit sequences one digit at a time.": "短い数字の列が、1 桁ずつ表示されます。",
        "Some trials ask you to repeat them ": "答える順番は試行によって違います： ",
        "forward": "同じ順番",
        "; others ask you to repeat them ": "、または ",
        "backward": "逆の順番",
        "After each sequence, enter the digits using the on-screen keypad or your number keys, then tap ": "数字の列が終わるたびに、画面の数字ボタンか数字キーで数字を入力してください。入力が終わったら、次のどちらかを押してください： ",
        "After each sequence, enter the digits by tapping the on-screen keypad, then tap ": "数字の列が終わるたびに、画面の数字ボタンをタップして数字を入力してください。入力が終わったら、次のボタンをタップしてください： ",
        " or press ": " または ",
        "Enter": "Enter",
        // matches the runner's Submit button label so the instructions
        // name the button the student will actually see
        "Submit": "確定"
    }, {
        "Total sequences: up to ": "数字の列の総数：最大 "
    }),
    runner: section({
        "Enter the digits in the same order. Example: 4–1–8 becomes 4–1–8.": "数字を同じ順番で入力してください。例：4–1–8 は 4–1–8 と入力します。",
        "Enter the digits in reverse order. Example: 6–2 becomes 2–6.": "数字を逆の順番で入力してください。例：6–2 は 2–6 と入力します。",
        "First a practice sequence. It is not scored.": "はじめに練習があります。練習は結果に含まれません。",
        "Start practice": "練習を始める",
        "Practice complete.": "練習が終わりました",
        "Start this direction": "この順番で本番を始める",
        "Recall forward": "同じ順番で答えてください",
        "Recall backward": "逆の順番で答えてください",
        "Same order as shown.": "表示されたのと同じ順番です。",
        "Reverse order: the last digit first.": "逆の順番です。最後の数字から入力してください。",
        "Enter the entire sequence": "数字の列をすべて入力してください",
        "Delete last digit": "最後の数字を削除",
        "I do not remember": "思い出せない",
        "Enter a sequence or choose I do not remember.": "数字の列を入力するか、「思い出せない」を選んでください。",
        "Sequence complete – submit now or correct it.": "すべての桁を入力しました。「確定」を押すか、修正してください。",
        "Time is up; response recorded.": "時間切れです。入力した内容は記録されました。",
        "Paused.": "一時停止中です。",
        "The sequence was interrupted. A new sequence of the same length follows.": "数字の列が中断されました。同じ桁数の新しい数字の列が続きます。",
        "The sequence was interrupted again. This direction ends here.": "数字の列がもう一度中断されました。この順番の課題はここで終わります。"
    }),
    summary: section({
        "Correct Sequences": "正解した系列数",
        "Timeouts and Replacements": "時間切れと差し替え",
        "Correct by Length": "桁数別の正解数",
        "no sequence correct": "正解した系列なし",
        "longest length mastered": "最大の桁数まで達成",
        "not administered": "実施なし",
        "incomplete: provisional": "途中まで：暫定値",
        "below ": "< ",
        "at least ": "≥ ",
        "Forward: ": "順唱： ",
        "Backward: ": "逆唱： ",
        "Time ran out: ": "時間切れ： ",
        "Replaced sequences: ": "差し替えた系列： "
    }, {
        " of ": " / "
    })
} satisfies TaskRuntimeCopyEntry
