import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the introduction, the rule
// sentences A and B, the field labels "Heranholen" / "Wegbewegen", the
// practice feedback, the progress "Abschnitt x von 2", the personal
// text and the closing line) in its lower-case du-form; the other
// screens are drafted (listed in the CHANGELOG for review) and follow
// the AMP and the IAT.
export default {
    instructions: section({
        "Moving words": "単語を動かす",
        // the specification's introduction (its last sentence stands on the start screen in a session)
        "You will see positive and negative words. Depending on the section, you are to bring certain words closer and move others away. Bringing a word closer makes it larger; moving it away makes it smaller. Use the keys or answer fields shown, as quickly and accurately as possible. The keys and fields keep their meaning; the rule for positive and negative words changes after the first section. Before each section you practise.": "ポジティブな単語とネガティブな単語が表示されます。決められた単語を近づけ、ほかの単語は遠ざけてください。どの単語をどちらに動かすかは、セクションによって違います。近づけると単語は大きくなり、遠ざけると小さくなります。画面に示されたキーまたはボタンを使って、できるだけ速く正確に答えてください。キーとボタンの意味は最後まで変わりませんが、ポジティブな単語とネガティブな単語のルールは、最初のセクションのあとに変わります。どちらのセクションの前にも練習があります。",
        "The two answer fields lie under the frame, one above the other: the upper one moves a word away, the lower one brings it closer. On a keyboard, use O (away) and M (closer) with your right hand, or E and C with your left. Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "枠の下に、2 つのボタンが上下に並んでいます。上のボタンは単語を遠ざけ、下のボタンは近づけます。キーボードでは、右手で O キー（遠ざける）と M キー（近づける）を使うか、左手で E キー（遠ざける）と C キー（近づける）を使ってください。キー、マウスまたはタッチパッド、指、ペンのうち 1 つを選び、最後まで同じ方法で答えてください。",
        "2 × 8 practice words and 2 sections of 64 words": "練習 2 × 8 語、本番 2 セクション（各 64 語）",
        // the example on the instructions page
        "Bring closer": "近づける",
        "Move away": "遠ざける"
    }),
    runner: section({
        // the example on the instructions page and the two movement fields
        "Bring closer": "近づける",
        "Move away": "遠ざける",
        // the specification's rule sentences
        "Bring positive words closer; move negative words away.": "ポジティブな単語は近づけ、ネガティブな単語は遠ざけてください。",
        "Move positive words away; bring negative words closer.": "ポジティブな単語は遠ざけ、ネガティブな単語は近づけてください。",
        "Upper field, key O or E: move away. Lower field, key M or C: bring closer.": "上のボタン、O キーまたは E キー：遠ざける。下のボタン、M キーまたは C キー：近づける。",
        "Upper field: move away. Lower field: bring closer.": "上のボタン：遠ざける。下のボタン：近づける。",
        // the start screen
        "The explanation and the results follow after the joint release.": "解説と結果は、教員が表示の操作をしたあとに現れます。",
        "Section 1 of 2 follows this rule:": "セクション 1 / 2 のルール：",
        "Please use one kind of input throughout: the keys, the mouse or touchpad, your finger or a pen.": "キー、マウスまたはタッチパッド、指、ペンのうち 1 つを選び、最後まで同じ方法で答えてください。",
        "First you practise with 8 words, then section 1 follows with 64 words.": "まず 8 語で練習します。そのあと、セクション 1（64 語）が始まります。",
        "The rule, the frame and both fields must be fully visible. Scroll or enlarge the window, then try again.": "ルール、枠、2 つのボタンがすべて画面に見えている必要があります。スクロールするかウィンドウを大きくして、もう一度試してください。",
        "Start practice": "練習を始める",
        // the progress line (the specification's "Abschnitt x von 2")
        "Get ready …": "まもなく始まります…",
        "Practice": "練習",
        "Trial ": "試行 ",
        " of 8": " / 8",
        "Section ": "セクション ",
        " of 2": " / 2",
        " of 128": " / 128",
        // the specification's practice feedback
        "Correct": "正解",
        "Other movement": "逆の動き",
        "Please answer faster": "もっと速く答えてください",
        // the practice screens
        "Fewer than 6 of the 8 answers were correct and in time. Please read the rule again: the practice is repeated once in a new order.": "時間内に正しく答えられたのは、8 語中 6 語未満でした。ルールをもう一度読んでください。単語の順番を変えて、もう 1 回だけ練習します。",
        "Repeat practice": "もう一度練習する",
        "Again fewer than 6 of the 8 answers were correct and in time, so the task ends here without a valid main comparison.": "今回も、時間内に正しく答えられたのは 8 語中 6 語未満でした。そのため、課題はここで終わります。2 つのルールの比較はできませんでした。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Continue": "続ける",
        "The practice is over. Section 1 of 2 follows with 64 words; from now on there is no feedback.": "練習が終わりました。次はセクション 1 / 2（64 語）です。ここからは、正解か不正解かは表示されません。",
        "The practice is over. Section 2 of 2 follows with 64 words; from now on there is no feedback.": "練習が終わりました。次はセクション 2 / 2（64 語）です。ここからは、正解か不正解かは表示されません。",
        "Start section 1 of 2": "セクション 1 / 2 を始める",
        "Start section 2 of 2": "セクション 2 / 2 を始める",
        // the voluntary pause and the rule change, confirmed before the second practice
        "Section 1 of 2 is done. Take a short break if you like and continue when you are ready.": "セクション 1 / 2 が終わりました。必要なら短い休憩をとり、準備ができたら続けてください。",
        "New rule for section 2:": "セクション 2 の新しいルール：",
        "The movement fields keep their meaning; the word rule changes.": "ボタンの意味は変わりません。単語のルールだけが変わります。",
        "First you practise the new rule with 8 words.": "まず、新しいルールを 8 語で練習します。",
        "New rule read – start practice": "新しいルールを確認して練習を始める",
        // the pauses after an interruption or another input
        "You answered with another kind of input than before. Please use one kind of input from now on. Continue when you are ready.": "回答の方法が、これまでと変わりました。ここからは 1 つの方法だけで答えてください。準備ができたら続けてください。",
        "You answered with another kind of input than before. This trial is not counted. Please use one kind of input from now on. Continue when you are ready.": "回答の方法が、これまでと変わりました。この試行は結果に含まれません。ここからは 1 つの方法だけで答えてください。準備ができたら続けてください。",
        // which input before and which now (the four input classes; a touchpad reports as a mouse)
        "Before:": "これまで：",
        ". Now:": "。今回：",
        "the keys": "キー",
        "the mouse or touchpad": "マウスまたはタッチパッド",
        "your finger": "指",
        "a pen": "ペン",
        "The task paused because the window size, the zoom or the orientation changed during a word. This practice trial counts as not correct. Continue when you are ready.": "単語の表示中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この練習試行は不正解として扱われます。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed during a word. This trial is not counted. Continue when you are ready.": "単語の表示中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus during a word. This practice trial counts as not correct. Continue when you are ready.": "単語の表示中に、ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。この練習試行は不正解として扱われます。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus during a word. This trial is not counted. Continue when you are ready.": "単語の表示中に、ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background or not in focus. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、課題を一時停止しました。準備ができたら続けてください。",
        // the specification's closing line before the reveal
        "You are done. Please wait for the joint evaluation.": "これで終わりです。授業での解説をお待ちください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Approach–avoidance: word zoom adaptation": "接近・回避課題：単語のズームによる応用版",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "In both practice attempts before section 1, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "セクション 1 の前の練習では、2 回とも、時間内に正しく答えられたのが 8 語中 6 語未満でした。そのため、2 つのルールの比較は行われませんでした。",
        "In both practice attempts before section 2, fewer than 6 of 8 answers were correct and in time, so the main comparison did not take place.": "セクション 2 の前の練習では、2 回とも、時間内に正しく答えられたのが 8 語中 6 語未満でした。そのため、2 つのルールの比較は行われませんでした。",
        "Your participation is counted.": "参加者数には含まれます。",
        // the specification's personal text
        "Your observed mapping difference is ": "今回のルールによる差： ",
        "This value describes the run with these words, rules and your input device. It is not a diagnosis of your approach or avoidance tendency.": "この値は、今回の単語、ルール、入力方法での結果を表します。接近や回避の傾向を診断するものではありません。",
        "Not all 128 main trials were completed, so no comparison value is calculated for your run.": "本番の 128 試行がすべて終わっていないため、今回の比較の値は計算されません。",
        "In at least one of the four conditions there are fewer than 16 usable answers, so no comparison value is calculated for your run.": "4 つの条件のうち少なくとも 1 つで、分析に使える回答が 16 件未満でした。そのため、今回の比較の値は計算されません。",
        // the tiles: "passend" / "unpassend" appear only here, after the reveal
        "Difference I − C": "差（I − C）",
        "non-matching minus matching rule": "不一致ルール − 一致ルール",
        "Matching rule (C)": "一致ルール（C）",
        "positive closer, negative away": "ポジティブは近づけ、ネガティブは遠ざける",
        "Non-matching rule (I)": "不一致ルール（I）",
        "positive away, negative closer": "ポジティブは遠ざけ、ネガティブは近づける",
        "Main trials": "本番の試行",
        "of 128": "/ 128",
        // the table of the four conditions
        "Your four conditions: median of the usable times, correct first answers and the trials per reason": "4 つの条件での自分の結果：分析に使える反応時間の中央値、最初の回答が正解だった数、理由別の試行数",
        "Condition": "条件",
        "Median": "中央値",
        "Correct": "正解",
        "Usable": "有効回答",
        "Other movement": "逆の動き",
        "Over 2000 ms": "2,000 ms 超",
        "Under 200 ms": "200 ms 未満",
        "Technical": "技術的な除外",
        "Positive · bring closer": "ポジティブ · 近づける",
        "Positive · move away": "ポジティブ · 遠ざける",
        "Negative · bring closer": "ネガティブ · 近づける",
        "Negative · move away": "ネガティブ · 遠ざける",
        "Usable: correct first answers from 200 to 2000 ms in technically valid trials; at least 16 per condition are needed.": "有効回答：技術的な問題のなかった試行のうち、最初の回答が正解で、反応時間が 200〜2,000 ms のもの。条件ごとに 16 件以上必要です。",
        "Correct: correct first answers of the technically valid trials, whatever their time.": "正解：技術的な問題のなかった試行のうち、最初の回答が正解だったもの（反応時間は問いません）。",
        "Presses during the cross (ignored):": "十字の表示中に押した回数（結果に含まれません）：",
        "Input:": "入力方法：",
        "keys": "キー",
        "touch": "タッチ",
        "mouse": "マウス",
        "pen": "ペン",
        "mixed": "混在",
        "none": "なし"
    })
} satisfies TaskRuntimeCopyEntry
