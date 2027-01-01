import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, "Markierung
// erfasst", "Keine Markierung erfasst", the practice hint "Klicke oder
// tippe direkt auf die Linie", the main part's introduction) in its
// du-form; the field and the lines carry no words.
export default {
    instructions: section({
        "Mark the Middle": "真ん中に印をつける",
        // the specification's instruction, verbatim
        "Mark the middle of the line as precisely as you can. Click or tap there once. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "線の真ん中に、できるだけ正確に印をつけてください。真ん中だと思うところを 1 回クリックまたはタップします。すべての線で、同じ手と同じ入力方法を使ってください。大切なのは自分の見積もりです。特に急ぐ必要はありません。",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds. Only your first click or tap on the line counts, and it cannot be corrected. In a classroom session, the explanation and results appear after the instructor releases them.": "線が出る前に、毎回「準備完了」を押して離してください。その少しあとに線が現れ、最長 10 秒間表示されます。回答になるのは線の上の最初のクリックまたはタップだけで、修正はできません。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        // 1.1: the adjustable marker (the default marking)
        "Mark the middle of the line as precisely as you can. Tap or click there; a marker appears. You can drag the marker or tap again to move it. Then choose “Confirm”. Use the same hand and the same input method for all lines. What counts is your estimate; you do not need to be particularly fast.": "線の真ん中に、できるだけ正確に印をつけてください。真ん中だと思うところをタップまたはクリックすると、印が現れます。印は、ドラッグするか、もう一度タップして動かせます。決まったら「確定」を押してください。すべての線で、同じ手と同じ入力方法を使ってください。大切なのは自分の見積もりです。特に急ぐ必要はありません。",
        "Before each line, press “Ready” and let go; the line appears a moment later and stays for up to 10 seconds until your first tap or click. After that you have up to 20 seconds to confirm. In a classroom session, the explanation and results appear after the instructor releases them.": "線が出る前に、毎回「準備完了」を押して離してください。その少しあとに線が現れ、最初のタップまたはクリックまで最長 10 秒間表示されます。そのあと、20 秒以内に確定してください。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "4 practice lines, then 24 lines": "練習の線 4 本、続けて線 24 本"
    }),
    runner: section({
        // the start screen
        "For this task you need a mouse, a touchpad, a pen or a touchscreen.": "この課題には、マウス、タッチパッド、ペン、またはタッチスクリーンが必要です。",
        "Before each line, press “Ready” and let go; the line appears a moment later. Mark its middle with one click or tap. First 4 practice lines, then 24 lines.": "線が出る前に、毎回「準備完了」を押して離してください。その少しあとに線が現れます。1 回のクリックまたはタップで、真ん中に印をつけてください。はじめに練習の線が 4 本、続けて 24 本あります。",
        "Before each line, press “Ready” and let go; the line appears a moment later. Tap or click its middle. A marker appears; you can move it, then choose “Confirm”. First 4 practice lines, then 24 lines.": "線が出る前に、毎回「準備完了」を押して離してください。その少しあとに線が現れます。線の真ん中をタップまたはクリックすると、印が現れます。印は動かせます。決まったら「確定」を押してください。はじめに練習の線が 4 本、続けて 24 本あります。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        // the status line
        "Practice ": "練習 ",
        " of 4": " / 4",
        "Line ": "線 ",
        " of 24": " / 24",
        "Marking recorded": "印が記録されました",
        "No marking recorded": "印は記録されませんでした",
        "Click or tap directly on the line": "線の上を直接クリックまたはタップしてください",
        "Scroll or zoom out until the whole grey field is visible, then press Ready again.": "灰色の部分全体が見えるまで、スクロールするか表示を縮小してください。そのあと、もう一度「準備完了」を押してください。",
        // the field and its button (also the preview on the instructions page)
        "Task field": "課題画面",
        "Ready": "準備完了",
        // 1.1: the row below the field (the first practice line, then "Confirm")
        "Tap the line, move the marker if needed, then confirm.": "線をタップし、必要なら印を動かしてから、確定してください。",
        "Confirm": "確定",
        // the screens
        "Now 24 lines follow. There is no feedback on accuracy.": "続けて、線が 24 本あります。正確さは表示されません。",
        "Start": "開始",
        "The task paused because the window size, the zoom or the orientation changed while a line was shown. This line is not counted. Keep the device still and continue when you are ready.": "線の表示中にウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この線は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background while a line was shown. This line is not counted. Continue when you are ready.": "線が出ているあいだにページが表示されていなかったため、課題を一時停止しました。この線は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "Continue": "続ける",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Line bisection: midpoint and lateral bias": "線分二等分課題：中点と左右の偏り",
        "You skipped the task. Your participation is counted.": "課題をスキップしました。参加者数には含まれます。",
        "Your mean deviation from the true middle:": "実際の中点からのずれは、線の長さに対して平均",
        "% of the line length": "% でした",
        "(a leftward deviation in this round).": "（今回は左へのずれ）。",
        "(a rightward deviation in this round).": "（今回は右へのずれ）。",
        "(no lateral deviation in this round).": "（今回は左右のずれなし）。",
        "This describes this run only. It shows neither neglect of one side of space nor any other neuropsychological characteristic.": "この値は今回の結果だけを表しています。半側空間無視や、そのほかの神経心理学的な特徴を示すものではありません。",
        "No complete result for this run: for each combination of line length and position, at least 3 of 4 valid markings are needed, at least one of them after Ready on the left and one after Ready on the right.": "今回は完全な結果が得られませんでした。線の長さと位置の組み合わせごとに、4 つのうち 3 つ以上の有効な印が必要です。そのうち、「準備完了」ボタンが左にあったときの印と、右にあったときの印が、それぞれ 1 つ以上必要です。",
        "Signed deviation": "符号つきのずれ",
        "of the line length; minus = left": "線の長さに対する割合、マイナス = 左",
        "Absolute inaccuracy": "ずれの大きさ",
        "of the line length, without direction": "線の長さに対する割合、方向は区別しない",
        "120 px lines": "120 px の線",
        "180 px lines": "180 px の線",
        "240 px lines": "240 px の線",
        "signed deviation": "符号つきのずれ",
        "Valid markings:": "有効な印：",
        "of 24; no marking within 10 s:": "/ 24、10 秒以内に印なし：",
        "; technically interrupted:": "、技術的な理由による中断：",
        "The percentages refer to the length of each line on your screen; screen pixels are not centimetres.": "パーセントは、画面上のそれぞれの線の長さに対する割合です。画面のピクセルはセンチメートルではありません。"
    })
} satisfies TaskRuntimeCopyEntry
