import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Posner Letter Match": "ポズナーの文字照合課題",
        "Two letters appear side by side.": "2 つの文字が左右に並んで表示されます。",
        "Do they have the same name? Upper and lower case do not matter: A and a have the same name.": "2 つの文字の名前（読み方）は同じですか？　大文字か小文字かは関係ありません。A と a は同じ名前です。",
        "Examples": "例",
        "Answer as quickly as you can while making as few errors as possible.": "間違えないように、できるだけ速く答えてください。"
    }),
    // the Preview renders through this section too
    runner: section({
        "Same": "同じ",
        "Different": "違う",
        "Same name": "名前が同じ",
        "Same name → Same, whether upper or lower case.": "名前が同じ →「同じ」。大文字か小文字かは関係ありません。"
    }),
    summary: section({
        "Name Cost": "名称コスト",
        // identical on purpose: letter examples, not words
        "Aa minus AA": "Aa − AA",
        "Physical Identity (AA)": "物理的一致（AA）",
        "Name Identity (Aa)": "名称一致（Aa）",
        "Different Names (AB)": "名称不一致（AB）",
        "Accuracy:": "正答率：",
        "Most Aa pairs were answered Different. The task asks about names: A and a have the same name.": "Aa のペアの大半に「違う」と回答しています。この課題で答えるのは、名前が同じかどうかです。A と a は同じ名前です。"
    })
} satisfies TaskRuntimeCopyEntry
