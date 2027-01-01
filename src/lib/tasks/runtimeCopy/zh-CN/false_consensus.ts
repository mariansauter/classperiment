import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "选择与估计",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "这里有四道关于个人偏好的简短问题。每题选出此刻更适合自己的选项，然后估计：今天全班做这个任务的人中，有多少人会选择选项 A。把自己也算进去。",
        "Please do not discuss your answers with others yet. You can skip a question. ": "请先不要和别人讨论自己的回答。问题可以跳过。 ",
        "The explanation and the results are shown after the shared reveal.": "老师公布后才会显示讲解和结果。",
        "The explanation appears right after the last question.": "最后一题结束后会立即显示讲解。",
        "How to respond": "如何操作",
        "Choose A or B, then type a percentage": "选择 A 或 B，然后输入百分比",
        "Total questions: 4": "问题总数：4"
    }),
    runner: section({
        "Question 1 of 4": "问题 1 / 4",
        "A short question about your preferences": "一道关于个人偏好的简短问题",
        "Option A": "选项 A",
        "Option B": "选项 B",
        "Then your estimate in percent": "然后估计百分比",
        "Your answers so far are saved. The task continues with the next open question.": "已有的回答已保存。任务从下一道未完成的问题继续。",
        "Continue to the estimate": "下一步：估计",
        "Skip question": "跳过此题",
        "Your choice": "你的选择",
        "0 % = nobody; 100 % = everybody": "0% = 没有人；100% = 所有人",
        "Please enter a whole number from 0 to 100.": "请输入 0 到 100 之间的整数。",
        "Save estimate": "保存估计",
        "Your answers are saved.": "你的回答已保存。"
    }, {
        "Question ": "问题 ",
        " of 4": " / 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "虚假一致性：假定的相似性",
        "Your four answers": "你的四个回答",
        "Your choice": "你的选择",
        "skipped": "已跳过",
        "not answered": "未回答",
        "Your estimate for option A": "你对选项 A 的估计",
        "No complete pair: this question is not in the comparison.": "选择和估计不齐全，此题不纳入比较。",
        "More people are needed to compare the choice groups.": "还需要更多人参与，才能比较作出不同选择的两组人。",
        "Explanation": "讲解"
    })
} satisfies TaskRuntimeCopyEntry
