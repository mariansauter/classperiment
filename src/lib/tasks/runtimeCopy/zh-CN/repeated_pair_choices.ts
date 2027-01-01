import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "重复的成对选择",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "先回答一道关于概率的问题。之后每次选择两个方案之一、“两者同样有吸引力”或“跳过此决定”，再点击“保存决定”确认。没有时间限制，没有反馈，也不能返回之前的决定。四个环节之间可以稍作休息。",
        "One question, then 40 decisions in four sections of ten": "一道问题，然后是 40 个决定，分四个环节，每个环节十个",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "这里要多次比较两个假想的方案。每个方案只支付一次：或者是一笔钱，或者是 0 欧元。本任务不实际付钱。每次比较都重新决定自己更想要哪个方案，或选择“两者同样有吸引力”。同样的方案可能再次出现。老师公布后才会显示结果。"
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "每次比较两个方案",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "作决定之前：一道问题",
        "Save answer": "保存回答",
        "Skip this question": "跳过此题",
        // the specification's answers and button
        "Both equally attractive": "两者同样有吸引力",
        "Skip this decision": "跳过此决定",
        "Save decision": "保存决定",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "决定 ",
        " of 40": " / 40",
        "Section ": "环节 ",
        " of 4": " / 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " / 4 已完成。可以在这里稍作休息，准备好后请继续。",
        "Continue": "继续",
        "Your decisions are saved.": "你的决定已保存。",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "谢谢。本次实验到此结束，没有可供分析的决定。"
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "非传递性：重复的成对选择（依据 Tversky, 1969）",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "本设备之前已开始过此任务。这一次单独计数，不计入全班结果。",
        "The question about chances was not solved in this run, so it ended without decisions.": "本次实验中，关于概率的问题没有答对，因此没有进入决定部分就结束了。",
        "Decisions": "决定",
        "of 40 · equally attractive: ": "共 40 个 · 同样有吸引力： ",
        " · skipped: ": " · 已跳过： ",
        " · equally attractive: ": " · 同样有吸引力： ",
        "Pair directions": "方案对的方向",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "共 10 对；4 次回答中至少 3 次选择同一方案",
        "Checked triads": "已检验的三元组",
        "of 10, all three directions determined": "共 10 个；三个方向均已确定",
        "Observed cycles": "观察到的循环",
        "in ": "在 ",
        " checked triads": " 个已检验的三元组中",
        " checked triad": " 个已检验的三元组中",
        // no checked triad: no statement about cycles
        "no triad checked": "没有检验任何三元组",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "本次实验中没有可检验的三元组：没有一个三元组的三个方向都已确定。因此，本次实验不能得出关于循环的结论。",
        "Directed cycles in your answers:": "你的回答中的有向循环：",
        // "L1 over L2": the terms' "A vor B"
        " over ": " 优先于 ",
        "No directed cycle in the checked triads of this run.": "本次实验已检验的三元组中没有有向循环。",
        "Your answers per pair": "你对每个方案对的回答",
        "Pair": "方案对",
        "Your four answers": "你的四个回答",
        "Direction": "方向",
        "undetermined": "未确定",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "方案对的方向",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "对一个方案对的四次回答中，至少三次选择了同一方案，这个方案对就有方向，否则方向未确定。四次回答不能证明存在稳定的偏好。",
        "Triad": "三元组",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "五个方案中的三个，以及它们组成的三个方案对。只有三个方案对都有方向时，才检验这个三元组。",
        "Directed cycle": "有向循环",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "一个三元组的三个方向首尾相接：A 优先于 B，B 优先于 C，C 又优先于 A。随机波动，或者觉得两个方案没有差别，也可能产生这种模式。",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "这些模式只说明这一次实验，既不是得分，也不是诊断。",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "重复作决定可能产生有向循环。随机波动、觉得两个方案没有差别，以及权衡方式的变化，也可能产生这种模式。这个简短的任务只描述选择模式，不能证明任何人具有稳定的非传递性。"
    })
} satisfies TaskRuntimeCopyEntry
