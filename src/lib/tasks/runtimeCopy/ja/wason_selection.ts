import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the problems, the cards, the closing question, the result and the
    // panel come from the material in the device's language
    // (wasonSelectionMaterials.ts); these are the instructions and the
    // preview, verbatim from the specification (lower-case du)
    instructions: section({
        "Four cards, one rule": "4 枚のカードと 1 つの規則",
        "You will see four cards and a rule, twice. Each time, think about which cards you would have to turn over to check the rule, and select exactly those. There is no time limit. Please work on your own, without searching the internet, and talk to others about it only after the shared explanation. Please stay on this page until you have finished. A short question follows at the end.": "4 枚のカードと 1 つの規則が、2 回表示されます。毎回、規則が守られているかを確かめるにはどのカードを裏返す必要があるかを考え、必要なカードだけを選んでください。制限時間はありません。インターネットで調べず、一人で考えてください。ほかの人と話すのは、授業での解説が終わってからにしてください。終わるまで、このページから離れないでください。最後に短い質問が 1 つあります。",
        "How to answer": "回答のしかた",
        "Tap or click the cards you want to select, then save your selection. You can deselect a card before saving.": "選びたいカードをタップまたはクリックし、そのあと選択を保存してください。保存する前なら、選択を解除できます。",
        "Problems: 2 and one short question": "問題：2 問と短い質問 1 つ"
    }),
    // the preview on the instructions page
    runner: section({
        "Two rules, four cards each": "2 つの規則、カードは 4 枚ずつ",
        // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
        "Problem 1 of 2": "問題 1 / 2",
        "Problem 2 of 2": "問題 2 / 2",
        "Tap or click a card to select it. Tap or click it again to deselect it.": "カードをタップまたはクリックすると選択され、もう一度押すと選択が解除されます。",
        "No card selected yet.": "まだカードを選んでいません。",
        "selected": "選択中",
        "Save selection": "選択を保存",
        "Skip this question": "この質問をスキップ",
        "One last question": "最後の質問",
        "Save answer": "回答を保存",
        "Your answers have been saved.": "回答は保存されました。"
    }, {
        "Selected: ": "選択中： ",
        "Card: ": "カード： ",
        "Card ": "カード "
    }),
    // the interface texts the material module holds (wasonSelectionMaterials.ts): German from here since v0.23; the problems' texts, the faces and the last question stay material
    summary: section({
        "Letter rule": "文字の規則",
        "Drinks rule": "飲み物の規則",
        "Problem 1: letter rule": "問題 1：文字の規則",
        "Problem 2: drinks rule": "問題 2：飲み物の規則",
        "Must be turned over": "裏返す必要あり",
        "if there is an odd number on the back, the rule is broken.": "裏が奇数なら、規則は破られています。",
        "Not needed": "裏返す必要なし",
        "the rule says nothing about cards with a consonant.": "この規則は、子音のカードについては何も述べていません。",
        "even a consonant behind the 4 does not break the rule.": "4 の裏が子音でも、規則は破られません。",
        "if there is a vowel on the back, the rule is broken.": "裏が母音なら、規則は破られています。",
        "if the person is under 18, the rule is broken.": "その人が 18 歳未満なら、規則は破られています。",
        "someone who is not drinking beer cannot break this rule.": "ビールを飲んでいない人が、この規則を破ることはありません。",
        "at 25 the person never breaks the rule, whatever they drink.": "25 歳なら、何を飲んでいても規則を破ることはありません。",
        "if the person is drinking beer, the rule is broken.": "その人がビールを飲んでいれば、規則は破られています。",
        "Wason selection task": "ウェイソン選択課題",
        "You chose it.": "選んだカードです。",
        "You did not choose it.": "選ばなかったカードです。",
        "Matches the solution: yes": "正解と一致：はい",
        "Matches the solution: no": "正解と一致：いいえ",
        "You skipped this question.": "この質問はスキップしました。",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during the problem.": "問題の途中でページを長く離れたか、画面が長くロックされたため、この回答はクラスの結果に含まれません。",
        "This answer does not count in the class results because the page was left, or the screen was locked, for a longer time during problem 1.": "問題 1 の途中でページを長く離れたか、画面が長くロックされたため、この回答はクラスの結果に含まれません。",
        "Your answer on prior knowledge: ": "同じような問題を前から知っていたか： ",
        "Yes": "はい",
        "No": "いいえ",
        "Not sure": "わからない",
        "skipped": "スキップ",
        "Which cards can break the rule?": "規則を破っている可能性があるのは、どのカードですか？",
        "Show solution": "正解を表示",
        "Hide solution": "正解を隠す",
        "Both rules have the same if-then form: if p, then q. Such a rule is broken only by a card with p on one side and not-q on the other. The drinks rule is also an obligation: the search is for rule breakers.": "2 つの規則は、どちらも「p ならば q」という同じ形をしています。このような規則が破られるのは、カードの片面が p で、もう片面が q でない場合だけです。飲み物の規則は、守るべき決まりでもあります。そのため、規則を破っている人を探す問題になります。"
    }, {
        "Card: ": "カード： ",
        "Card ": "カード ",
        "Your selection: ": "自分の選択： ",
        " · Needed: ": " · 必要なカード： "
    })
} satisfies TaskRuntimeCopyEntry
