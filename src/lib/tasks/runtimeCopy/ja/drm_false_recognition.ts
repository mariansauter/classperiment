import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Recognising Words": "単語の再認",
        // the specification's introduction, verbatim (lower-case du)
        "You will study two short word lists. Try to remember the words. Afterwards, decide whether each test word appeared in either list. Judge the exact word, and choose the answer that seems more likely even if you are unsure. Please do not take notes.": "2 つの短い単語リストが表示されます。単語を覚えてください。そのあと、1 語ずつ、どちらかのリストにあったかどうかを判断してください。まったく同じ単語があったかどうかで判断します。わからないときも、より当てはまると思うほうを選んでください。メモはとらないでください。",
        "Answer with the buttons Seen and Not seen or with the keys F and J; which side stands for Seen is shown before the practice.": "「見た」と「見ていない」のボタン、または F キーと J キーで答えてください。左右のどちらが「見た」かは、練習の前に表示されます。",
        "You have up to 6 seconds for each answer.": "回答の制限時間は、1 回につき 6 秒です。",
        "You have up to 10 seconds for each answer.": "回答の制限時間は、1 回につき 10 秒です。",
        "Keep this page in front while the word lists are shown: if the page is hidden or another window comes to the front, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "単語リストの表示中は、このページを前面に表示したままにしてください。ページが隠れたり、別のウィンドウが前面に出たりすると、課題はそこで終了します。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "2 practice words, then 2 lists of 12 words and 28 questions": "練習の単語 2 語、12 語のリスト 2 つ、質問 28 問"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "「見た」は左のボタン、「見ていない」は右のボタンです。",
        "Not seen: left button. Seen: right button.": "「見ていない」は左のボタン、「見た」は右のボタンです。",
        "Seen: left button or F. Not seen: right button or J.": "「見た」は左のボタンまたは F キー、「見ていない」は右のボタンまたは J キーです。",
        "Not seen: left button or F. Seen: right button or J.": "「見ていない」は左のボタンまたは F キー、「見た」は右のボタンまたは J キーです。",
        "First a short practice: two words, then two practice decisions.": "はじめに短い練習があります。単語が 2 つ表示され、そのあと練習問題が 2 問あります。",
        // the specification's buttons
        "Start practice": "練習を始める",
        "Start main task": "本番を始める",
        "Seen": "見た",
        "Not seen": "見ていない",
        // the specification's screens
        "Next list": "次のリスト",
        "Decide now for each word whether it appeared in the two lists.": "それぞれの単語が 2 つのリストにあったかどうかを判断してください。",
        "Question ": "質問 ",
        " of 28": " / 28",
        "No answer recorded": "回答は記録されませんでした",
        "Practice decision ": "練習問題 ",
        " of 2": " / 2",
        // operating feedback after the practice (no correctness feedback)
        "Both practice answers were recorded.": "練習問題の回答は 2 つとも記録されました。",
        "One practice decision was not answered.": "練習問題のうち 1 問は回答がありませんでした。",
        "Neither practice decision was answered.": "練習問題は 2 問とも回答がありませんでした。",
        "Now the two word lists follow. Keep this page in front while they are shown; otherwise the run ends.": "次は 2 つの単語リストです。表示中は、このページを前面に表示したままにしてください。そうしないと、課題はそこで終了します。",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This question is not counted and will not be shown again. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にありました。この質問は結果に含まれず、もう一度表示されることはありません。準備ができたら続けてください。",
        "The practice paused because the page was in the background or another window was in front. The two practice words are shown again. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。練習の 2 つの単語はもう一度表示されます。準備ができたら続けてください。",
        "The practice paused because the page was in the background or another window was in front. This practice decision is shown again. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。この練習問題はもう一度表示されます。準備ができたら続けてください。",
        "The task paused because the page was in the background or another window was in front. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。準備ができたら続けてください。",
        // the specification's neutral continue page
        "Continue": "続ける",
        "Run interrupted": "課題が中断されました",
        "The page was hidden or another window came to the front while the word lists were shown. This run is saved as interrupted and is not part of the class results; the lists are not shown again.": "単語リストの表示中に、ページが隠れたか、別のウィンドウが前面に出ました。今回の回答は中断として保存され、クラスの結果には含まれません。リストがもう一度表示されることはありません。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "DRM: semantic lists and false recognition": "DRM パラダイム：意味的リストと虚再認",
        "Run interrupted: the page was hidden or another window came to the front during the word lists. This run is not evaluated and is not part of the class results.": "課題が中断されました。単語リストの表示中に、ページが隠れたか、別のウィンドウが前面に出ました。今回の回答は分析されず、クラスの結果にも含まれません。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Your difference for the theme words (theme studied minus not studied): ": "テーマ語についての自分の差（学習したテーマ − 学習していないテーマ）： ",
        " points.": " ポイント。",
        "With two theme words on each side, this value moves in steps of 50 points and is very uncertain.": "テーマ語はそれぞれ 2 語だけなので、この値は 50 ポイント刻みで変わり、非常に不確かです。",
        // the specification's sentences, verbatim
        "The comparison of the theme words is incomplete; the answers given are shown individually.": "テーマ語の比較に必要な回答がそろっていません。得られた回答を 1 つずつ示します。",
        "You did not judge either of the two theme words of the studied lists as seen.": "学習したリストの 2 つのテーマ語は、どちらも「見た」とは答えていません。",
        // the specification's result headings and sub-labels
        "Studied words recognised": "学習した単語（「見た」と回答）",
        "New control words judged as seen": "新しい統制語（「見た」と回答）",
        "Never-shown theme words judged as seen": "表示されていないテーマ語（「見た」と回答）",
        "Theme studied before": "テーマを学習した場合",
        "Theme not studied before": "テーマを学習していない場合",
        " of ": " / ",
        "no valid answer": "有効回答なし",
        "No answer in time:": "時間切れ：",
        " of 28": " / 28",
        "Not counted after an interruption:": "中断のため結果に含まれない質問：",
        // the specification's resolution
        "Show the lists and test words": "リストとテストの単語を表示",
        // an interrupted run: the lists and the four theme words, no answers
        "Show the lists and theme words": "リストとテーマ語を表示",
        "The four theme words (marked) were never shown in a list: two belong to the lists above, two to lists you did not study.": "印のついた 4 つのテーマ語は、どのリストにも出ていません。2 つは上のリストのテーマ語、残りの 2 つは学習していないリストのテーマ語です。",
        "List ": "リスト ",
        " · theme word ": " · テーマ語： ",
        "The four theme words (marked) were never shown in a list. Every theme word was tested once: two after their list, two without it.": "印のついた 4 つのテーマ語は、どのリストにも出ていません。どのテーマ語も 1 回ずつテストしました。2 つはそのリストを学習したあと、2 つはリストを学習せずにテストしたものです。",
        "Word": "単語",
        "From": "種類",
        "Your answer": "自分の回答",
        "Theme word, never shown; list studied": "テーマ語、表示なし（リストを学習）",
        "Theme word, never shown; list not studied": "テーマ語、表示なし（リストを学習していない）",
        "New (in neither list)": "新しい単語（どちらのリストにもない）",
        "Seen": "見た",
        "Not seen": "見ていない",
        "No answer in time": "時間切れ",
        "Not counted (interruption)": "結果に含まれない（中断）"
    })
} satisfies TaskRuntimeCopyEntry
