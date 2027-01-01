import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Symbol Digit Substitution": "符号–数字替换",
        "Use the visible code table to decide which digit matches the current symbol.": "根据屏幕上的对照表，判断当前符号对应哪个数字。",
        "The code table stays the same for the entire task. The mapping never changes.": "整个任务中，对照表保持不变，符号与数字的对应关系也不变。",
        "Respond as quickly as you can, using the number keys or the on-screen 1-4 keypad.": "用键盘数字键或屏幕数字键 1–4 尽快作出反应。",
        "Respond as quickly as you can by tapping the on-screen 1-4 keypad beneath the symbol.": "点击符号下方的屏幕数字键 1–4，尽快作出反应。"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Find the symbol in the code table and give the digit under it.": "在对照表中找到这个符号，输入它下方的数字。"
    })
} satisfies TaskRuntimeCopyEntry
