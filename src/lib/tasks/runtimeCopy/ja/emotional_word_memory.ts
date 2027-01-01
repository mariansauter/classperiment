import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        // the neutral title and the specification's instruction, verbatim (lower-case du)
        "Remembering a word list": "単語リストを覚える",
        "You will see single words in a moment. Try to remember them. After a short task in between, type all the words you still remember. The order is up to you.": "これから単語が 1 つずつ表示されます。できるだけ覚えてください。別の短い課題をしたあと、まだ覚えている単語をすべて入力してください。順番は自由です。",
        "Please do not take notes.": "メモは取らないでください。",
        "First you practise with two words and 10 seconds of typing.": "はじめに、2 語で練習します。入力時間は 10 秒です。",
        "Keep this page in front while the words and the digits are shown. In a classroom session, the explanation and results appear after the instructor releases them.": "単語と数字が表示されている間は、このページを前面に表示したままにしてください。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "2 practice words, then 36 words, ten digits and 90 seconds of typing": "練習 2 語、本番 36 語、数字 10 個、入力 90 秒"
    }),
    runner: section({
        // the example on the instructions page
        "Remembered word": "思い出した単語",
        "Add": "追加",
        // the start screen: the specification's sentence before the start (lower-case du)
        "Some words refer to danger or unpleasant feelings. You can skip this task or end it at any time.": "危険や不快な感情に関する単語が含まれています。この課題はスキップすることも、途中でいつでもやめることもできます。",
        "First a short practice: two words, then 10 seconds to type them.": "はじめに短い練習をします。2 つの単語が表示されたあと、10 秒で入力してください。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the digits
        "Even or odd?": "偶数か、奇数か？",
        "even": "偶数",
        "odd": "奇数",
        // the recall: the specification's hint, verbatim (lower-case du), and the panel's lines
        "Time left: ": "残り時間： ",
        "Enter one word at a time and confirm it with Enter or “Add”. You can remove or correct entries until the time is up.": "単語を 1 つずつ入力し、Enter キーか「追加」で確定してください。時間が来るまでは、入力した単語を取り消したり直したりできます。",
        "Remove": "取り消す",
        "Your entries": "入力した単語",
        "Your entries have been recorded.": "入力した内容は記録されました。",
        "Added: ": "追加しました： ",
        "Please enter one word per entry.": "単語は 1 つずつ入力してください。",
        "At most 40 characters per entry.": "1 回に入力できるのは 40 文字までです。",
        "This word is already in your list.": "この単語はすでに入力されています。",
        "Input limit reached: 40 entries.": "入力できる上限（40 件）に達しました。",
        "Finish recall": "入力を終了",
        "Finish the recall now? You cannot enter more words afterwards.": "単語の入力を終了しますか？　終了すると、もう単語を追加できません。",
        "Keep typing": "入力を続ける",
        "Finish": "終了",
        "Your recall took": "入力にかかった時間：",
        " seconds": " 秒",
        " second": " 秒",
        "Time is up.": "時間切れです。",
        // the screens between
        "The practice was paused. The two practice words are shown again. Continue when you are ready.": "練習を一時停止しました。練習の 2 語をもう一度表示します。準備ができたら続けてください。",
        "Continue": "続ける",
        "The practice is over. The word list follows now.": "練習が終わりました。次は単語リストです。",
        "Then ten digits appear, 3 seconds each. Decide for each digit whether it is even or odd. Then you have 90 seconds to type the words.": "そのあと、数字が 10 個、3 秒ずつ表示されます。それぞれ偶数か奇数かを答えてください。最後に、覚えている単語を 90 秒で入力してください。",
        "Even: left button or F. Odd: right button or J.": "偶数：左のボタンまたは F キー。奇数：右のボタンまたは J キー。",
        "Even: left button. Odd: right button.": "偶数：左のボタン。奇数：右のボタン。",
        "Keep this page in front while the words and the digits are shown.": "単語と数字が表示されている間は、このページを前面に表示したままにしてください。",
        "Start the word list": "単語リストを始める",
        // the specification's sentence for a missing study phase, verbatim; the digits drafted alike
        "The word list was interrupted; this recall is not part of the class comparison.": "単語リストが中断されたため、今回の回答はクラスの比較に含まれません。",
        "The digit task was interrupted; this recall is not part of the class comparison.": "数字の課題が中断されたため、今回の回答はクラスの比較に含まれません。",
        "The list is not shown again. The digits and the recall follow; you will see your own result.": "単語リストは再表示されません。このあと数字の課題と単語の入力があり、最後に自分の結果が表示されます。",
        "The remaining digits and the recall follow; you will see your own result.": "このあと残りの数字と単語の入力があり、最後に自分の結果が表示されます。",
        "The recall follows; you will see your own result.": "このあと単語の入力があり、最後に自分の結果が表示されます。",
        // "End task" (the platform's EndTaskControl)
        "End task": "課題を終了",
        "End the task now? Your answers so far are then not evaluated.": "課題を終了しますか？　終了すると、これまでの回答は分析されません。",
        "Continue the task": "課題を続ける",
        "End the task": "課題を終了",
        "The task ends after the current word or digit.": "いまの単語または数字のあとで、課題が終わります。"
    }),
    summary: section({
        // the specification's group headings (held until the resolution)
        "Negative / threat": "ネガティブ / 脅威",
        "Neutral / tools": "中性 / 道具",
        "Neutral / mixed": "中性 / 混合",
        "(recalled)": "（思い出した単語）",
        "Emotional word memory and semantic relatedness": "情動語の記憶と意味的関連性",
        "You skipped the task.": "課題をスキップしました。",
        "You ended the task early. No result was computed.": "課題は途中で終了しました。結果は計算されていません。",
        "The word list was interrupted; this recall is not part of the class comparison.": "単語リストが中断されたため、今回の回答はクラスの比較に含まれません。",
        "The digit task was interrupted; this recall is not part of the class comparison.": "数字の課題が中断されたため、今回の回答はクラスの比較に含まれません。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Your difference, negative minus tool words: ": "自分の差（ネガティブな単語 − 道具の単語）： ",
        " points.": " ポイント。",
        "Descriptive comparisons: negative minus mixed words": "そのほかの比較（参考）：ネガティブな単語 − 混合の単語：",
        " points, tool minus mixed words": " ポイント、道具の単語 − 混合の単語：",
        "With twelve words per group, each value moves in steps of about 8 points.": "単語は種類ごとに 12 語なので、値は約 8 ポイント刻みで変わります。",
        " of 12": " / 12",
        "Your recall took": "入力にかかった時間：",
        " seconds": " 秒",
        " second": " 秒",
        " (finished early)": " （途中で終了）",
        "Other entries (counted, not kept):": "リストになかった入力（数だけを記録し、内容は保存しません）：",
        "; repeated entries of a word:": "、同じ単語の重複入力：",
        "You did not enter any words. Your recall counts as 0 %.": "単語は 1 つも入力されませんでした。思い出した単語の割合は 0% として扱われます。",
        "The three word groups": "3 種類の単語",
        // the specification's resolution, verbatim
        "A difference can be linked to emotional content, relatedness, familiarity or properties of individual words. The tool group offers a thematically related neutral comparison. The words of this teaching version have not yet been normed for this.": "差が見られた場合、その原因は、感情的な内容のほか、単語どうしの関連性、なじみの深さ、個々の単語の性質にあるかもしれません。道具の単語は、意味のうえで互いに関連した中性の単語として比較に使います。この授業用バージョンの単語については、比較に必要な基準値（ノルム）がまだ調べられていません。",
        "Ticked and bold: the words you recalled.": "チェック印と太字：思い出した単語",
        "This task is a short version of its own with immediate recall. Long-term memory, emotional consolidation and individual psychological traits cannot be judged from it.": "この課題は、覚えた直後に思い出す独自の短縮版です。長期記憶、情動による記憶の固定化、個人の心理的な特性について、この結果から判断することはできません。",
        // the projector's panel (rendered with this section)
        "German word list": "ドイツ語の単語リスト",
        "English word list": "英語の単語リスト"
    })
} satisfies TaskRuntimeCopyEntry
