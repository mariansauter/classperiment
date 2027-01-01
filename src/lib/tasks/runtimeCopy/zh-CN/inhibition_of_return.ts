import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Inhibition of Return": "返回抑制",
        "▲ Up": "▲ 上",
        "▼ Down": "▼ 下",
        "You will see three boxes on the screen. Keep your eyes on the center box.": "屏幕上有三个方框。请注视中间的方框。",
        "One of the outer boxes will briefly flash (the cue). ": "外侧的一个方框会短暂闪一下（线索）。 ",
        "Ignore the flash": "不要理会闪光",
        "Shortly after the flash, a triangle (the target) appears in the left or the right box, pointing up or down.": "闪光后不久，左侧或右侧的方框里会出现一个三角形（目标），尖端朝上或朝下。",
        "Respond as quickly as possible to the direction of the triangle; the box it appears in does not matter.": "尽快判断三角形的朝向；它出现在哪个方框里并不重要。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Answer the direction of the triangle; ignore the flash and the box.": "判断三角形的朝向，不管闪光和方框。"
    }),
    summary: section({
        // established term, kept as-is in German
        "Inhibition of Return (IOR)": "返回抑制（IOR）",
        "Time relative difference (Cued vs Uncued)": "线索位置与非线索位置的反应时之差",
        "Cued RT - Uncued RT": "线索位置反应时 − 非线索位置反应时",
        "Uncued RT": "非线索位置反应时",
        "Cued RT": "线索位置反应时",
        "(Slower)": "（较慢）"
    })
} satisfies TaskRuntimeCopyEntry
