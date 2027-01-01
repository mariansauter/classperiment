import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Dot Reaction Task": "点への反応課題",
        "Keep your eyes on the cross in the center of the screen.": "視線を画面の中央の十字に向けたままにしてください。",
        "After a short wait of varying length a dot flashes up on the left or on the right, or two dots flash up at once, one on each side.": "短い待ち時間のあとに、点が一瞬現れます。左か右に 1 つだけ現れることも、左右に 1 つずつ同時に現れることもあります。待ち時間の長さは毎回変わります。",
        "Tap a side button as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "点が見えたら、できるだけ速く回答ボタンをタップしてください。点の位置や数は関係ありません。",
        "Press the key as quickly as you can as soon as you see a dot, no matter where it is or how many there are.": "点が見えたら、できるだけ速くキーを押してください。点の位置や数は関係ありません。",
        "Use your dominant hand: always the same thumb on the same side button.": "利き手を使い、いつも同じ親指で同じ側のボタンをタップしてください。",
        "Use your dominant hand, always with the same finger.": "利き手を使い、いつも同じ指で押してください。",
        "Sometimes no dot appears. Then do not respond.": "点が現れないこともあります。そのときは反応しないでください。",
        "Response Key": "回答キー",
        "[J] or space bar": "[J] またはスペースキー",
        "Tap one side button": "片側のボタンをタップ"
    }),
    runner: section({
        "Please press only when one or two dots appear.": "点が 1 つか 2 つ現れたときだけ押してください。",
        "Respond as soon as a dot appears": "点が現れたら、すぐに押してください"
    }),
    summary: section({
        "Redundancy Gain": "冗長性利得",
        "One dot minus two dots": "点 1 つ − 点 2 つ",
        "One Dot": "点 1 つ",
        "Two Dots": "点 2 つ",
        "Both sides at once": "左右に同時",
        "Left:": "左：",
        "Right:": "右：",
        "mean": "平均値",
        "Too many responses without a dot or too many missed dots for a reliable result": "点がないときの反応、または点の見落としが多すぎるため、信頼できる結果が得られません"
    }, {
        "Missed: ": "見落とし： ",
        "False alarms: ": "誤警報： ",
        "Too early: ": "早すぎた反応： "
    })
} satisfies TaskRuntimeCopyEntry
