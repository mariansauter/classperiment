import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "A decision about two programmes": "2 つの対策からの選択",
        "Read the hypothetical situation and choose the programme you prefer, using only the stated outcomes. Decide independently and discuss it after the shared explanation.": "架空の状況を読み、よいと思う対策を選んでください。判断に使うのは、示された結果だけです。一人で決めてください。ほかの人と話すのは、授業での解説のあとにしてください。",
        "There is no time limit, and you may skip the decision. The explanation will be released to the class together.": "制限時間はありません。選択をスキップしてもかまいません。解説は、授業でクラス全体に表示されます。",
        "How to respond": "回答のしかた",
        "Choose a programme, then confirm": "対策を選んでから確定",
        "Total decisions: 1": "総選択回数：1"
    }),
    runner: section({
        "Programme A": "対策 A",
        "Programme B": "対策 B",
        "One decision between two programmes": "2 つの対策から 1 つを選択",
        "Decision 1 of 1": "選択 1 / 1",
        "The situation": "状況",
        "Choose Programme A": "対策 A を選択",
        "Choose Programme B": "対策 B を選択",
        "Confirm choice": "選択を確定",
        "Skip the decision": "選択をスキップ",
        "Your decision is saved.": "選択は保存されました。"
    }),
    summary: section({
        "Risky-choice framing": "リスク選択のフレーミング効果",
        "Your wording": "表示された表現",
        "Gains: the people saved": "利得：助かる人の数",
        "Losses: the people who die": "損失：死亡する人の数",
        "Your choice": "自分の選択",
        "The safe programme": "確実な対策",
        "The risky programme": "リスクのある対策",
        "Skipped": "スキップ",
        "shown as Programme A": "対策 A として表示",
        "shown as Programme B": "対策 B として表示",
        "Decision time": "回答時間",
        "s": "s",
        "Both wordings describe the same outcomes": "どちらの表現も、述べている結果は同じです",
        "Wording": "表現",
        "Safe programme": "確実な対策",
        "Risky programme": "リスクのある対策",
        "Gains": "利得",
        "Losses": "損失"
    })
} satisfies TaskRuntimeCopyEntry
