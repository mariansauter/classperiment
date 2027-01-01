import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Delay Discounting": "遅延割引",
        "Imagine you could choose between €500 now and €1,000 after a waiting time. Both payments are certain in this thought experiment, and there are no fees. The amounts will not actually be paid out.": "いますぐ 500 ユーロもらうか、しばらく待って 1,000 ユーロもらうかを選べると想像してください。この想定では、どちらも確実に支払われ、手数料はかかりません。実際にお金が支払われることはありません。",
        "Choose the option you would prefer, five times in a row. The waiting time changes with your answers. There are no right or wrong answers.": "よいと思うほうを、続けて 5 回選んでください。待ち時間は回答に応じて変わります。正しい答えも間違った答えもありません。",
        "How to respond": "回答のしかた",
        "Choose a card, then confirm": "カードを選んでから確定",
        "Total decisions: 5": "総選択回数：5"
    }),
    runner: section({
        "Before you start: will the amounts actually be paid out?": "始める前に確認します。お金は実際に支払われますか？",
        "Yes": "はい",
        "No": "いいえ",
        "No. The amounts are hypothetical: nothing will be paid out. Decide as if the payments were real.": "いいえ。金額は仮のもので、実際には何も支払われません。本当に支払われるつもりで選んでください。",
        "What would you prefer?": "どちらを選びますか？",
        "€500 now": "いますぐ €500",
        "€1,000 in": "€1,000、待ち時間",
        "Confirm choice": "選択を確定",
        "Your five decisions are complete.": "5 回の選択が終わりました。",
        "€500 now or €1,000 later?": "いますぐ €500 か、あとで €1,000 か？",
        // the delay words are their own text nodes (DelayWords); on the
        // cards they follow "in", so the plurals take the dative
        "hour": "時間", "hours": "時間",
        "day": "日", "days": "日",
        "week": "週間", "weeks": "週間",
        "month": "か月", "months": "か月",
        "year": "年", "years": "年"
    }, {
        "Decision ": "選択 ",
        " of 5": " / 5"
    }),
    summary: section({
        "Equivalence delay": "同じ価値に感じる待ち時間",
        "€1,000 later is worth about as much as €500 now": "この待ち時間のあとの €1,000 は、いますぐの €500 とほぼ同じ価値",
        "Lower limit of the scale": "尺度の下限",
        "Upper limit of the scale": "尺度の上限",
        "Later chosen": "待つほうを選択",
        "of 5": "/ 5",
        "decisions for €1,000 later": "あとの €1,000 を選んだ回数",
        "Discount Rate": "割引率",
        "/day": "/日",
        "k per day, hyperbolic model V = A / (1 + kD)": "k は 1 日あたり、双曲線モデル V = A / (1 + kD)",
        "hour": "時間", "hours": "時間",
        "day": "日", "days": "日",
        "week": "週間", "weeks": "週間",
        "month": "か月", "months": "か月",
        "year": "年", "years": "年"
    })
} satisfies TaskRuntimeCopyEntry
