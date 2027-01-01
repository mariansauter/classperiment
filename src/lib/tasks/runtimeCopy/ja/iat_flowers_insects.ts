import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word or a category label of the material
// (iatMaterials.ts): they render through these tables too
// (tests/iat.test.ts). The German sentences are the specification's, in
// its du-form.
export default {
    instructions: section({
        "Sorting words": "単語の仕分け",
        "Sort words using the two response sides. The category labels at the top tell you which side to use. Respond as quickly and accurately as possible. If a cross appears, correct your response to continue. Check the instructions when categories change. There are seven sections. In a classroom session, the explanation and results appear after the instructor releases them.": "単語を左右のどちらかに仕分けてください。どのカテゴリーが左でどのカテゴリーが右かは、画面の上部に表示されます。できるだけ速く正確に答えてください。× が表示されたら、正しい側を選び直すと次へ進みます。カテゴリーが変わるときは、説明をよく読んでください。セクションは 7 つあります。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        // shown on English pages only (the German introduction names the keys)
        "Use F for the left side and J for the right side, or the two side buttons on a touch screen.": "左は F キー、右は J キーを押してください。タッチ画面では、左右の回答ボタンを使ってください。",
        "Total trials: 190 in 7 sections": "総試行数：190（7 セクション）"
    }),
    runner: section({
        "For this task, every word belongs to exactly one of these categories. Always sort the words according to this assignment.": "この課題では、どの単語も、次のカテゴリーのうち 1 つだけに属します。単語はいつもこの分類のとおりに仕分けてください。",
        "Start the first section": "最初のセクションを始める",
        "Back to the section": "セクションに戻る",
        "End run": "課題を終了",
        "End the run now? Your answers so far are saved, but without all seven sections there is no D score.": "課題を終了しますか？　これまでの回答は保存されますが、7 つのセクションをすべて終えないと D 得点は計算されません。",
        "Continue the task": "課題を続ける",
        "Yes, end the run": "はい、課題を終了",
        "The sides for Blumen and Insekten are now swapped. Angenehm and Unangenehm keep their sides.": "「Blumen」と「Insekten」の左右が入れ替わりました。「Angenehm」と「Unangenehm」の左右は変わりません。",
        "The sides for 花 and 昆虫 are now swapped. 快い and 不快な keep their sides.": "「花」と「昆虫」の左右が入れ替わりました。「快い」と「不快な」の左右は変わりません。",
        "When you are ready, start section 1 of 7.": "準備ができたら、セクション 1（全 7 セクション）を始めてください。",
        "When you are ready, start section 2 of 7.": "準備ができたら、セクション 2（全 7 セクション）を始めてください。",
        "When you are ready, start section 3 of 7.": "準備ができたら、セクション 3（全 7 セクション）を始めてください。",
        "When you are ready, start section 4 of 7.": "準備ができたら、セクション 4（全 7 セクション）を始めてください。",
        "When you are ready, start section 5 of 7.": "準備ができたら、セクション 5（全 7 セクション）を始めてください。",
        "When you are ready, start section 6 of 7.": "準備ができたら、セクション 6（全 7 セクション）を始めてください。",
        "When you are ready, start section 7 of 7.": "準備ができたら、セクション 7（全 7 セクション）を始めてください。",
        "Start section 1": "セクション 1 を始める",
        "Start section 2": "セクション 2 を始める",
        "Start section 3": "セクション 3 を始める",
        "Start section 4": "セクション 4 を始める",
        "Start section 5": "セクション 5 を始める",
        "Start section 6": "セクション 6 を始める",
        "Start section 7": "セクション 7 を始める",
        "Show the category overview": "カテゴリーの一覧を表示",
        "Section ": "セクション ",
        " of 7": " / 7",
        " of ": " / ",
        "Please sort the word to one of the two sides.": "単語を左右のどちらかに仕分けてください。",
        "Wrong side": "左右が逆です",
        // a phone turned upright mid-run (the rotate overlay covered the task)
        "The task paused because the phone was turned upright. This word is not counted. Continue when you are ready.": "スマートフォンが縦向きになったため、課題を一時停止しました。この単語は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the phone was turned upright. Continue when you are ready.": "スマートフォンが縦向きになったため、課題を一時停止しました。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus. This word is not counted. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。この単語は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。準備ができたら続けてください。",
        "Continue": "続ける",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "IAT: flowers and insects": "IAT：花と虫",
        "Your observed D score is ": "今回の D 得点： ",
        ". In this task, positive values mean faster answers for flowers + pleasant; negative values mean faster answers for insects + pleasant. The result can vary between runs.": "。この課題では、値が正のときは「花 + 快い」の組み合わせで、負のときは「昆虫 + 快い」の組み合わせで、回答が速かったことを示します。結果は実施のたびに変わることがあります。",
        "No D score could be computed for your run:": "今回は D 得点を計算できませんでした：",
        "The run was ended early.": "課題は途中で終了しました。",
        "Too few usable answers after an interruption.": "中断のあと、分析に使える回答が少なすぎました。",
        "Too few usable answers because some answers took longer than 10 seconds.": "10 秒を超えた回答があったため、分析に使える回答が少なすぎました。",
        "Too many answers were faster than 300 ms.": "300 ms より速い回答が多すぎました。",
        "Too few usable answers in at least one combined section.": "カテゴリーを組み合わせたセクションの少なくとも 1 つで、分析に使える回答が少なすぎました。",
        "The answer times showed no measurable spread.": "反応時間に、測定できるばらつきがありませんでした。",
        "Your participation is counted.": "参加者数には含まれます。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "D score": "D 得点",
        "positive: faster for flowers + pleasant": "正の値：「花 + 快い」のほうが速い",
        "Time A: flowers + pleasant": "時間 A：花 + 快い",
        "Time B: insects + pleasant": "時間 B：昆虫 + 快い",
        "mean, incl. error correction": "平均値（誤答の修正を含む）",
        "First answer wrong, A": "最初の回答の誤答率（A）",
        "First answer wrong, B": "最初の回答の誤答率（B）",
        "of the valid trials": "有効な試行に占める割合",
        "Usable answers": "有効回答数",
        "of 120 in sections 3, 4, 6 and 7": "120 試行中（セクション 3、4、6、7）",
        "Your start: insects + pleasant together in sections 3 and 4.": "今回の順序：セクション 3 と 4 が、「昆虫 + 快い」の組み合わせでした。",
        "Your start: flowers + pleasant together in sections 3 and 4.": "今回の順序：セクション 3 と 4 が、「花 + 快い」の組み合わせでした。",
        "Times run from the appearance of a word to the correct answer, including the correction after a cross. Answers over 10 s and technically invalid trials are not used.": "時間は、単語が現れてから正しく答えるまでの長さです。× が表示されたあとの修正も含みます。10 秒を超えた回答と、技術的な理由で除外された試行は使っていません。"
    })
} satisfies TaskRuntimeCopyEntry
