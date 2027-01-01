import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "延迟折扣",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "设想可以二选一：现在得到 500 欧元，或者等待一段时间后得到 1,000 欧元。在这个假想情境中，两笔钱都一定能拿到，也没有任何费用。这些钱不会真的支付。",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "连续五次选择你更想要的选项。等待时间会随着你的选择而变化。选择没有对错之分。",
        "How to respond": "如何操作",
        "Choose a card, then confirm": "选择一张卡片，然后确认",
        "Total decisions: 5": "决定总数：5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "开始之前：这些钱是否会真的支付？",
        "Yes": "是",
        "No": "否",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "不会。这些金额是假想的，不会真的支付。请像真的能拿到钱一样作决定。",
        "What would you prefer?": "你更想要哪一个？",
        "€500 now": "现在得到 500 欧元",
        "€1,000 in": "得到 1,000 欧元，需等待",
        "Confirm choice": "确认选择",
        "Your five decisions are complete.": "五个决定已全部完成。",
        "€500 now or €1,000 later?": "现在得到 500 欧元，还是以后得到 1,000 欧元？",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "小时", "hours": "小时",
        "day": "天", "days": "天",
        "week": "周", "weeks": "周",
        "month": "个月", "months": "个月",
        "year": "年", "years": "年"
    }, {
        "Decision ": "决定 ",
        " of 5": " / 5"
    }),
    summary: section({
        "Equivalence delay": "等值延迟",
        "€1,000 later is worth about as much as €500 now": "等待这么久后得到的 1,000 欧元，大约相当于现在的 500 欧元",
        "Lower limit of the scale": "测量范围的下限",
        "Upper limit of the scale": "测量范围的上限",
        "Later chosen": "选择等待",
        "of 5": "/ 5",
        "decisions for €1,000 later": "选择以后得到 1,000 欧元的次数",
        "Discount Rate": "折扣率",
        "/day": "/天",
        "k per day, hyperbolic model V = A / (1 + kD)": "每天的 k，双曲线模型 V = A / (1 + kD)",
        "hour": "小时", "hours": "小时",
        "day": "天", "days": "天",
        "week": "周", "weeks": "周",
        "month": "个月", "months": "个月",
        "year": "年", "years": "年"
    })
} satisfies TaskRuntimeCopyEntry
