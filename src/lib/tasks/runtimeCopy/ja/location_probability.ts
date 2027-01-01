import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Letter Search": "文字探し",
        "Each screen shows one T among several Ls. The T lies on its side.": "毎回、いくつかの L の中に T が 1 つだけ表示されます。T は横に倒れています。",
        "Find the T and decide which way its stem points.": "T を見つけて、T の足（ふつうの向きの T なら、下にのびる棒）が左右どちらを向いているかを答えてください。",
        "Stem points left": "足が左向き",
        "Press F": "F キーを押してください",
        "Tap the left button": "左のボタンをタップしてください",
        "Stem points right": "足が右向き",
        "Press J": "J キーを押してください",
        "Tap the right button": "右のボタンをタップしてください",
        "Answer as quickly as you can without making mistakes.": "間違えないように、できるだけ速く答えてください。",
        "A short message appears after a wrong or late answer.": "誤答のときや回答が遅すぎたときは、短いメッセージが表示されます。",
        "Look at the cross in the middle before each screen.": "文字が表示される前に、毎回、中央の十字を見てください。",
        "Rest your thumbs on the outer half of the two buttons and hold your phone the same way until the end.": "親指を左右のボタンの外側半分に置き、スマートフォンは最後まで同じ持ち方で持っていてください。",
        "Keep your fingers on F and J.": "指は F キーと J キーに置いたままにしてください。",
        "There are no breaks.": "途中の休憩はありません。"
    }),
    // the Preview is rewritten with the runner table, so its chip labels
    // ("Stem left/right") live here too
    runner: section({
        "Too slow": "遅すぎます",
        "One last question": "最後の質問",
        "In which quarter did the T appear most often?": "T が最も多く現れたのは、4 つの区画のうちどれでしたか？",
        "Choose that quarter. If you are not sure, guess.": "その区画を選んでください。わからないときは、勘で答えてください。",
        "How sure are you?": "どのくらい自信がありますか？",
        "I guessed": "勘で答えた",
        "I had a feeling": "なんとなくそう思った",
        "I am fairly sure": "かなり自信がある",
        "Top left quarter": "左上の区画",
        "Top right quarter": "右上の区画",
        "Bottom left quarter": "左下の区画",
        "Bottom right quarter": "右下の区画",
        "Stem left": "足が左向き",
        "Stem right": "足が右向き"
    }),
    summary: section({
        "Your Advantage, Part 1": "自分の短縮量、パート 1",
        "Other quarters minus your frequent quarter": "ほかの区画 − 高頻度の区画",
        "Frequent Quarter": "高頻度の区画",
        "Other Quarters": "ほかの区画",
        "Part 1": "パート 1",
        "Advantage, Part 2": "短縮量、パート 2",
        "All quarters equally often": "すべての区画に同じ頻度で出現",
        "Your Frequent Quarter": "自分の高頻度の区画",
        // exact text node including its trailing space; the quarter name
        // follows in its own span
        "Your answer: ": "自分の回答： ",
        "No answer": "無回答",
        "Top left": "左上",
        "Top right": "右上",
        "Bottom left": "左下",
        "Bottom right": "右下",
        "Too many errors for a reliable effect": "誤答が多く、信頼できる効果を示せません"
    })
} satisfies TaskRuntimeCopyEntry
