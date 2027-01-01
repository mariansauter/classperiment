import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "四道简短的判断题",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "本任务有四个虚构的简短案例。其中两个要比较陈述，另外两个要用百分比估计概率。请只根据该案例的文字独立回答。",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "陈述按字面理解：没有提到的特征，有没有都可能。没有时间限制，任何案例都可以跳过。稍后会统一讲解。",
        "How to respond": "如何操作",
        "Choose a statement or type a percentage": "选择一条陈述，或输入百分比",
        "Total cases: 4": "案例总数：4"
    }),
    runner: section({
        "Case 1 of 2": "案例 1 / 2",
        "Which statement is more probable?": "哪条陈述更有可能为真？",
        "Statement 1": "陈述 1",
        "Statement 2": "陈述 2",
        "Both equally probable": "两者可能性相同",
        "Then two probability questions": "然后是两道概率题",
        "Continue": "继续",
        "Confirm answer": "确认回答",
        "Confirm probability": "确认概率",
        "Skip this case": "跳过此案例",
        "Your answers are saved.": "你的回答已保存。",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "接下来是两道概率题。",
        "Please enter a whole number from 0 to 100, or skip the case.": "请输入 0 到 100 之间的整数，或跳过此案例。"
    }, {
        "Part 1 · Compare statements · Case ": "第 1 部分 · 比较陈述 · 案例 ",
        "Part 2 · Estimate probabilities · Case ": "第 2 部分 · 估计概率 · 案例 ",
        " of 2": " / 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "代表性启发：合取与基础比率",
        "Part 1: comparing statements": "第 1 部分：比较陈述",
        "Part 2: estimating probabilities": "第 2 部分：估计概率",
        "Your answer: ": "你的回答： ",
        "skipped / not answered": "已跳过 / 未回答",
        "Your probability": "你估计的概率",
        "Share given": "案例给出的比例",
        "Deviation": "偏差",
        "matches the share given": "与给出的比例一致",
        "pts": "个百分点"
    })
} satisfies TaskRuntimeCopyEntry
