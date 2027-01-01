import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "部屋を選ぶ",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "シェアハウスの部屋を探していると想像してください。これから、部屋を 4 回選びます。どの部屋にも 4 つの情報があります。1 か月の家賃（€、光熱費込み）、大学までの時間（分）、部屋の広さ（m²）、明るさ（1 = 暗い、5 = とても明るい）です。情報は隠れています。マスをタップまたはクリックすると開き、別のマスを開くまで表示されたままになります。情報をいくつ見るかは自由です。そのあと、自分が借りたい部屋を選んでください。正しい選択や間違った選択はなく、制限時間もありません。部屋と金額は架空のものです。",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "灰色のマスをタップまたはクリックすると、情報が表示されます。もう一度タップすると閉じます。次に、下にある部屋の文字を選び、「選択を保存」を押してください。キーボードを使う場合は、Tab キーで表に入り、矢印キーでマスを移動し、Enter キーかスペースキーでマスを開きます。",
        "How to respond": "回答のしかた",
        "One practice round, then four decisions": "練習 1 回、そのあと選択 4 回"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "はじめに、2 つのカフェで練習します。",
        "Start practice": "練習を始める",
        "Skip task": "課題をスキップ",
        "Practice": "練習",
        "Tap or click a grey field to see the detail.": "灰色のマスをタップまたはクリックすると、情報が表示されます。",
        "In practice: first open a field, then choose and save.": "練習では、先にマスを 1 つ開いてから、選んで保存してください。",
        "Save choice": "選択を保存",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "練習が終わりました。次は、シェアハウスの部屋を 4 回選びます。マスの開き方は練習と同じです。",
        "Start the decisions": "選択を始める",
        "Decision 1 of 4": "選択 1 / 4",
        "Decision 2 of 4": "選択 2 / 4",
        "Decision 3 of 4": "選択 3 / 4",
        "Decision 4 of 4": "選択 4 / 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "2 部屋と 4 つの情報の表です。矢印キーでマスを移動し、Enter キーかスペースキーで開きます。",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "5 部屋と 4 つの情報の表です。矢印キーでマスを移動し、Enter キーかスペースキーで開きます。",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "2 つのカフェと 2 つの情報の表です。矢印キーでマスを移動し、Enter キーかスペースキーで開きます。",
        "Done – thank you! Your choices have been saved.": "これで終わりです。ありがとうございました。選択は保存されました。",
        "End task": "課題を終了",
        "End the task? Your choices so far will then not count towards the class result.": "課題を終了しますか？　終了すると、これまでの選択はクラスの結果に含まれません。",
        "Keep going": "続ける",
        "End": "終了"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "情報探索（Mouselab）",
        "You skipped the task; there are no values.": "課題をスキップしたため、値はありません。",
        "Fields opened with 2 rooms": "開いたマス（2 部屋）",
        "Fields opened with 5 rooms": "開いたマス（5 部屋）",
        "Difference 5 − 2 rooms": "差（5 − 2 部屋）",
        "Search index with 2 rooms": "探索指標（2 部屋）",
        "Search index with 5 rooms": "探索指標（5 部屋）",
        "Openings in total": "マスを開いた回数の合計",
        "points": "ポイント",
        "Your search in your first decision with five rooms": "自分の探索：5 部屋から選んだ 1 回目",
        "Chosen: room A": "選んだ部屋：A",
        "Chosen: room B": "選んだ部屋：B",
        "Chosen: room C": "選んだ部屋：C",
        "Chosen: room D": "選んだ部屋：D",
        "Chosen: room E": "選んだ部屋：E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "数字は、それぞれのマスを最初に開いた順番を示します。灰色のマスは、開かなかったマスです。",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "少なくとも 1 回の選択で、マスを 1 つも開かずに部屋を選びました。そのため、値はクラスの主な指標には含まれません。選択は、探索量の表にだけ含まれます。",
        "You ended the task early. Your values do not count towards the class result.": "課題を途中で終了しました。値はクラスの結果に含まれません。",
        "This was a repeat on the same device; it does not count towards the class result.": "同じ端末での 2 回目以降の実施のため、クラスの結果には含まれません。",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "保存されたのは、選択ごとに、どのマスを、どの順番で、どのくらいの時間、何を使って（マウス、指、ペン、キーボード）開いたか、選択にかかった時間、その間にページが表示されていないときがあったか、どの部屋を選んだかです。練習については、マスを開いた回数だけが保存されました。部屋は架空のもので、正しい選択はありませんでした。",
        "Board S1 (5 rooms)": "ボード S1（5 部屋）",
        "Board S2 (5 rooms)": "ボード S2（5 部屋）",
        "Board L1 (5 rooms)": "ボード L1（5 部屋）",
        "Board L2 (5 rooms)": "ボード L2（5 部屋）",
        "Room 1": "部屋 1",
        "Room 2": "部屋 2",
        "Room 3": "部屋 3",
        "Room 4": "部屋 4",
        "Room 5": "部屋 5",
        "chosen": "選択した人",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "そのマスを少なくとも 1 回開いた参加者の割合。マスの位置は参加者ごとに入れ替えました。",
        "No data yet.": "データはまだありません。"
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "ランダムな順序： "
    })
} satisfies TaskRuntimeCopyEntry
