import { section, type TaskRuntimeCopyEntry } from "../types"

// The specification's German sentences (title, intro, the size-check
// message, the question, "Gesehen" / "Nicht gesehen", the instruction
// before the test, the insufficiency line and the resolution) in its
// wording with lower-case du; the object names are German on every device
export default {
    instructions: section({
        // the specification's neutral title and intro, verbatim (lower-case du)
        "A Room and Its Objects": "部屋と物",
        "Look at the room carefully. A few short tasks follow.": "部屋をよく見てください。そのあと、短い課題がいくつか続きます。",
        // the size check takes its buttons only; F and J answer the digits and the objects (the keys only where a keyboard is likely)
        "First a short size check shows how large the room will appear; answer it with the buttons on the screen.": "はじめに、部屋がどのくらいの大きさで表示されるかを確認します。画面のボタンで答えてください。",
        "Later you answer with two buttons on the screen or with the keys F and J.": "そのあとは、画面の 2 つのボタン、または F キーと J キーで答えます。",
        "Later you answer with two buttons on the screen.": "そのあとは、画面の 2 つのボタンで答えます。",
        "Keep this page in front while the room is shown: if the page is hidden, another window comes to the front or the view changes, the run ends. In a classroom session, the explanation and results appear after the instructor releases them.": "部屋が表示されているあいだは、このページを前面に表示したままにしてください。ページが隠れたり、別のウィンドウが前面に出たり、画面の表示が変わったりすると、課題はそこで終了します。授業のセッションでは、解説と結果は、教員が表示の操作をしたあとに現れます。",
        "A size check, a room for 30 seconds, then a few short tasks": "大きさの確認、部屋の表示 30 秒、続けて短い課題がいくつか"
    }),
    runner: section({
        "Seen: left button. Not seen: right button.": "見た：左のボタン。見ていない：右のボタン。",
        "Not seen: left button. Seen: right button.": "見ていない：左のボタン。見た：右のボタン。",
        "Seen: left button or F. Not seen: right button or J.": "見た：左のボタンまたは F キー。見ていない：右のボタンまたは J キー。",
        "Not seen: left button or F. Seen: right button or J.": "見ていない：左のボタンまたは F キー。見た：右のボタンまたは J キー。",
        // the size check
        "Before the start: a short size check.": "始める前に、表示の大きさを確認します。",
        "The room will be shown at this size. Can you clearly make out both objects?": "部屋はこの大きさで表示されます。2 つの物はどちらもはっきり見えますか？",
        // the specification's message, verbatim (lower-case du)
        "Please use a larger view or turn your device.": "表示を大きくするか、端末を回転してください。",
        "Please zoom the page back to its normal size before you start.": "始める前に、ページのズームを通常の大きさに戻してください。",
        "I can clearly make out both": "どちらもはっきり見える",
        "Not clearly": "はっきり見えない",
        // the screen before the picture
        "The room will now be shown for 30 seconds. Look at it carefully.": "これから部屋が 30 秒間表示されます。よく見てください。",
        "Then ten digits follow, one every 3 seconds. Decide for each digit whether it is even or odd.": "そのあと、数字が 3 秒ごとに 1 つずつ、全部で 10 個表示されます。それぞれの数字が偶数か奇数かを答えてください。",
        "Even: left button or F. Odd: right button or J.": "偶数：左のボタンまたは F キー。奇数：右のボタンまたは J キー。",
        "Even: left button. Odd: right button.": "偶数：左のボタン。奇数：右のボタン。",
        "Keep this page in front while the room is shown; otherwise the run ends.": "部屋が表示されているあいだは、このページを前面に表示したままにしてください。そうしないと、課題はそこで終了します。",
        "Show the room": "部屋を表示",
        // the picture's neutral accessible name
        "Picture of a room": "部屋の絵",
        // the digits
        "Even or odd?": "偶数ですか、奇数ですか？",
        "even": "偶数",
        "odd": "奇数",
        // the test
        "Object ": "物 ",
        " of 16": " / 16",
        // the specification's question and buttons
        "Was this object visible in the picture?": "絵の中で、この物を見ましたか？",
        "Seen": "見た",
        "Not seen": "見ていない",
        // the specification's instruction before the test, verbatim (lower-case du)
        "Decide for each object whether it was visible in the picture. Answer from memory. You cannot look at the picture again now.": "それぞれの物が絵の中にあったかどうかを、記憶をもとに答えてください。いまから絵を見直すことはできません。",
        "You have up to 6 seconds for each object.": "制限時間は、1 つの物につき 6 秒です。",
        "Start": "開始",
        // the neutral pages after an interruption
        "The page was in the background or another window was in front. This object is not counted and will not be shown again. Continue when you are ready.": "ページが表示されていなかったか、別のウィンドウが前面にありました。この物は結果に含まれず、もう一度表示されることもありません。準備ができたら続けてください。",
        "Continue": "続ける",
        "Run interrupted": "課題が中断されました",
        "While the room was shown, the page was hidden, another window came to the front or the view changed. This run is saved as interrupted and is not part of the class results; the room will not be shown again.": "部屋の表示中に、ページが隠れたか、別のウィンドウが前面に出たか、画面の表示が変わりました。今回の回答は中断されたものとして保存され、クラスの結果には含まれません。部屋がもう一度表示されることはありません。",
        "OK": "OK",
        "Done. Thank you.": "これで終わりです。ありがとうございました。"
    }),
    summary: section({
        "Schema-guided scene memory: what was in the office?": "スキーマと情景記憶：オフィスに何があったか",
        "Run interrupted: while the room was shown, the page was hidden, another window came to the front or the view changed. This run is not evaluated and is not part of the class results.": "課題が中断されました。部屋の表示中に、ページが隠れたか、別のウィンドウが前面に出たか、画面の表示が変わったためです。今回の回答は分析されず、クラスの結果には含まれません。",
        "This run repeats an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "Your difference in false recognitions (missing office-typical minus missing unusual objects): ": "絵になかった物を「見た」と答えた割合の差（オフィスによくある物 − 珍しい物）： ",
        " points.": " ポイント。",
        "With four objects per kind, this value moves in coarse steps and is very uncertain.": "それぞれの種類に物は 4 つだけなので、この値は大きな刻みで変わり、かなり不確かです。",
        // the specification's sentence, verbatim
        "Answers to several objects are missing for the comparison.": "いくつかの物への回答が欠けているため、比較できません。",
        // the four cells
        "In the picture: judged as seen": "絵にあった物：「見た」と答えた数",
        "Not in the picture: judged as seen": "絵になかった物：「見た」と答えた数",
        "Office-typical objects": "オフィスによくある物",
        "Unusual objects": "珍しい物",
        " of ": " / ",
        "no valid answer": "有効な回答なし",
        "No answer in time:": "時間切れ：",
        " of 16": " / 16",
        "Not counted after an interruption:": "中断のため結果に含まれない回答：",
        // the specification's resolution, verbatim; both pictures (also the projector panel) and the solution by form
        "The two pictures contained different objects. This makes it possible to compare, for each object, how often it was remembered when it was actually present or absent.": "2 つの絵には、違う物が描かれていました。そのため、それぞれの物について、実際にあったときとなかったときに「見た」と答えた割合を比べられます。",
        "Picture A": "絵 A",
        "Picture B": "絵 B",
        "your picture": "自分が見た絵",
        "Office-typical: ": "オフィスによくある物： ",
        "Unusual: ": "珍しい物： ",
        "Object": "物",
        "In picture": "絵",
        "Shaded rows: objects in your picture. Bold answers: judged as seen although the object was missing from your picture.": "色のついた行：自分が見た絵にあった物。太字の回答：自分が見た絵になかったのに「見た」と答えた物。",
        "Your answer": "自分の回答",
        "office-typical": "よくある物",
        "unusual": "珍しい物",
        "Seen": "見た",
        "Not seen": "見ていない",
        "No answer in time": "時間切れ",
        "Not counted (interruption)": "結果に含まれない（中断）",
        "not asked": "未出題"
    })
} satisfies TaskRuntimeCopyEntry
