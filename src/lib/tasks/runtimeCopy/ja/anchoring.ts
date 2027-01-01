import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Four estimation questions": "4 つの推定問題",
        "You answer four knowledge questions. For each question you first compare a given number with the value you suspect. Then you enter your own estimate. Round to whole numbers.": "知識を問う質問が 4 つあります。どの質問でも、まず、示された数と自分が考える値を比べます。そのあと、自分の推定値を入力します。推定値は整数にしてください。",
        "Please estimate without looking anything up, without a calculator and without talking to others. There is no time limit. You may skip any question. The given numbers and the purpose of the task are explained after the shared reveal.": "調べたり、電卓を使ったり、ほかの人と相談したりせずに推定してください。制限時間はありません。どの質問もスキップできます。示された数と課題の目的については、このあと授業で結果を表示するときに説明があります。",
        "How to respond": "回答のしかた",
        "Compare, then type your estimate": "比べてから推定値を入力",
        "Total questions: 4": "総質問数：4"
    }),
    runner: section({
        "Question 1 of 4": "質問 1 / 4",
        "Smaller or larger than a given number?": "示された数より小さいですか、大きいですか？",
        "Then your own estimate as a whole number": "そのあと、自分の推定値を整数で入力",
        "Continue to the estimate": "推定に進む",
        "Skip the comparison": "比較をスキップ",
        "Confirm estimate": "推定値を確定",
        "Skip this estimate": "この推定をスキップ",
        "Your answers are saved.": "回答は保存されました。",
        // material interface texts (v0.23): the German variant derives them from these keys
        "Whole numbers only; you may skip the estimate.": "入力できるのは整数だけです。推定はスキップしてもかまいません。",
        "Please enter a whole number from 1 to 999999999 without thousands separators, or skip the estimate.": "1 から 999999999 までの整数を、桁区切りのコンマなしで入力するか、推定をスキップしてください。"
    }, {
        "Question ": "質問 ",
        " of 4 · Comparison": " / 4 · 比較",
        " of 4 · Estimate": " / 4 · 推定"
    }),
    summary: section({
        "Anchoring": "アンカリング",
        "Your four estimates": "自分の 4 つの推定値",
        "Your estimate": "自分の推定値",
        "skipped / not answered": "スキップ / 無回答",
        "Number you compared with": "比較した数",
        "Reference value": "参考値",
        "The reference values are for orientation only. Accuracy and the anchoring effect are two different questions.": "参考値は目安として示しています。推定の正確さとアンカリング効果は、別々の問題です。"
    })
} satisfies TaskRuntimeCopyEntry
