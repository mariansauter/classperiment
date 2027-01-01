import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form; the words,
// categories, stems and practice words are stimuli and never keys here,
// and the task has no substring entry (tests/retrievalInducedForgetting.test.ts
// checks both pools against every section).
export default {
    instructions: section({
        // the neutral title and the specification's intro, verbatim (lower-case du)
        "Categories and examples": "カテゴリーと例",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "「WEATHER – Hail」（天気 – ひょう）のような、カテゴリーと例のペアが表示されます。ペアをよく覚えてください。そのあと、いくつかの例について質問があります。カテゴリーと単語の最初の部分が表示されるので、単語全体を入力してください。数字を使った短い課題のあと、ペアについての質問がもう一度あります。メモは取らず、このページを前面に表示したままにしてください。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。"
    }),
    runner: section({
        // the example on the instructions page and the field's button
        "Next": "次へ",
        // the start screen: the title, the intro and the specification's buttons
        "Categories and examples": "カテゴリーと例",
        "You will see pairs of a category and an example, such as WEATHER – Hail. Remember the pairs well. Afterwards you will be asked for some of the examples: you see the category and the beginning of the word and type the whole word. After a short task with digits, there are more questions about the pairs. Please do not take notes and keep this page in front.": "「WEATHER – Hail」（天気 – ひょう）のような、カテゴリーと例のペアが表示されます。ペアをよく覚えてください。そのあと、いくつかの例について質問があります。カテゴリーと単語の最初の部分が表示されるので、単語全体を入力してください。数字を使った短い課題のあと、ペアについての質問がもう一度あります。メモは取らず、このページを前面に表示したままにしてください。",
        "Try the procedure": "手順を試す",
        "Skip task": "課題をスキップ",
        // the screens between the phases: the specification's sentences, verbatim
        "The practice was paused. Continue when you are ready.": "練習を一時停止しました。準備ができたら続けてください。",
        "Continue": "続ける",
        "Now two sample questions. Type the whole word and press Enter or “Next”.": "次は練習の質問が 2 つあります。単語全体を入力して、Enter キーか「次へ」を押してください。",
        "Start the sample questions": "練習の質問を始める",
        "You will now see 24 pairs of a category and an example, each for 3 seconds. Remember as many pairs as you can. Please do not take notes.": "これから、カテゴリーと例のペアが 24 組、3 秒ずつ表示されます。できるだけ多くのペアを覚えてください。メモは取らないでください。",
        "Start the pairs": "ペアの表示を始める",
        "The page was in the background, so the pairs were interrupted. This run does not count for the class comparison; you can still finish the task.": "ページが表示されていなかったため、ペアの表示が中断されました。今回の回答はクラスの比較に含まれませんが、課題は最後まで続けられます。",
        "Now some questions about the pairs. You see the category and the first two letters of a word from the pairs. Type the whole word and press Enter or “Next”. If nothing comes to mind, just press “Next”. You have up to 7 seconds each.": "次は、ペアについての質問です。カテゴリーと、ペアにあった単語の最初の 2 文字が表示されます。単語全体を入力して、Enter キーか「次へ」を押してください。思い出せないときは、そのまま「次へ」を押してください。制限時間は 1 問 7 秒です。",
        "Start the questions": "質問を始める",
        "The page was in the background, so the questions were interrupted. This run does not count for the class comparison; you can still finish the task.": "ページが表示されていなかったため、質問が中断されました。今回の回答はクラスの比較に含まれませんが、課題は最後まで続けられます。",
        "A short task with digits: decide for each digit whether it is even or odd. Key F or “even”, key J or “odd”. Each digit stays for 3 seconds.": "数字を使った短い課題です。数字が偶数か奇数かを答えてください。偶数のときは F キーか「偶数」、奇数のときは J キーか「奇数」を押してください。数字は 3 秒ずつ表示されます。",
        "Start the digits": "数字の課題を始める",
        "Finally: you see a category and the first letter of a word from the pairs. Type the whole word. There is no feedback. You have up to 8 seconds each.": "最後の質問です。カテゴリーと、ペアにあった単語の最初の 1 文字が表示されます。単語全体を入力してください。正解か不正解かは表示されません。制限時間は 1 問 8 秒です。",
        "Start the final questions": "最後の質問を始める",
        "The page was in the background. This question does not count. The next question follows.": "ページが表示されていませんでした。この質問は結果に含まれません。次の質問に進みます。",
        "Done. Your answers are saved.": "これで終わりです。回答は保存されました。",
        // the progress lines: exact entries only (no key of this task occurs in a stimulus)
        "Practice · Pair ": "練習 · ペア ",
        " of 2": " / 2",
        "Pair ": "ペア ",
        " of 24": " / 24",
        "Practice · Question ": "練習 · 質問 ",
        "Question ": "質問 ",
        " of 18": " / 18",
        "Digit ": "数字 ",
        " of 10": " / 10",
        // the sample questions' feedback, the field's name and status lines, the practice hint
        "Correct.": "正解です。",
        "The word was: ": "正解の単語： ",
        "word begins with": "単語の最初の文字：",
        "Please type one word only.": "単語は 1 つだけ入力してください。",
        "At most 40 characters.": "入力できるのは 40 文字までです。",
        "Nothing comes to mind? Just press “Next”.": "思い出せないときは、そのまま「次へ」を押してください。",
        // the digits
        "Even or odd?": "偶数か、奇数か？",
        "even": "偶数",
        "odd": "奇数",
        // "End task" (the platform's EndTaskControl): the specification's wording
        "End task": "課題を終了",
        "End the task now? Your answers so far will then not be analysed.": "課題を終了しますか？　終了すると、これまでの回答は分析されません。",
        "Continue task": "課題を続ける",
        "The task stops after the current pair, question or digit.": "いまのペア、質問、または数字のあとで、課題が止まります。"
    }),
    summary: section({
        "You skipped the task.": "課題をスキップしました。",
        "You ended the task early. No result was computed.": "課題は途中で終了しました。結果は計算されていません。",
        // the specification's four tiles and two sentences
        "Practised words (Rp+)": "練習した単語（Rp+）",
        "Comparison words for Rp+ (Nrp+)": "Rp+ の比較用の単語（Nrp+）",
        "Unpractised words from practised categories (Rp−)": "練習したカテゴリーの練習しなかった単語（Rp−）",
        "Comparison words for Rp− (Nrp−)": "Rp− の比較用の単語（Nrp−）",
        " of ": " / ",
        "Your difference Nrp− minus Rp−: ": "自分の差（Nrp− から Rp− を引いた値）： ",
        "Your practice benefit Rp+ minus Nrp+: ": "練習による伸び（Rp+ から Nrp+ を引いた値）： ",
        "cannot be determined": "計算できません",
        " points": " ポイント",
        "In the first questions you practised words from: ": "1 回目の質問で練習したカテゴリー： ",
        "With six words each, a single word shifts your value by about 17 points. Your own value is therefore very uncertain; only the class mean says something.": "単語は条件ごとに 6 語なので、1 語違うだけで値が約 17 ポイント変わります。そのため、自分 1 人の値はとても不確かです。意味があるのは、クラスの平均値だけです。",
        // why the run is not in the comparison (the specification's example for the study)
        "Your run is not in the class comparison because it repeats an earlier start on this device.": "この端末では、この課題をすでに一度始めているため、今回の回答はクラスの比較に含まれません。",
        "Your run is not in the class comparison because the first questions were interrupted.": "1 回目の質問が中断されたため、今回の回答はクラスの比較に含まれません。",
        "Your run is not in the class comparison because the pairs were interrupted.": "ペアの表示が中断されたため、今回の回答はクラスの比較に含まれません。",
        "Your run is not in the class comparison because the first questions have no answer.": "1 回目の質問への回答がないため、今回の回答はクラスの比較に含まれません。",
        "Your run is not in the class comparison because the final questions have no answer.": "最後の質問への回答がないため、今回の回答はクラスの比較に含まれません。",
        "Your run is not in the class comparison because too few questions were valid.": "分析に使える質問が足りないため、今回の回答はクラスの比較に含まれません。",
        "Your run is not in the class comparison because it used an earlier word list.": "以前の単語リストを使ったため、今回の回答はクラスの比較に含まれません。",
        // the specification's debriefing: in a session, and on /try
        "Which categories you practised was assigned at random. The server handed out four versions in turn, so across the class every category and every word was practised about equally often. The question was how practising some words affects the other words of the same category.": "どのカテゴリーを練習するかは、無作為に割り当てられました。サーバーが 4 つのバージョンを順番に割り当てたので、クラス全体では、どのカテゴリーもどの単語も、ほぼ同じ回数だけ練習されています。調べたのは、一部の単語を練習すると、同じカテゴリーのほかの単語にどのような影響があるかです。",
        "Which categories you practised was assigned at random. Across many people, every category and every word is practised equally often. The question was how practising some words affects the other words of the same category.": "どのカテゴリーを練習するかは、無作為に割り当てられました。参加者が多ければ、どのカテゴリーもどの単語も、同じ回数だけ練習されます。調べたのは、一部の単語を練習すると、同じカテゴリーのほかの単語にどのような影響があるかです。",
        // the projector's panel (rendered with this section)
        "German word material": "ドイツ語の単語教材",
        "English word material": "英語の単語教材",
        "Half": "カテゴリーの組",
        "Category": "カテゴリー",
        "Set 1": "セット 1",
        "Set 2": "セット 2",
        "The server assigned per person which half and which set were practised (versions A1, A2, B1, B2).": "どちらのカテゴリーの組の、どちらのセットを練習するかは、サーバーが参加者ごとに割り当てました（バージョン A1、A2、B1、B2）。"
    })
} satisfies TaskRuntimeCopyEntry
