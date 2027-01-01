import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the runner, the result and the panel take their texts from the
    // material in the device's language (mouselabSearchMaterials.ts);
    // these are the instructions and the preview, verbatim from the
    // specification (lower-case du).
    // tests/mouselabSearch.test.ts checks that no German table changes a
    // text of the German material
    instructions: section({
        "Choosing a room": "挑选房间",
        "Imagine you are looking for a room in a shared flat. You are about to make four decisions between rooms. Each room has four details: rent per month in € (bills included), travel time to the university in minutes, room size in m² and light from 1 (dark) to 5 (very bright). The details are covered. Tap or click a field to uncover it; it stays open until you open another field. Look at as many or as few details as you like, then choose the room you would take. There is no right or wrong choice and no time limit. The rooms and amounts are made up.": "假设你正在找一个合租的房间。接下来要在几个房间之间做四个决定。每个房间有四项信息：月租（€，含水电等费用）、到大学的路程（分钟）、房间面积（m²）和采光，从 1（暗）到 5（很亮）。这些信息都被遮住了。点击一个格子即可查看，它会一直打开，直到你打开另一个格子。想看多少信息都可以，然后选择你会租的房间。选择没有对错，也没有时间限制。房间和金额都是虚构的。",
        "Tap or click a grey field to see the detail; tapping it again closes it. Then choose the room's letter below and tap Save choice. With a keyboard: Tab takes you into the grid, the arrow keys move between fields, Enter or Space opens one.": "点击灰色格子查看信息，再点击一次即可关闭。然后在下方选择房间的字母，并点击“保存选择”。使用键盘时：按 Tab 键进入表格，按方向键在格子之间移动，按 Enter 键或空格键打开格子。",
        "How to respond": "如何操作",
        "One practice round, then four decisions": "一轮练习，然后是四个决定"
    }),
    // the preview on the instructions page (the café board, Café A · Price open)
    runner: section({
        // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
        "First you practise with two cafés.": "先用两家咖啡馆练习一下。",
        "Start practice": "开始练习",
        "Skip task": "跳过任务",
        "Practice": "练习",
        "Tap or click a grey field to see the detail.": "点击灰色格子查看信息。",
        "In practice: first open a field, then choose and save.": "练习时：先打开一个格子，再选择并保存。",
        "Save choice": "保存选择",
        "The practice is over. Next come four decisions between rooms in a shared flat. The fields work as in the practice.": "练习结束。接下来要在合租房的房间之间做四个决定。格子的用法与练习时相同。",
        "Start the decisions": "开始做决定",
        "Decision 1 of 4": "决定 1 / 4",
        "Decision 2 of 4": "决定 2 / 4",
        "Decision 3 of 4": "决定 3 / 4",
        "Decision 4 of 4": "决定 4 / 4",
        "Grid with 2 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "表格，2 个房间，每个四项信息。按方向键在格子之间移动，按 Enter 键或空格键打开格子。",
        "Grid with 5 rooms and four details. Arrow keys move between the fields, Enter or Space opens one.": "表格，5 个房间，每个四项信息。按方向键在格子之间移动，按 Enter 键或空格键打开格子。",
        "Grid with two cafés and two details. Arrow keys move between the fields, Enter or Space opens one.": "表格，两家咖啡馆，每家两项信息。按方向键在格子之间移动，按 Enter 键或空格键打开格子。",
        "Done – thank you! Your choices have been saved.": "已完成，谢谢！你的选择已保存。",
        "End task": "结束任务",
        "End the task? Your choices so far will then not count towards the class result.": "结束任务？结束后，已有的选择不计入全班结果。",
        "Keep going": "继续做",
        "End": "结束"
    }),
    // the interface texts the material module holds (mouselabSearchMaterials.ts): German from here since v0.23; the details, values, places and questions stay material
    summary: section({
        "Information search (Mouselab)": "信息搜索（Mouselab）",
        "You skipped the task; there are no values.": "你跳过了本任务，因此没有数值。",
        "Fields opened with 2 rooms": "2 个房间时打开的格子",
        "Fields opened with 5 rooms": "5 个房间时打开的格子",
        "Difference 5 − 2 rooms": "差值，5 − 2 个房间",
        "Search index with 2 rooms": "2 个房间时的搜索指数",
        "Search index with 5 rooms": "5 个房间时的搜索指数",
        "Openings in total": "打开总次数",
        "points": "百分点",
        "Your search in your first decision with five rooms": "第一次在五个房间中选择时，你的搜索过程",
        "Chosen: room A": "已选：房间 A",
        "Chosen: room B": "已选：房间 B",
        "Chosen: room C": "已选：房间 C",
        "Chosen: room D": "已选：房间 D",
        "Chosen: room E": "已选：房间 E",
        "The numbers show the order in which you first opened the fields. You did not open the grey fields.": "数字表示你第一次打开各个格子的顺序。灰色格子没有打开过。",
        "In at least one decision you chose without opening a field. Your values therefore do not count towards the class's main value; your decisions appear only in the table of search extent.": "至少有一个决定，是你没有打开任何格子就做出的。因此你的数值不计入全班的主要结果，你的决定只出现在搜索量的表格中。",
        "You ended the task early. Your values do not count towards the class result.": "你提前结束了任务。你的数值不计入全班结果。",
        "This was a repeat on the same device; it does not count towards the class result.": "这是在同一设备上重复做的一次，不计入全班结果。",
        "For every decision, what was saved is which fields you opened, in which order, for how long and with what (mouse, finger, pen or keyboard), how long the decision took, whether the page was hidden meanwhile and which room you chose; from the practice only the number of openings. The rooms were made up; there was no right choice.": "每个决定都保存了以下内容：打开了哪些格子、打开的顺序、各打开了多久、用什么打开（鼠标、手指、触控笔或键盘）、决定用了多长时间、其间页面是否切到过后台，以及选择了哪个房间。练习中只保存打开的次数。房间是虚构的，选择没有对错。",
        "Board S1 (5 rooms)": "信息板 S1（5 个房间）",
        "Board S2 (5 rooms)": "信息板 S2（5 个房间）",
        "Board L1 (5 rooms)": "信息板 L1（5 个房间）",
        "Board L2 (5 rooms)": "信息板 L2（5 个房间）",
        "Room 1": "房间 1",
        "Room 2": "房间 2",
        "Room 3": "房间 3",
        "Room 4": "房间 4",
        "Room 5": "房间 5",
        "chosen": "已选",
        "Share of persons who opened the field at least once; the positions were mixed for each person.": "至少打开过一次该格子的人所占的比例；每人看到的位置都经过随机打乱。",
        "No data yet.": "暂无数据。"
    }, {
        // a label glued to the index ("random order: +0.12")
        "random order: ": "随机顺序： "
    })
} satisfies TaskRuntimeCopyEntry
