import { section, type TaskRuntimeCopyEntry } from "../types"

// Allais choices (v0.17.2): every text of the runner, the result view and
// the projector panel comes from the locale's material
// (allaisChoicesMaterials.ts); only the instructions and the preview
// are English JSX
export default {
    instructions: section({
        "Two choices": "2 つの選択",
        // the specification's introduction, verbatim (lower-case du)
        "You compare two imagined prize offers, twice. Imagine that exactly one of the offers would be played out once for you. There is no participation fee and there are no losses; in fact, no money is paid out in this task. Each time, choose the offer you would rather have. You can also say that both are equally attractive. The explanation and the class results appear once they are released to the whole class.": "仮想のくじを 2 つずつ、2 回比べます。そのうちのどれか 1 つのくじだけを、実際に 1 回引けると想像してください。参加費はなく、損をすることもありません。なお、この課題で実際にお金が支払われることはありません。毎回、自分が欲しいと思うほうのくじを選んでください。どちらも同じくらい魅力的だと答えることもできます。解説とクラスの結果は、教員が表示の操作をしたあとに現れます。",
        "How to respond": "回答のしかた",
        "First one short question on chances, then two decisions. Choose an offer or one of the two other answers, then save.": "はじめに確率についての短い質問が 1 問あり、そのあと選択が 2 回あります。くじか、ほかの 2 つの回答のどちらかを選んで、保存してください。",
        "Total decisions: 2": "選択の回数：2"
    }),
    // the preview on the instructions page
    runner: section({
        "Offer": "くじ",
        "One question, then two decisions": "質問 1 問と、選択 2 回",
        // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
        "Before the decisions: one question": "選択の前に：質問 1 問",
        "Confirm answer": "回答を確定",
        "Skip the question": "質問をスキップ",
        "Thank you. This run ends here; no decisions will be evaluated.": "ありがとうございました。今回はここで終わりです。分析される選択はありません。",
        "Decision 1 of 2": "選択 1 / 2",
        "Decision 2 of 2": "選択 2 / 2",
        "Offer A": "くじ A",
        "Offer B": "くじ B",
        "Offer C": "くじ C",
        "Offer D": "くじ D",
        "Skip this decision": "この選択をスキップ",
        "Save decision": "選択を保存",
        "Your decisions are saved.": "選択は保存されました。",
        // the note under the offers (v0.23)
        "All figures refer to a single draw.": "数値はすべて、くじを 1 回だけ引く場合のものです。"
    }),
    // the interface texts the material module holds (allaisChoicesMaterials.ts): German from here since v0.23
    summary: section({
        "Offer A": "くじ A",
        "Offer B": "くじ B",
        "Offer C": "くじ C",
        "Offer D": "くじ D",
        "Allais paradox: two lottery choices": "アレのパラドックス：2 つのくじの選択",
        "This run ended after the question before the decisions; no decisions were recorded. The resolution of the two decisions follows.": "今回は選択の前の質問で終了したため、選択は記録されていません。続いて、2 つの選択についての解説を示します。",
        "Your two choices": "自分の 2 つの選択",
        "Decision between A and B": "A か B かの選択",
        "Decision between C and D": "C か D かの選択",
        "Both equally attractive": "どちらも同じくらい魅力的",
        "You skipped this decision": "この選択はスキップしました",
        "Your combination": "自分の組み合わせ",
        "A and C": "A と C",
        "A and D": "A と D",
        "A and both equally attractive (C or D)": "A を選択、C と D は同じくらい魅力的",
        "A and skipped (C or D)": "A を選択、C と D はスキップ",
        "B and C": "B と C",
        "B and D": "B と D",
        "B and both equally attractive (C or D)": "B を選択、C と D は同じくらい魅力的",
        "B and skipped (C or D)": "B を選択、C と D はスキップ",
        "both equally attractive (A or B) and C": "A と B は同じくらい魅力的、C を選択",
        "both equally attractive (A or B) and D": "A と B は同じくらい魅力的、D を選択",
        "both equally attractive (A or B) and both equally attractive (C or D)": "A と B は同じくらい魅力的、C と D も同じくらい魅力的",
        "both equally attractive (A or B) and skipped (C or D)": "A と B は同じくらい魅力的、C と D はスキップ",
        "skipped (A or B) and C": "A と B はスキップ、C を選択",
        "skipped (A or B) and D": "A と B はスキップ、D を選択",
        "skipped (A or B) and both equally attractive (C or D)": "A と B はスキップ、C と D は同じくらい魅力的",
        "skipped (A or B) and skipped (C or D)": "A と B はスキップ、C と D もスキップ",
        "There is no right or wrong answer here, and two answers say nothing general about how reasonable someone is.": "この課題に正解や不正解はありません。また、2 つの回答だけから、その人がどのくらい合理的かを一般的に言うことはできません。",
        "Resolution: the same 100 cases": "解説：同じ 100 通りの場合",
        "Think of the 100 equally likely cases of each offer as numbered 1 to 100. Each column shows what an offer pays in these cases.": "どのくじにも、同じ確率で起こる 100 通りの場合があり、1 番から 100 番まで番号がついていると考えてください。各列は、それぞれの番号でくじから支払われる金額を示します。",
        "Choice between A and B": "A か B かの選択",
        "Choice between C and D": "C か D かの選択",
        "Cases 1–89 give €1,000,000 with A and with B, and €0 with C and with D.": "1〜89 番では、A と B はどちらも 1,000,000 ユーロ、C と D はどちらも 0 ユーロです。",
        "Cases 90–99 give €1,000,000 with A and with C, and €5,000,000 with B and with D.": "90〜99 番では、A と C はどちらも 1,000,000 ユーロ、B と D はどちらも 5,000,000 ユーロです。",
        "Case 100 gives €1,000,000 with A and with C, and €0 with B and with D.": "100 番では、A と C はどちらも 1,000,000 ユーロ、B と D はどちらも 0 ユーロです。",
        "This makes the common change visible: the choice between C and D arises from the choice between A and B by changing the same cases 1–89 from €1,000,000 to €0 in both offers. In cases 90–100, A and C are the same, and so are B and D.": "こうして並べると、共通の変更が見えてきます。A か B かの選択で、両方のくじの同じ 1〜89 番を 1,000,000 ユーロから 0 ユーロに変えると、C か D かの選択になります。90〜100 番では、A と C は同じで、B と D も同じです。",
        "With strict preferences, the classic pattern A and D, like the reverse switch B and C, reverses the ranking under the same common change; that is what the independence axiom of expected utility theory rules out.": "どちらかのくじをはっきり好む場合、古典的なパターンの A と D では、同じ共通の変更だけで選好の順序が逆転しています。逆の組み合わせの B と C でも同じです。期待効用理論の独立性公理は、このような逆転を認めません。",
        "Show the expected money values": "金額の期待値を表示",
        "Hide the expected money values": "金額の期待値を隠す",
        "Expected money values": "金額の期待値",
        "The expected money value weights every amount by its chance and adds the results.": "金額の期待値は、それぞれの金額にその確率を掛けて、すべて足した値です。",
        "For example B: 0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000.": "たとえば B では、0.89 × €1,000,000 + 0.10 × €5,000,000 + 0.01 × €0 = €1,390,000 です。",
        "A higher expected money value does not make an offer the right choice that everyone must make. Expected utility theory weights the utility of the amounts, and with a curved utility function, preferring the sure €1,000,000 can be consistent with it.": "金額の期待値が高いくじが、誰もが選ぶべき正しい選択肢だというわけではありません。期待効用理論で重みづけされるのは、金額の効用です。効用関数が曲線であれば、確実な 1,000,000 ユーロを好むことも、この理論と矛盾しない場合があります。",
        "Cases 1–89": "1〜89 番",
        "Cases 90–99": "90〜99 番",
        "Case 100": "100 番"
    })
} satisfies TaskRuntimeCopyEntry
