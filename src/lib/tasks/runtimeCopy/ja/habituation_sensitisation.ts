import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// material note, the screens between the parts, the feedback, the
// interruption and visibility pages, the end dialog, the final question,
// the result tiles and texts); the stimuli are drawn shapes, no words
export default {
    instructions: section({
        "Which Way Does the Arrow Point?": "矢印はどちら向き？",
        // the specification's intro, verbatim
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "中央に小さな矢印が短い時間だけ現れます。どちら向きかを、できるだけ速く正確に答えてください。左向きのときは F キー、右向きのときは J キーを押してください。スマートフォンやタブレットでは、画面の下にある左または右の回答ボタンをタップしてください。ときどき、端のほうに図形が短く現れます。図形は課題とは関係がないので、矢印だけに注意してください。短い練習のあと、休憩をはさんで 3 つのパートを行います。所要時間は約 6 分です。",
        "In a classroom session, the explanation and the results appear after the instructor releases them.": "授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "8 practice trials, then 3 parts with 180 trials in all": "練習 8 試行、そのあと 3 つのパートで合計 180 試行",
        // the example on the instructions page
        "A cross in the middle": "中央の十字",
        "Then the arrow: here to the left (F)": "次に矢印：この例は左向き（F）",
        "left": "左",
        "right": "右"
    }),
    runner: section({
        // the example on the instructions page
        "A cross in the middle": "中央の十字",
        "Then the arrow: here to the left (F)": "次に矢印：この例は左向き（F）",
        // the start screen: the specification's intro and material note
        "A small arrow appears briefly in the middle. Indicate as quickly and accurately as you can which way it points: F for left, J for right – on a phone or tablet, tap the left or right field below the picture. Sometimes shapes appear briefly at the edge. They do not matter for the task; attend only to the arrow. The task has a short practice and three parts with breaks and takes about six minutes.": "中央に小さな矢印が短い時間だけ現れます。どちら向きかを、できるだけ速く正確に答えてください。左向きのときは F キー、右向きのときは J キーを押してください。スマートフォンやタブレットでは、画面の下にある左または右の回答ボタンをタップしてください。ときどき、端のほうに図形が短く現れます。図形は課題とは関係がないので、矢印だけに注意してください。短い練習のあと、休憩をはさんで 3 つのパートを行います。所要時間は約 6 分です。",
        "In the last part, a large dark patch appears briefly a few times (a single change, no flicker). You can skip the task.": "最後のパートでは、大きな黒っぽい四角が何回か短く現れます（1 回ずつ現れるだけで、点滅はしません）。この課題はスキップできます。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the answer fields
        "left": "左",
        "right": "右",
        // the status line (updated between two trials only)
        "Practice": "練習",
        " of 8": " / 8",
        "Part 1 of 3": "パート 1 / 3",
        " of 96": " / 96",
        "Part 2 of 3": "パート 2 / 3",
        " of 36": " / 36",
        "Part 3 of 3": "パート 3 / 3",
        " of 48": " / 48",
        // the message box: the practice feedback and the timeout note
        "Correct": "正解",
        "Wrong side": "左右が逆です",
        "Too slow": "遅すぎます",
        "Too early": "早すぎます",
        "No answer recorded": "回答は記録されませんでした",
        // the screens between the parts
        "Part 1 of 3 starts now (96 trials, without feedback). Attend only to the arrow.": "ここからパート 1 / 3 です（96 試行、正解か不正解かは表示されません）。矢印だけに注意してください。",
        "Start part 1": "パート 1 を始める",
        "Some practice answers were wrong. As a reminder: arrow pointing left = F (left field), arrow pointing right = J (right field).": "練習でいくつか不正解がありました。もう一度確認してください。左向きの矢印は F キー（左のボタン）、右向きの矢印は J キー（右のボタン）です。",
        "Practise again": "もう一度練習する",
        "Continue to part 1": "パート 1 に進む",
        "Part 1 is done. Short break. Part 2 of 3 (36 trials) continues the same way: attend only to the arrow.": "パート 1 が終わりました。短い休憩です。パート 2 / 3（36 試行）もやり方は同じです。矢印だけに注意してください。",
        "Start part 2": "パート 2 を始める",
        "Part 2 is done. Part 3 of 3 (48 trials) continues the same way. Now and then a patch appears briefly in the middle between two arrows; it needs no response.": "パート 2 が終わりました。パート 3 / 3（48 試行）もやり方は同じです。ときどき、矢印と次の矢印の間に、四角が中央に短く現れます。四角が出ても、答える必要はありません。",
        "Start part 3": "パート 3 を始める",
        // the interruption and visibility pages (the specification's; the second interruption text drafted)
        "The picture and the answer fields are not fully visible. Scroll so that both are fully visible, or turn the device to portrait or enlarge the window. Then continue.": "課題画面と回答ボタンの一部が隠れています。両方がすべて見えるようにスクロールするか、端末を縦向きにするか、ウィンドウを大きくしてください。そのあと続けてください。",
        "The task was briefly interrupted (page in the background or window changed). This trial does not count. The next trial follows.": "ページが表示されていなかったか、ウィンドウが変わったため、課題が一時的に中断されました。この試行は結果に含まれません。次の試行に進みます。",
        "The task was briefly interrupted (page in the background or window changed). The next trial follows.": "ページが表示されていなかったか、ウィンドウが変わったため、課題が一時的に中断されました。次の試行に進みます。",
        "Continue": "続ける",
        // the end dialog (the specification's)
        "End task": "課題を終了",
        "End the task? Your answers so far are saved but only partly evaluated.": "課題を終了しますか？　これまでの回答は保存されますが、分析されるのは一部だけです。",
        "Continue the task": "課題を続ける",
        "The dialog opens after this trial.": "終了の確認は、この試行のあとに表示されます。",
        // the final question
        "One last question: have you done this task (arrows with shapes at the edge) before this run – also today or to try it out?": "最後の質問です。この課題（端に図形が現れる矢印の課題）を、今回より前に行ったことがありますか？　今日行った場合や、試しに行った場合も含みます。",
        "Yes": "はい",
        "No": "いいえ",
        "Not sure": "わからない",
        "Done": "完了",
        "Skip question": "質問をスキップ",
        "Thank you! Your answers are saved.": "ありがとうございました。回答は保存されました。"
    }),
    summary: section({
        "Habituation and sensitisation: distraction by a repeated shape": "馴化と鋭敏化：反復される図形による妨害",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early.": "課題を途中で終了しました。",
        // the specification's note on the device marker
        "This device has shown this task before. Such runs are counted separately and are not part of the class result.": "この端末では、この課題が以前にも表示されています。このような実施は別に数えられ、クラスの結果には含まれません。",
        // the specification's seven tiles and the two missing-value texts
        "Slowing by the shape at the start (section 1)": "図形による遅れ：最初（セクション 1）",
        "Slowing at the end of part 1 (section 4)": "図形による遅れ：パート 1 の終わり（セクション 4）",
        "Decrease in slowing (section 1 minus 4)": "遅れの減少（セクション 1 − 4）",
        "New minus familiar shape (part 2)": "新しい図形 − 見慣れた図形（パート 2）",
        "After the large minus after the small patch (part 3)": "大きい四角のあと − 小さい四角のあと（パート 3）",
        "Correct answers": "正答率",
        "Typical response time without a shape (median)": "図形がないときの反応時間（中央値）",
        "not reached (task ended earlier)": "未実施（その前に課題が終了）",
        "not available (too few valid answers)": "計算できません（分析に使える回答が不足）",
        // the own figure (drafted caption; the groups as in the specification)
        "Your slowing by the shape (response time with minus without a shape, in ms): part 1 by section, part 2 with the familiar and the new shape, part 3 after the small and after the large patch. The dashed line is zero.": "図形による自分の反応の遅れ（図形があるときの反応時間 − 図形がないときの反応時間、ms）。パート 1 はセクション別、パート 2 は見慣れた図形と新しい図形、パート 3 は小さい四角のあとと大きい四角のあとです。破線は 0 を示します。",
        "Your slowing by the shape per part (ms)": "図形による自分の遅れ（パート別、ms）",
        "familiar": "見慣れた",
        "new": "新しい",
        "after small": "小のあと",
        "after large": "大のあと",
        "Part 1": "パート 1",
        "Part 2": "パート 2",
        "Part 3": "パート 3",
        // the own figure's eight values for screen readers (drafted)
        "Part 1, section 1": "パート 1、セクション 1",
        "Part 1, section 2": "パート 1、セクション 2",
        "Part 1, section 3": "パート 1、セクション 3",
        "Part 1, section 4": "パート 1、セクション 4",
        "Part 2, familiar shape": "パート 2、見慣れた図形",
        "Part 2, new shape": "パート 2、新しい図形",
        "Part 3, after the small patch": "パート 3、小さい四角のあと",
        "Part 3, after the large patch": "パート 3、大きい四角のあと",
        "Your own values rest on few trials and vary a lot; a negative value is not an error.": "個々の値は少ない試行数から計算したもので、大きく変動します。値が負でも誤りではありません。"
    })
} satisfies TaskRuntimeCopyEntry
