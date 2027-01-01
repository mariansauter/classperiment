import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four short judgement questions": "4 つの短い判断問題",
        "You read four invented short cases. In two cases you compare statements; in two cases you give a probability in percent. Please use only the information of the respective text and answer on your own.": "4 つの短い架空の事例を読みます。2 つの事例では文を比べ、残りの 2 つの事例では確率をパーセントで答えます。それぞれの事例に書かれている情報だけを使い、一人で答えてください。",
        "Statements are meant literally: additional attributes remain open when a statement does not mention them. There is no time limit. You may skip any case. The explanation follows after the shared reveal.": "文の意味は、書かれているとおりに受け取ってください。文に書かれていない特徴については、当てはまるとも当てはまらないとも述べていません。制限時間はありません。どの事例もスキップできます。このあと授業で解説があります。",
        "How to respond": "回答のしかた",
        "Choose a statement or type a percentage": "文を選択、またはパーセントの値を入力",
        "Total cases: 4": "総事例数：4"
    }),
    runner: section({
        "Case 1 of 2": "事例 1 / 2",
        "Which statement is more probable?": "どちらの文のほうが確率が高いですか？",
        "Statement 1": "文 1",
        "Statement 2": "文 2",
        "Both equally probable": "どちらも同じ確率",
        "Then two probability questions": "そのあと、確率についての質問が 2 つ",
        "Continue": "続ける",
        "Confirm answer": "回答を確定",
        "Confirm probability": "確率を確定",
        "Skip this case": "この事例をスキップ",
        "Your answers are saved.": "回答は保存されました。",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Two probability questions follow now.": "次は、確率についての質問が 2 つあります。",
        "Please enter a whole number from 0 to 100, or skip the case.": "0 から 100 までの整数を入力するか、この事例をスキップしてください。"
    }, {
        "Part 1 · Compare statements · Case ": "パート 1 · 文の比較 · 事例 ",
        "Part 2 · Estimate probabilities · Case ": "パート 2 · 確率の推定 · 事例 ",
        " of 2": " / 2"
    }),
    summary: section({
        "Representativeness: conjunction and base rates": "代表性ヒューリスティック：連言と基準率",
        "Part 1: comparing statements": "パート 1：文の比較",
        "Part 2: estimating probabilities": "パート 2：確率の推定",
        "Your answer: ": "自分の回答： ",
        "skipped / not answered": "スキップ / 無回答",
        "Your probability": "自分が答えた確率",
        "Share given": "示された割合",
        "Deviation": "ずれ",
        "matches the share given": "示された割合と同じ",
        "pts": "ポイント"
    })
} satisfies TaskRuntimeCopyEntry
