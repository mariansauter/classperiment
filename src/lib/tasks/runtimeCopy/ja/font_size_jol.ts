import { section, type TaskRuntimeCopyEntry } from "../types"

// No entry may match a word of the pool (fontSizeJolMaterials.ts): the
// stimulus words and the word key pass through these tables too
// (tests/fontSizeJol.test.ts). The German sentences are the
// specification's, in its du-form.
export default {
    instructions: section({
        "Learning and rating words": "単語の学習と予測",
        "You will see 24 words one at a time. Try to remember as many as you can. After each word, estimate the chance that you will recall it at the end, from 0% to 100%.": "24 語が 1 つずつ表示されます。できるだけ多く覚えてください。単語が表示されるたびに、その単語を最後に思い出せる可能性を、0% から 100% の間で予測してください。",
        "You will then have one minute to type the words you remember in any order.": "そのあとの 1 分間で、覚えている単語を好きな順番で入力します。",
        "You will then have 45 seconds to type the words you remember in any order.": "そのあとの 45 秒間で、覚えている単語を好きな順番で入力します。",
        "Please do not take notes.": "メモは取らないでください。",
        "First you practise with two words and 10 seconds of typing. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに、2 つの単語と 10 秒間の入力で練習します。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "2 practice words, then 24 words and one recall": "練習の単語 2 語、続いて 24 語と 1 回の入力"
    }),
    runner: section({
        "First a short practice: two words, each followed by your estimate, then 10 seconds to type them.": "はじめに短い練習があります。2 つの単語について 1 つずつ予測し、そのあと 10 秒間で入力します。",
        "Start practice": "練習を始める",
        "Practice word ": "練習の単語 ",
        " of 2": " / 2",
        "Word ": "単語 ",
        " of 24": " / 24",
        // the judgement page (and the preview)
        "How likely are you to remember this word at the end?": "この単語を最後に思い出せる可能性は、どのくらいだと思いますか？",
        "0% – certainly not": "0%：まったく思い出せない",
        "100% – certainly": "100%：確実に思い出せる",
        "Choose a value within 5 seconds. The bar shows the time left.": "5 秒以内に値を選んでください。残り時間はバーで表示されます。",
        // the recall
        "Type all the words you remember – in any order. Press Enter or choose Add after each word. Your entries so far stay visible.": "覚えている単語を、好きな順番ですべて入力してください。単語を 1 つ入力するたびに、Enter キーを押すか、「追加」を選んでください。入力した単語は表示されたままです。",
        "Remaining: ": "残り： ",
        "Remembered word": "覚えている単語",
        "Add": "追加",
        "Remove": "削除",
        "Your entries": "入力した単語",
        "Time is up. Your entries have been recorded.": "時間切れです。入力した内容は記録されました。",
        "Added: ": "追加しました： ",
        "Please enter one word per entry.": "1 回に入力できる単語は 1 つです。",
        "At most 40 characters per entry.": "1 回に入力できるのは 40 文字までです。",
        "This word is already in your list.": "この単語はすでに追加されています。",
        "Input limit reached: 40 entries.": "入力の上限（40 件）に達しました。",
        "The practice is over. Next come the 24 words, then the recall.": "練習が終わりました。次は 24 語が表示されます。そのあとで、覚えている単語を入力します。",
        "Start main task": "本番を始める",
        "Run interrupted": "課題が中断されました",
        "The page was hidden, or the window size or the zoom changed during the task. This run is saved as interrupted and is not part of the class results.": "課題の途中で、ページが表示されなくなったか、ウィンドウの大きさまたはズームが変わりました。今回の回答は「中断」として保存され、クラスの結果に含まれません。",
        "Continue": "続ける"
    }),
    summary: section({
        "Metamemory: font size and judgments of learning": "メタ記憶：文字サイズと学習判断",
        "Run interrupted: this run is not evaluated and is not part of the class results.": "課題が中断されたため、今回の回答は分析されず、クラスの結果に含まれません。",
        "This run repeats an earlier start on this device. It is counted separately and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "There are too few ratings in one or both font sizes to compare expectations.": "一方または両方の文字サイズで予測の数が少なすぎるため、予測を比較できません。",
        "You did not enter any words. The recall rate is 0 %.": "単語が 1 つも入力されませんでした。思い出した割合は 0% です。",
        "Expectation: large − small": "予測：大 − 小",
        "Recall: large − small": "思い出した割合：大 − 小",
        "pts": "ポイント",
        "mean rating, large minus small print": "予測の平均値、大きい文字 − 小さい文字",
        "recalled share, large minus small print": "思い出した割合、大きい文字 − 小さい文字",
        "Small print": "小さい文字",
        "Large print": "大きい文字",
        "mean rating; recalled": "予測の平均値。思い出した単語：",
        "of 12": "/ 12",
        "Rating minus recall on the words you rated (over- or underestimation): small print": "予測した単語での「予測 − 思い出した割合」（予測が高すぎたか、低すぎたか）：小さい文字",
        ", large print": "、大きい文字",
        "This describes your run. A short run of 24 words varies a lot; the class comparison says more.": "これは今回の結果です。24 語だけの短い課題では、値が大きく変動します。クラスとの比較のほうが、より多くのことがわかります。",
        "Show the words": "単語を表示",
        "Word": "単語",
        "Print": "文字サイズ",
        "Your rating": "自分の予測",
        "Recalled": "思い出せたか",
        "large": "大きい",
        "small": "小さい",
        "none": "無回答",
        "yes": "はい",
        "with a typo": "入力ミスあり",
        "no": "いいえ",
        "Other entries are counted but not kept.": "そのほかの入力は、数だけを数え、内容は保存していません。"
    })
} satisfies TaskRuntimeCopyEntry
