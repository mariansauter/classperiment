import { section, type TaskRuntimeCopyEntry } from "../types"

// valence_contingency (v0.18.4): the specification's German sentences
// (the title, the introduction, the answer areas "Angenehm" /
// "Unangenehm", the feedback "Falsche Kategorie" / "Keine Antwort", the
// buttons "12 Übungsdurchgänge starten", "Hauptaufgabe starten",
// "Weiter", "Fortsetzen", "Aufgabe überspringen", "k von 12 richtig und
// rechtzeitig", the question with "angenehm" / "unangenehm" / "weiß ich
// nicht", the main value's wording, the empty text and "Fehlende oder
// falsche Antworten belegen keine Unbewusstheit."), lower-case du; the
// other screen texts are drafted for review. The letter strings and the
// words are material: no entry ever names them.
export default {
    instructions: section({
        "Assigning words quickly": "単語をすばやく分類する",
        // the specification's introduction, verbatim
        "Decide as quickly and accurately as possible whether the lower word names something pleasant or unpleasant. Before it, a meaningless string of letters appears each time. Respond to the lower word. The keys for this are shown at the bottom of the screen.": "下に表示される単語が、快いものを表すか、不快なものを表すかを、できるだけ速く正確に答えてください。単語が出る前に、毎回、意味のない文字列が表示されます。下の単語について答えてください。使うキーは画面の下に示されます。",
        "You can also tap the two areas at the bottom. Keep this page in front while the words are shown. You can skip the task at any time.": "画面の下にある 2 つのボタンをタップして答えることもできます。単語が表示されている間は、このページを前面に表示したままにしてください。課題はいつでもスキップできます。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "12 practice trials, then 3 blocks of 48 trials and 4 short questions": "練習 12 試行、続いて 48 試行のブロックを 3 つと短い質問を 4 つ"
    }),
    runner: section({
        // the answer areas, the word table and the example
        "Pleasant": "快",
        "Unpleasant": "不快",
        "pleasant": "快",
        "unpleasant": "不快",
        "left": "左",
        "right": "右",
        "F or the left area: pleasant. J or the right area: unpleasant.": "F キーまたは左のボタン：快。J キーまたは右のボタン：不快。",
        "F or the left area: unpleasant. J or the right area: pleasant.": "F キーまたは左のボタン：不快。J キーまたは右のボタン：快。",
        "Left area: pleasant. Right area: unpleasant.": "左のボタン：快。右のボタン：不快。",
        "Left area: unpleasant. Right area: pleasant.": "左のボタン：不快。右のボタン：快。",
        // the start screen
        "These six words appear. Sort each one into its category:": "使われるのは次の 6 つの単語です。それぞれを、次のカテゴリーに分類してください：",
        "First 12 practice trials with the sign XXXX, then 3 blocks of 48 trials and 4 short questions.": "はじめに XXXX という記号を使った練習が 12 試行あり、続いて 48 試行のブロックが 3 つと短い質問が 4 つあります。",
        "Start 12 practice trials": "練習を始める（12 試行）",
        // the progress line ("Block 2 von 3 · Durchgang 17 von 48")
        "Practice": "練習",
        "Trial ": "試行 ",
        " of 12": " / 12",
        "Block ": "ブロック ",
        " of 3": " / 3",
        " of 48": " / 48",
        // the specification's feedback
        "Wrong category": "カテゴリーが違います",
        "No answer": "無回答",
        // the practice screen ("k von 12 richtig und rechtzeitig")
        "The practice is over.": "練習が終わりました。",
        " of 12 correct and in time": " / 12 試行で、時間内に正しく答えました",
        "For these words the answer did not fit or came too late:": "次の単語では、回答が違っていたか、遅すぎました：",
        "Some answers came in under 200 ms, too fast to count. Answer once you have read the lower word.": "200 ms より速い回答がありました。速すぎるため、数に入りません。下の単語を読んでから答えてください。",
        "Some trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing); they do not count here.": "一部の試行で、技術的な問題がありました（ページが表示されていなかった、別のウィンドウが前面にあった、ウィンドウが変わった、または表示時間が不規則だった）。これらの試行は、ここでは数えていません。",
        "If the words or the task are difficult for you, you can skip the task with “Skip task”. That is fine.": "単語や課題が負担に感じられるときは、「課題をスキップ」で課題をやめてもかまいません。",
        "The words and their categories:": "単語とそのカテゴリー：",
        "In the main part a letter string appears above instead of XXXX. Keep responding to the lower word. 3 blocks of 48 trials with a pause between the blocks.": "本番では、XXXX の代わりに文字列が上に表示されます。これまでと同じように、下の単語について答えてください。48 試行のブロックが 3 つあり、ブロックの間に休憩があります。",
        "Start main task": "本番を始める",
        // the pause between blocks
        "Pause. When you are ready, continue with “Continue”.": "休憩です。準備ができたら「続ける」を押してください。",
        "Next: block ": "次はブロック ",
        " of 3.": " / 3 です。",
        "Continue": "続ける",
        // the four questions
        "Finally, four short questions about the letter strings follow, each for at most 6 seconds.": "最後に、文字列についての短い質問が 4 つあります。回答時間はそれぞれ最長 6 秒です。",
        "Question ": "質問 ",
        " of 4": " / 4",
        "Which kind of word followed more often?": "この文字列のあとに多く表示されたのは、どちらの種類の単語ですか？",
        "don't know": "わからない",
        "Keys 1 to 3, or the arrow keys and Enter.": "数字キー 1〜3、または矢印キーと Enter キーで選べます。",
        // the pause after a disturbance
        "The task paused: the page was in the background, another window was in front, or the window size or zoom changed during a trial. This trial is not counted. With “Resume”, the next trial follows.": "課題は一時停止中です。試行の途中で、ページが表示されなくなったか、別のウィンドウが前面に出たか、ウィンドウの大きさまたはズームが変わりました。この試行は結果に含まれません。「再開」を押すと、次の試行に進みます。",
        "The task paused because the page was in the background or another window was in front. Your last answer was saved. With “Resume”, the next trial follows.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。直前の回答は保存されています。「再開」を押すと、次の試行に進みます。",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next trial follows.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。「再開」を押すと、次の試行に進みます。",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the next question follows.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。「再開」を押すと、次の質問に進みます。",
        "The task paused because the page was in the background or another window was in front. With “Resume”, the question is shown again.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。「再開」を押すと、同じ質問がもう一度表示されます。",
        "Resume": "再開",
        "Done. Thank you.": "これで終わりです。ありがとうございました。",
        // "Skip task" and its question
        "Skip task": "課題をスキップ",
        "Skip the task? Your run is then not part of the class results.": "課題をスキップしますか？　スキップすると、今回の回答はクラスの結果に含まれません。",
        "Back to the task": "課題に戻る",
        "The question follows after this trial.": "スキップの確認は、この試行のあとに表示されます。",
        "You can confirm skipping after this question.": "スキップの確認は、この質問のあとに表示されます。"
    }),
    summary: section({
        "Valence contingency learning: predictable word categories": "感情価の随伴性学習：予測できる単語カテゴリー",
        "You skipped the task. This run gives no values and is not part of the class results.": "課題をスキップしました。今回の値はなく、クラスの結果には含まれません。",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "More than 7 trials were technically disturbed (page in the background, another window in front, a changed window or irregular display timing). This run is therefore not part of the class comparison.": "技術的な問題のあった試行が 7 試行を超えました（ページが表示されていなかった、別のウィンドウが前面にあった、ウィンドウが変わった、または表示時間が不規則だった）。そのため、今回の結果はクラスの比較に含まれません。",
        // the specification's main value
        "Additional time for rare combinations: ": "まれな組み合わせで余分にかかった時間： ",
        "Per letter string, the median of your correct answers in rare combinations minus that in frequent combinations (blocks 2 and 3), then the mean of the four differences. A minus sign means faster in rare combinations.": "文字列ごとに、正しく答えた試行の反応時間の中央値を求め、まれな組み合わせの値から頻繁な組み合わせの値を引きます（ブロック 2 と 3）。この値は、4 つの差の平均値です。マイナスのときは、まれな組み合わせのほうが速かったことを示します。",
        // the specification's empty text
        "For a complete RT comparison, there are not enough correct answers for all four letter strings.": "4 つの文字列すべてについて反応時間を比べるには、正しい回答の数が足りません。",
        "Frequent combination": "頻繁な組み合わせ",
        "Rare combination": "まれな組み合わせ",
        "mean of four medians": "4 つの中央値の平均値",
        "Errors, frequent": "誤答率（頻繁）",
        "Errors, rare": "誤答率（まれ）",
        "blocks 2 and 3": "ブロック 2 と 3",
        "No answer in time": "時間切れ",
        "blocks 2 and 3, of 96": "ブロック 2 と 3、96 試行中",
        "Under 200 ms": "200 ms 未満",
        "logged, not scored": "記録のみ、結果に含まれない",
        "Rare − frequent, category named": "まれ − 頻繁（カテゴリーを正しく答えた文字列）",
        "Rare − frequent, category not named": "まれ − 頻繁（カテゴリーを正しく答えなかった文字列）",
        " of 4 letter strings": " / 4 つの文字列",
        "Block 1 (lead-in, not in the main value): ": "ブロック 1（学習の始まり、主な指標に含まれない）： ",
        "Block 2: ": "ブロック 2： ",
        "Block 3: ": "ブロック 3： ",
        "frequent ": "頻繁 ",
        " · rare ": " · まれ ",
        "Your four letter strings": "表示された 4 つの文字列",
        "Letter string": "文字列",
        "Mostly followed by": "あとに多く出た単語",
        "Your answer": "自分の回答",
        "Fits?": "合っているか",
        "pleasant words": "快い単語",
        "unpleasant words": "不快な単語",
        "pleasant": "快",
        "unpleasant": "不快",
        "don't know": "わからない",
        "no answer": "無回答",
        "fits": "合っている",
        "does not fit": "合っていない",
        // the specification's sentence
        "Missing or wrong answers do not show that you learned without awareness.": "回答がないことや誤答は、無自覚に学習したことの証拠にはなりません。",
        "These values describe this one run. They are not a diagnosis and say nothing about whether you like a letter string more or less.": "この値は、今回の結果だけを表します。診断ではありません。また、文字列の好き嫌いについては何も示しません。"
    })
} satisfies TaskRuntimeCopyEntry
