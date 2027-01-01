import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "一件物品及其价格"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "图：一本竖放的深灰色 A5 笔记本，左侧书脊颜色更深，右侧露出浅灰色的页边",
        "Amount in euros": "金额（欧元）",
        "Or choose an alternative answer:": "或选择下面的其他回答：",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "请输入 0 到 1000 欧元，或选择相应的其他回答。",
        "Please enter a number with at most two decimal places and without a thousands separator.": "请输入一个数字，最多两位小数，不加千位分隔符。",
        "After you press “Continue”, the answer can no longer be changed.": "点击“继续”后，回答不能再更改。",
        "Your role": "你的角色",
        "Thank you. This run ends here; no price is recorded.": "谢谢。本次实验到此结束，不记录价格。",
        "The object and your role": "物品和你的角色",
        "A question about your role": "关于你的角色的问题",
        "Your price": "你的价格",
        "One last question": "最后一个问题",
        "Continue": "继续",
        "Thank you. Your answers are saved.": "谢谢。你的回答已保存。"
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "图：一本竖放的深灰色 A5 笔记本，左侧书脊颜色更深，右侧露出浅灰色的页边",
        "Endowment effect: hypothetical valuations": "禀赋效应：假想估价",
        "“My amount is above 1000 €”": "“我的金额高于 1000 欧元”",
        "“I would not give it up for any amount of money”": "“给多少钱我都不会让出它”",
        "“I do not want to give an amount”": "“我不想给出金额”",
        "“I would not buy it” (a highest buying price of 0 €)": "“我不会买它”（即最高买价为 0 欧元）",
        "Your imagined role": "你设想的角色",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "卖方：你愿意让出这本笔记本的最低价格（WTA，愿意接受的价格）",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "买方：你愿意为这本笔记本支付的最高价格（WTP，愿意支付的价格）",
        "Was it clear to you that the situation was only imagined?": "你当时清楚这个情境只是设想的吗？",
        "not asked": "未询问",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "本设备之前已做过此任务。这一次单独计数，不计入全班结果。",
        "The object": "物品",
        "You answered in the imagined selling role: ": "你设想自己是卖方，给出的回答是： ",
        "You answered in the imagined buying role: ": "你设想自己是买方，给出的回答是： ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "。由此既不能得出你个人的禀赋效应，也不能得出你的损失厌恶程度。",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "你设想的角色是卖方。角色问题两次都选了另一个角色，因此本次实验没有记录价格。由此既不能得出你个人的禀赋效应，也不能得出你的损失厌恶程度。",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "你设想的角色是买方。角色问题两次都选了另一个角色，因此本次实验没有记录价格。由此既不能得出你个人的禀赋效应，也不能得出你的损失厌恶程度。"
    })
} satisfies TaskRuntimeCopyEntry
