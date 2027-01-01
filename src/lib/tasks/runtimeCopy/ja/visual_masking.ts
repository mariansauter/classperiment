import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (the instruction, the labels
// oben / rechts / unten / links, the feedback "Passend" / "Dieses T war
// zu sehen", "Keine Antwort erfasst") in its du-form; the screens follow
// the Gabor patches and the Sperling partial report.
export default {
    instructions: section({
        "Recognising Brief Shapes": "一瞬の図形を見分ける",
        // the specification's instruction, verbatim
        "Look at the dot in the middle. A T will appear briefly. Remember which way its crossbar points. Lines may appear afterwards. Then choose the matching T. Decide even if you are unsure.": "画面の中央の点を見てください。T が一瞬だけ表示されます。T の横棒がどちら側にあるかを覚えてください。そのあとに線の模様が現れることがあります。続けて、同じ T を選んでください。はっきりわからないときも、どれか 1 つを選んでください。",
        "Four answer fields show the T in its four directions: 1 up, 2 right, 3 down, 4 left. Press the digit or tap the field; you have up to 2 seconds, and the first choice counts.": "4 つの回答ボタンには、横棒の位置が違う T が示されます：1 上、2 右、3 下、4 左。数字キーを押すか、ボタンをタップしてください。制限時間は 2 秒で、最初に選んだものが回答になります。",
        "First you practise 8 times with feedback. In a classroom session, the explanation and results appear after the instructor releases them.": "はじめに練習が 8 試行あり、回答するたびに正解が表示されます。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "8 practice trials, then 64 trials in 2 blocks": "練習 8 試行、本番 64 試行（2 ブロック）"
    }),
    runner: section({
        // the example on the instructions page
        "A T (crossbar up)": "T（横棒が上）",
        "Lines that may follow": "あとに現れることがある線",
        // the answer fields (the specification's labels)
        "up": "上",
        "right": "右",
        "down": "下",
        "left": "左",
        "Answer fields": "回答ボタン",
        // the start screen and the status line
        "Place your device on a steady surface. Keep the brightness and the display settings unchanged during the task.": "端末を安定した場所に置いてください。課題のあいだは、明るさと画面表示の設定を変えないでください。",
        "Start 8 practice trials": "練習 8 試行を始める",
        "Skip task": "課題をスキップ",
        "Get ready …": "まもなく始まります…",
        "Practice trial ": "練習試行 ",
        " of 8": " / 8",
        "Trial ": "試行 ",
        " of 64": " / 64",
        // the practice feedback and the timeout note (the specification's words)
        "A match": "正解",
        "This T was shown": "表示されたのはこの T です",
        "This T was shown:": "表示された T の横棒の位置：",
        "No answer recorded": "回答は記録されませんでした",
        // the screens
        "The practice is over. 64 trials follow, with a short break after 32, now without feedback.": "練習が終わりました。続けて 64 試行を行います。32 試行のあとに短い休憩があります。ここからは、正解は表示されません。",
        "Start 64 trials": "64 試行を始める",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        // the display check below 50 frames per second
        "The brief display could not be shown reliably just now. Close other active windows or try the task on another device.": "いま、T を一瞬だけ正確に表示することができませんでした。使用中のほかのウィンドウを閉じるか、別の端末で課題を試してください。",
        "Turn off power-saving mode.": "省電力モードをオフにしてください。",
        "Try again": "もう一度試す",
        "Skip today": "今回はスキップ",
        // the irregular-display notice before the next part (drafted, no refusal)
        "The brief display ran irregularly just now. Close other windows, turn off power-saving mode and keep this page in front.": "いま、T の表示時間が不規則になりました。ほかのウィンドウを閉じ、省電力モードをオフにして、このページを前面に表示したままにしてください。",
        "Continue when you are ready.": "準備ができたら続けてください。",
        // the platform's pause texts
        "The task paused because the window size, the zoom or the orientation changed during a trial. This trial is not counted. Keep the device still and continue when you are ready.": "試行の途中でウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。この試行は結果に含まれません。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. This trial is not counted. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。この試行は結果に含まれません。準備ができたら続けてください。",
        "The task paused because the window size, the zoom or the orientation changed. Keep the device still and continue when you are ready.": "ウィンドウの大きさ、ズーム、または端末の向きが変わったため、課題を一時停止しました。端末を動かさずに、準備ができたら続けてください。",
        "The task paused because the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "To continue, set the zoom back to how it was when this block began.": "続けるには、ズームをこのブロックの開始時の状態に戻してください。",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Visual masking: backward pattern mask": "視覚マスキング：逆向パターンマスク",
        "You skipped the task.": "課題をスキップしました。",
        "Your participation is counted.": "参加者数には含まれます。",
        "Correct identifications without a mask:": "正答率は、マスクなしの条件で",
        ", with the mask right after the T (ISI 0):": "、T の直後にマスクが現れる条件（ISI 0）で",
        ". Your difference:": "でした。差は",
        "points. The values describe this run only.": "ポイントです。この値は今回の結果だけを表しています。",
        "The display showed fewer than 50 frames per second, so the brief T could not be shown reliably and the task ended early.": "画面の表示が 1 秒あたり 50 フレーム未満だったため、T を一瞬だけ正確に表示することができず、課題は途中で終了しました。",
        "For a comparison, at least 12 valid answers are needed in each condition, at least 2 for each direction.": "比較するには、各条件に 12 件以上の有効回答が必要です。そのうち、T の向きごとに 2 件以上が必要です。",
        "The task was ended early.": "課題は途中で終了しました。",
        "Difference": "差",
        "points": "ポイント",
        "without a mask minus ISI 0": "マスクなし − ISI 0",
        "Valid answers": "有効回答数",
        "of": "/",
        "No answer in time": "時間切れ",
        "Technical failures": "技術的な除外",
        "Your answers per condition: share correct, valid answers out of the trials shown, no answer within 2 seconds, technically invalid trials (ISI: the interval from the end of the T to the mask).": "条件ごとの自分の結果：正答率、表示された試行のうちの有効回答数、2 秒以内に回答がなかった試行、技術的な理由で除外された試行（ISI：T が消えてからマスクが現れるまでの間隔）。",
        "Condition": "条件",
        "Correct": "正答率",
        "Valid": "有効",
        "No answer": "時間切れ",
        "Technical": "除外",
        "No mask": "マスクなし",
        // the ISI names stay the same in German
        "ISI 0 ms": "ISI 0 ms",
        "ISI 50 ms": "ISI 50 ms",
        "ISI 150 ms": "ISI 150 ms",
        "With four answer options, guessing alone gives about 25 % correct answers. The share of a condition is the mean of its four directions; answers after 2 seconds and technically invalid trials are not counted.": "選択肢が 4 つなので、勘だけで答えても正答率は約 25% になります。各条件の正答率は、4 つの向きの正答率の平均値です。2 秒を過ぎた回答と、技術的な理由で除外された試行は含まれません。"
    })
} satisfies TaskRuntimeCopyEntry
