import { section, type TaskRuntimeCopyEntry } from "../types"

// Since v0.23 the interface texts of endowmentHypotheticalMaterials.ts come
// from here (the English variant's texts are the keys); the introduction, the
// object, the roles, the price prompt and the answers to choose from, the
// role question and the awareness question stay material
export default {
    instructions: section({
        "An object and its price": "品物とその値段"
    }),
    runner: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "図：縦に置いた濃い灰色の A5 判ノート。左側の背はさらに濃い色で、右側に薄い灰色の紙の端が見える",
        "Amount in euros": "金額（ユーロ）",
        "Or choose an alternative answer:": "または、次の選択肢から選んでください：",
        "Please enter 0 to 1000 € or choose the matching alternative answer.": "0〜1,000 ユーロの金額を入力するか、当てはまる選択肢を選んでください。",
        "Please enter a number with at most two decimal places and without a thousands separator.": "桁区切りの記号を使わず、小数点以下は 2 桁までの数を入力してください。",
        "After you press “Continue”, the answer can no longer be changed.": "「続ける」を押すと、回答は変更できません。",
        "Your role": "役割",
        "Thank you. This run ends here; no price is recorded.": "ありがとうございました。今回の課題はここで終わりです。値段は記録されません。",
        "The object and your role": "品物と役割",
        "A question about your role": "役割についての質問",
        "Your price": "値段",
        "One last question": "最後の質問",
        "Continue": "続ける",
        "Thank you. Your answers are saved.": "ありがとうございました。回答は保存されました。"
    }),
    summary: section({
        "Drawing: an upright dark grey A5 notebook with a darker spine on the left and a light grey page edge on the right": "図：縦に置いた濃い灰色の A5 判ノート。左側の背はさらに濃い色で、右側に薄い灰色の紙の端が見える",
        "Endowment effect: hypothetical valuations": "保有効果：仮想の値づけ",
        "“My amount is above 1000 €”": "「金額は 1,000 € より高い」",
        "“I would not give it up for any amount of money”": "「いくらもらっても手放さない」",
        "“I do not want to give an amount”": "「金額を答えたくない」",
        "“I would not buy it” (a highest buying price of 0 €)": "「買わない」（支払ってもよい最高の値段が 0 €）",
        "Your imagined role": "想像した役割",
        "Selling role: the lowest price at which you would give up the notebook (WTA, willingness to accept)": "売り手の役割：ノートを手放してもよいと思う最低の値段（WTA、受取意思額）",
        "Buying role: the highest price you would pay for the notebook (WTP, willingness to pay)": "買い手の役割：ノートに支払ってもよいと思う最高の値段（WTP、支払意思額）",
        "Was it clear to you that the situation was only imagined?": "想像上の場面であることは、はっきりわかりましたか？",
        "not asked": "質問なし",
        "This run follows an earlier run on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "The object": "品物",
        "You answered in the imagined selling role: ": "想像上の売り手としての回答： ",
        "You answered in the imagined buying role: ": "想像上の買い手としての回答： ",
        ". Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "。この回答からは、自分の保有効果も、損失回避の程度もわかりません。",
        "Your imagined role was the selling role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "想像した役割は売り手でした。役割についての質問への回答が 2 回とも役割と合わなかったため、今回の結果に値段は含まれません。この結果からは、自分の保有効果も、損失回避の程度もわかりません。",
        "Your imagined role was the buying role. The role question was answered differently twice, so this run contains no price. Neither your personal endowment effect nor a measure of your loss aversion can be determined from this.": "想像した役割は買い手でした。役割についての質問への回答が 2 回とも役割と合わなかったため、今回の結果に値段は含まれません。この結果からは、自分の保有効果も、損失回避の程度もわかりません。"
    })
} satisfies TaskRuntimeCopyEntry
