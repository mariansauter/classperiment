import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Global vs Local Processing (Navon Task)": "整体与局部加工（Navon 任务）",
        "You will see a large letter that is made up of smaller letters.": "屏幕上会出现一个由小字母组成的大字母。",
        "Before each trial, an instruction will tell you to focus on either the ": "每个试次开始前会有提示，说明要判断 ",
        " letter or the ": " 还是 ",
        " letters.": " 。",
        "Identify whether the letter you are focusing on is an ": "请判断提示所指的字母是 ",
        " or an ": " 还是 ",
        ".": "。",
        "LARGE": "大字母",
        "SMALL": "小字母"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "LARGE: answer the big letter. SMALL: answer the small letters.": "大：判断大字母。小：判断小字母。"
    }),
    summary: section({
        "Global Precedence": "整体优先效应",
        "Interference Effect": "干扰效应",
        "Congruent RT": "一致条件反应时",
        "Global RT": "整体反应时",
        "Local RT": "局部反应时",
        "Local RT - Global RT": "局部反应时 − 整体反应时",
        "Incongruent RT - Congruent RT": "不一致条件反应时 − 一致条件反应时",
        "Time difference identifying Local vs Global targets": "辨认局部目标与整体目标的时间差",
        "Interference from the distractor level": "应忽略的层级所造成的干扰"
    })
} satisfies TaskRuntimeCopyEntry
