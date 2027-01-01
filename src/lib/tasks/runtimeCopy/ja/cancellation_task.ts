import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the sentence for
// too little room) verbatim in its du-form; the other screens, the
// resolution, the result view and the panel are drafted (for review)
export default {
    instructions: section({
        "Cross Out the Circles": "丸に印をつける",
        // the specification's instruction, verbatim
        "Find all circles that are open at the top and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "上が開いている丸をすべて見つけて、タップまたはクリックしてください。印をつけた丸には、斜線が残ります。できるだけ見落としのないように探してください。終わったら「完了」を押してください。フィールドは、長くても 1 分で終わります。",
        "Every new tap or click marks one circle; tapping it again does not remove the mark. In the two search fields there is no feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "タップまたはクリックするたびに、丸に 1 つずつ印がつきます。もう一度タップしても、印は消えません。2 つの探索フィールドでは、正解かどうかは表示されません。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "1 practice field (up to 30 s), then 2 search fields (up to 60 s each)": "練習フィールド 1 つ（最長 30 秒）、続いて探索フィールド 2 つ（各最長 60 秒）",
        // v0.20.9: the closed set (the specification's instruction with its own target) and the wide field
        "Find all closed circles (circles without a gap) and tap or click them. Circles you have marked stay crossed out. Search as completely as you can. When you are done, choose “Done”. The field ends after one minute at the latest.": "閉じた丸（切れ目のない丸）をすべて見つけて、タップまたはクリックしてください。印をつけた丸には、斜線が残ります。できるだけ見落としのないように探してください。終わったら「完了」を押してください。フィールドは、長くても 1 分で終わります。",
        "The search fields are wide. If you use a phone, turn it to landscape.": "探索フィールドは横長です。スマートフォンの場合は、横向きにしてください。"
    }),
    runner: section({
        // the preview on the instructions page
        "Target: open at the top": "ターゲット：上が開いた丸",
        "Target: closed": "ターゲット：閉じた丸",
        "Not a target": "ターゲットではない丸",
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "この課題には、マウス、タッチパッド、ペン、またはタッチスクリーンが必要です。",
        "First a practice field with 12 circles (up to 30 s), then two search fields with 60 circles each (up to 60 s each). Every circle you tap or click stays crossed out.": "はじめに丸が 12 個の練習フィールド（最長 30 秒）、続いて丸が 60 個ずつの探索フィールドが 2 つあります（各最長 60 秒）。タップまたはクリックした丸には、斜線が残ります。",
        // the specification's sentence for too little room, verbatim
        "The whole search field must be visible. Enlarge the window or turn your device.": "探索フィールド全体が見えている必要があります。ウィンドウを大きくするか、端末を回転してください。",
        // v0.20.9: the closed set's target on the start screen; the wide field in a window higher than wide
        "The targets are the closed circles, the circles without a gap.": "ターゲットは閉じた丸、つまり切れ目のない丸です。",
        "The wide search field needs more width. Widen the window or turn your device to landscape.": "横長の探索フィールドを表示するには、幅が足りません。ウィンドウの幅を広げるか、端末を横向きにしてください。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the field
        "Practice": "練習",
        "Field ": "フィールド ",
        " of 2": " / 2",
        "Done": "完了",
        "Search field": "探索フィールド",
        "The time for this field is up.": "このフィールドの時間が終わりました。",
        // the practice resolution
        "Resolution of the practice field": "練習フィールドの答え",
        " of 4 targets found": " / 4 個のターゲットを見つけました",
        "target found": "見つけたターゲット",
        "target left out": "見落としたターゲット",
        "circle marked without a target": "ターゲットではないのに印をつけた丸",
        "Continue": "続ける",
        // the screens
        "Now two search fields follow, without feedback. Choose “Done” when you are finished; after 60 seconds a field ends by itself.": "次は探索フィールドが 2 つ続きます。正解かどうかは表示されません。終わったら「完了」を押してください。60 秒たつと、フィールドは自動的に終わります。",
        "Start": "開始",
        "Short break – about 5 seconds are recommended. Continue when you are ready.": "短い休憩です。5 秒ほど休むことをおすすめします。準備ができたら続けてください。",
        "Recommended pause: ": "休憩の目安： ",
        "The practice field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). The task goes on without the resolution.": "練習フィールドは、技術的な理由で中断されました（ページが表示されていなかったか、ウィンドウ、ズーム、または端末の向きが変わりました）。答えは表示せずに先へ進みます。",
        "This field was interrupted for technical reasons (the page was in the background, or the window, the zoom or the orientation changed). It is not replaced.": "このフィールドは、技術的な理由で中断されました（ページが表示されていなかったか、ウィンドウ、ズーム、または端末の向きが変わりました）。やり直しはありません。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        // the colon that code puts after a number or a name ("Row 3, column 4: marked") is a text of
        // its own, so a language can write it with a space before it (French)
        ": ": "： ",
        "Cancellation task: visualizing search paths": "抹消課題：探索経路の可視化",
        "You skipped the task. Your participation is counted.": "課題をスキップしました。参加者数には含まれます。",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Your hit share over both fields:": "2 つのフィールドで見つけたターゲットの割合：",
        "% of the targets (both fields with equal weight).": "%（2 つのフィールドに同じ重みをつけた平均値）。",
        "Only one field ended regularly. Its hit share:": "正常に終了したフィールドは 1 つだけでした。そのフィールドで見つけたターゲットの割合：",
        "% of the 20 targets of that field. A summary over both fields needs two regularly ended fields.": "%（ターゲットは 20 個）。2 つのフィールドをまとめた結果には、正常に終了したフィールドが 2 つ必要です。",
        "No field ended regularly, so there is no result for this run.": "正常に終了したフィールドがないため、今回の結果はありません。",
        "You left out no target in either field. That is common in this task (a ceiling effect); what stays informative is the order of your selections.": "どちらのフィールドでも、ターゲットの見落としはありませんでした。この課題ではよくあることです（天井効果）。その場合も、丸を選んだ順番は参考になります。",
        // v0.20.9: the closed set's false marks by gap
        "Circles you marked without a target:": "ターゲットではないのに印をつけた丸：",
        "open on the left,": "個（左側が開いた丸）、",
        "open on the right.": "個（右側が開いた丸）。",
        "The selection path shows the order of your selections, not your eye movements. These self-made fields are not a clinical test.": "選択の経路は、丸を選んだ順番を示すもので、眼球運動ではありません。このフィールドは授業用に作成したもので、臨床検査ではありません。",
        "Show larger": "拡大表示",
        "Show smaller": "縮小表示",
        // the legend of the path
        "first selection of a target": "ターゲットの最初の選択",
        "circle marked without a target": "ターゲットではないのに印をつけた丸",
        "revisit": "再選択",
        "target left out": "見落としたターゲット",
        // one field
        "Field ": "フィールド ",
        "This field was not reached.": "このフィールドには進みませんでした。",
        "This field was interrupted for technical reasons and is not evaluated.": "このフィールドは技術的な理由で中断されたため、分析されません。",
        "Targets found": "見つけたターゲット",
        "of 20": "20 個中",
        "Targets left out": "見落としたターゲット",
        "left ": "左 ",
        " · right ": " · 右 ",
        "Side measure": "左右差",
        "left out on the left − on the right": "左の見落とし − 右の見落とし",
        "Marked without a target": "誤ったマーク",
        "of 40": "40 個中",
        "Revisits": "再選択",
        "immediately ": "直後 ",
        " · later ": " · あとから ",
        "Presses beside the circles": "丸の外を押した回数",
        "Time": "時間",
        "ended with “Done”": "「完了」で終了",
        "ended after 60 s (no time to completion)": "60 秒で終了（探し終えるまでの時間は不明）",
        "First search side": "最初に探した側",
        "left": "左",
        "right": "右",
        "not determinable": "判定不能",
        // the playback of the path
        "Step back": "1 つ戻る",
        "Step forward": "1 つ進む",
        "Play": "再生",
        "Pause": "一時停止",
        "Show all": "すべて表示",
        "Step ": "ステップ ",
        " of ": " / ",
        "Further presses not in the record:": "記録に含まれないその後の操作：",
        "All steps as a list": "すべてのステップの一覧",
        "Row ": "行 ",
        ", column ": "、列 ",
        "target, first selection": "ターゲット、最初の選択",
        "no target, marked": "ターゲット以外、印あり",
        "revisit (immediately)": "再選択（直後）",
        "revisit (later)": "再選択（あとから）",
        "beside the circles": "丸の外",
        // the panel "Cell map and search paths" (after the reveal)
        "No complete search fields yet.": "最後まで終わった探索フィールドは、まだありません。",
        "Cell map": "位置別マップ",
        // the cell map's table for screen readers ("Row " stands above)
        "Column ": "列 ",
        "no target": "ターゲットなし",
        "For this summary, two regularly ended fields per person are needed.": "この集計には、正常に終了したフィールドが 1 人につき 2 つ必要です。",
        "Share of the targets found at each grid position (%), over both fields of the persons with two regularly ended fields; n = the targets that stood there. Empty positions held no target.": "各位置で見つかったターゲットの割合（%）です。正常に終了したフィールドが 2 つある参加者について、両方のフィールドを集計しています。n はその位置にあったターゲットの数です。空欄の位置にはターゲットがありませんでした。",
        "Search paths (anonymous)": "探索経路（匿名）",
        "Single search paths are offered from 3 persons with a regularly ended field.": "個別の探索経路は、正常に終了したフィールドのある参加者が 3 人以上になると選べます。",
        // the choice of a path: the letters in a list, "Choose" first
        "Search path": "探索経路",
        "Choose": "選択",
        "Choose a search path to show it. Nothing is shown before.": "探索経路を選ぶと表示されます。選ぶまでは何も表示されません。",
        "This field did not end regularly.": "このフィールドは正常に終了しませんでした。",
        "The selection path shows the order of the selections, not eye movements.": "選択の経路は、丸を選んだ順番を示すもので、眼球運動ではありません。",
        // more than 60 persons (or very long logs): the paths beyond the cap
        "Not offered (the list is capped): ": "一覧に含まれないもの（件数に上限があります）： "
    })
} satisfies TaskRuntimeCopyEntry
