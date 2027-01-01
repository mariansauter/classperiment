import { section, type TaskRuntimeCopyEntry } from "../types"

// The card descriptions for screen readers (aria-labels of the key cards,
// the card to sort and the preview) are English sentences assembled in
// cardSortingLogic.ts; since v0.23 their German comes from the substring
// pairs of the runner below (cardSortingLogic.ts applies them for German, the
// DOM rewrite for a further language): one pair per description, because
// gender and plural depend on the whole phrase, and one per frame
export default {
    instructions: section({
        "Card Sorting": "カード分類課題",
        "Four key cards lie in a row. Below them, one new card appears at a time.": "4 枚の見本カードが横に並んでいます。その下に、新しいカードが 1 枚ずつ現れます。",
        "Put each new card on the key card where you think it belongs.": "新しいカードを、同じ仲間だと思う見本カードのところに置いてください。",
        "We cannot tell you how to match the cards. After each card you only see whether you were right or wrong. Use that to get as many cards right as possible.": "どのように分類すればよいかは、教えることができません。カードを 1 枚分類するたびに表示されるのは、正解か不正解かだけです。それを手がかりに、できるだけ多くのカードを正しく分類してください。",
        "Tap the key card.": "見本カードをタップしてください。",
        "Click the key card or press 1–4.": "見本カードをクリックするか、1〜4 の数字キーを押してください。",
        "Take your time: only correct sorting counts, not speed.": "急ぐ必要はありません。結果に反映されるのは正しく分類できたかどうかで、速さではありません。",
        "If you do not answer for ": "回答しないまま ",
        " seconds, the next card appears.": " 秒たつと、次のカードが表示されます。",
        "In the practice round every card is identical to one key card. Put it on its twin.": "練習では、どのカードも見本カードの 1 枚とまったく同じです。同じ見本カードのところに置いてください。",
        "At most ": "カードは最大 ",
        " cards. The task ends on its own.": " 枚です。課題は自動で終わります。"
    }),
    runner: section(
        {
            "Key cards": "見本カード",
            // the instructions say "richtig oder falsch"; the shared entry
            // (practice feedback of other tasks) says "Korrekt"
            "Correct": "正解",
            "Wrong": "不正解",
            "No response": "無回答"
        },
        {
            // the frames: "Key card 2: two green stars", "Card to sort: one
            // red triangle", "Example: key cards one red triangle, two green
            // stars, three yellow crosses, four blue circles; card to sort:
            // two red circles" (the list joined with ", ")
            "Key card ": "見本カード ",
            "Card to sort: ": "分類するカード： ",
            "Example: key cards ": "例。見本カード： ",
            "; card to sort: ": "。分類するカード： ",
            // every card: number, colour and shape
            "one red triangle": "赤い三角形 1 個",
            "two red triangles": "赤い三角形 2 個",
            "three red triangles": "赤い三角形 3 個",
            "four red triangles": "赤い三角形 4 個",
            "one green triangle": "緑の三角形 1 個",
            "two green triangles": "緑の三角形 2 個",
            "three green triangles": "緑の三角形 3 個",
            "four green triangles": "緑の三角形 4 個",
            "one yellow triangle": "黄色い三角形 1 個",
            "two yellow triangles": "黄色い三角形 2 個",
            "three yellow triangles": "黄色い三角形 3 個",
            "four yellow triangles": "黄色い三角形 4 個",
            "one blue triangle": "青い三角形 1 個",
            "two blue triangles": "青い三角形 2 個",
            "three blue triangles": "青い三角形 3 個",
            "four blue triangles": "青い三角形 4 個",
            "one red star": "赤い星 1 個",
            "two red stars": "赤い星 2 個",
            "three red stars": "赤い星 3 個",
            "four red stars": "赤い星 4 個",
            "one green star": "緑の星 1 個",
            "two green stars": "緑の星 2 個",
            "three green stars": "緑の星 3 個",
            "four green stars": "緑の星 4 個",
            "one yellow star": "黄色い星 1 個",
            "two yellow stars": "黄色い星 2 個",
            "three yellow stars": "黄色い星 3 個",
            "four yellow stars": "黄色い星 4 個",
            "one blue star": "青い星 1 個",
            "two blue stars": "青い星 2 個",
            "three blue stars": "青い星 3 個",
            "four blue stars": "青い星 4 個",
            "one red cross": "赤い十字 1 個",
            "two red crosses": "赤い十字 2 個",
            "three red crosses": "赤い十字 3 個",
            "four red crosses": "赤い十字 4 個",
            "one green cross": "緑の十字 1 個",
            "two green crosses": "緑の十字 2 個",
            "three green crosses": "緑の十字 3 個",
            "four green crosses": "緑の十字 4 個",
            "one yellow cross": "黄色い十字 1 個",
            "two yellow crosses": "黄色い十字 2 個",
            "three yellow crosses": "黄色い十字 3 個",
            "four yellow crosses": "黄色い十字 4 個",
            "one blue cross": "青い十字 1 個",
            "two blue crosses": "青い十字 2 個",
            "three blue crosses": "青い十字 3 個",
            "four blue crosses": "青い十字 4 個",
            "one red circle": "赤い丸 1 個",
            "two red circles": "赤い丸 2 個",
            "three red circles": "赤い丸 3 個",
            "four red circles": "赤い丸 4 個",
            "one green circle": "緑の丸 1 個",
            "two green circles": "緑の丸 2 個",
            "three green circles": "緑の丸 3 個",
            "four green circles": "緑の丸 4 個",
            "one yellow circle": "黄色い丸 1 個",
            "two yellow circles": "黄色い丸 2 個",
            "three yellow circles": "黄色い丸 3 個",
            "four yellow circles": "黄色い丸 4 個",
            "one blue circle": "青い丸 1 個",
            "two blue circles": "青い丸 2 個",
            "three blue circles": "青い丸 3 個",
            "four blue circles": "青い丸 4 個"
        }
    ),
    summary: section({
        "Total Errors": "誤りの総数",
        // the label before the count ("No response: 3"; the colon is part of the text)
        "No response: ": "無回答： ",
        "Perseverative Errors": "保続性の誤り",
        "kept to a wrong rule": "誤った規則を続けた回数",
        "Categories Completed": "達成カテゴリー数",
        "Cards to 1st Category": "第 1 カテゴリー達成までの枚数",
        "Lost the Rule": "規則を見失った回数",
        "error after a correct run": "正解が続いたあとの誤り",
        "Cards Shown": "表示されたカードの枚数",
        "Errors per Category": "カテゴリー別の誤り",
        "Color": "色",
        "Shape": "形",
        "Number": "数",
        "Completed categories only.": "達成したカテゴリーのみ。",
        // results of version 1.0
        "Perseverative": "保続性の誤り"
    })
} satisfies TaskRuntimeCopyEntry
