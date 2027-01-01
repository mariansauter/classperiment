import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    // the introduction, the question, the cards and the teaching sentence
    // come from the material in the device's language
    // (repeatedPairChoicesMaterials.ts); these are the runner's own words
    instructions: section({
        "Repeated pair choices": "繰り返しの二者択一",
        "First comes one question about chances. Then choose one of the two offers, “Both equally attractive” or “Skip this decision”, and confirm with “Save decision”. There is no time limit, no feedback and no going back to an earlier decision. You can take a short break between the four sections.": "はじめに、確率についての質問が 1 問あります。そのあとは、2 つのくじのどちらか、「どちらも同じくらい魅力的」、「この選択をスキップ」のうち 1 つを選び、「選択を保存」で確定してください。制限時間はなく、正解や不正解の表示もありません。前の選択に戻ることはできません。4 つのセクションのあいだに、短い休憩をとれます。",
        "One question, then 40 decisions in four sections of ten": "質問 1 問、続けて 10 回ずつ 4 つのセクションで計 40 回の選択",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "You compare two imagined offers several times. Each offer can pay out an amount of money once, or €0 otherwise. No money is paid out. Decide afresh for each comparison which offer you would rather have, or choose “both equally attractive”. Offers can appear again. The results appear once they are released to the whole class.": "2 つの仮想のくじを何度も比べます。どのくじも 1 回だけ引くもので、いくらかの金額が当たるか、そうでなければ 0 ユーロです。実際にお金が支払われることはありません。比べるたびに、どちらのくじが欲しいかをあらためて考えて決めるか、「どちらも同じくらい魅力的」を選んでください。同じくじが再び出てくることがあります。結果は、教員が表示の操作をしたあとに現れます。"
    }),
    runner: section({
        // the example on the instructions page
        "Two offers per comparison": "1 回に 2 つのくじを比較",
        // the comprehension question (its text is the material's)
        "Before the decisions: one question": "選択の前に：質問 1 問",
        "Save answer": "回答を保存",
        "Skip this question": "この質問をスキップ",
        // the specification's answers and button
        "Both equally attractive": "どちらも同じくらい魅力的",
        "Skip this decision": "この選択をスキップ",
        "Save decision": "選択を保存",
        // "Decision 7 of 40 · Section 1 of 4"
        "Decision ": "選択 ",
        " of 40": " / 40",
        "Section ": "セクション ",
        " of 4": " / 4",
        // the voluntary pause between two sections
        " of 4 is complete. You can take a short break here. Continue when you are ready.": " / 4 が終わりました。ここで短い休憩をとれます。準備ができたら続けてください。",
        "Continue": "続ける",
        "Your decisions are saved.": "選択は保存されました。",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Thank you. This run ends here; no decisions will be evaluated.": "ありがとうございました。今回はここで終わりです。分析される選択はありません。"
    }),
    summary: section({
        "Intransitivity: repeated pair choices (after Tversky, 1969)": "選好の非推移性：対の反復選択（Tversky, 1969 に基づく）",
        "This run follows an earlier start on this device. It is counted apart and is not part of the class results.": "この端末では、この課題をすでに一度始めています。今回の回答は別に数えられ、クラスの結果には含まれません。",
        "The question about chances was not solved in this run, so it ended without decisions.": "今回は確率についての質問に正解しなかったため、選択には進まずに終了しました。",
        "Decisions": "選択",
        "of 40 · equally attractive: ": "40 回中 · 同じくらい魅力的： ",
        " · skipped: ": " · スキップ： ",
        " · equally attractive: ": " · 同じくらい魅力的： ",
        "Pair directions": "ペアの方向",
        "of 10 pairs with at least 3 of 4 answers for the same offer": "10 ペア中、4 回のうち 3 回以上同じくじを選んだペア",
        "Checked triads": "判定した三つ組",
        "of 10, all three directions determined": "10 組中、3 つの方向がすべて決まった三つ組",
        "Observed cycles": "見られた循環",
        "in ": "判定した ",
        " checked triads": " 組中",
        " checked triad": " 組中",
        // no checked triad: no statement about cycles
        "no triad checked": "判定した三つ組なし",
        "No triad could be checked in this run: no triad has three determined pair directions. So this run allows no conclusion about cycles.": "今回は、判定できる三つ組がありませんでした。3 つのペアの方向がすべて決まった三つ組がなかったためです。したがって、循環については何も言えません。",
        "Directed cycles in your answers:": "自分の回答に見られた循環：",
        // "L1 over L2": the terms' "A vor B"
        " over ": " > ",
        "No directed cycle in the checked triads of this run.": "今回判定した三つ組には、循環は見られませんでした。",
        "Your answers per pair": "ペアごとの回答",
        "Pair": "ペア",
        "Your four answers": "自分の 4 回の回答",
        "Direction": "方向",
        "undetermined": "未決定",
        // the terms of the view (after the reveal; not in the glossary, which is open while the result is held)
        "Pair direction": "ペアの方向",
        "A pair has a direction when at least three of your four answers to it chose the same offer. Otherwise it stays undetermined; four answers prove no stable preference.": "1 つのペアへの 4 回の回答のうち、3 回以上同じくじを選んだとき、そのペアには方向があるとします。それ以外は未決定です。4 回の回答だけでは、安定した好みがあるとは言えません。",
        "Triad": "三つ組",
        "Three of the five offers with their three pairs. A triad is checked only when all three pairs have a direction.": "5 つのくじのうちの 3 つと、その 3 つのペアです。3 つのペアすべてに方向があるときだけ、三つ組を判定します。",
        "Directed cycle": "循環",
        "The three directions of a triad form a closed loop: A over B, B over C and C over A. Random fluctuations and indifference can produce such a pattern too.": "三つ組の 3 つの方向が輪になることです。たとえば、B より A、C より B、A より C が選ばれる場合です（A > B、B > C、C > A）。偶然の変動や、どちらでもよいという気持ちからも、このようなパターンが生じることがあります。",
        "These patterns describe this one run; they are neither a score nor a diagnosis.": "これらのパターンは今回の 1 回だけを表すものです。得点でも診断でもありません。",
        // the interface texts the material module holds (repeatedPairChoicesMaterials.ts): German from here since v0.23
        "Repeated decisions can produce directed cycles. Random fluctuations, indifference and changing trade-offs can also produce such patterns. This short task shows descriptive choice patterns; it does not prove a stable intransitivity in any person.": "選択を繰り返すと、循環が見られることがあります。偶然の変動、どちらでもよいという気持ち、重視する点の変化からも、このようなパターンが生じることがあります。この短い課題は選択のパターンを記述するもので、個人に安定した非推移性があることを証明するものではありません。"
    })
} satisfies TaskRuntimeCopyEntry
