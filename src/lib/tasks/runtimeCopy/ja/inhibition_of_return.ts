import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "復帰の抑制",
        "▲ Up": "▲ 上",
        "▼ Down": "▼ 下",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "画面に 3 つの枠が表示されます。視線を中央の枠に向けたままにしてください。",
        "One of the outer boxes will briefly flash (the cue). ": "左右どちらかの枠が一瞬光ります（手がかり）。 ",
        "Ignore the flash": "この光は無視してください",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "光ったすぐあとに、左か右の枠に三角形（ターゲット）が現れます。三角形は上向きか下向きです。",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "三角形の向きを、できるだけ速く答えてください。どちらの枠に現れるかは関係ありません。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "三角形の向きを答えてください。光と枠の位置は無視してください。"
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "復帰の抑制（IOR）",
        "Time relative difference (Cued vs Uncued)": "RT の差（手がかり側と反対側）",
        "Cued RT - Uncued RT": "手がかり側 RT − 反対側 RT",
        "Uncued RT": "反対側 RT",
        "Cued RT": "手がかり側 RT",
        "(Slower)": "（遅い）"
    })
} satisfies TaskRuntimeCopyEntry
