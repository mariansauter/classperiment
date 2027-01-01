import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "Posner 字母匹配",
        "Two letters appear side by side.": "屏幕上会并排出现两个字母。",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "它们的名称相同吗？不用管大小写：A 和 a 名称相同。",
        "Examples": "示例",
        "Answer as quickly as you can while making as few errors as possible.": "尽快回答，同时尽量少出错。"
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "相同",
        "Different": "不同",
        "Same name": "名称相同",
        "Same name → Same, whether upper or lower case.": "名称相同 → 相同，不论大小写。"
    }),
    summary: section({
        "Name Cost": "名称代价",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa − AA",
        "Physical Identity (AA)": "物理相同（AA）",
        "Name Identity (Aa)": "名称相同（Aa）",
        "Different Names (AB)": "名称不同（AB）",
        "Accuracy:": "正确率：",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "大多数 Aa 字母对被判断为“不同”。本任务问的是名称：A 和 a 名称相同。"
    })
} satisfies TaskRuntimeCopyEntry
