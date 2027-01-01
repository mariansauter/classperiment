import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, introduction, start
// button, "Betrachtungsphase", question, anchors, buttons, progress line,
// personal failure note) in its lower-case du-form; the room sentence
// comes from the page's shared notice (pages.task.space).
export default {
    instructions: section({
        "Looking at shapes": "図形を見る",
        "First you will see a short sequence of abstract shapes. Look at the shapes attentively; you do not need to click anything or memorise anything. Afterwards you will rate some shapes based on your personal impression. There are no right or wrong ratings. The explanation and the class results appear after the shared reveal.": "はじめに、抽象的な図形が短時間続けて表示されます。図形をよく見てください。クリックしたり覚えたりする必要はありません。そのあと、いくつかの図形を自分の印象で評価してください。評価に正解や不正解はありません。解説とクラスの結果は、教員が表示の操作をしたあとに現れます。",
        "About one minute of looking, then 12 ratings": "約 1 分間図形を見て、続けて 12 回の評価"
    }),
    runner: section({
        "Abstract shape": "抽象的な図形",
        "The viewing phase takes about one minute. Keep this page in front during it; you do not need to click anything.": "図形の表示は約 1 分間続きます。その間は、このページを前面に表示したままにしてください。クリックする必要はありません。",
        "Start looking at the shapes": "図形を見始める",
        "Viewing phase": "図形の表示",
        "The viewing phase was interrupted because a shape was not shown for the planned time.": "図形が予定どおりの時間で表示されなかったため、図形の表示が中断されました。",
        "The viewing phase was interrupted because the page was in the background or another window was in front.": "ページが表示されていなかったか、別のウィンドウが前面にあったため、図形の表示が中断されました。",
        "The viewing phase was interrupted because the window size, the zoom or the orientation changed.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、図形の表示が中断されました。",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase continues with the next shapes. Continue when you are ready.": "課題は最後まで続けられますが、今回の回答はクラスの比較に含まれません。図形の表示は、次の図形から続きます。準備ができたら続けてください。",
        "You can finish the task, but this run is not part of the class comparison. The viewing phase is over; the ratings follow. Continue when you are ready.": "課題は最後まで続けられますが、今回の回答はクラスの比較に含まれません。図形の表示は終わりました。次は評価です。準備ができたら続けてください。",
        "Continue": "続ける",
        "The viewing phase is over.": "図形の表示は終わりました。",
        "Now you will rate shapes based on your personal impression: 1 means you do not like the shape at all, 4 means medium, 7 means you like it very much. There are no right or wrong ratings.": "次に、図形を自分の印象で評価してください。1 は「まったく好きではない」、4 は「中くらい」、7 は「とても好き」です。評価に正解や不正解はありません。",
        "An example, not part of the task: if you liked this triangle very much, you would choose 7; not at all, 1; somewhere in between, a value in the middle.": "例（課題には含まれません）：この三角形がとても好きなら 7、まったく好きでなければ 1、その間なら中間の値を選びます。",
        "You can change a value until you save it. Saved ratings cannot be changed.": "値は、保存するまで変更できます。保存した評価は変更できません。",
        "Start rating": "評価を始める",
        "Rating ": "評価 ",
        " of 12": " / 12",
        "How much do you like this shape?": "この図形はどのくらい好きですか？",
        "I do not like it at all": "まったく好きではない",
        "medium": "中くらい",
        "I like it very much": "とても好き",
        "Save rating": "評価を保存",
        "Skip this shape": "この図形をスキップ",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Mere exposure: repetition and liking": "単純接触効果：反復と好意度",
        "Your ratings": "自分の評価",
        "This device had already started this task in this session. Such a run is counted apart and is not part of the class results.": "この端末では、このセッションでこの課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Your run contains missing ratings or an interrupted viewing phase. Your individual ratings remain visible; no reliable comparison of the repetition levels is calculated from them.": "今回は、評価されていない図形があったか、図形の表示が中断されました。一つひとつの評価は表示されますが、表示回数による比較は、信頼できる値にならないため計算されません。",
        "Difference: 8 − 0 previous presentations": "差：事前の表示 8 回 − 0 回",
        "scale points": "点",
        "mean liking, scale 1 to 7": "好意度の平均値、1〜7 の尺度",
        "Shown 0 times before": "事前の表示 0 回",
        "Shown 2 times before": "事前の表示 2 回",
        "Shown 8 times before": "事前の表示 8 回",
        "mean of 4 ratings": "4 つの評価の平均値",
        "Ratings given: ": "評価した数： ",
        " of 12": " / 12",
        " · skipped: ": " · スキップ： ",
        "A positive difference means that you liked the shapes you had seen eight times before more than the shapes that were new when you rated them. With four shapes per level a single run varies a lot; the class comparison says more. This short task allows no conclusion about how easily an individual person is influenced.": "差が正の値のときは、事前に 8 回見た図形のほうが、評価のときに初めて見た図形よりも好まれたことを意味します。表示回数ごとの図形は 4 つだけなので、1 回の結果は大きく変動します。クラス全体で比べるほうが、多くのことがわかります。この短い課題から、一人ひとりがどのくらい影響を受けやすいかはわかりません。",
        "Show the twelve shapes with your ratings": "12 個の図形と自分の評価を表示",
        "The numbers of presentations are the planned ones; your viewing phase was interrupted.": "表示回数は予定の回数です。今回は図形の表示が中断されました。",
        "Not shown before (new when rated)": "事前の表示なし（評価のときに初めて見た図形）",
        "your rating: ": "自分の評価： ",
        "skipped": "スキップ",
        "not reached": "未実施",
        "Group ": "グループ ",
        "How often each group was shown before the rating, by material rotation (every person had one rotation)": "評価の前に各グループの図形が表示された回数（図形のローテーション別、参加者 1 人につきローテーションは 1 つ）",
        "Rotation": "ローテーション"
    })
} satisfies TaskRuntimeCopyEntry
