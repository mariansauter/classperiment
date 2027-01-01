import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Donders Response Types": "ドンデルスの反応課題",
        "You will complete three short blocks:": "短いブロックを 3 つ行います。",
        "Simple RT:": "単純反応時間：",
        " press J (or Space) as soon as the blue circle appears. Other keys do nothing.": " 青い丸が現れたら、すぐに J キー（またはスペースキー）を押してください。ほかのキーを押しても何も起こりません。",
        " tap the right (Go) button as soon as the blue circle appears. The left button does nothing.": " 青い丸が現れたら、すぐに右のボタン（Go）をタップしてください。左のボタンをタップしても何も起こりません。",
        "Go / No-Go:": "Go / No-Go：",
        " press J for the blue circle. Do not press anything for the orange circle.": " 青い丸のときは J キーを押してください。オレンジ色の丸のときは、何も押さないでください。",
        " tap the right (Go) button for the blue circle. Do not tap anything for the orange circle.": " 青い丸のときは右のボタン（Go）をタップしてください。オレンジ色の丸のときは、何もタップしないでください。",
        "Choice RT:": "選択反応時間：",
        " press F for a left arrow (<) and J for a right arrow (>).": " 左向きの矢印（<）のときは F キー、右向きの矢印（>）のときは J キーを押してください。",
        " tap the left button for a left arrow (<) and the right button for a right arrow (>).": " 左向きの矢印（<）のときは左のボタン、右向きの矢印（>）のときは右のボタンをタップしてください。",
        "Each block starts with a short practice round that is not scored.": "どのブロックも、はじめに短い練習があります。練習は結果に含まれません。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Blue circle → Go. Orange circle → do nothing.": "青い丸 → Go。オレンジ色の丸 → 何もしない。",
        "< → left, > → right.": "< → 左、> → 右。"
    }),
    summary: section(
        {
            "Choice: ": "選択反応： ",
            "No-Go: ": "No-Go： "
        },
        {
            // the shared "Cost: " entry is a runner entry; the result tiles need their own
            "Cost: ": "コスト： "
        }
    )
} satisfies TaskRuntimeCopyEntry
