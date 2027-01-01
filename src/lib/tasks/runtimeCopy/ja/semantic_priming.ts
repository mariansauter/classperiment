import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Word or Nonword?": "単語か、単語でないか？",
        "You will briefly see two strings of letters, one after the other. Decide only for the second string whether it is a real word.": "2 つの文字列が、短い時間、続けて表示されます。2 つ目の文字列だけについて、実在する単語かどうかを答えてください。",
        "Look at the plus sign in the middle. First a word appears briefly, then the string you respond to. Choose Word if this second string is a real word. Choose Nonword if it is not a real word. Respond as fast and as accurately as you can. There is nothing to remember.": "画面の中央のプラス記号を見てください。はじめに単語が短い時間表示され、次に、回答する文字列が表示されます。この 2 つ目の文字列が実在する単語なら「単語」、実在しない単語なら「非単語」を選んでください。できるだけ速く正確に答えてください。何も覚える必要はありません。",
        "Use the left button for Word and the right button for Nonword.": "「単語」は左のボタン、「非単語」は右のボタンをタップしてください。",
        "Place one finger on F for Word and one on J for Nonword.": "「単語」の F キーと「非単語」の J キーに、指を 1 本ずつ置いてください。",
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "はじめに、正解か不正解かが表示される練習が 12 試行あります。そのあと、本番が 96 試行あります。",
        "Total trials: 96 in 3 blocks": "総試行数：96（3 ブロック）",
        "Word": "単語", "Nonword": "非単語", "Left": "左", "Right": "右",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel"
    }),
    runner: section({
        "First come 12 practice trials with feedback. Then 96 test trials follow.": "はじめに、正解か不正解かが表示される練習が 12 試行あります。そのあと、本番が 96 試行あります。",
        "Start practice": "練習を始める",
        "Skip today": "今回はスキップ",
        "Practice": "練習",
        "Correct": "正解",
        "Too slow": "遅すぎます",
        "Wrong – word": "不正解：「単語」です",
        "Wrong – nonword": "不正解：「非単語」です",
        "The task paused while the page was in the background. Continue when you are ready.": "ページが表示されていなかったため、課題を一時停止しました。準備ができたら続けてください。",
        "The practice is over. In the test there is no feedback after single answers. The keys and buttons stay the same.": "練習が終わりました。本番では、回答ごとの正解・不正解は表示されません。キーとボタンの割り当ては変わりません。",
        "Start test": "本番を始める",
        "Please check the mapping: F / left means Word; J / right means Nonword.": "割り当てをもう一度確認してください。F / 左は「単語」、J / 右は「非単語」です。",
        "Repeat practice once": "もう一度だけ練習する",
        "The task does not fit safely today. You can follow the class discussion.": "今回は、課題をここで終わりにします。授業での話し合いには参加できます。",
        "Short break. Continue when you are ready.": "短い休憩です。準備ができたら続けてください。",
        "Continue": "続ける",
        "Done. Thank you.": "これで終わりです。ありがとうございました。",
        "Word": "単語", "Nonword": "非単語", "Left": "左", "Right": "右",
        // the example of the preview: a word, then a nonword (in neither material)
        "pillow": "pillow", "marpel": "marpel",
        "Block ": "ブロック ",
        " of 3": " / 3",
        " of 96": " / 96",
        " of 12": " / 12",
        "Trial ": "試行 "
    }),
    summary: section({
        "Semantic priming": "意味プライミング",
        "Priming effect": "プライミング効果",
        "unrelated − related": "関連なし − 関連あり",
        "run skipped": "課題をスキップしました",
        "practice not passed": "練習の基準に届きませんでした",
        "too few usable responses": "分析に使える回答が少なすぎます",
        "accuracy below 80 %": "正答率が 80% 未満",
        "Related": "関連あり",
        "Unrelated": "関連なし",
        "Accuracy": "正答率",
        "Accuracy:": "正答率：",
        "Nonwords": "非単語",
        "Overall accuracy": "全体の正答率",
        "Timeouts: ": "時間切れ： "
    })
} satisfies TaskRuntimeCopyEntry
