import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences in its du-form (the intro, the
// content note, the screens, the message row, the grid, the pause texts,
// the end dialog, the result, the figure and the lecturer panel); the
// scenes are drawn in code without any text
export default {
    instructions: section({
        "What Changes?": "変わったのはどこ？",
        // the specification's introduction, verbatim
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "これから、日常の場面を描いた画像が表示されます。どの画像も、1 か所だけが違うもう 1 つの画像と何度も入れ替わります。ある物が、見えたり消えたりします。2 つの画像の間に灰色の画面が一瞬入ることもあり、そのときは画像がちらつきます。",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "変化を探してください。変化がはっきり見えたら、すぐに「見つけた」を押してください（画像の下のボタンかスペースキー）。次に、変化があったマスを選んで確定してください。答えられるのは、1 枚につき 1 回だけです。勘では答えないでください。見つからない場合は、30 秒たつと自動的に次の画像に進みます。",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "はじめに 2 枚の画像で練習します。そのあと、12 枚の画像が続きます。全体の所要時間は約 3〜5 分です。",
        // the preview: the first practice picture with the button as a pattern
        "Found it": "見つけた",
        "Space": "スペース",
        "Each picture alternates with a changed version.": "どの画像も、一部を変えた画像と交互に表示されます。"
    }),
    runner: section({
        // the start screen: the introduction, the content note, the motion line, the buttons
        "You will see pictures of everyday scenes. Each picture keeps alternating with a second version in which exactly one thing is different: an object is there one moment and gone the next. Sometimes a grey field appears briefly between the two versions, so the picture flickers.": "これから、日常の場面を描いた画像が表示されます。どの画像も、1 か所だけが違うもう 1 つの画像と何度も入れ替わります。ある物が、見えたり消えたりします。2 つの画像の間に灰色の画面が一瞬入ることもあり、そのときは画像がちらつきます。",
        "Look for the change. As soon as you have clearly seen it, press “Found it” (the button below the picture, or the space bar). Then choose the box in which something changed and confirm. You have one try per picture. Please do not guess: if you find nothing, the next picture follows by itself after 30 seconds.": "変化を探してください。変化がはっきり見えたら、すぐに「見つけた」を押してください（画像の下のボタンかスペースキー）。次に、変化があったマスを選んで確定してください。答えられるのは、1 枚につき 1 回だけです。勘では答えないでください。見つからない場合は、30 秒たつと自動的に次の画像に進みます。",
        "You start with 2 practice pictures. Then come 12 pictures. The whole task takes about 3 to 5 minutes.": "はじめに 2 枚の画像で練習します。そのあと、12 枚の画像が続きます。全体の所要時間は約 3〜5 分です。",
        "In this task, pictures alternate with a grey field about two and a half times per second, so they flicker. If flickering pictures are unpleasant for you or you are sensitive to flickering light, skip the task. You can choose “End task” at any time; the flickering stops at once.": "この課題では、画像と灰色の画面が 1 秒に約 2.5 回入れ替わるため、画像がちらつきます。ちらつく画像が不快な場合や、ちらつく光に敏感な場合は、課題をスキップしてください。「課題を終了」はいつでも選べます。ちらつきはすぐに止まります。",
        "Your device is set to reduce motion. This task flickers; you can skip it.": "この端末では、画面の動きを減らす設定がオンになっています。この課題では画像がちらつきます。課題はスキップできます。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the status row (the numbers in their own text nodes)
        "One moment …": "少しお待ちください…",
        "Practice · picture ": "練習 · 画像 ",
        " of 2": " / 2",
        "Picture ": "画像 ",
        " of 12": " / 12",
        // the message row (each at most 60 characters)
        "Press “Found it” as soon as you see the change.": "変化が見えたら、すぐに「見つけた」を押してください。",
        "Where did something change? Choose the box.": "変化があったのはどこですか？　マスを選んでください。",
        "Correct – this is where something changed.": "正解です。変化があったのはここです。",
        "Not quite – the change was here.": "不正解です。変化があったのはここです。",
        "Time is up – the change was here.": "時間切れです。変化があったのはここです。",
        // the picture, the grid and the action button
        "Picture": "画像",
        "Box of the change": "変化があったマス",
        "Found it": "見つけた",
        "Space": "スペース",
        "Confirm choice": "選択を確定",
        "Next picture": "次の画像",
        "Continue": "続ける",
        // the practice end
        "Practice is over. Now come 12 pictures. In each one, look for the change, press “Found it” and then choose the box. You have one try per picture and at most 30 seconds. Please do not tell anyone what you found.": "練習が終わりました。ここから 12 枚の画像が続きます。それぞれの画像で変化を探し、「見つけた」を押してから、マスを選んでください。答えられるのは 1 枚につき 1 回だけで、制限時間は 30 秒です。見つけた変化は、誰にも教えないでください。",
        "Start the pictures": "本番を始める",
        // the pause screen (the restart text is drafted for review)
        "The picture does not fit into the window right now. Enlarge the window or turn your device, then tap “Resume”.": "画像がウィンドウに収まっていません。ウィンドウを大きくするか、端末を回転してから、「再開」を押してください。",
        "The task is paused. The last picture does not count.": "課題は一時停止中です。直前の画像は結果に含まれません。",
        "The task is paused. The picture starts again when you continue.": "課題は一時停止中です。再開すると、画像は最初から表示されます。",
        "Resume": "再開",
        "Done – thank you!": "これで終わりです。ありがとうございました。",
        // "End task" and its dialog, verbatim
        "End task": "課題を終了",
        "End the task? Your answers so far will then not count towards the class result.": "課題を終了しますか？　終了すると、これまでの回答はクラスの結果に含まれません。",
        "Keep going": "続ける",
        "End": "終了"
    }, {
        // the grid's accessible names "Row r, column c" piece by piece
        "Row ": "行 ",
        ", column ": "、列 "
    }),
    summary: section({
        "Change blindness: the flicker paradigm with and without a blank": "変化の見落とし：ブランク画面ありとなしのフリッカーパラダイム",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "You ended the task early. This round gives no comparison.": "課題を途中で終了しました。今回の回答では比較できません。",
        "It does not count towards the class result.": "クラスの結果には含まれません。",
        // the tiles, verbatim; a missing value is a dash read as "missing"
        "With the blank (median)": "ブランク画面あり（中央値）",
        "Without the blank (median)": "ブランク画面なし（中央値）",
        "Your difference": "自分の差",
        "Found with / without the blank": "見つけた数：ブランク画面あり / なし",
        "With the blank: central object / marginal detail": "ブランク画面あり：中心的な物 / 周辺的な物",
        "30 s (time limit)": "30 s（制限時間）",
        " of 6": " / 6",
        "missing": "欠測",
        "Blank = the brief grey field between the two versions.": "ブランク画面 = 2 つの画像の間に一瞬入る灰色の画面。",
        // the personal figure
        "Your 12 searches": "自分の 12 回の探索",
        "with the blank": "ブランク画面あり",
        "without the blank": "ブランク画面なし",
        "found": "見つけた",
        "wrong box (counts as 30 s)": "マスが違う（30 s として計算）",
        "not found (30 s)": "見つからなかった（30 s）",
        "median": "中央値",
        // the result sentences, verbatim (the numbers in their own text nodes)
        "With the blank, your median search time was ": "自分の探索時間の中央値は、ブランク画面ありで ",
        " s; without it, ": " s、なしで ",
        " s, that is ": " s でした。ブランク画面ありのほうが ",
        " s longer.": " s 長くなりました。",
        " s shorter.": " s 短くなりました。",
        " s, the same.": " s と、同じでした。",
        "With the blank, you did not find most changes correctly within 30 s (median at the time limit); without it, ": "ブランク画面ありでは、変化の大半を 30 s 以内に正しく見つけられませんでした（中央値は制限時間）。ブランク画面なしの中央値は ",
        " s, that is at least ": " s でした。ブランク画面ありのほうが少なくとも ",
        "Your comparison needs more valid pictures: at least 4 valid pictures with and without the blank, and at least 4 changes found correctly without the blank.": "比較するには、分析に使える画像が足りません。ブランク画面ありとなしで、分析に使える画像がそれぞれ 4 枚以上必要です。さらに、ブランク画面なしで 4 つ以上の変化を正しく見つけている必要があります。",
        "This device had seen these pictures in an earlier round. Your values are shown here; they do not count towards the class result.": "この端末では、これらの画像が以前の回にも表示されています。値はここに表示されますが、クラスの結果には含まれません。",
        // the lecturer panel "Show the scenes" (localised with the summary section)
        "Central objects": "中心的な物",
        "Marginal details": "周辺的な物",
        "with the blank: ": "ブランク画面あり： ",
        "without the blank: ": "ブランク画面なし： ",
        " s · ": " s · ",
        " % found (n = ": "% が発見 (n = ",
        "The scenes differ a lot; the comparison of central objects and marginal details rests on exactly these twelve drawings.": "場面によって大きな違いがあります。中心的な物と周辺的な物の比較は、この 12 枚の絵だけから計算したものです。",
        "Play with the blank": "ブランク画面ありで再生",
        "Play without the blank": "ブランク画面なしで再生",
        "Stop": "停止",
        "Show the change": "変化を表示",
        "Back to all scenes": "場面の一覧に戻る",
        "Playback with the blank flickers about two and a half times per second. Announce it; anyone sensitive can look away.": "ブランク画面ありで再生すると、画像が 1 秒に約 2.5 回ちらつきます。再生の前に学生に知らせてください。ちらつきに敏感な人は、画面から目をそらすことができます。",
        // the scenes' names (the material table)
        "Kitchen": "キッチン",
        "Harbour": "港",
        "Street": "通り",
        "Market": "市場",
        "Living room": "リビング",
        "Farm": "農場",
        "Workshop": "作業場",
        "Station": "駅",
        "Beach": "海辺",
        "Playground": "公園"
    })
} satisfies TaskRuntimeCopyEntry
