import { section, type TaskRuntimeCopyEntry } from "../types"

// v0.17.1: Choosing and estimating (false consensus); the specification's
// German wording with the lower-case "du"
export default {
    instructions: section({
        "Choosing and estimating": "選択と推測",
        "You answer four short questions about your preferences. Each time, choose the alternative that suits you better at the moment. Then you estimate how many of the people doing this task in your course today will choose option A. Include yourself.": "自分の好みについての短い質問が 4 つあります。毎回、いまの自分に合うほうを選んでください。そのあと、今日このクラスでこの課題を行う人のうち、どのくらいの人が選択肢 A を選ぶかを推測してください。自分も人数に含めます。",
        "Please do not discuss your answers with others yet. You can skip a question. ": "まだほかの人と答えについて話さないでください。質問はスキップできます。 ",
        "The explanation and the results are shown after the shared reveal.": "解説と結果は、教員が表示の操作をしたあとに現れます。",
        "The explanation appears right after the last question.": "解説は、最後の質問のすぐあとに表示されます。",
        "How to respond": "回答のしかた",
        "Choose A or B, then type a percentage": "A か B を選び、割合（%）を入力",
        "Total questions: 4": "質問数：4"
    }),
    runner: section({
        "Question 1 of 4": "質問 1 / 4",
        "A short question about your preferences": "自分の好みについての短い質問",
        "Option A": "選択肢 A",
        "Option B": "選択肢 B",
        "Then your estimate in percent": "続けて、推測した割合（%）",
        "Your answers so far are saved. The task continues with the next open question.": "これまでの回答は保存されています。まだ答えていない次の質問から続きます。",
        "Continue to the estimate": "推測に進む",
        "Skip question": "質問をスキップ",
        "Your choice": "自分の選択",
        "0 % = nobody; 100 % = everybody": "0% = 誰も選ばない、100% = 全員が選ぶ",
        "Please enter a whole number from 0 to 100.": "0 から 100 までの整数を入力してください。",
        "Save estimate": "推測を保存",
        "Your answers are saved.": "回答は保存されました。"
    }, {
        "Question ": "質問 ",
        " of 4": " / 4"
    }),
    summary: section({
        "False consensus: assumed similarity": "フォールスコンセンサス効果：類似性の思い込み",
        "Your four answers": "自分の 4 つの回答",
        "Your choice": "自分の選択",
        "skipped": "スキップ",
        "not answered": "未回答",
        "Your estimate for option A": "選択肢 A についての推測",
        "No complete pair: this question is not in the comparison.": "選択と推測がそろっていないため、この質問は比較に含まれません。",
        "More people are needed to compare the choice groups.": "選択ごとのグループを比べるには、もっと多くの参加者が必要です。",
        "Explanation": "解説"
    })
} satisfies TaskRuntimeCopyEntry
