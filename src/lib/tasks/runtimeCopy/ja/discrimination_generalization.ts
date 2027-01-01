import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Similar shapes, similar expectations": "似た図形、似た期待",
        // the specification's introduction, verbatim
        "Watch what happens after the circles. For each circle, estimate how likely it is that a star appears afterwards. You learn the relations from the events on the screen. The events do not depend on your answer.": "丸のあとに何が起こるかをよく見てください。丸が出るたびに、そのあと星が現れる可能性がどのくらいあるかを答えてください。丸と星の関係は、画面で起こることから学びます。何が起こるかは、回答によって変わりません。",
        "Tap or click one of the eleven percentages from 0 to 100 %, or move to it with the arrow keys and press Enter. Your first choice counts.": "0〜100% の 11 個の値から 1 つをタップまたはクリックしてください。矢印キーで選んで Enter キーを押すこともできます。最初に選んだ値が記録されます。",
        "In a classroom session, the explanation and results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "2 practice runs, a learning phase with 32 circles, then a test with 28 comparisons": "練習 2 回、学習段階（丸 32 個）、テスト（比較 28 回）"
    }),
    runner: section({
        // the specification's questions, scale ends and outcome texts
        "How likely is a star to appear now?": "このあと星が現れる可能性は、どのくらいですか？",
        "How likely would a star be with this circle?": "この丸のあとに星が現れる可能性は、どのくらいだと思いますか？",
        "0 % – certainly no star": "0%：星は絶対に現れない",
        "100 % – certainly a star": "100%：星は必ず現れる",
        "Star appeared": "星が現れました",
        "No star": "星は現れませんでした",
        "Your choice is saved.": "回答は保存されました。",
        // the start screen
        "First, two practice runs with a square. They are not scored.": "はじめに、正方形を使って 2 回練習します。練習は結果に含まれません。",
        "Tap or click a percentage, or move to it with the arrow keys and press Enter.": "パーセント値をタップまたはクリックするか、矢印キーで選んで Enter キーを押してください。",
        "The circle and the scale did not fully fit on the screen. Check the window size and the zoom, then start again.": "丸と目盛りの全体が画面に収まりませんでした。ウィンドウの大きさとズームを確認して、もう一度始めてください。",
        // the specification's buttons
        "Try the procedure": "手順を試す",
        "Start the learning phase": "学習段階を始める",
        "Start the test": "テストを始める",
        "Skip task": "課題をスキップ",
        "Continue": "続ける",
        // the progress lines (the specification's "Vergleich 1 von 28"; the others drafted)
        "Practice run ": "練習 ",
        " of 2": " / 2",
        "Trial ": "試行 ",
        " of 32": " / 32",
        "Comparison ": "比較 ",
        " of 28": " / 28",
        // the screens (drafted; the transition text is the specification's, verbatim)
        "The practice paused because the page was in the background or another window was in front. This practice run is shown again.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、練習を一時停止しました。この練習をもう一度表示します。",
        "The practice is over. Now the learning phase with circles follows.": "練習が終わりました。次は、丸を使った学習段階です。",
        "Watch what happens after each circle and estimate each time how likely a star is to appear. Keep the page in front until the end and do not change the window size or the zoom.": "丸のあとに何が起こるかをよく見て、星が現れる可能性がどのくらいあるかを毎回答えてください。最後までこのページを前面に表示したままにし、ウィンドウの大きさとズームを変えないでください。",
        "Now you will see known and new circle sizes. Estimate how likely a star would be for this size. You will not get any feedback about the event.": "ここからは、すでに見た大きさの丸と、新しい大きさの丸が表示されます。その大きさの丸なら、星が現れる可能性がどのくらいあるかを答えてください。実際に星が現れるかどうかは表示されません。",
        "Run interrupted": "課題が中断されました",
        "The page was in the background, another window was in front, or the window size or zoom changed. This run therefore ends here; its curve is not part of the class results.": "ページが表示されていなかったか、別のウィンドウが前面にあったか、ウィンドウの大きさまたはズームが変わりました。そのため、課題はここで終わります。今回の曲線はクラスの結果に含まれません。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。",
        // the end dialog
        "The task will be skipped and this run stays incomplete. Skip the task?": "課題をスキップしますか？　スキップすると、今回の課題は途中で終わった扱いになります。",
        "The question follows after this trial.": "スキップの確認は、この試行のあとに表示されます。"
    }),
    summary: section({
        "Discrimination and generalization: judging similar circles": "弁別と般化：似た丸の判断",
        "You skipped the task.": "課題をスキップしました。",
        "You ended the task early. This run has no complete test curve.": "課題は途中で終了しました。テストの曲線は完成していません。",
        "The run was interrupted: the page was in the background, another window was in front, or the window size or zoom changed. Its curve is not part of the class results; your values describe this run only.": "課題は中断されました。ページが表示されていなかったか、別のウィンドウが前面にあったか、ウィンドウの大きさまたはズームが変わったためです。今回の曲線はクラスの結果に含まれません。値は今回の結果だけを表します。",
        "This run follows an earlier start on this device (a repeated learning experience). It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています（丸と星の関係を学ぶのは 2 回目以降になります）。今回の回答は別に数えられ、クラスの結果には含まれません。",
        // the contingencies and the names, after the test
        "In the learning phase only two sizes appeared. For you the small circle (40 px) was always followed by the star, 16 of 16 times; the large circle (130 px) never, 0 of 16 times.": "学習段階で表示されたのは、2 つの大きさだけです。今回は、小さい丸（40 px）のあとには 16 回中 16 回、必ず星が現れました。大きい丸（130 px）のあとには 16 回中 0 回で、一度も現れませんでした。",
        "In the learning phase only two sizes appeared. For you the large circle (130 px) was always followed by the star, 16 of 16 times; the small circle (40 px) never, 0 of 16 times.": "学習段階で表示されたのは、2 つの大きさだけです。今回は、大きい丸（130 px）のあとには 16 回中 16 回、必ず星が現れました。小さい丸（40 px）のあとには 16 回中 0 回で、一度も現れませんでした。",
        // a skipped or early-ended run: the planned design, not what it showed
        "In the full learning phase only two sizes appear. For your run the star was planned after the small circle (40 px) every time, 16 of 16 times, and after the large circle (130 px) never, 0 of 16 times.": "学習段階では、最後まで 2 つの大きさだけが使われます。今回の設定では、小さい丸（40 px）のあとには 16 回中 16 回、必ず星が現れ、大きい丸（130 px）のあとには 16 回中 0 回で、一度も現れないことになっていました。",
        "In the full learning phase only two sizes appear. For your run the star was planned after the large circle (130 px) every time, 16 of 16 times, and after the small circle (40 px) never, 0 of 16 times.": "学習段階では、最後まで 2 つの大きさだけが使われます。今回の設定では、大きい丸（130 px）のあとには 16 回中 16 回、必ず星が現れ、小さい丸（40 px）のあとには 16 回中 0 回で、一度も現れないことになっていました。",
        "The circle followed by the star is called CS+, the other one CS−. Telling the two apart is discrimination. In the test five new sizes in between were added; carrying an expectation over to similar sizes is generalization. The new sizes had no set probability of a star: there is no right or wrong answer for them.": "あとに星が現れた丸を CS+、もう一方の丸を CS− と呼びます。この 2 つを区別することが「弁別」です。テストでは、その間の新しい大きさが 5 つ加わりました。似た大きさにも同じ期待をもつことが「般化」です。新しい大きさには、星が現れる確率を決めていません。そのため、正しい答えも間違った答えもありません。",
        "Learning criterion (last 8 learning trials)": "学習基準（学習段階の最後の 8 試行）",
        "Reached.": "達成しました。",
        "Not reached.": "達成していません。",
        // the specification's sentence
        "The learning status cannot be determined because ratings are missing.": "回答が足りないため、学習できたかどうかを判定できません。",
        "No complete learning phase.": "学習段階が最後まで終わっていません。",
        "After the circle with the star: ": "星が現れた丸への回答： ",
        " · after the other one: ": " · もう一方の丸への回答： ",
        "The criterion: at least 3 ratings after each trained circle, after the circle with the star on average at least 70 %, after the other one at most 30 %.": "基準：学習段階の 2 つの丸にそれぞれ 3 回以上回答していて、回答の平均値が、星が現れた丸では 70% 以上、もう一方の丸では 30% 以下であること。",
        "Your expectations in the test": "テストでの自分の期待",
        "Your expectation of a star per distance": "距離ごとの星への期待",
        "Distance from your circle with the star (0) to the other trained circle (6); below it the circle's outer diameter in px. Open squares: the two trained sizes.": "横軸は、星が現れた丸（0）から、学習段階のもう一方の丸（6）までの距離です。その下の数字は丸の外径（px）です。白抜きの四角：学習段階の 2 つの大きさ。",
        // the specification's sentence
        "The curve needs at least three ratings per circle size.": "曲線を描くには、丸の大きさごとに 3 回以上の回答が必要です。",
        "No complete test.": "テストが最後まで終わっていません。",
        "Near minus far new sizes": "新しい大きさ：近い − 遠い",
        "points": "ポイント",
        "distances 1, 2 minus 4, 5": "距離 1、2 − 距離 4、5",
        "Near new sizes (1, 2)": "新しい大きさ：近い（1、2）",
        "Far new sizes (4, 5)": "新しい大きさ：遠い（4、5）",
        "No choice in time": "時間切れ",
        "learning phase ": "学習段階 ",
        " · test ": " · テスト ",
        "These values describe this one run. They are not a diagnosis or a grade.": "これらは今回 1 回だけの値です。診断でも成績でもありません。"
    })
} satisfies TaskRuntimeCopyEntry
