import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, rating
// question, scale labels, the sentence before the ratings after,
// attribution question and options, buttons, "Keine Bewertung erfasst")
// verbatim in the du-form; the further screens as the decisions word
// them. The names and words of the material are never translated (they
// are no keys here).
export default {
    instructions: section({
        "Names and Impressions": "名前と印象",
        // the specification's introduction, verbatim
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "はじめに、いくつかの架空の名前を評価してください。そのあと、名前と単語がペアで表示されます。ペアをよく見てください。最後に、もう一度名前を自分の印象で評価してください。評価に正解や不正解はありません。",
        "You answer with one of seven buttons from −3 (very unpleasant) to +3 (very pleasant), by tapping or clicking; with the keyboard use the arrow keys and Enter. You have at most 6 seconds for each name.": "−3（とても感じが悪い）から +3（とても感じがよい）までの 7 つのボタンのうち 1 つを、タップまたはクリックして答えてください。キーボードでは、矢印キーと Enter キーを使います。制限時間は、1 つの名前につき 6 秒です。",
        "Keep this page in front while the names and words are shown: if the page is hidden or another window comes to the front, the round ends. In a classroom session, the explanation and results appear after the instructor releases them.": "名前や単語が表示されているあいだは、このページを前面に表示したままにしてください。ページが隠れたり、別のウィンドウが前面に出たりすると、課題はそこで終了します。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "1 practice rating, 6 names, 48 pairings in two halves, the 6 names again, 12 words, 6 short questions": "練習の評価 1 回、名前 6 つ、ペア 48 回（前半と後半）、同じ名前 6 つをもう一度、単語 12 語、短い質問 6 問"
    }),
    runner: section({
        "Names and Impressions": "名前と印象",
        "First you rate a few made-up names. Then names appear together with words. Watch the pairings carefully. Afterwards you rate the names again based on your personal impression. There is no right or wrong answer in these ratings.": "はじめに、いくつかの架空の名前を評価してください。そのあと、名前と単語がペアで表示されます。ペアをよく見てください。最後に、もう一度名前を自分の印象で評価してください。評価に正解や不正解はありません。",
        // the specification's buttons
        "Start rating": "評価を始める",
        "Start pairings": "ペアの表示を始める",
        "Continue": "続ける",
        "Skip task": "課題をスキップ",
        "Pairings: part ": "ペアの表示：パート ",
        " of 2": " / 2",
        "Name ": "名前 ",
        " of 6": " / 6",
        "Word ": "単語 ",
        " of 12": " / 12",
        "Question ": "質問 ",
        // the specification's question and scale labels
        "How pleasant does this name seem to you?": "この名前は、どのくらい感じがよいですか？",
        "very unpleasant": "とても感じが悪い",
        "neutral": "中立",
        "very pleasant": "とても感じがよい",
        // the word check (the decisions' wording)
        "How pleasant does this word seem to you?": "この単語は、どのくらい感じがよいですか？",
        // the specification's attribution question and options
        "Which words appeared most often with this name?": "この名前と一緒に最も多く現れたのは、どの単語ですか？",
        "pleasant words": "感じのよい単語",
        "unpleasant words": "感じの悪い単語",
        "neutral words": "中立の単語",
        "don't know": "わからない",
        // the specification's timeout hint; the questions' own variant
        "No rating recorded": "評価は記録されませんでした",
        "No answer recorded": "回答は記録されませんでした",
        // the practice rating
        "Practice rating: this name does not appear again.": "練習の評価：この名前は、このあとは出てきません。",
        "With the keyboard: arrow keys, then Enter.": "キーボードの場合：矢印キーで選び、Enter キーを押してください。",
        "Recorded: ": "記録された評価： ",
        "In the ratings that follow, your first choice counts, as it did here; you have at most 6 seconds for each name.": "このあとの評価でも、いまと同じように、最初に選んだものが回答になります。制限時間は、1 つの名前につき 6 秒です。",
        // the screens between the parts (the decisions' wording)
        "In a moment, names appear together with words. Watch the pairings carefully.": "まもなく、名前と単語がペアで表示されます。ペアをよく見てください。",
        "Keep this page in front while the pairings run (about one minute per half); otherwise the round ends.": "ペアの表示中（前半と後半、それぞれ約 1 分）は、このページを前面に表示したままにしてください。そうしないと、課題はそこで終了します。",
        "Short break. When you are ready, press “Continue”.": "短い休憩です。準備ができたら「続ける」を押してください。",
        // the specification's sentence before the ratings after, verbatim
        "How pleasant do the names seem to you now? Rate each name based on your current impression.": "いま、それぞれの名前はどのくらい感じがよいですか？　いまの印象で、名前を 1 つずつ評価してください。",
        "To finish, you rate single words on the same scale.": "続けて、単語を 1 つずつ、同じ尺度で評価してください。",
        "Last, a few short questions about the pairings.": "最後に、ペアについての短い質問がいくつかあります。",
        // a hidden page or another window during a rating
        "The task paused because the page was in the background or another window was in front.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。",
        "This rating will be shown again.": "この評価はもう一度表示されます。",
        "This question will be shown again.": "この質問はもう一度表示されます。",
        "This rating is not counted.": "この評価は結果に含まれません。",
        "This question is not counted.": "この質問は結果に含まれません。",
        "Continue when you are ready.": "準備ができたら続けてください。",
        // an interrupted pairing phase
        "Round interrupted": "課題が中断されました",
        "During the pairings the page was hidden, another window came to the front or the view changed. This round is saved as interrupted and is not part of the class results; the pairings are not shown again.": "ペアの表示中に、ページが隠れたか、別のウィンドウが前面に出たか、画面の表示が変わりました。今回の回答は中断されたものとして保存され、クラスの結果には含まれません。ペアがもう一度表示されることはありません。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Evaluative conditioning: names and word pairings": "評価的条件づけ：名前と単語の対提示",
        "Round interrupted: during the pairings the page was hidden, another window came to the front or the view changed. This round is not evaluated and is not part of the class results.": "課題が中断されました。ペアの表示中に、ページが隠れたか、別のウィンドウが前面に出たか、画面の表示が変わったためです。今回の回答は分析されず、クラスの結果には含まれません。",
        "You skipped the task.": "課題をスキップしました。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Your difference: pleasantly − unpleasantly paired names": "自分の差：感じのよい単語とペアの名前 − 感じの悪い単語とペアの名前",
        "scale points": "点",
        "change after minus before, mean of the two names in each group": "評価の変化（後 − 前）、それぞれ 2 つの名前の平均値",
        "Names paired with pleasant words": "感じのよい単語とペアの名前",
        "Names paired with unpleasant words": "感じの悪い単語とペアの名前",
        "Names paired with neutral words": "中立の単語とペアの名前",
        "mean change": "変化の平均値",
        // the specification's empty text, verbatim
        "For the before-and-after comparison, ratings of the same names are missing.": "同じ名前の評価がそろっていないため、前後の比較はできません。",
        "Your names": "表示された名前",
        "Name": "名前",
        "Paired with": "ペアの単語",
        "Before": "前",
        "After": "後",
        "Change": "変化",
        "pleasant words": "感じのよい単語",
        "unpleasant words": "感じの悪い単語",
        "neutral words": "中立の単語",
        "Ratings from −3 (very unpleasant) to +3 (very pleasant); — no valid rating.": "評価は −3（とても感じが悪い）から +3（とても感じがよい）までです。「—」は有効な評価がないことを示します。",
        // a run without a pairing for every name: the ratings before, no word groups
        "Your ratings of the names": "名前の評価",
        "The pairings did not run for every name, so the names are shown without word groups.": "すべての名前でペアの表示が行われたわけではないため、ここではペアの単語の種類を示していません。",
        "Rating": "評価",
        "Your word ratings": "単語の評価",
        "Pleasant words": "感じのよい単語",
        "Unpleasant words": "感じの悪い単語",
        "Neutral words": "中立の単語",
        "The mean of the four words of a group, with at least three of them rated.": "各グループの 4 語の平均値です。3 語以上の評価があるときに示されます。",
        "Which words appeared most often with each name?": "それぞれの名前と一緒に最も多く現れたのは、どの単語でしたか？",
        "Your answer": "自分の回答",
        "pleasant": "感じのよい単語",
        "unpleasant": "感じの悪い単語",
        "neutral": "中立",
        "don't know": "わからない",
        "no answer in time": "時間切れ",
        "not counted (interruption)": "結果に含まれない（中断）",
        "No rating in time: ": "時間内に評価がなかったもの：名前 ",
        " of 12 names, ": " / 12、単語 ",
        " of 12 words; questions without an answer in time: ": " / 12。時間内に回答がなかった質問： ",
        " of 6.": " / 6。",
        "A positive difference means that the names paired with pleasant words gained more in your ratings than the names paired with unpleasant words. With two names per group a single run varies a lot; the class comparison says more. This short task allows no judgement about individual persons.": "差が正の値のときは、感じのよい単語とペアになった名前のほうが、感じの悪い単語とペアになった名前よりも、評価が大きく上がったことを意味します。1 つのグループに名前は 2 つだけなので、1 回の結果は大きく変動します。クラス全体で比べるほうが、多くのことがわかります。この短い課題から、一人ひとりについて判断することはできません。"
    })
} satisfies TaskRuntimeCopyEntry
