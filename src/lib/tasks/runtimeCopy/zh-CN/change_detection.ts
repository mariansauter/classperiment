import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Change Detection Task": "变化觉察任务",
        "You will briefly see an array of colored squares.": "屏幕上会短暂出现一组彩色正方形。",
        "Then, the screen will go blank for a short moment.": "随后屏幕会空白片刻。",
        "Another array of squares will appear. Your task is to decide if this second array is exactly the ": "接着会出现另一组正方形。请判断第二组与第一组是完全 ",
        " as the first, or if one square has a ": " 还是有一个正方形换成了 ",
        " color.": " 的颜色。",
        "← Same": "← 相同",
        "Different →": "不同 →"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if every square kept its color, Different if one changed.": "所有正方形的颜色都没变选“相同”，有一个变了选“不同”。"
    }),
    summary: section({
        "Visual WM Capacity": "视觉工作记忆容量",
        "Cowan's K Capacity": "Cowan 容量 K",
        "Set Size 2": "2 个项目",
        "Set Size 4": "4 个项目",
        "Set Size 6": "6 个项目",
        "items": "个项目",
        // established abbreviation, kept as-is in German
        "ACC": "正确率"
    })
} satisfies TaskRuntimeCopyEntry
