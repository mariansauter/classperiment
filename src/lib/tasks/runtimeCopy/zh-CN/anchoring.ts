import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "四道估计题",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "本任务有四道知识题。每道题先把给出的数与你猜想的数值作比较，再输入自己的估计值。请取整数。",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "请直接估计，不要查资料，不要用计算器，也不要与他人讨论。没有时间限制，任何一题都可以跳过。给出的数和任务的目的，会在公布后说明。",
        "How to respond": "如何操作",
        "Compare, then type your estimate": "先比较，再输入估计值",
        "Total questions: 4": "问题总数：4"
    }),
    runner: section({
        "Question 1 of 4": "问题 1 / 4",
        "Smaller or larger than a given number?": "比给出的数小还是大？",
        "Then your own estimate as a whole number": "然后用整数写出自己的估计",
        "Continue to the estimate": "下一步：估计",
        "Skip the comparison": "跳过比较",
        "Confirm estimate": "确认估计",
        "Skip this estimate": "跳过此估计",
        "Your answers are saved.": "你的回答已保存。",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "只能输入整数；也可以跳过此估计。",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "请输入 1 到 999999999 之间的整数，不加千位分隔符，或跳过此估计。"
    }, {
        "Question ": "问题 ",
        " of 4 · Comparison": " / 4 · 比较",
        " of 4 · Estimate": " / 4 · 估计"
    }),
    summary: section({
        "Anchoring": "锚定效应",
        "Your four estimates": "你的四个估计",
        "Your estimate": "你的估计",
        "skipped / not answered": "已跳过 / 未回答",
        "Number you compared with": "用来比较的数",
        "Reference value": "参考值",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "参考值仅供了解。估计的准确性和锚定效应是两个不同的问题。"
    })
} satisfies TaskRuntimeCopyEntry
