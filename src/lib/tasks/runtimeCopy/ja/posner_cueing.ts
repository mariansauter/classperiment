import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Cueing Task": "ポズナーの手がかり課題",
        "Keep your eyes on the center cross ": "視線を中央の十字に向けたままにしてください ",
        "Two boxes will appear on the screen. Before the target appears, you will see a brief flash (a cue).": "画面に 2 つの枠が表示されます。ターゲットが現れる前に、枠が一瞬光ります（手がかり）。",
        "Sometimes the left or right box will flash.": "左右どちらかの枠が光ることがあります。",
        "Sometimes both boxes will flash at the same time.": "両方の枠が同時に光ることもあります。",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Press the key for its direction; the box it appears in does not matter.": "そのすぐあとに、どちらかの枠に三角形（ターゲット）が現れます。三角形は上向きか下向きです。その向きに対応するキーを押してください。どちらの枠に現れるかは関係ありません。",
        "Shortly after, a triangle (the target) appears in one of the boxes, pointing up or down. Tap the button for its direction; the box it appears in does not matter.": "そのすぐあとに、どちらかの枠に三角形（ターゲット）が現れます。三角形は上向きか下向きです。その向きに対応するボタンをタップしてください。どちらの枠に現れるかは関係ありません。",
        "▲ Up": "▲ 上",
        "▼ Down": "▼ 下",
        // 1.2 (v0.29.0): the central arrow's instructions; the rule names 3 out of 4 at 75 %,
        // "half" at 50 %, else the percentage
        "Keep your eyes on the center of the screen the whole time, also while the arrow is shown.": "矢印が表示されている間も、視線はずっと画面の中央に向けたままにしてください。",
        "Two boxes will appear on the screen. Before the target appears, the cross in the center turns into an arrow that points to the left or the right box.": "画面に 2 つの枠が表示されます。ターゲットが現れる前に、中央の十字が矢印に変わり、左右どちらかの枠を指します。",
        "In 3 out of 4 trials, the arrow points to the box in which the triangle appears.": "4 試行のうち 3 試行では、矢印の指す枠に三角形が現れます。",
        "The arrow points to the box with the triangle in only half of the trials, so it does not help you predict the box.": "矢印の指す枠に三角形が現れるのは、全体の半分の試行だけです。矢印は、どちらの枠に現れるかを予測する役には立ちません。",
        // fragments around the percentage ("In about " 85 " % of the trials, ..."), read as one sentence
        "In about ": "全体の約 ",
        " % of the trials, the arrow points to the box in which the triangle appears.": "% の試行では、矢印の指す枠に三角形が現れます。"
    }),
    summary: section({
        "Invalid - Valid": "無効 − 有効",
        "Valid RT": "有効 RT",
        "Invalid RT": "無効 RT",
        "Neutral RT": "中立 RT"
    })
} satisfies TaskRuntimeCopyEntry
