import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "两次选择",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "这里要比较两次，每次比较两个假想的奖金方案。设想恰好会用其中一个方案为你抽一次奖。参加不收费，也不会有损失；实际上，本任务不发放任何奖金。每次选出自己更想要的方案，也可以表示两者同样有吸引力。老师公布后才会显示讲解和全班结果。",
        "How to respond": "如何操作",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "先回答一道关于概率的简短问题，再作两个决定。选择一个方案或另外两个回答之一，然后保存。",
        "Total decisions: 2": "决定总数：2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "方案",
        "One question, then two decisions": "一道问题，然后是两个决定",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "作决定之前：一道问题",
        "Confirm answer": "确认回答",
        "Skip the question": "跳过此题",
        "Thank you. This run ends here; no decisions will be evaluated.": "谢谢。本次实验到此结束，没有可供分析的决定。",
        "Decision 1 of 2": "决定 1 / 2",
        "Decision 2 of 2": "决定 2 / 2",
        "Offer A": "方案 A",
        "Offer B": "方案 B",
        "Offer C": "方案 C",
        "Offer D": "方案 D",
        "Skip this decision": "跳过此决定",
        "Save decision": "保存决定",
        "Your decisions are saved.": "你的决定已保存。",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "所有数字都针对单独一次抽奖。"
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "方案 A",
        "Offer B": "方案 B",
        "Offer C": "方案 C",
        "Offer D": "方案 D",
        "Allais paradox: two lottery choices": "Allais 悖论：两次彩票选择",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "本次实验在决定之前的问题后就结束了，没有记录任何决定。下面是对两个决定的讲解。",
        "Your two choices": "你的两次选择",
        "Decision between A and B": "A 与 B 之间的决定",
        "Decision between C and D": "C 与 D 之间的决定",
        "Both equally attractive": "两者同样有吸引力",
        "You skipped this decision": "你跳过了此决定",
        "Your combination": "你的组合",
        "A and C": "A 和 C",
        "A and D": "A 和 D",
        "A and both equally attractive (C or D)": "A；C 与 D 同样有吸引力",
        "A and skipped (C or D)": "A；C 与 D 的决定已跳过",
        "B and C": "B 和 C",
        "B and D": "B 和 D",
        "B and both equally attractive (C or D)": "B；C 与 D 同样有吸引力",
        "B and skipped (C or D)": "B；C 与 D 的决定已跳过",
        "both equally attractive (A or B) and C": "A 与 B 同样有吸引力；C",
        "both equally attractive (A or B) and D": "A 与 B 同样有吸引力；D",
        "both equally attractive (A or B) and both equally attractive (C or D)": "A 与 B 同样有吸引力；C 与 D 同样有吸引力",
        "both equally attractive (A or B) and skipped (C or D)": "A 与 B 同样有吸引力；C 与 D 的决定已跳过",
        "skipped (A or B) and C": "A 与 B 的决定已跳过；C",
        "skipped (A or B) and D": "A 与 B 的决定已跳过；D",
        "skipped (A or B) and both equally attractive (C or D)": "A 与 B 的决定已跳过；C 与 D 同样有吸引力",
        "skipped (A or B) and skipped (C or D)": "A 与 B 的决定已跳过；C 与 D 的决定已跳过",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "这里的回答没有对错之分。仅凭两个回答，也不能笼统地说明一个人有多理性。",
        "Resolution: the same 100 cases": "讲解：同样的 100 种情况",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "设想每个方案都有 100 种可能性相同的情况，编号为 1 到 100。每一列显示各方案在这些情况下支付多少钱。",
        "Choice between A and B": "A 与 B 之间的选择",
        "Choice between C and D": "C 与 D 之间的选择",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "情况 1–89：选 A 或 B 都得到 1,000,000 欧元，选 C 或 D 都得到 0 欧元。",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "情况 90–99：选 A 或 C 都得到 1,000,000 欧元，选 B 或 D 都得到 5,000,000 欧元。",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "情况 100：选 A 或 C 都得到 1,000,000 欧元，选 B 或 D 都得到 0 欧元。",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "这样就能看出两者共同的改动：把两个方案中相同的情况 1–89 从 1,000,000 欧元改为 0 欧元，A 与 B 之间的选择就变成了 C 与 D 之间的选择。在情况 90–100 中，A 与 C 相同，B 与 D 也相同。",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "在严格偏好下，经典组合 A 和 D 与相反的组合 B 和 C 一样，都在同一个共同改动之后颠倒了偏好顺序；这正是期望效用理论的独立性公理所排除的。",
        "Show the expected money values": "显示金额期望值",
        "Hide the expected money values": "隐藏金额期望值",
        "Expected money values": "金额期望值",
        "The expected money value weights every amount by its chance and adds the results.": "把每个金额乘以它的概率，再把结果相加，就得到金额期望值。",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "以 B 为例：0.89 × 1,000,000 欧元 + 0.10 × 5,000,000 欧元 + 0.01 × 0 欧元 = 1,390,000 欧元。",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "金额期望值较高，并不意味着这个方案就是人人都必须选的正确方案。期望效用理论是对金额的效用加权；如果效用函数是弯曲的，偏好确定的 1,000,000 欧元也可以符合这一理论。",
        "Cases 1–89": "情况 1–89",
        "Cases 90–99": "情况 90–99",
        "Case 100": "情况 100"
    })
} satisfies TaskRuntimeCopyEntry
