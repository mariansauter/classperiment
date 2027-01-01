import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "关于两个方案的决定",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "阅读这个假想情境，只根据给出的结果，选择你更倾向的方案。请独立决定，统一讲解之后再讨论。",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "没有时间限制，也可以跳过此决定。稍后会统一讲解。",
        "How to respond": "如何操作",
        "Choose a programme, then confirm": "选择一个方案，然后确认",
        "Total decisions: 1": "决定总数：1"
    }),
    runner: section({
        "Programme A": "方案 A",
        "Programme B": "方案 B",
        "One decision between two programmes": "在两个方案之间作一个决定",
        "Decision 1 of 1": "决定 1 / 1",
        "The situation": "情境",
        "Choose Programme A": "选择方案 A",
        "Choose Programme B": "选择方案 B",
        "Confirm choice": "确认选择",
        "Skip the decision": "跳过此决定",
        "Your decision is saved.": "你的决定已保存。"
    }),
    summary: section({
        "Risky-choice framing": "风险选择中的框架效应",
        "Your wording": "你看到的表述",
        "Gains: the people saved": "收益：获救的人",
        "Losses: the people who die": "损失：死亡的人",
        "Your choice": "你的选择",
        "The safe programme": "稳妥方案",
        "The risky programme": "风险方案",
        "Skipped": "已跳过",
        "shown as Programme A": "显示为方案 A",
        "shown as Programme B": "显示为方案 B",
        "Decision time": "决定用时",
        "s": "秒",
        "Both wordings describe the same outcomes": "两种表述描述的是相同的结果",
        "Wording": "表述",
        "Safe programme": "稳妥方案",
        "Risky programme": "风险方案",
        "Gains": "收益",
        "Losses": "损失"
    })
} satisfies TaskRuntimeCopyEntry
